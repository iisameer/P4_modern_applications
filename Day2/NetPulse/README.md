# NetPulse

A modular, in-memory device-monitoring API. It does not ping devices or use a database; data is cleared when the process restarts.

## Run

From the project root:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Open http://127.0.0.1:8000/docs for Swagger UI. Run tests with `python -m pytest -q`.

## Swagger walkthrough

1. POST `/devices` with the supplied example for `RTR-101` (201).
2. PATCH `/devices/RTR-101/status` with `{"status": "offline"}` twice (200 each time).
3. GET `/alerts` and confirm there is exactly one alert. Re-registering the same device returns 409.

Restart the server for a clean walkthrough, since data is stored in memory.

## Architecture

Routes validate HTTP requests and translate errors; the service applies business rules; the repository owns device and alert storage; the event handler records offline alerts. These modules run as one deployable modular monolith. A future database repository can implement the same methods without changing the service rules. FastAPI generates `/openapi.json` from the routes and Pydantic models, and Swagger UI uses that schema.