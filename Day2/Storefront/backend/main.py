import json
import os
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal
from uuid import UUID, uuid4

from fastapi import Cookie, Depends, FastAPI, Header, HTTPException, Response
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

ROOT = Path(__file__).resolve().parent.parent
PRODUCTS = [
    ("p01", "Everyday Headphones", "Electronics", 8900, 18, "Wireless sound. Nothing extra.", "photo-1546435770-a3e426bf472b", "Bestseller"),
    ("p02", "Canvas Weekender", "Accessories", 6400, 14, "Room for a spontaneous weekend.", "photo-1553062407-98eeb64c6a62", ""),
    ("p03", "Studio Chair", "Home", 14900, 8, "A comfortable place to land.", "photo-1598300042247-d088f8ab3a91", "New arrival"),
    ("p04", "Analog Watch", "Accessories", 7800, 20, "Good timing. Timeless design.", "photo-1524805444758-089113d48a6d", ""),
    ("p05", "Daily Sneakers", "Accessories", 9500, 12, "Made for the long way home.", "photo-1549298916-b41d501d3772", "Popular"),
    ("p06", "Pour-over Set", "Home", 4200, 24, "A slower start to your morning.", "photo-1495474472287-4d71bcdd2085", ""),
    ("p07", "Pocket Camera", "Electronics", 22900, 7, "Keep the moments that matter.", "photo-1516035069371-29a1b244cc32", ""),
    ("p08", "Desk Light", "Home", 5800, 16, "A little focus for your space.", "photo-1507473885765-e6ed057f782c", "New arrival"),
]


class CartItem(BaseModel):
    product_id: str
    quantity: int = Field(ge=1, le=20)


class Quantity(BaseModel):
    quantity: int = Field(ge=0, le=20)


