# Employee Management System

React (Vite + Axios) frontend → FastAPI backend → MySQL database.

```
employee_management/
├── backend/    FastAPI + SQLAlchemy + PyMySQL
└── frontend/   React + Axios + React Router
```

## Backend

```bash
cd backend
python3 -m venv venv && venv/bin/pip install -r requirements.txt
cp .env.example .env        # set DATABASE_URL to your MySQL user/password/database
venv/bin/uvicorn app.main:app --reload --port 8000
```

The `employees` table is created automatically on startup. API docs: http://localhost:8000/docs

| Method | Endpoint           | Purpose              |
|--------|--------------------|----------------------|
| POST   | /employees         | Add employee         |
| GET    | /employees         | Get all employees    |
| GET    | /employees/{id}    | Get employee by ID   |
| PUT    | /employees/{id}    | Update employee      |
| DELETE | /employees/{id}    | Delete employee      |
| DELETE | /employees         | Delete all employees |

## Frontend

```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

The backend URL is configured in `frontend/src/api/config.js` (override with `VITE_API_BASE_URL` in `frontend/.env`).
