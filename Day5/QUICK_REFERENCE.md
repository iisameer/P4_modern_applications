# 🏗️ Layered Architecture - Quick Reference Guide

## Architecture Layers at a Glance

```
┌─────────────────────────────────────────────────────────┐
│          PRESENTATION LAYER (views.py)                 │
│    HTTP Endpoints, Request/Response Handling            │
│         API Docs, Error Formatting                      │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│        SERIALIZATION LAYER (serializers.py)             │
│    Input Validation, Data Transformation                │
│      JSON ↔ Python Object Conversion                    │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│      BUSINESS LOGIC LAYER (services.py)                 │
│    Core Business Rules, Complex Operations              │
│        Validation, Transactions                         │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│      DATA ACCESS LAYER (repositories.py)                │
│    Database Abstraction, CRUD Operations                │
│          Query Building, Optimization                   │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│          MODEL LAYER (models.py)                        │
│    Database Schema, ORM Definition                      │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│          DATABASE (SQLite/PostgreSQL)                   │
│    Persistent Data Storage                              │
└─────────────────────────────────────────────────────────┘
```

---

## 📂 File Purpose Reference

| File | Layer | Purpose | Key Classes/Functions |
|------|-------|---------|----------------------|
| **views.py** | Presentation | HTTP request handling | `employee_list()`, `employee_detail()`, `search_employees()`, `employee_statistics()` |
| **serializers.py** | Serialization | Data validation & transformation | `EmployeeSerializer`, `EmployeeListSerializer`, `EmployeeDetailSerializer` |
| **services.py** | Business Logic | Core business rules | `EmployeeService` class with static methods |
| **repositories.py** | Data Access | Database operations | `EmployeeRepository` class |
| **models.py** | Model | Schema definition | `Employee` model |
| **exceptions.py** | Exceptions | Custom exceptions | `EmployeeNotFound`, `InvalidEmployeeData` |
| **urls.py** | Routing | URL patterns | URL path definitions |

---

## 🔄 Request Flow

### **1. User submits form**
```
Frontend (HTML/JS)
    ↓
POST /api/employees/
{
  "name": "John",
  "age": 30,
  "salary": 50000,
  "designation": "Developer"
}
```

### **2. Views receives and routes**
```python
# views.py
@api_view(['GET', 'POST'])
def employee_list(request):
    serializer = EmployeeSerializer(data=request.data)
    if serializer.is_valid():
        # → Call Service Layer
        employee = EmployeeService.create_employee(...)
```

### **3. Serializer validates**
```python
# serializers.py
class EmployeeSerializer:
    def validate_age(self, value):
        # Validate: 18 <= age <= 100
    def validate_salary(self, value):
        # Validate: salary >= 0
```

### **4. Service applies business rules**
```python
# services.py
class EmployeeService:
    @staticmethod
    def create_employee(name, age, salary, designation):
        # Additional validation
        # Atomic transaction
        # → Call Repository
        employee = repository.create(...)
```

### **5. Repository performs DB operation**
```python
# repositories.py
class EmployeeRepository:
    def create(self, **kwargs):
        # ORM insert
        return Employee.objects.create(**kwargs)
```

### **6. Database persists**
```
SQLite/PostgreSQL
INSERT INTO employees_employee (name, age, salary, designation)
VALUES ('John', 30, 50000, 'Developer')
```

### **7. Response flows back**
```
Database → Repository → Service → Serializer → View → Frontend
                                                        ↓
                                                    201 Created
                                                    {"id": 4, "name": "John", ...}
```

---

## 💡 When to Use Each Layer

| Layer | Use When |
|-------|----------|
| **Views** | Handling HTTP requests, returning responses |
| **Serializers** | Validating input, transforming data |
| **Services** | Implementing business logic, complex operations |
| **Repositories** | Querying/saving to database |
| **Models** | Defining database structure |
| **Exceptions** | Specific error conditions |

---

## 🛠️ Common Tasks

### **Add New Validation Rule**
```python
# serializers.py
class EmployeeSerializer:
    def validate_age(self, value):
        if value < 18:
            raise ValidationError("Must be 18+")
        return value
```

### **Add New Business Rule**
```python
# services.py
@staticmethod
def create_employee(name, age, salary, designation):
    if salary < 20000:
        raise InvalidEmployeeData("Salary too low")
    # Create
```

### **Add New Query Type**
```python
# repositories.py
def get_senior_developers(self):
    return self.model.objects.filter(
        designation__icontains="Senior"
    )
```

### **Add New API Endpoint**
```python
# views.py
@api_view(['GET'])
def high_earners(request):
    threshold = request.query_params.get('threshold', 60000)
    employees = EmployeeService.get_employees_above_salary(threshold)
    serializer = EmployeeListSerializer(employees, many=True)
    return Response(serializer.data)

# urls.py
path('high-earners/', high_earners)
```

---

## 🧪 Testing Strategy

