# 🎯 Swagger UI - Complete Guide

## 📍 Access Swagger UI

Your API documentation is now available in multiple formats:

### **Swagger UI** (Interactive API Explorer)
```
http://localhost:8000/api/docs/
```
- Beautiful interactive interface
- Test endpoints directly from browser
- Try it out feature for all endpoints
- Request/response examples

### **ReDoc** (Alternative API Docs)
```
http://localhost:8000/api/redoc/
```
- Clean, responsive documentation
- Perfect for reading API specs
- Organized by operation type

### **OpenAPI Schema** (Raw Schema)
```
http://localhost:8000/api/schema/
```
- Raw OpenAPI 3.0 specification
- JSON format
- For integration with other tools

---

## 🚀 Quick Start with Swagger UI

### Step 1: Open Swagger UI
Visit: **http://localhost:8000/api/docs/**

You'll see:
- API title: "Employee API"
- Description: "Simple Django REST API for Employee Management"
- All available endpoints
- Detailed documentation for each endpoint

### Step 2: Explore Endpoints

**GET /api/employees/**
- Click to expand
- Shows request/response format
- Lists required headers
- Examples included

**POST /api/employees/**
- Click to expand
- Shows request body schema
- Lists required fields
- Try it out button

**GET /api/employees/{id}/**
- Click to expand
- Shows path parameters
- Shows response format
- Try it out button

---

## 🧪 Testing Endpoints in Swagger UI

### GET /api/employees/ (Get All Employees)

1. Find the endpoint in Swagger UI
2. Click "Try it out"
3. Click "Execute"
4. See the response:
   - Status code (200 OK)
   - Response body with all employees
   - Response headers

### GET /api/employees/{id}/ (Get Specific Employee)

1. Find the endpoint in Swagger UI
2. Click "Try it out"
3. Enter ID in the parameter field (e.g., 1)
4. Click "Execute"
5. See the response:
   - Status code (200 OK or 404 Not Found)
   - Response body with employee data

### POST /api/employees/ (Create Employee)

1. Find the endpoint in Swagger UI
2. Click "Try it out"
3. The request body editor appears
4. Enter JSON data:
```json
{
  "name": "Your Name",
  "age": 30,
  "salary": 50000,
  "designation": "Your Role"
}
```
5. Click "Execute"
6. See the response:
   - Status code (201 Created)
   - New employee data with auto-generated ID

---

## 📋 API Endpoints Overview

### GET /api/employees/
**Description:** Retrieve all employees

**Request:**
- Method: GET
- No parameters required

**Response (200 OK):**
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

---

### POST /api/employees/
**Description:** Create a new employee

**Request:**
- Method: POST
- Content-Type: application/json

**Request Body (Required Fields):**
```json
{
  "name": "string",
  "age": "integer",
  "salary": "integer",
  "designation": "string"
}
```

**Response (201 Created):**
```json
{
  "message": "Employee created successfully",
  "data": {
    "id": 4,
    "name": "New Employee",
    "age": 28,
    "salary": 45000,
    "designation": "Developer"
  }
}
```

**Response (400 Bad Request):**
```json
{
  "error": "Missing required field: age"
}
```

---

### GET /api/employees/{id}/
**Description:** Get a specific employee by ID

**Request:**
- Method: GET
- Path Parameter: id (integer)

**Response (200 OK):**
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

**Response (404 Not Found):**
```json
{
  "error": "Employee not found"
}
```

---

## 🎨 Swagger UI Features

### 1. **Try It Out**
- Interactive testing tool
- Test API without external tools
- See live responses
- Modify parameters easily

### 2. **Request Examples**
- Pre-formatted examples
- Shows all required fields
- Shows data types
- Copy-paste ready

### 3. **Response Examples**
- Shows all possible responses
- Shows status codes
- Shows response schemas
- Shows example data

### 4. **Parameter Documentation**
- Required vs optional
- Data type information
- Description for each parameter
- Example values

### 5. **Schema Definition**
- Complete data models
- Field descriptions
- Required fields marked
- Data type constraints

---

## 📊 HTTP Status Codes Reference

| Status | Meaning | Example |
|--------|---------|---------|
| **200** | OK | GET request successful |
| **201** | Created | POST request successful |
| **400** | Bad Request | Missing/invalid fields |
| **404** | Not Found | Employee doesn't exist |
| **500** | Server Error | Internal server error |

---

## 🔄 Request/Response Examples

### Example 1: Get All Employees

**cURL:**
```bash
curl http://localhost:8000/api/employees/
```

**Python:**
```python
import requests
response = requests.get('http://localhost:8000/api/employees/')
employees = response.json()
print(employees)
```

**JavaScript:**
```javascript
fetch('http://localhost:8000/api/employees/')
  .then(r => r.json())
  .then(data => console.log(data))
```

**Response:**
```json
{
  "message": "All employees",
  "data": [
    {"id": 1, "name": "John Doe", "age": 30, "salary": 50000, "designation": "Senior Developer"},
    {"id": 2, "name": "Jane Smith", "age": 28, "salary": 45000, "designation": "Frontend Developer"}
  ]
}
```

---

### Example 2: Create New Employee

**cURL:**
```bash
curl -X POST http://localhost:8000/api/employees/ \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Sarah Williams",
    "age": 32,
    "salary": 60000,
    "designation": "DevOps Engineer"
  }'
```

**Python:**
```python
import requests
data = {
    "name": "Sarah Williams",
    "age": 32,
    "salary": 60000,
    "designation": "DevOps Engineer"
}
response = requests.post('http://localhost:8000/api/employees/', json=data)
print(response.json())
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

---

### Example 3: Get Specific Employee

**cURL:**
```bash
curl http://localhost:8000/api/employees/1/
```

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

---

## ⚙️ OpenAPI Schema Features

The API follows OpenAPI 3.0 specification:

```yaml
openapi: 3.0.0
info:
  title: Employee API
  description: Simple Django REST API for Employee Management
  version: 1.0.0

paths:
  /api/employees/:
    get:
      summary: Get all employees
      responses:
        '200':
          description: List of employees
    post:
      summary: Create new employee
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                name: {type: string}
                age: {type: integer}
                salary: {type: integer}
                designation: {type: string}
      responses:
        '201':
          description: Employee created
        '400':
          description: Invalid input
```

---

## 🔐 Security Notes

- No authentication required (development only)
- All endpoints are public
- No CORS restrictions configured
- For production, add:
  - Authentication (JWT, OAuth)
  - HTTPS/SSL
  - CORS configuration
  - Rate limiting

---

## 🛠️ Advanced Swagger Features

### 1. **Authorize Button**
- Useful when API has authentication
- Currently not needed (no auth required)
- Will appear when security schemes are added

### 2. **Models Section**
- Shows data schemas
- Shows available fields
- Shows required vs optional

### 3. **Filter by Tag**
- Organize endpoints by category
- Currently all endpoints under "employees"

### 4. **Search Functionality**
- Search for specific endpoints
- Search in documentation
- Quick navigation

---

## 📚 Documentation Format

Each endpoint includes:

✅ **Summary** - Brief description  
✅ **Description** - Detailed explanation  
✅ **Parameters** - Required/optional fields  
✅ **Request Body** - What to send  
✅ **Response** - What you'll receive  
✅ **Status Codes** - Possible responses  
✅ **Examples** - Sample requests/responses  

---

## 🎯 Best Practices

1. **Always test in Swagger first**
   - Verify endpoint works
   - Check response format
   - Understand requirements

2. **Follow the schema**
   - Use required fields
   - Follow data types
   - Use valid values

3. **Check status codes**
   - 200/201 for success
   - 400 for bad requests
   - 404 for not found

4. **Review error messages**
   - Messages are descriptive
   - Follow suggestions
   - Correct input accordingly

---

## 🚀 Integration Examples

### Python Client
```python
import requests
import json

BASE_URL = "http://localhost:8000/api"

class EmployeeClient:
    def get_all(self):
        return requests.get(f"{BASE_URL}/employees/").json()
    
    def create(self, name, age, salary, designation):
        data = {"name": name, "age": age, "salary": salary, "designation": designation}
        return requests.post(f"{BASE_URL}/employees/", json=data).json()
    
    def get_one(self, emp_id):
        return requests.get(f"{BASE_URL}/employees/{emp_id}/").json()

# Usage
client = EmployeeClient()
all_employees = client.get_all()
print(all_employees)
```

### JavaScript Client
```javascript
const API_BASE = "http://localhost:8000/api";

class EmployeeClient {
  async getAll() {
    const res = await fetch(`${API_BASE}/employees/`);
    return res.json();
  }
  
  async create(name, age, salary, designation) {
    const res = await fetch(`${API_BASE}/employees/`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({name, age, salary, designation})
    });
    return res.json();
  }
  
  async getOne(id) {
    const res = await fetch(`${API_BASE}/employees/${id}/`);
    return res.json();
  }
}

// Usage
const client = new EmployeeClient();
client.getAll().then(data => console.log(data));
```

---

## 📞 Troubleshooting

**Issue:** Swagger UI not loading
- **Solution:** Make sure server is running: `python manage.py runserver`

**Issue:** Endpoints not showing
- **Solution:** Verify drf-spectacular is installed: `pip install drf-spectacular`

**Issue:** Schema not generating
- **Solution:** Check settings.py has REST_FRAMEWORK configuration

**Issue:** Try it out not working
- **Solution:** Make sure Django debug mode is on (development only)

---

## ✅ Summary

You now have:

✅ **Interactive API Documentation** - Swagger UI  
✅ **Alternative Documentation** - ReDoc  
✅ **Raw OpenAPI Schema** - For integrations  
✅ **Test All Endpoints** - Without external tools  
✅ **Full Request/Response Examples** - In documentation  
✅ **Parameter Descriptions** - For every endpoint  
✅ **Status Code Documentation** - What to expect  
✅ **Data Schema Documentation** - Field details  

**Start exploring at:** http://localhost:8000/api/docs/

Happy testing! 🎉
