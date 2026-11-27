import json
import tempfile
import unittest
from pathlib import Path
from uuid import uuid4

from fastapi.testclient import TestClient

from backend.main import create_app


class StorefrontTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.client = TestClient(create_app(Path(self.directory.name) / "test.db"))
        self.headers = {"X-Session-ID": str(uuid4())}

    def tearDown(self):
        self.client.close()
        self.directory.cleanup()

    def add(self, quantity=1):
        return self.client.post("/api/cart/items", headers=self.headers, json={"product_id": "p01", "quantity": quantity})

    def checkout(self):
        return self.client.post("/api/orders", headers=self.headers, json={
            "name": "Sam Customer", "email": "sam@example.com", "address": "123 Main Street",
            "city": "Boston", "postal_code": "02110", "request_id": str(uuid4()),
        })

    def test_payment_retry_and_server_totals(self):
        self.assertEqual(self.add(2).json()["total"], 17800)
        order = self.checkout().json()
        endpoint = f"/api/orders/{order['id']}/pay"
        failed = self.client.post(endpoint, headers=self.headers, json={"outcome": "declined"}).json()
        self.assertEqual(failed["status"], "payment_failed")
        self.assertEqual(self.client.get("/api/cart", headers=self.headers).json()["count"], 2)
        paid = self.client.post(endpoint, headers=self.headers, json={"outcome": "approved"}).json()
        self.assertEqual(paid["status"], "paid")
        self.assertEqual(self.client.get("/api/cart", headers=self.headers).json()["count"], 0)
        again = self.client.post(endpoint, headers=self.headers, json={"outcome": "approved"}).json()
        self.assertEqual(again["payment_id"], paid["payment_id"])
        self.assertEqual(self.client.get("/api/products").json()[0]["stock"], 16)

    def test_cart_validation_and_isolation(self):
        self.assertEqual(self.add(20).status_code, 409)
        self.assertEqual(self.add(0).status_code, 422)
        self.assertEqual(self.add().json()["total"], 9700)
        other = {"X-Session-ID": str(uuid4())}
        self.assertEqual(self.client.get("/api/cart", headers=other).json()["count"], 0)
        self.assertEqual(self.client.patch("/api/cart/items/p01", headers=self.headers, json={"quantity": 0}).json()["count"], 0)
        self.assertEqual(self.checkout().status_code, 400)

    def test_ui_and_api_share_cookie_cart(self):
        self.add()
        api_cart = self.client.get("/api/cart")
        self.assertEqual(api_cart.status_code, 200)
        self.assertEqual(api_cart.json()["items"][0]["name"], "Everyday Headphones")
        self.assertEqual(api_cart.json()["count"], 1)
        self.client.post("/api/cart/items", json={"product_id": "p02", "quantity": 2})
        ui_cart = self.client.get("/api/cart", headers=self.headers).json()
        self.assertEqual(ui_cart["count"], 3)
        self.assertEqual({item["id"] for item in ui_cart["items"]}, {"p01", "p02"})
        self.client.patch("/api/cart/items/p01", json={"quantity": 0})
        self.assertEqual(self.client.get("/api/cart", headers=self.headers).json()["count"], 2)

    def test_browser_session_preserves_existing_api_cart(self):
        session = self.client.get("/api/session").json()["session_id"]
        self.client.post("/api/cart/items", json={"product_id": "p01", "quantity": 1})
        browser = self.client.get("/api/session", headers=self.headers).json()
        self.assertEqual(browser["session_id"], session)
        self.assertEqual(self.client.get("/api/cart", headers={"X-Session-ID": session}).json()["count"], 1)
        with TestClient(create_app(Path(self.directory.name) / "test.db")) as other:
            self.assertEqual(other.get("/api/cart").json()["count"], 0)
        self.assertEqual(self.client.get("/api/cart", headers={"X-Session-ID": "invalid"}).status_code, 400)

    def test_checkout_idempotency_and_private_orders(self):
        self.add()
        order = self.checkout()
        repeated = self.client.post("/api/orders", headers=self.headers, json=json.loads(order.request.content))
        self.assertEqual(repeated.json()["id"], order.json()["id"])
        other = {"X-Session-ID": str(uuid4())}
        self.assertEqual(self.client.get("/api/orders", headers=other).json(), [])
        self.assertEqual(self.client.post(f"/api/orders/{order.json()['id']}/pay", headers=other, json={"outcome": "approved"}).status_code, 404)

    def test_competing_orders_cannot_oversell(self):
        self.add(18)
        first = self.checkout().json()
        first_headers = self.headers.copy()
        self.headers = {"X-Session-ID": str(uuid4())}
        self.add()
        second = self.checkout().json()
        original = self.client.get("/api/products").json()[0]["stock"]
        self.assertEqual(self.client.post(f"/api/orders/{first['id']}/pay", headers=first_headers, json={"outcome": "approved"}).status_code, 200)
        self.assertEqual(self.client.post(f"/api/orders/{second['id']}/pay", headers=self.headers, json={"outcome": "approved"}).status_code, 409)
        self.assertEqual(original, 18)