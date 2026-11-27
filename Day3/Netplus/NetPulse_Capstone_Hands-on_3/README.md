# NetPulse: Capstone Hands-on 3

SQLite persistence for the NetPulse FastAPI exercise. This is a separate, runnable
solution because the Hands-on 2 project folder was not present alongside the brief.
The public routes and business rules follow the Hands-on 3 requirements.

## Run

From this directory, create/activate a virtual environment if desired, then run:

```bash
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

Open `http://127.0.0.1:8000/docs`. SQLite stores data in `netpulse.db` in the
current project directory. The database and Python cache files are ignored by Git.

## Verify

```bash
python -m pytest -q
python -m examples.sqlite_crud_demo
```

Tests and the CRUD demonstration use temporary databases. See
[`EXPECTED_OUTPUT.md`](EXPECTED_OUTPUT.md) for the walkthrough response summary.

## Python runtime note

Uvicorn is the ASGI server and FastAPI is the ASGI application. ASGI supports
asynchronous endpoints, such as the simulated probe route. The database-backed
routes are synchronous `def` handlers because this exercise uses synchronous
SQLAlchemy sessions; this keeps blocking database work off the async event loop.
The older WSGI interface is synchronous and does not provide ASGI's native async
request handling.

## Assumption

The Hands-on 2 source was not included, so the existing `AlertResponse` schema
could not be inspected. This solution uses `device_id`, `message`, and
`timestamp` for its alert response, as specified by the Hands-on 3 persistence
requirements.