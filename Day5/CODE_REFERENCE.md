# Code Reference - Django Employee API

## 🔍 Core Implementation Files

### 1. employees/views.py - API Endpoints

```python
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

# In-memory list to store employees
employees_data = [
    {
        "id": 1,
        "name": "John Doe",
        "age": 30,
        "salary": 50000,
        "designation": "Senior Developer"
    },
    # ... more employees
]

@api_view(['GET', 'POST'])
def employee_list(request):
    """GET: Retrieve all employees | POST: Create a new employee"""
    if request.method == 'GET':
        return Response({
            "message": "All employees",
            "data": employees_data
        }, status=status.HTTP_200_OK)
    
    elif request.method == 'POST':
        # Validate required fields
        required_fields = ['name', 'age', 'salary', 'designation']
        for field in required_fields:
            if field not in request.data:
                return Response({
                    "error": f"Missing required field: {field}"
                }, status=status.HTTP_400_BAD_REQUEST)
        
        # Create new employee
        new_employee = {
            "id": next_id,
            "name": request.data.get('name'),
            "age": request.data.get('age'),
            "salary": request.data.get('salary'),
            "designation": request.data.get('designation')
        }
        
        employees_data.append(new_employee)
        return Response({
            "message": "Employee created successfully",
            "data": new_employee
        }, status=status.HTTP_201_CREATED)

@api_view(['GET'])
def employee_detail(request, emp_id):
    """GET: Retrieve a specific employee by ID"""
    for employee in employees_data:
        if employee['id'] == emp_id:
            return Response({
                "message": "Employee found",
                "data": employee
            }, status=status.HTTP_200_OK)
    
    return Response({
        "error": "Employee not found"
    }, status=status.HTTP_404_NOT_FOUND)
```

---

### 2. employees/urls.py - URL Routing

```python
from django.urls import path
from . import views

urlpatterns = [
    path('employees/', views.employee_list, name='employee-list'),
    path('employees/<int:emp_id>/', views.employee_detail, name='employee-detail'),
]
```

---

### 3. employee_project/urls.py - Main URL Configuration

```python
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('employees.urls')),
]
```

---

### 4. employee_project/settings.py - Configuration

**Changes made:**
```python
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',      # ← Added
    'employees',           # ← Added
]
```

---

## 📡 API Response Examples

### GET /api/employees/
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
        }
    ]
}
```

### POST /api/employees/
**Request:**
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

### GET /api/employees/1/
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

---

## 🔧 Key Design Decisions

### 1. In-Memory Storage
- Uses Python list instead of database
- Faster for simple cases
- Data lost on server restart
- Perfect for development/learning

### 2. Auto-Incrementing IDs
```python
next_id = 4  # Starts from 4 (after 3 initial employees)

# When creating:
new_employee["id"] = next_id
next_id += 1
```

### 3. Input Validation
```python
required_fields = ['name', 'age', 'salary', 'designation']
for field in required_fields:
    if field not in request.data:
        return error_response
```

### 4. HTTP Status Codes
- **200 OK** - GET successful
- **201 Created** - POST successful
- **400 Bad Request** - Missing/invalid fields
- **404 Not Found** - Employee not found

---

## 🚀 URL Patterns

| Pattern | Method | Handler | Purpose |
|---------|--------|---------|---------|
| `/api/employees/` | GET | `employee_list` | Get all employees |
| `/api/employees/` | POST | `employee_list` | Create employee |
| `/api/employees/<id>/` | GET | `employee_detail` | Get one employee |

---

## 📊 Data Model

```python
class Employee:
    id: int              # Auto-generated, unique
    name: str            # Required, any string
    age: int             # Required, positive integer
    salary: int          # Required, positive integer
    designation: str     # Required, any string
```

---

## 🔄 Request/Response Flow

```
Client Request
    ↓
URL Router (/api/employees/)
    ↓
Views Handler (employee_list / employee_detail)
    ↓
Validation Check
    ↓
Data Processing
    ↓
Response Formatting (JSON)
    ↓
HTTP Response
```

---

## 🛡️ Error Handling

```python
# Missing field validation
if field not in request.data:
    return Response(
        {"error": f"Missing required field: {field}"},
        status=status.HTTP_400_BAD_REQUEST
    )

# Not found handling
if not found:
    return Response(
        {"error": "Employee not found"},
        status=status.HTTP_404_NOT_FOUND
    )
```

---

## 🔌 Decorators Used

### @api_view()
Marks a function-based view to handle specific HTTP methods

```python
@api_view(['GET', 'POST'])  # Accepts GET and POST
def employee_list(request):
    if request.method == 'GET':
        # Handle GET
    elif request.method == 'POST':
        # Handle POST
```

---

## 📦 Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| Django | 6.1.3 | Web framework |
| Django REST Framework | Latest | REST API tools |
| Python | 3.12.3 | Language |

---

## 💾 File Structure

```
employees/
├── views.py          ← API endpoints (100 lines)
├── urls.py           ← URL routing (10 lines)
├── models.py         ← (empty - using list)
├── admin.py          ← Django admin
├── apps.py           ← App config
└── migrations/       ← Database migrations (empty)

employee_project/
├── settings.py       ← Configuration (modified)
├── urls.py           ← Main URLs (modified)
├── wsgi.py           ← WSGI config
└── asgi.py           ← ASGI config
```

---

## 🎯 Important Code Patterns

### Pattern 1: List Comprehension
```python
# Find employee by ID
for employee in employees_data:
    if employee['id'] == emp_id:
        return employee
```

### Pattern 2: Request Data Access
```python
# Get data from POST request
name = request.data.get('name')
age = request.data.get('age')
```

### Pattern 3: Response Format
```python
# Consistent response structure
{
    "message": "Description",
    "data": actual_data
}
```

---

## 🔐 Security Considerations

⚠️ **For Development Only:**
- No authentication
- No HTTPS
- DEBUG = True
- No CORS handling
- No rate limiting

---

## 🧪 Testing Code

```python
# Test in Python
import requests

# Get all
r = requests.get('http://localhost:8000/api/employees/')
print(r.json())

# Create
r = requests.post('http://localhost:8000/api/employees/', 
    json={'name': 'Test', 'age': 30, 'salary': 50000, 'designation': 'Dev'})
print(r.json())

# Get one
r = requests.get('http://localhost:8000/api/employees/1/')
print(r.json())
```

---

## 📝 Comments in Code

```python
# Minimal comments - code should be self-documenting
# Comments only where logic isn't immediately clear

# In-memory list to store employees
employees_data = []

# Counter for generating new IDs
next_id = 4

# Validate required fields
for field in required_fields:
    if field not in request.data:
        return Response(...)
```

---

This is the complete implementation of your Django Employee API!