```
Unit Tests (Test each layer independently)
├── Model Tests
│   └── Test database operations
├── Repository Tests
│   └── Test data access layer
├── Service Tests
│   └── Test business logic
├── Serializer Tests
│   └── Test validation
└── API Tests
    └── Test HTTP endpoints

Integration Tests
└── Test complete flow through all layers
```

### **Example Test**
```python
class EmployeeServiceTests(TestCase):
    def test_create_employee_age_validation(self):
        with self.assertRaises(InvalidEmployeeData):
            EmployeeService.create_employee(
                name="Young Person",
                age=16,  # Invalid
                salary=30000,
                designation="Intern"
            )
```

---

## 🔒 Validation Layers

```
Input Data
    ↓
1. API Request Validation (Views)
    ├─ Required fields present
    └─ Correct HTTP method
    ↓
2. Serializer Validation
    ├─ Field types correct
    ├─ Field values valid
    └─ Constraints met
    ↓
3. Service Validation
    ├─ Business rules applied
    ├─ Cross-entity checks
    └─ Authorization checks
    ↓
4. Model Validation
    ├─ Database constraints
    └─ ORM validation
    ↓
Database Persistence
```

---

## 📊 Data Flow Patterns

### **Create**
```
View → Serializer → Service → Repository → Database
```

### **Read**
```
View → Service → Repository → Database
            ↓
        Serializer (format response)
```

### **Update**
```
View → Serializer → Service → Repository → Database
```

### **Delete**
```
View → Service → Repository → Database
```

### **Search/Filter**
```
View → Service → Repository → Database
                      ↓
                  Multiple Records
```

---

## 🎯 Key Principles

| Principle | Implementation |
|-----------|-----------------|
| **Single Responsibility** | Each layer has one job |
| **Separation of Concerns** | Business logic ≠ HTTP handling |
| **DRY** | Reusable services/repositories |
| **SOLID** | Following design principles |
| **Testability** | Each layer tested independently |
| **Maintainability** | Clear, organized code |
| **Scalability** | Easy to add features |

---

## 🚀 Performance Tips

1. **Use Repository Methods** for optimized queries
2. **Lazy Serialization** for large datasets
3. **Pagination** in repository layer
4. **Caching** at service layer
5. **Indexing** in database layer
6. **Bulk Operations** in repository

---

## 🐛 Debugging Guide

| Issue | Check Layer |
|-------|-------------|
| Wrong HTTP status | Views layer |
| Validation fails | Serializers layer |
| Business logic wrong | Services layer |
| Incorrect data returned | Repositories layer |
| Database error | Models/Database layer |

---

## 📋 Checklist for New Features

- [ ] Add model fields (if needed)
- [ ] Create migration
- [ ] Add repository methods
- [ ] Add service methods
- [ ] Add serializer validation
- [ ] Add view/endpoint
- [ ] Add URL route
- [ ] Write tests
- [ ] Update API docs
- [ ] Test manually
- [ ] Code review

---

## 🔗 Layer Dependencies

```
Views
    ↓
    ├→ Serializers
    └→ Services
           ↓
           ├→ Repositories
           └→ Exceptions
                   ↓
                   Models
```

**Key Rule**: Each layer only depends on layers below it.

---

## 📈 Scalability Path

```
Single Server
    ↓
    └─ Optimize layers (cache, indexes)
    
Horizontal Scaling
    ↓
    ├─ Multiple API servers
    ├─ Load balancer
    ├─ Shared database
    └─ Cache layer (Redis)

Microservices
    ↓
    ├─ API Gateway
    ├─ Employee Service
    ├─ Other Services
    ├─ Message Queue
    └─ Distributed Cache
```

---

## 💾 Database Considerations

```python
# Single database (Development)
DATABASES = {'default': {'ENGINE': 'sqlite3', ...}}

# Multiple databases (Production)
DATABASES = {
    'default': {'ENGINE': 'postgresql', ...},
    'read_replica': {'ENGINE': 'postgresql', ...}
}

# Repository abstraction allows easy switching
```

---

## 🔐 Security Checklist

- [ ] Input validation (Serializers)
- [ ] SQL injection prevention (ORM)
- [ ] Authentication (Middleware)
- [ ] Authorization (Views/Services)
- [ ] CORS configuration
- [ ] Rate limiting
- [ ] Logging & monitoring
- [ ] Error message sanitization

---

## 📞 Quick Links

- **Full Architecture Guide**: `ARCHITECTURE.md`
- **Visual Diagrams**: `ARCHITECTURE_DIAGRAM.md`
- **Complete README**: `LAYERED_ARCHITECTURE_README.md`
- **Test Examples**: `employees/tests_layered_architecture.py`

---

## 🎓 Learning Path

1. **Understand Basics**: Read ARCHITECTURE.md
2. **Visualize Flow**: Check ARCHITECTURE_DIAGRAM.md
3. **Study Code**: Read each layer file
4. **Run Tests**: Execute tests_layered_architecture.py
5. **Build Features**: Add new endpoints
6. **Optimize**: Apply performance tips

---

**Last Updated**: 2024
**Architecture**: N-Tier Layered Architecture
**Framework**: Django REST Framework
**Status**: Production Ready ✅