class Checkout(BaseModel):
    name: str = Field(min_length=2, max_length=100, pattern=r"\S")
    email: str = Field(max_length=254, pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
    address: str = Field(min_length=5, max_length=300, pattern=r"\S")
    city: str = Field(min_length=2, max_length=100, pattern=r"\S")
    postal_code: str = Field(min_length=2, max_length=20, pattern=r"\S")
    request_id: UUID


class Payment(BaseModel):
    outcome: Literal["approved", "declined"] = "approved"


def ensure_session(value: str | None, response: Response) -> str:
    try:
        session = str(UUID(value)) if value else str(uuid4())
    except ValueError:
        raise HTTPException(400, "Invalid shopping session.")
    response.set_cookie("storefront_session", session, httponly=True, samesite="lax", max_age=60 * 60 * 24 * 30)
    return session


def session_id(
    response: Response,
    x_session_id: str | None = Header(default=None),
    storefront_session: str | None = Cookie(default=None),
) -> str:
    return ensure_session(x_session_id or storefront_session, response)


def create_app(database_path: str | Path | None = None) -> FastAPI:
    database = Path(database_path or os.getenv("STOREFRONT_DB", ROOT / "data" / "store.db"))
    database.parent.mkdir(parents=True, exist_ok=True)

    def connect():
        connection = sqlite3.connect(database, timeout=15)
        connection.row_factory = sqlite3.Row
        return connection

    with connect() as connection:
        connection.executescript("""
            CREATE TABLE IF NOT EXISTS products (
                id TEXT PRIMARY KEY, name TEXT, category TEXT, price INTEGER,
                stock INTEGER, description TEXT, image TEXT, badge TEXT
            );
            CREATE TABLE IF NOT EXISTS cart (
                session TEXT, product_id TEXT, quantity INTEGER,
                PRIMARY KEY (session, product_id)
            );
            CREATE TABLE IF NOT EXISTS orders (
                id TEXT PRIMARY KEY, session TEXT, request_id TEXT, customer TEXT,
                items TEXT, subtotal INTEGER, shipping INTEGER, total INTEGER,
                status TEXT, created_at TEXT, payment_id TEXT,
                UNIQUE (session, request_id)
            );
        """)
        connection.executemany("INSERT OR IGNORE INTO products VALUES (?, ?, ?, ?, ?, ?, ?, ?)", PRODUCTS)

    api = FastAPI(title="FORM Storefront", version="1.0.0")

    def cart_data(connection, session):
        items = [dict(row) for row in connection.execute(
            "SELECT p.*, c.quantity FROM cart c JOIN products p ON p.id = c.product_id WHERE c.session = ? ORDER BY p.id",
            (session,),
        )]
        subtotal = sum(item["price"] * item["quantity"] for item in items)
        shipping = 0 if not items or subtotal >= 10000 else 800
        return {"items": items, "subtotal": subtotal, "shipping": shipping, "total": subtotal + shipping,
                "count": sum(item["quantity"] for item in items), "currency": "USD"}

    def order_data(row):
        order = dict(row)
        order.pop("session")
        order.pop("request_id")
        order["customer"] = json.loads(order["customer"])
        order["items"] = json.loads(order["items"])
        order["currency"] = "USD"
        return order

    @api.get("/api/health")
    def health():
        return {"status": "ok", "payments": "demo"}

    @api.get("/api/session")
    def browser_session(
        response: Response,
        x_session_id: str | None = Header(default=None),
        storefront_session: str | None = Cookie(default=None),
    ):
        return {"session_id": ensure_session(storefront_session or x_session_id, response)}

    @api.get("/api/products")
    def products():
        with connect() as connection:
            return [dict(row) for row in connection.execute("SELECT * FROM products ORDER BY id")]

    @api.get("/api/cart")
    def get_cart(session: str = Depends(session_id)):
        with connect() as connection:
            return cart_data(connection, session)

    @api.post("/api/cart/items")
    def add_item(item: CartItem, session: str = Depends(session_id)):
        with connect() as connection:
            connection.execute("BEGIN IMMEDIATE")
            product = connection.execute("SELECT * FROM products WHERE id = ?", (item.product_id,)).fetchone()
            if not product:
                raise HTTPException(404, "Product not found.")
            current = connection.execute("SELECT quantity FROM cart WHERE session = ? AND product_id = ?", (session, item.product_id)).fetchone()
            quantity = item.quantity + (current["quantity"] if current else 0)
            if quantity > min(product["stock"], 20):
                raise HTTPException(409, "This quantity is not available.")
            connection.execute("INSERT OR REPLACE INTO cart VALUES (?, ?, ?)", (session, item.product_id, quantity))
            return cart_data(connection, session)

    @api.patch("/api/cart/items/{product_id}")
    def update_item(product_id: str, item: Quantity, session: str = Depends(session_id)):
        with connect() as connection:
            connection.execute("BEGIN IMMEDIATE")
            if not connection.execute("SELECT 1 FROM cart WHERE session = ? AND product_id = ?", (session, product_id)).fetchone():
                raise HTTPException(404, "Cart item not found.")
            if item.quantity == 0:
                connection.execute("DELETE FROM cart WHERE session = ? AND product_id = ?", (session, product_id))
            else:
                stock = connection.execute("SELECT stock FROM products WHERE id = ?", (product_id,)).fetchone()["stock"]
                if item.quantity > stock:
                    raise HTTPException(409, "This quantity is not available.")
                connection.execute("UPDATE cart SET quantity = ? WHERE session = ? AND product_id = ?", (item.quantity, session, product_id))
            return cart_data(connection, session)

    @api.post("/api/orders", status_code=201)
    def checkout(customer: Checkout, session: str = Depends(session_id)):
        with connect() as connection:
            connection.execute("BEGIN IMMEDIATE")
            existing = connection.execute("SELECT * FROM orders WHERE session = ? AND request_id = ?", (session, str(customer.request_id))).fetchone()
            if existing:
                return order_data(existing)
            cart = cart_data(connection, session)
            if not cart["items"]:
                raise HTTPException(400, "Your cart is empty.")
            if any(item["quantity"] > item["stock"] for item in cart["items"]):
                raise HTTPException(409, "Some items are no longer available. Update your cart.")
            order_id = str(uuid4())
            connection.execute("INSERT INTO orders VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", (
                order_id, session, str(customer.request_id), customer.model_dump_json(exclude={"request_id"}),
                json.dumps(cart["items"]), cart["subtotal"], cart["shipping"], cart["total"],
                "pending", datetime.now(timezone.utc).isoformat(), None,
            ))
            return order_data(connection.execute("SELECT * FROM orders WHERE id = ?", (order_id,)).fetchone())

    @api.get("/api/orders")
    def orders(session: str = Depends(session_id)):
        with connect() as connection:
            return [order_data(row) for row in connection.execute("SELECT * FROM orders WHERE session = ? ORDER BY created_at DESC", (session,))]

    @api.post("/api/orders/{order_id}/pay")
    def pay(order_id: str, payment: Payment, session: str = Depends(session_id)):
        with connect() as connection:
            connection.execute("BEGIN IMMEDIATE")
            order = connection.execute("SELECT * FROM orders WHERE id = ? AND session = ?", (order_id, session)).fetchone()
            if not order:
                raise HTTPException(404, "Order not found.")
            if order["status"] == "paid":
                return order_data(order)
            if payment.outcome == "declined":
                connection.execute("UPDATE orders SET status = 'payment_failed' WHERE id = ?", (order_id,))
            else:
                items = json.loads(order["items"])
                for item in items:
                    stock = connection.execute("SELECT stock FROM products WHERE id = ?", (item["id"],)).fetchone()
                    if not stock or stock["stock"] < item["quantity"]:
                        raise HTTPException(409, "An item sold out before payment. No payment was taken.")
                for item in items:
                    connection.execute("UPDATE products SET stock = stock - ? WHERE id = ?", (item["quantity"], item["id"]))
                    connection.execute("UPDATE cart SET quantity = MAX(0, quantity - ?) WHERE session = ? AND product_id = ?", (item["quantity"], session, item["id"]))
                connection.execute("DELETE FROM cart WHERE session = ? AND quantity = 0", (session,))
                connection.execute("UPDATE orders SET status = 'paid', payment_id = ? WHERE id = ?", ("demo_" + str(uuid4()), order_id))
            return order_data(connection.execute("SELECT * FROM orders WHERE id = ?", (order_id,)).fetchone())

    @api.get("/", include_in_schema=False)
    def index():
        return FileResponse(ROOT / "frontend" / "index.html")

    frontend = ROOT / "frontend"
    if frontend.exists():
        api.mount("/static", StaticFiles(directory=frontend), name="static")
    return api


app = create_app()