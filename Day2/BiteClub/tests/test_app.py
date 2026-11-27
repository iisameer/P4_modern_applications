import tempfile
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch
from uuid import uuid4

from fastapi.testclient import TestClient

from backend.main import create_app


class FoodDeliveryTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.database = Path(self.directory.name) / "test.db"
        self.client = TestClient(create_app(self.database))
        self.headers = {"X-Session-ID": str(uuid4())}

    def tearDown(self):
        self.client.close()
        self.directory.cleanup()

    def add(self, dish="d1", **extra):
        return self.client.post("/api/cart/items", headers=self.headers, json={"dish_id": dish, **extra})

    def customer(self, **extra):
        return {"name": "Alex Demo", "phone": "9876543210", "address": "123 Demo Road, Bengaluru", "request_id": str(uuid4()), **extra}

    def test_single_restaurant_and_cookie_sync(self):
        self.assertEqual(self.add().status_code, 200)
        self.assertEqual(self.client.get("/api/cart").json()["items"][0]["name"], "Classic Smash Burger")
        self.assertEqual(self.add("d4").status_code, 409)
        self.assertEqual(self.add("d4", replace_cart=True).json()["restaurant"]["id"], "r2")
        self.assertEqual(self.client.patch("/api/cart/items/d4", json={"quantity": 2}).json()["count"], 2)
        self.assertEqual(self.client.get("/api/cart", headers=self.headers).json()["count"], 2)

    def test_totals_decline_and_idempotent_checkout(self):
        cart = self.add().json()
        self.assertEqual(cart["total"], 29645)
        customer = self.customer(payment="demo_declined")
        self.assertEqual(self.client.post("/api/orders", headers=self.headers, json=customer).status_code, 402)
        self.assertEqual(self.client.get("/api/cart").json()["count"], 1)
        customer["payment"] = "demo_approved"
        order = self.client.post("/api/orders", headers=self.headers, json=customer).json()
        self.assertEqual(order["payment_status"], "paid_demo")
        self.assertEqual(order["total"], 29645)
        repeated = self.client.post("/api/orders", headers=self.headers, json=customer).json()
        self.assertEqual(repeated["id"], order["id"])
        self.assertEqual(self.client.get("/api/cart").json()["count"], 0)

    def test_empty_cart_validation_and_private_orders(self):
        self.assertEqual(self.client.post("/api/orders", headers=self.headers, json=self.customer()).status_code, 400)
        self.assertEqual(self.add(quantity=0).status_code, 422)
        self.add()
        self.assertEqual(self.client.post("/api/orders", headers=self.headers, json=self.customer(phone="bad")).status_code, 422)
        order = self.client.post("/api/orders", headers=self.headers, json=self.customer()).json()
        self.assertEqual(order["payment_status"], "pay_on_delivery")
        other = {"X-Session-ID": str(uuid4())}
        self.assertEqual(self.client.get("/api/orders", headers=other).json(), [])
        self.assertEqual(self.client.get(f"/api/orders/{order['id']}", headers=other).status_code, 404)

    def test_restaurant_menu_and_cart_persistence(self):
        self.assertEqual(len(self.client.get("/api/restaurants").json()), 6)
        self.assertEqual(len(self.client.get("/api/restaurants/r1").json()["dishes"]), 3)
        self.assertEqual(self.client.get("/api/restaurants/missing").status_code, 404)
        self.add(quantity=3)
        with TestClient(create_app(self.database)) as second:
            self.assertEqual(second.get("/api/cart", headers=self.headers).json()["count"], 3)
            self.assertEqual(second.get("/api/cart", headers={"X-Session-ID": str(uuid4())}).json()["count"], 0)

    @patch.dict("os.environ", {"OPENAI_API_KEY": ""})
    def test_local_chat_menu_budget_and_cart_grounding(self):
        reply = self.client.post("/api/chat", headers=self.headers, json={"message": "vegetarian pizza under 350"}).json()
        self.assertEqual(reply["mode"], "local")
        self.assertTrue(reply["recommendations"])
        self.assertTrue(all(item["veg"] and item["price"] <= 35000 and item["restaurant_id"] == "r2" for item in reply["recommendations"]))
        self.add()
        reply = self.client.post("/api/chat", headers=self.headers, json={"message": "What is my cart total?"}).json()
        self.assertIn("296.45", reply["reply"])
        self.assertIn("Classic Smash Burger", reply["reply"])
        allergy = self.client.post("/api/chat", headers=self.headers, json={"message": "I have a nut allergy"}).json()
        self.assertEqual(allergy["recommendations"], [])
        self.assertIn("can't verify", allergy["reply"])
        self.assertEqual(self.client.post("/api/chat", json={"message": " "}).status_code, 422)

    @patch.dict("os.environ", {"OPENAI_API_KEY": ""})
    def test_chat_order_actions_use_validated_cart_routes(self):
        reply = self.client.post("/api/chat", headers=self.headers, json={"message": "order 2 margherita pizzas"}).json()
        self.assertEqual(reply["action"], {"type": "add_item", "dish_id": "d4", "quantity": 2})
        self.assertEqual(self.client.get("/api/cart").json()["count"], 0)
        action = reply["action"]
        self.assertEqual(self.add(action["dish_id"], quantity=action["quantity"]).json()["count"], 2)
        reply = self.client.post("/api/chat", headers=self.headers, json={"message": "set margherita pizza quantity to 3"}).json()
        self.assertEqual(reply["action"]["type"], "set_quantity")
        self.assertEqual(reply["action"]["quantity"], 3)
        reply = self.client.post("/api/chat", headers=self.headers, json={"message": "remove margherita pizza"}).json()
        self.assertEqual(reply["action"]["quantity"], 0)
        invalid = self.client.post("/api/chat", headers=self.headers, json={"message": "order 50 margherita pizzas"}).json()
        self.assertNotIn("action", invalid)

    @patch.dict("os.environ", {"OPENAI_API_KEY": ""})
    def test_chat_checkout_requires_final_order_confirmation(self):
        reply = self.client.post("/api/chat", headers=self.headers, json={"message": "checkout"}).json()
        self.assertNotIn("action", reply)
        self.add()
        reply = self.client.post("/api/chat", headers=self.headers, json={"message": "place my order"}).json()
        self.assertEqual(reply["action"], {"type": "checkout"})
        self.assertEqual(self.client.get("/api/orders", headers=self.headers).json(), [])
        self.assertEqual(self.client.get("/api/cart", headers=self.headers).json()["count"], 1)

    @patch.dict("os.environ", {"OPENAI_API_KEY": "test-not-a-real-key"})
    @patch("backend.chatbot.OpenAI")
    def test_ai_provider_context_excludes_customer_details(self, provider):
        self.add()
        self.client.post("/api/orders", headers=self.headers, json=self.customer())
        client = provider.return_value.__enter__.return_value
        client.chat.completions.create.return_value = MagicMock(choices=[MagicMock(message=MagicMock(content="Your demo order is confirmed."))])
        reply = self.client.post("/api/chat", headers=self.headers, json={"message": "Track my order"}).json()
        self.assertEqual(reply["mode"], "ai")
        system = client.chat.completions.create.call_args.kwargs["messages"][0]["content"]
        self.assertNotIn("9876543210", system)
        self.assertNotIn("123 Demo Road", system)
        client.chat.completions.create.side_effect = ValueError("Empty AI reply")
        fallback = self.client.post("/api/chat", headers=self.headers, json={"message": "pizza"}).json()
        self.assertEqual(fallback["mode"], "local")
        self.assertIn("notice", fallback)