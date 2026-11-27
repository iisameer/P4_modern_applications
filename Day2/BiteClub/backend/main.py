import json
import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal
from uuid import UUID, uuid4

from fastapi import Cookie, Depends, FastAPI, Header, HTTPException, Response
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from backend.catalog import DISHES, RESTAURANTS
from backend.chatbot import respond

ROOT = Path(__file__).resolve().parent.parent


def ensure_session(value, response):
    try:
        session = str(UUID(value)) if value else str(uuid4())
    except ValueError:
        raise HTTPException(400, "Invalid session identifier.")
    response.set_cookie("biteclub_session", session, httponly=True, samesite="lax", max_age=2592000)
    return session


def session_id(response: Response, x_session_id: str | None = Header(default=None), biteclub_session: str | None = Cookie(default=None)):
    return ensure_session(x_session_id or biteclub_session, response)


class AddDish(BaseModel):
    dish_id: str
    quantity: int = Field(default=1, ge=1, le=20)
    replace_cart: bool = False


class Quantity(BaseModel):
    quantity: int = Field(ge=0, le=20)


class Checkout(BaseModel):
    name: str = Field(min_length=2, max_length=100, pattern=r"\S")
    phone: str = Field(pattern=r"^[6-9]\d{9}$")
    address: str = Field(min_length=8, max_length=300, pattern=r"\S")
    payment: Literal["cod", "demo_approved", "demo_declined"] = "cod"
    request_id: UUID


class ChatTurn(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=1000, pattern=r"\S")
    history: list[ChatTurn] = Field(default_factory=list, max_length=10)


