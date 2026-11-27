# FORM Storefront

A separate full-stack storefront with a FastAPI backend, SQLite persistence, and a responsive HTML/CSS/JavaScript frontend.

## Run

From this directory:

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m uvicorn backend.main:app --host 127.0.0.1 --port 8010
```

Open http://localhost:8010. Interactive API documentation is at http://localhost:8010/docs.

## Features

- Searchable product catalog, category filters, and price sorting.
- Persistent shopping bags with quantity updates and item removal.
- Delivery details and server-calculated checkout totals in USD cents.
- Simulated approved/declined payments, safe payment retries, and order history.
- Stock checks and transactional payment processing to prevent overselling.
- Free delivery at $100; otherwise $8. Catalog prices are tax-inclusive demo prices.

## Project Layout

- `backend/main.py`: REST API, request validation, SQLite transactions, and static UI serving.
- `frontend/`: Responsive UI, product imagery, shopping bag, checkout, and order history.
- `tests/test_storefront.py`: Focused API regression tests.
- `data/store.db`: Automatically created local database, retained across server restarts.

Run tests with `.venv/bin/python -m unittest discover -s tests -v`.
Set `STOREFRONT_DB` to use a different SQLite database file.

## API

The UI and API docs share the current shopping session using an HTTP-only browser cookie. Open the store and `/docs` using the same hostname (for example, both at `localhost:8010`). The UI preserves its existing session and automatically refreshes the bag every two seconds while the page is visible, and when you return to the tab.

External API clients can supply an `X-Session-ID` UUID header to access the same cart. Get your browser's session ID from `GET /api/session` and use it as that header in curl or Postman. Without a header, cart and order routes use the browser cookie; a new session is created when neither exists. Different sessions remain isolated.

To verify both directions: add a product in the UI, then execute `GET /api/cart` in `/docs` without a session header. Its `items` include that product's details and quantity. Execute `POST /api/cart/items` with `{"product_id":"p02","quantity":1}`; the UI bag updates automatically. `PATCH /api/cart/items/p02` with `{"quantity":0}` removes it from both.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/session` | Current browser session ID for external API clients |
| GET | `/api/products` | Product catalog and stock |
| GET | `/api/cart` | Shopping bag and totals |
| POST | `/api/cart/items` | Add product and quantity |
| PATCH | `/api/cart/items/{product_id}` | Set quantity; zero removes item |
| POST | `/api/orders` | Create pending order from the bag |
| GET | `/api/orders` | Current session's orders |
| POST | `/api/orders/{order_id}/pay` | Demo payment: `approved` or `declined` |
| GET | `/api/health` | Health check |

Order creation accepts `name`, `email`, `address`, `city`, `postal_code`, and a UUID `request_id` for retry deduplication. Payment requests accept `{"outcome":"approved"}` or `{"outcome":"declined"}`. Only an approved payment reduces stock and removes purchased quantities from the bag.

## Demo Limitations

This application does not charge real money, send email, or ship products. Never enter real card details. Production payments require a payment provider's hosted checkout and verified webhooks, not a client-supplied payment result. Session UUIDs are demo identifiers, not user authentication; production also requires authenticated accounts, secure cookies, authorization, rate limits, and deployment hardening.

Product photos are served from Unsplash. Fonts and Lucide icons use external CDNs, so those visual assets require internet access.