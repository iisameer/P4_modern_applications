# NetPulse: Capstone Hands-on 2

A standalone Hands-on 2 implementation of the NetPulse Python backend. It uses
an in-memory repository, a `DeviceRepository` protocol, domain exceptions,
collection-based summaries, and an asynchronous simulated probe. It does not
use a database or make real network calls.

## Run

From this directory:

```bash
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8002
```

Open `http://127.0.0.1:8002/docs` for Swagger UI.

## Verify

```bash
python -m pytest -q
python -m examples.async_probe_demo
```

Device registration, status changes, and alerts are held in memory. Restarting
the application resets them; that is expected for this lab. The probe is a safe
simulation only and never changes status or creates alerts.

## API

- `GET /health`
- `POST /devices`
- `GET /devices`
- `GET /devices/{device_id}`
- `PATCH /devices/{device_id}/status`
- `GET /alerts`
- `GET /devices/summary`
- `GET /devices/{device_id}/probe`