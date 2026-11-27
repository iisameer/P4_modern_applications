# NetPulse: Capstone Hands-on 4

This separate copy extends the Hands-on 3 SQLite app with structured JSON logs,
request correlation, safe error events, and sensitive-field redaction. Its
`netpulse.db` is copied from Hands-on 3 so the original project and database stay
untouched.

## Run

Install dependencies and start the API from this directory:

```bash
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8001
```

Open `http://127.0.0.1:8001/docs`. The Hands-on 3 server can remain available on
port 8000. `netpulse.db` and Python cache files are ignored by Git.

## Verify

```bash
python -m pytest -q
```

The tests use temporary SQLite files and do not modify this folder's persistent
database. The API routes, response bodies, SQLite transaction boundary, and
offline-alert behavior remain unchanged.

## Request tracing

Every request gets one `X-Request-ID`. Safe client values containing 1-64
letters, digits, underscores, or hyphens are echoed; unsafe or missing values
are replaced with a generated UUID hex value. The same ID is bound to the
structlog context and returned in the response header.

`request_id` identifies a single HTTP request; `device_id` identifies a stored
device. Route and service events use the request ID from context rather than
passing it through function parameters. `INFO` records describe successful
operations and completion, `WARNING` records describe handled 404/409 domain
errors, and unexpected failures produce `ERROR` records with an exception type
and stack frames.

Events are one JSON object per line with `event`, `level`, and ISO `timestamp`
fields. `request_completed` also includes method, route path, HTTP status, and
duration in milliseconds. Uvicorn startup/access output remains in its normal
plain-text format. Sensitive top-level keys named password, token, api_key,
authorization, or secret are replaced with `***`; this is only a last-resort
safety net. Do not log request bodies, personal information, credentials, or
nested sensitive structures.

The database-backed routes use synchronous SQLAlchemy sessions and synchronous
FastAPI handlers, keeping blocking database operations off the async event
loop. The simulated probe remains async.