def create_app(database_path=None):
    database = Path(database_path or os.getenv("BITECLUB_DB", ROOT / "data" / "biteclub.db"))
    database.parent.mkdir(parents=True, exist_ok=True)

    @contextmanager
    def connect():
        connection = sqlite3.connect(database, timeout=15)
        connection.row_factory = sqlite3.Row
        try:
            with connection:
                yield connection
        finally:
            connection.close()

    with connect() as connection:
        connection.executescript("""
            CREATE TABLE IF NOT EXISTS restaurants (id TEXT PRIMARY KEY, data TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS dishes (id TEXT PRIMARY KEY, data TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS cart (session TEXT, dish_id TEXT, quantity INTEGER, PRIMARY KEY(session, dish_id));
            CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, session TEXT, request_id TEXT, data TEXT NOT NULL, UNIQUE(session, request_id));
        """)
        connection.executemany("INSERT OR IGNORE INTO restaurants VALUES (?, ?)", [(item["id"], json.dumps(item)) for item in RESTAURANTS])
        connection.executemany("INSERT OR IGNORE INTO dishes VALUES (?, ?)", [(item["id"], json.dumps(item)) for item in DISHES])
        connection.execute("UPDATE restaurants SET data = json_set(data, '$.image', ?) WHERE json_extract(data, '$.image') = ?", ("photo-1633945274405-b6c8069047b0", "photo-1563379091339-03246963d96c"))
        connection.execute("UPDATE dishes SET data = json_set(data, '$.image', ?) WHERE json_extract(data, '$.image') = ?", ("photo-1633945274405-b6c8069047b0", "photo-1563379091339-03246963d96c"))

    api = FastAPI(title="BiteClub Food Delivery API", version="1.0.0")

    def restaurant_data(connection, restaurant_id):
        row = connection.execute("SELECT data FROM restaurants WHERE id = ?", (restaurant_id,)).fetchone()
        if not row:
            raise HTTPException(404, "Restaurant not found.")
        return json.loads(row["data"])

    def cart_data(connection, session):
        items = [dict(json.loads(row["data"]), quantity=row["quantity"]) for row in connection.execute(
            "SELECT d.data, c.quantity FROM cart c JOIN dishes d ON d.id = c.dish_id WHERE c.session = ? ORDER BY d.id", (session,)
        )]
        subtotal = sum(item["price"] * item["quantity"] for item in items)
        delivery = 0 if not items or subtotal >= 50000 else 3500
        tax = (subtotal * 5 + 50) // 100
        return {"items": items, "restaurant": restaurant_data(connection, items[0]["restaurant_id"]) if items else None,
                "count": sum(item["quantity"] for item in items), "subtotal": subtotal, "delivery": delivery,
                "tax": tax, "total": subtotal + delivery + tax, "currency": "INR"}

    def order_data(row):
        order = json.loads(row["data"])
        elapsed = (datetime.now(timezone.utc) - datetime.fromisoformat(order["created_at"])).total_seconds()
        order["stage"] = min(int(elapsed // 120), 3)
        order["status"] = ["confirmed", "preparing", "on_the_way", "delivered"][order["stage"]]
        return order

    @api.get("/api/health")
    def health():
        return {"status": "ok", "payments": "demo"}

    @api.get("/api/session")
    def browser_session(response: Response, x_session_id: str | None = Header(default=None), biteclub_session: str | None = Cookie(default=None)):
        return {"session_id": ensure_session(biteclub_session or x_session_id, response)}

    @api.get("/api/restaurants")
    def restaurants():
        with connect() as connection:
            return [json.loads(row["data"]) for row in connection.execute("SELECT data FROM restaurants ORDER BY id")]

    @api.get("/api/restaurants/{restaurant_id}")
    def menu(restaurant_id: str):
        with connect() as connection:
            restaurant = restaurant_data(connection, restaurant_id)
            dishes = [json.loads(row["data"]) for row in connection.execute("SELECT data FROM dishes ORDER BY id")]
            return {"restaurant": restaurant, "dishes": [dish for dish in dishes if dish["restaurant_id"] == restaurant_id]}

    @api.get("/api/cart")
    def get_cart(session: str = Depends(session_id)):
        with connect() as connection:
            return cart_data(connection, session)

    @api.post("/api/cart/items")
    def add_dish(item: AddDish, session: str = Depends(session_id)):
        with connect() as connection:
            connection.execute("BEGIN IMMEDIATE")
            row = connection.execute("SELECT data FROM dishes WHERE id = ?", (item.dish_id,)).fetchone()
            if not row:
                raise HTTPException(404, "Dish not found.")
            dish = json.loads(row["data"])
            if not dish["available"]:
                raise HTTPException(409, "This dish is currently unavailable.")
            cart = cart_data(connection, session)
            if cart["restaurant"] and cart["restaurant"]["id"] != dish["restaurant_id"]:
                if not item.replace_cart:
                    raise HTTPException(409, {"code": "RESTAURANT_CONFLICT", "message": "Your bag contains food from another restaurant. Replace it to start a new order."})
                connection.execute("DELETE FROM cart WHERE session = ?", (session,))
            current = connection.execute("SELECT quantity FROM cart WHERE session = ? AND dish_id = ?", (session, item.dish_id)).fetchone()
            quantity = item.quantity + (current["quantity"] if current else 0)
            if quantity > 20:
                raise HTTPException(409, "You can order at most 20 of a dish.")
            connection.execute("INSERT OR REPLACE INTO cart VALUES (?, ?, ?)", (session, item.dish_id, quantity))
            return cart_data(connection, session)

    @api.patch("/api/cart/items/{dish_id}")
    def update_dish(dish_id: str, item: Quantity, session: str = Depends(session_id)):
        with connect() as connection:
            connection.execute("BEGIN IMMEDIATE")
            if not connection.execute("SELECT 1 FROM cart WHERE session = ? AND dish_id = ?", (session, dish_id)).fetchone():
                raise HTTPException(404, "Dish not in your bag.")
            if item.quantity:
                row = connection.execute("SELECT data FROM dishes WHERE id = ?", (dish_id,)).fetchone()
                if not json.loads(row["data"])["available"]:
                    raise HTTPException(409, "This dish is currently unavailable.")
                connection.execute("UPDATE cart SET quantity = ? WHERE session = ? AND dish_id = ?", (item.quantity, session, dish_id))
            else:
                connection.execute("DELETE FROM cart WHERE session = ? AND dish_id = ?", (session, dish_id))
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
                raise HTTPException(400, "Your bag is empty.")
            if any(not item["available"] for item in cart["items"]):
                raise HTTPException(409, "A dish is no longer available. Update your bag.")
            if customer.payment == "demo_declined":
                raise HTTPException(402, "Demo payment declined. Your bag is unchanged. Try another payment option.")
            order = dict(cart, id=str(uuid4()), created_at=datetime.now(timezone.utc).isoformat(),
                         customer=customer.model_dump(exclude={"request_id", "payment"}),
                         payment_method=customer.payment, payment_status="pay_on_delivery" if customer.payment == "cod" else "paid_demo")
            connection.execute("INSERT INTO orders VALUES (?, ?, ?, ?)", (order["id"], session, str(customer.request_id), json.dumps(order)))
            connection.execute("DELETE FROM cart WHERE session = ?", (session,))
            order.update(stage=0, status="confirmed")
            return order

    @api.get("/api/orders")
    def orders(session: str = Depends(session_id)):
        with connect() as connection:
            return [order_data(row) for row in connection.execute("SELECT * FROM orders WHERE session = ? ORDER BY rowid DESC", (session,))]

    @api.get("/api/orders/{order_id}")
    def get_order(order_id: str, session: str = Depends(session_id)):
        with connect() as connection:
            row = connection.execute("SELECT * FROM orders WHERE id = ? AND session = ?", (order_id, session)).fetchone()
            if not row:
                raise HTTPException(404, "Order not found.")
            return order_data(row)

    @api.get("/api/chat/status")
    def chat_status():
        return {"mode": "ai" if os.getenv("OPENAI_API_KEY") else "local"}

    @api.post("/api/chat")
    def chat(payload: ChatRequest, session: str = Depends(session_id)):
        with connect() as connection:
            catalog = [json.loads(row["data"]) for row in connection.execute("SELECT data FROM restaurants")]
            dishes = [json.loads(row["data"]) for row in connection.execute("SELECT data FROM dishes")]
            cart = cart_data(connection, session)
            latest = connection.execute("SELECT * FROM orders WHERE session = ? ORDER BY rowid DESC LIMIT 1", (session,)).fetchone()
            order = order_data(latest) if latest else None
            context = {"restaurants": catalog, "dishes": dishes,
                       "cart": {"items": [{"id": item["id"], "name": item["name"], "quantity": item["quantity"]} for item in cart["items"]], "count": cart["count"], "total": cart["total"]},
                       "latest_order": {"id": order["id"], "restaurant": order["restaurant"]["name"], "status": order["status"], "total": order["total"]} if order else None}
        return respond(payload.message, [turn.model_dump() for turn in payload.history], context)

    @api.get("/", include_in_schema=False)
    def index():
        return FileResponse(ROOT / "frontend" / "index.html")

    frontend = ROOT / "frontend"
    if frontend.exists():
        api.mount("/static", StaticFiles(directory=frontend), name="static")
    return api


app = create_app()