# Quick Start Guide - Django Employee API

## 🚀 Quick Start (5 minutes)

### 1. Activate Virtual Environment
```bash
cd /home/iisameer615/Desktop/Cisco
source venv/bin/activate
```

### 2. Start Server (if not already running)
```bash
python manage.py runserver
```
Server will be available at: **http://localhost:8000**

### 3. Test the API

#### Get all employees
```bash
curl http://localhost:8000/api/employees/
```

#### Add a new employee
```bash
curl -X POST http://localhost:8000/api/employees/ \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Your Name",
    "age": 25,
    "salary": 50000,
    "designation": "Your Position"
  }'
```

#### Get specific employee
```bash
curl http://localhost:8000/api/employees/1/
```

---

## 📋 API Response Examples

### Success Response (200/201)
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

### Error Response (400)
```json
{
    "error": "Missing required field: age"
}
```

### Not Found Response (404)
```json
{
    "error": "Employee not found"
}
```

---

## 🎯 Important Information

| Aspect | Detail |
|--------|--------|
| **Framework** | Django REST Framework |
| **Storage** | In-memory Python list |
| **Port** | 8000 |
| **Base URL** | http://localhost:8000 |
| **API Prefix** | /api/ |

---

## 📚 Main Files

| File | Purpose |
|------|---------|
| `employees/views.py` | API endpoint logic |
| `employees/urls.py` | URL routing for employees |
| `employee_project/settings.py` | Project configuration |
| `employee_project/urls.py` | Main URL routing |
| `README.md` | Full documentation |
| `test_api.sh` | Test script |

---

## ⚡ Common Issues

**Issue**: "Port already in use"
**Solution**: Change port: `python manage.py runserver 8001`

**Issue**: "Module not found"
**Solution**: Make sure virtual environment is activated: `source venv/bin/activate`

**Issue**: Data disappears after restart
**Expected**: Data is in-memory only. Use database for persistence.

---

## 🔗 Useful URLs

- **API Docs**: http://localhost:8000/api/
- **Admin**: http://localhost:8000/admin/ (Django admin)
- **API Root**: http://localhost:8000/

---

## ✅ Verification Checklist

- [ ] Virtual environment activated
- [ ] Server running on port 8000
- [ ] GET /api/employees/ returns employee list
- [ ] POST /api/employees/ creates new employee
- [ ] GET /api/employees/{id}/ retrieves specific employee
- [ ] Error handling works correctly

---

**Ready to go!** 🎉
