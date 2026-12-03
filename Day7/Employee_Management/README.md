# Employee Management System

A beginner-friendly, read-only employee directory using FastAPI, MySQL, React,
Vite, Axios, and React Router. There are no add, edit, update, or delete
features. The application exposes two employee GET endpoints.

## 1. Prerequisites

Install Python 3.10 or newer (including `venv` and `pip`), MySQL Server and its
command-line client, and Node.js 20.19+ or 22.12+ with npm. Make sure the MySQL
server is running. On Ubuntu with systemd, for example:

```bash
sudo -A systemctl start mysql
```

Run the following commands from the project root (the folder containing this
README). Open separate terminals where indicated.

## 2. Create and seed the database

Run the SQL file **once**, using a MySQL administrator account:

```bash
mysql -u root -p < backend/database.sql
```

Enter the MySQL administrator password when prompted. If your installation
uses Ubuntu's socket authentication instead, use
`sudo -A mysql < backend/database.sql`. The file creates the
`employee_management` database and `employees` table, then inserts 10 sample
records with IDs 1 through 10. Run it on a fresh database: existing rows with
those IDs cause an error rather than being overwritten.

Create a separate read-only MySQL user. Open an administrator shell with
`mysql -u root -p` (or `sudo -A mysql` for socket authentication) and run:

```sql
CREATE USER 'employee_reader'@'localhost' IDENTIFIED BY 'choose-a-strong-password';
GRANT SELECT ON employee_management.employees TO 'employee_reader'@'localhost';
EXIT;
```

Replace the example password with your own. If the account already exists, use
an appropriate existing account or have your database administrator create one
and grant it `SELECT` on the table.

## 3. Configure and run the backend

Create an isolated Python environment and install the dependencies:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements.txt
```

Copy the example configuration:

```bash
cp backend/.env.example backend/.env
```

Open `backend/.env` and set `DB_PASSWORD` to the password for your MySQL user.
The defaults use MySQL at `127.0.0.1:3306`, the `employee_reader` user, and the
`employee_management` database. Change the other values if your MySQL setup is
different. The `.env` file is ignored by Git; do not share or commit it.

In the same terminal, start FastAPI:

```bash
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

Keep this terminal open. Stop the server with Ctrl+C.

## 4. Verify the backend in Swagger before starting the frontend

1. Open <http://127.0.0.1:8000/docs>.
2. Expand **GET /employees**, click **Try it out**, then **Execute**. Confirm
   the response is HTTP 200 and contains 10 employees.
3. Expand **GET /employees/{employee_id}**, click **Try it out**, enter `1`,
   then click **Execute**. Confirm the response is HTTP 200 and contains the
   employee with ID 1.
4. Optionally try ID `999`: the response should be HTTP 404. A database
   connection problem produces HTTP 503; check MySQL and `backend/.env`.

The salary is returned as a decimal string (for example `"55000.00"`) to
preserve its precision. Swagger is automatically provided by FastAPI.

## 5. Configure and run the frontend

Open another terminal in the project root:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

`frontend/.env` sets `VITE_API_URL` to `http://127.0.0.1:8000`. Change it only
if the backend is served at a different URL, and restart Vite after changing
it. Do not put secrets in Vite environment variables: they are visible to the
browser.

Open <http://127.0.0.1:5173>, then click **Display Employees**. The page shows
the records in a table, a loading message while the request is pending, or an
error message if the API is unavailable. Stop Vite with Ctrl+C. To check a
production build, run `npm run build` in the `frontend` folder.

The backend allows browser GET requests from `http://127.0.0.1:5173` and
`http://localhost:5173`. If you change the frontend origin, update the CORS
origins in `backend/main.py` as well. This configuration is for local
development, not a public deployment.

## File guide

| File | Purpose |
| --- | --- |
| `.gitignore` | Keeps local environments, dependencies, and build output out of Git. |
| `backend/requirements.txt` | Lists the Python packages to install. |
| `backend/.env.example` | Shows the MySQL connection settings to copy into `backend/.env`. |
| `backend/database.sql` | Creates the database and employee table and inserts the 10 examples. |
| `backend/main.py` | Configures CORS, connects to MySQL, and defines the two read-only API endpoints. |
| `frontend/package.json` | Lists frontend dependencies and Vite commands. |
| `frontend/package-lock.json` | Records the installed dependency versions. |
| `frontend/.env.example` | Shows the API URL to copy into `frontend/.env`. |
| `frontend/vite.config.js` | Enables React support in Vite. |
| `frontend/index.html` | Provides the page and the root element for React. |
| `frontend/src/main.jsx` | Starts React, loads CSS, and enables browser routing. |
| `frontend/src/App.jsx` | Maps URLs to the home and employees pages. |
| `frontend/src/Home.jsx` | Shows the heading and navigation button. |
| `frontend/src/DisplayEmployees.jsx` | Uses Axios GET, handles loading and errors, and renders the table. |
| `frontend/src/style.css` | Provides the basic responsive styling. |
