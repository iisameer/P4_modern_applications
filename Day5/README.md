# Django Employee API

A simple Django REST Framework API for managing employee data with GET and POST endpoints.

## Setup

1. **Create and activate virtual environment:**
```bash
python3 -m venv venv
source venv/bin/activate
```

2. **Install dependencies:**
```bash
pip install django djangorestframework
```

3. **Run the development server:**
```bash
python manage.py runserver
```

The server will be available at `http://localhost:8000`

## API Endpoints

### 1. Get All Employees
**Endpoint:** `GET /api/employees/`

**Response:**
```json
{
    "message": "All employees",
    "data": [
        {
            "id": 1,
            "name": "John Doe",
            "age": 30,
            "salary": 50000,
            "designation": "Senior Developer"
        },
        {
            "id": 2,
            "name": "Jane Smith",
            "age": 28,
            "salary": 45000,
            "designation": "Frontend Developer"
        }
    ]
}
```

### 2. Get Employee by ID
**Endpoint:** `GET /api/employees/<id>/`

**Response:**
```json
{
    "message": "Employee found",
    "data": {
        "id": 1,
        "name": "John Doe",
        "age": 30,
        "salary": 50000,
        "designation": "Senior Developer"
    }
}
```

### 3. Create New Employee
**Endpoint:** `POST /api/employees/`

**Request Body:**
```json
{
    "name": "Sarah Williams",
    "age": 32,
    "salary": 60000,
    "designation": "DevOps Engineer"
}
```

**Response:**
```json
{
    "message": "Employee created successfully",
    "data": {
        "id": 4,
        "name": "Sarah Williams",
        "age": 32,
        "salary": 60000,
        "designation": "DevOps Engineer"
    }
}
```

## Employee Data Structure

Each employee has the following fields:
- **id** (integer): Unique employee identifier
- **name** (string): Employee's full name
- **age** (integer): Employee's age
- **salary** (integer): Employee's salary
- **designation** (string): Employee's job title/designation

## Testing with cURL

**Get all employees:**
```bash
curl http://localhost:8000/api/employees/
```

**Get specific employee:**
```bash
curl http://localhost:8000/api/employees/1/
```

**Create new employee:**
```bash
curl -X POST http://localhost:8000/api/employees/ \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Employee",
    "age": 28,
    "salary": 45000,
    "designation": "Developer"
  }'
```

## Project Structure

```
employee_project/          # Main Django project
├── settings.py           # Project configuration
├── urls.py              # URL routing
└── wsgi.py

employees/               # Employee app
├── views.py            # API endpoints
├── urls.py             # App URL routing
└── ...

manage.py               # Django management script
venv/                   # Virtual environment
```

## Notes

- Employee data is stored in-memory using a Python list
- IDs are auto-generated starting from 4 (after initial 3 employees)
- The API requires JSON format for requests and responses
- All required fields (name, age, salary, designation) must be provided when creating an employee
