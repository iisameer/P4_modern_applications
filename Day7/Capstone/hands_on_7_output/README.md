# NetPulse Hands-on 7

This folder contains the incremental NetPulse application with advanced SQLite analytics:

- Read-only `GET /analytics/devices` endpoint
- SQLAlchemy aggregation and alert join/HAVING/latest-alert queries
- Device and alert analytics panels in React
- Demo alert seed and cleanup scripts
- Database backup before demo-alert writes

## Run

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8002
```

In a second terminal:

```bash
npm install --prefix frontend
npm run dev --prefix frontend -- --port 5175
```

- API: http://127.0.0.1:8002
- Swagger: http://127.0.0.1:8002/docs
- Dashboard: http://localhost:5175
- Analytics: http://127.0.0.1:8002/analytics/devices

## Demo alerts

The seed creates a backup and only inserts alerts whose alert IDs start with `DEMO-`.

```bash
.venv/bin/python scripts/seed_demo_alerts.py
.venv/bin/python scripts/seed_demo_alerts.py
.venv/bin/python scripts/cleanup_demo_alerts.py
```

The repeated run should report `inserted=0, skipped=4`. The backup is
`netpulse.db.before-hands-on-7.backup`.

## Validation

```bash
.venv/bin/python -m pytest -q
npm run build --prefix frontend
```

The source archive excludes `.venv`, `node_modules`, `dist`, SQLite database
files, and environment/secrets files.
