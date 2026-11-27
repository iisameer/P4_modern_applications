# BiteClub

A Zomato-inspired food-ordering application in a separate project. It uses original branding, a FastAPI backend, SQLite persistence, a responsive HTML/CSS/JavaScript UI, and a food chat assistant.

## Run

From this directory:

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m uvicorn backend.main:app --host 127.0.0.1 --port 8020
```

Store: http://localhost:8020

API documentation: http://localhost:8020/docs

Tests: `.venv/bin/python -m unittest discover -s tests -v`

## Ordering

- Six restaurants with 18 dishes, cuisine filters, dish search, vegetarian filters, saved restaurants, and delivery/rating sorting.
- One restaurant per bag, quantity updates, explicit confirmation before replacing another restaurant's dishes.
- Server-calculated INR prices stored in paise. Delivery costs INR 35, or is free at a food subtotal of INR 500. GST is 5% of the food subtotal.
- Cash-on-delivery and approved/declined demo card payments. Declines preserve the bag; retries use a request UUID to avoid duplicate orders.
- Persistent orders and simulated tracking, advancing from confirmed to delivered every two minutes.
- The UI and API docs share a cookie-backed cart; API edits appear in the UI within two seconds. Use the same hostname for both.

## Chat Assistant

The chat panel supports cuisine and vegetarian recommendations, per-dish budgets, delivery/payment questions, cart totals, current order status, and ordering without leaving the conversation. Recommendations have add-to-bag buttons as well as menu links.

Examples: `order 2 margherita pizzas`, `set margherita pizza quantity to 3`, `remove margherita pizza`, and `checkout`. Named-dish commands are resolved against the catalog; ambiguous recommendations require choosing a dish. Switching restaurants requires an explicit replace-bag confirmation.

Chat checkout shows the actual meal and server-calculated totals, then collects name, phone, address, and a demo payment option in a dedicated form. An order is placed only by pressing **Confirm demo order**. Declined payments preserve the bag and allow retry; changed carts require reviewing the new totals and confirming again. Delivery form data is not added to chat history or sent to the AI provider.

Without `OPENAI_API_KEY`, the panel is explicitly labeled **Local guide / rule-based**. It is not a generative AI model. Local examples: `vegetarian pizza under 350`, `What is my cart total?`, and `Track my order`.

For real AI replies, configure `OPENAI_API_KEY` privately in the server terminal/environment and restart the backend. Do not put the key in frontend files or commit it. `OPENAI_MODEL` optionally selects the model; the default is `gpt-4o-mini`. The OpenAI SDK uses a 20-second timeout; provider errors fall back to the labeled local guide. Provider usage may incur charges.

AI context contains the catalog, cart items/totals, and the current session's latest order ID/status. Customer names, phone numbers, and addresses are excluded from generated context. Chat messages themselves are sent to the provider in AI mode, so do not type secrets or personal details. Catalog-validated chat actions reuse the cart API; final checkout uses the existing order API with an idempotency UUID. Generated AI text cannot execute arbitrary commands or charge payments. Allergens and cross-contact must be confirmed directly with restaurants.

## Structure

- `backend/catalog.py`: Restaurant and dish seed data.
- `backend/main.py`: REST API, sessions, persistence, checkout, and static serving.
- `backend/chatbot.py`: Grounded AI provider integration and local fallback.
- `frontend/`: Restaurant discovery, menus, shopping bag, checkout, tracking, and chat UI.
- `tests/test_app.py`: Ordering, session isolation, chat, provider, and privacy tests.
- `data/biteclub.db`: Automatically created persistent SQLite database. Set `BITECLUB_DB` to change its location.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/session` | Browser session ID |
| GET | `/api/restaurants` | Restaurant catalog |
| GET | `/api/restaurants/{id}` | Restaurant and dishes |
| GET | `/api/cart` | Bag with prices and totals |
| POST | `/api/cart/items` | Add `dish_id`, `quantity`, optional `replace_cart` |
| PATCH | `/api/cart/items/{id}` | Set `quantity`; zero removes |
| POST | `/api/orders` | Checkout with customer fields, payment option, request UUID |
| GET | `/api/orders` | Session order history |
| GET | `/api/orders/{id}` | Order and simulated tracking |
| GET | `/api/chat/status` | AI/local mode |
| POST | `/api/chat` | `message` and optional `history` |
| GET | `/api/health` | Health check |

External clients can set an `X-Session-ID` UUID obtained from the browser's `/api/session` response. Browser requests use an HTTP-only cookie by default. Sessions are isolated; this is demo session identification, not production authentication.

## Demo Limitations

No actual food delivery, live restaurant integration, real payment processing, email, or SMS is provided. Restaurant data, delivery estimates, and tracking are sample data. Production requires user authentication, secure deployment, CSRF protection for cookie-backed mutations, rate limiting (especially chat), verified payment-provider webhooks, live restaurant/dispatch integrations, and privacy controls.

Restaurant and cuisine photos use Unsplash. Google Fonts and Lucide icons are loaded from external CDNs and require internet access. Menu images show representative cuisine rather than photos of individual dishes.