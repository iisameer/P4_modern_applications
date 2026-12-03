# NetPulse Hands-on 6

This folder contains the incremental NetPulse application with:

- FastAPI SQLite device registration
- React Add Device form
- Backend search and combined filters
- React search, status and device-type controls
- Full-inventory summary cards

## Run

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8001
```

In a second terminal:

```bash
npm install --prefix frontend
npm run dev --prefix frontend -- --port 5174
```

Open `http://localhost:5174`. Swagger is available at `http://127.0.0.1:8001/docs`.

## Validation

```bash
.venv/bin/python -m pytest tests/ -q
npm run build --prefix frontend
```
