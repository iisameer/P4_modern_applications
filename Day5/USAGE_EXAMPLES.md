# Usage Examples - Django Employee API

## Complete Usage Guide with Real Examples

### 1️⃣ GET All Employees

**Request:**
```bash
curl http://localhost:8000/api/employees/
```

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
        },
        {
            "id": 3,
            "name": "Mike Johnson",
            "age": 35,
            "salary": 55000,
            "designation": "Backend Developer"
        },
        {
            "id": 4,
            "name": "Sarah Williams",
            "age": 32,
            "salary": 60000,
            "designation": "DevOps Engineer"
        }
    ]
}
```

---

### 2️⃣ Create New Employee

**Request:**
```bash
curl -X POST http://localhost:8000/api/employees/ \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Emily Garcia",
    "age": 27,
    "salary": 48000,
    "designation": "Full Stack Developer"
  }'
```

**Response:**
```json
{
    "message": "Employee created successfully",
    "data": {
        "id": 5,
        "name": "Emily Garcia",
        "age": 27,
        "salary": 48000,
        "designation": "Full Stack Developer"
    }
}
```

---

### 3️⃣ Get Specific Employee by ID

**Request:**
```bash
curl http://localhost:8000/api/employees/2/
```

**Response:**
```json
{
    "message": "Employee found",
    "data": {
        "id": 2,
        "name": "Jane Smith",
        "age": 28,
        "salary": 45000,
        "designation": "Frontend Developer"
    }
}
```

---

## 🔴 Error Handling Examples

### Error 1: Missing Required Field

**Request:**
```bash
curl -X POST http://localhost:8000/api/employees/ \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Robert Davis",
    "age": 29
  }'
```

**Response (400 Bad Request):**
```json
{
    "error": "Missing required field: salary"
}
```

---

### Error 2: Employee Not Found

**Request:**
```bash
curl http://localhost:8000/api/employees/9999/
```

**Response (404 Not Found):**
```json
{
    "error": "Employee not found"
}
```

---

## 🐍 Python Examples

### Using requests library

```python
import requests
import json

BASE_URL = "http://localhost:8000/api"

# 1. Get all employees
response = requests.get(f"{BASE_URL}/employees/")
employees = response.json()
print(json.dumps(employees, indent=2))

# 2. Create a new employee
new_employee = {
    "name": "Lisa Anderson",
    "age": 31,
    "salary": 52000,
    "designation": "Project Manager"
}
response = requests.post(f"{BASE_URL}/employees/", json=new_employee)
created_employee = response.json()
print(f"Created: {created_employee['data']}")

# 3. Get specific employee
response = requests.get(f"{BASE_URL}/employees/1/")
employee = response.json()
print(json.dumps(employee, indent=2))

# 4. Handle errors
response = requests.post(f"{BASE_URL}/employees/", json={"name": "Incomplete"})
if response.status_code != 201:
    error = response.json()
    print(f"Error: {error['error']}")
```

---

## 🌐 JavaScript/Fetch Examples

```javascript
const BASE_URL = "http://localhost:8000/api";

// 1. Get all employees
fetch(`${BASE_URL}/employees/`)
    .then(res => res.json())
    .then(data => console.log(data));

// 2. Create new employee
const newEmployee = {
    name: "Michael Brown",
    age: 34,
    salary: 65000,
    designation: "Senior Manager"
};

fetch(`${BASE_URL}/employees/`, {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
    },
    body: JSON.stringify(newEmployee)
})
.then(res => res.json())
.then(data => console.log(data));

// 3. Get specific employee
fetch(`${BASE_URL}/employees/3/`)
    .then(res => res.json())
    .then(data => console.log(data));

// 4. Error handling
fetch(`${BASE_URL}/employees/`, {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
    },
    body: JSON.stringify({name: "Test"})
})
.then(res => {
    if (!res.ok) return res.json().then(e => Promise.reject(e));
    return res.json();
})
.catch(error => console.error("Error:", error));
```

---

## 📊 Sample Employee Data

Here's the initial employee dataset:

| ID | Name | Age | Salary | Designation |
|----|------|-----|--------|-------------|
| 1 | John Doe | 30 | 50,000 | Senior Developer |
| 2 | Jane Smith | 28 | 45,000 | Frontend Developer |
| 3 | Mike Johnson | 35 | 55,000 | Backend Developer |
| 4 | Sarah Williams | 32 | 60,000 | DevOps Engineer |

---

## 🧪 Batch Testing

Create multiple employees:

```bash
# Employee 1
curl -X POST http://localhost:8000/api/employees/ \
  -H "Content-Type: application/json" \
  -d '{"name":"Alex Turner","age":26,"salary":42000,"designation":"Junior Developer"}'

# Employee 2
curl -X POST http://localhost:8000/api/employees/ \
  -H "Content-Type: application/json" \
  -d '{"name":"Emma Wilson","age":29,"salary":48000,"designation":"QA Engineer"}'

# Employee 3
curl -X POST http://localhost:8000/api/employees/ \
  -H "Content-Type: application/json" \
  -d '{"name":"David Miller","age":33,"salary":58000,"designation":"Tech Lead"}'

# View all
curl http://localhost:8000/api/employees/
```

---

## 📌 Important Notes

1. **In-Memory Storage**: All data is lost when the server restarts
2. **Auto-Generated IDs**: IDs are automatically assigned (1, 2, 3, ...)
3. **Required Fields**: Always provide: name, age, salary, designation
4. **Response Format**: All responses are JSON
5. **Error Messages**: Clear error messages for validation failures

---

**Happy Testing! 🎉**
