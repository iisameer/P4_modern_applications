# ============================================
# TESTING LAYER - Layer Architecture Examples
# ============================================

"""
This file demonstrates how the layered architecture enables
comprehensive testing at each layer independently.
"""

import unittest
from unittest.mock import Mock, patch, MagicMock
from django.test import TestCase, Client
from rest_framework.test import APITestCase
from rest_framework import status

from .models import Employee
from .services import EmployeeService
from .repositories import EmployeeRepository
from .serializers import EmployeeSerializer
from .exceptions import EmployeeNotFound, InvalidEmployeeData


# ============================================
# 1. MODEL LAYER TESTS
# ============================================

class EmployeeModelTests(TestCase):
    """Test the Employee model at database level"""
    
    def setUp(self):
        """Create test employee"""
        self.employee = Employee.objects.create(
            name="John Doe",
            age=30,
            salary=50000,
            designation="Senior Developer"
        )
    
    def test_employee_creation(self):
        """Test that employee is created correctly"""
        self.assertEqual(self.employee.name, "John Doe")
        self.assertEqual(self.employee.age, 30)
        self.assertEqual(self.employee.salary, 50000)
        self.assertEqual(self.employee.designation, "Senior Developer")
    
    def test_employee_string_representation(self):
        """Test string representation of employee"""
        self.assertIn("John Doe", str(self.employee))
    
    def test_employee_update(self):
        """Test updating employee"""
        self.employee.salary = 60000
        self.employee.save()
        
        updated = Employee.objects.get(id=self.employee.id)
        self.assertEqual(updated.salary, 60000)
    
    def test_employee_deletion(self):
        """Test deleting employee"""
        emp_id = self.employee.id
        self.employee.delete()
        
        with self.assertRaises(Employee.DoesNotExist):
            Employee.objects.get(id=emp_id)


# ============================================
# 2. REPOSITORY/DATA ACCESS LAYER TESTS
# ============================================

class EmployeeRepositoryTests(TestCase):
    """Test the Repository pattern at data access level"""
    
    def setUp(self):
        """Create test repository and employees"""
        self.repo = EmployeeRepository()
        
        # Create test employees
        self.emp1 = Employee.objects.create(
            name="Alice Johnson",
            age=28,
            salary=45000,
            designation="Frontend Developer"
        )
        self.emp2 = Employee.objects.create(
            name="Bob Smith",
            age=35,
            salary=65000,
            designation="Backend Developer"
        )
        self.emp3 = Employee.objects.create(
            name="Charlie Brown",
            age=42,
            salary=75000,
            designation="Senior Developer"
        )
    
    def test_get_all(self):
        """Test retrieving all employees"""
        employees = self.repo.get_all()
        self.assertEqual(len(employees), 3)
    
    def test_get_by_id(self):
        """Test retrieving employee by ID"""
        employee = self.repo.get_by_id(self.emp1.id)
        self.assertEqual(employee.name, "Alice Johnson")
    
    def test_find_by_name(self):
        """Test finding employee by name"""
        employees = self.repo.find_by_name("Alice")
        self.assertEqual(len(employees), 1)
        self.assertEqual(employees[0].name, "Alice Johnson")
    
    def test_find_by_designation(self):
        """Test finding employees by designation"""
        employees = self.repo.find_by_designation("Backend Developer")
        self.assertEqual(len(employees), 1)
        self.assertEqual(employees[0].designation, "Backend Developer")
    
    def test_find_by_age_range(self):
        """Test finding employees by age range"""
        employees = self.repo.find_by_age_range(30, 40)
        self.assertEqual(len(employees), 1)
        self.assertEqual(employees[0].name, "Bob Smith")
    
    def test_find_by_salary_range(self):
        """Test finding employees by salary range"""
        employees = self.repo.find_by_salary_range(50000, 70000)
        self.assertEqual(len(employees), 1)
        self.assertEqual(employees[0].name, "Bob Smith")
    
    def test_get_total_salary(self):
        """Test calculating total salary"""
        total = self.repo.get_total_salary()
        expected = 45000 + 65000 + 75000
        self.assertEqual(total, expected)
    
    def test_get_average_salary(self):
        """Test calculating average salary"""
        avg = self.repo.get_average_salary()
        expected = (45000 + 65000 + 75000) / 3
        self.assertEqual(avg, expected)
    
    def test_count(self):
        """Test counting employees"""
        count = self.repo.count()
        self.assertEqual(count, 3)
    
    def test_get_highest_earner(self):
        """Test finding highest earner"""
        employee = self.repo.get_highest_earner()
        self.assertEqual(employee.name, "Charlie Brown")
        self.assertEqual(employee.salary, 75000)
    
    def test_get_lowest_earner(self):
        """Test finding lowest earner"""
        employee = self.repo.get_lowest_earner()
        self.assertEqual(employee.name, "Alice Johnson")
        self.assertEqual(employee.salary, 45000)


# ============================================
# 3. SERVICE LAYER TESTS
# ============================================

class EmployeeServiceTests(TestCase):
    """Test business logic layer"""
    
    def setUp(self):
        """Create test employees"""
        self.emp = Employee.objects.create(
            name="Test User",
            age=30,
            salary=50000,
            designation="Developer"
        )
    
    def test_get_all_employees(self):
        """Test getting all employees"""
        employees = EmployeeService.get_all_employees()
        self.assertGreater(len(employees), 0)
    
    def test_get_employee_by_id(self):
        """Test getting employee by ID"""
        employee = EmployeeService.get_employee_by_id(self.emp.id)
        self.assertEqual(employee.name, "Test User")
    
    def test_get_employee_not_found(self):
        """Test exception when employee not found"""
        with self.assertRaises(EmployeeNotFound):
            EmployeeService.get_employee_by_id(99999)
    
    def test_create_employee_success(self):
        """Test successful employee creation"""
        employee = EmployeeService.create_employee(
            name="New Employee",
            age=25,
            salary=40000,
            designation="Junior Developer"
        )
        
        self.assertEqual(employee.name, "New Employee")
        self.assertEqual(employee.age, 25)
        self.assertEqual(employee.salary, 40000)
    
    def test_create_employee_age_validation(self):
        """Test age validation in service"""
        with self.assertRaises(InvalidEmployeeData):
            EmployeeService.create_employee(
                name="Young Person",
                age=16,  # Less than 18
                salary=30000,
                designation="Intern"
            )
    
    def test_create_employee_salary_validation(self):
        """Test salary validation in service"""
        with self.assertRaises(InvalidEmployeeData):
            EmployeeService.create_employee(
                name="New Employee",
                age=25,
                salary=-1000,  # Negative salary
                designation="Developer"
            )
    
    def test_update_employee_success(self):
        """Test successful employee update"""
        updated = EmployeeService.update_employee(
            self.emp.id,
            salary=60000
        )
        
        self.assertEqual(updated.salary, 60000)
        self.assertEqual(updated.name, "Test User")
    
    def test_update_employee_validation(self):
        """Test validation on update"""
        with self.assertRaises(InvalidEmployeeData):
            EmployeeService.update_employee(
                self.emp.id,
                age=16  # Invalid age
            )
    
    def test_delete_employee(self):
        """Test employee deletion"""
        emp_id = self.emp.id
        
        result = EmployeeService.delete_employee(emp_id)
        
        self.assertEqual(result['id'], emp_id)
        with self.assertRaises(Employee.DoesNotExist):
            Employee.objects.get(id=emp_id)
    
    def test_search_employees(self):
        """Test employee search"""
        employees = EmployeeService.search_employees("Test")
        self.assertGreater(len(employees), 0)


# ============================================
# 4. SERIALIZER LAYER TESTS
# ============================================

class EmployeeSerializerTests(TestCase):
    """Test serialization and validation"""
    
    def test_valid_serialization(self):
        """Test valid employee serialization"""
        data = {
            "name": "John Doe",
            "age": 30,
            "salary": 50000,
            "designation": "Developer"
        }
        
        serializer = EmployeeSerializer(data=data)
        self.assertTrue(serializer.is_valid())
    
    def test_invalid_age_negative(self):
        """Test age validation - negative"""
        data = {
            "name": "John Doe",
            "age": -5,
            "salary": 50000,
            "designation": "Developer"
        }
        
        serializer = EmployeeSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('age', serializer.errors)
    
    def test_invalid_age_too_old(self):
        """Test age validation - too old"""
        data = {
            "name": "John Doe",
            "age": 101,
            "salary": 50000,
            "designation": "Developer"
        }
        
        serializer = EmployeeSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('age', serializer.errors)
    
    def test_invalid_salary(self):
        """Test salary validation"""
        data = {
            "name": "John Doe",
            "age": 30,
            "salary": -1000,
            "designation": "Developer"
        }
        
        serializer = EmployeeSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('salary', serializer.errors)
    
    def test_invalid_name_empty(self):
        """Test name validation - empty"""
        data = {
            "name": "",
            "age": 30,
            "salary": 50000,
            "designation": "Developer"
        }
        
        serializer = EmployeeSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('name', serializer.errors)
    
    def test_invalid_name_too_short(self):
        """Test name validation - too short"""
        data = {
            "name": "J",
            "age": 30,
            "salary": 50000,
            "designation": "Developer"
        }
        
        serializer = EmployeeSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('name', serializer.errors)


# ============================================
# 5. API/VIEW LAYER TESTS
# ============================================

class EmployeeAPITests(APITestCase):
    """Test API endpoints"""
    
    def setUp(self):
        """Create test client and employee"""
        self.client = Client()
        self.emp = Employee.objects.create(
            name="API Test User",
            age=30,
            salary=50000,
            designation="Developer"
        )
    
    def test_get_employees_list(self):
        """Test GET /api/employees/"""
        response = self.client.get('/api/employees/')
        self.assertEqual(response.status_code, 200)
        self.assertIn('data', response.json())
    
    def test_create_employee_api(self):
        """Test POST /api/employees/"""
        data = {
            "name": "New API Employee",
            "age": 25,
            "salary": 40000,
            "designation": "Junior Developer"
        }
        
        response = self.client.post(
            '/api/employees/',
            data,
            content_type='application/json'
        )
        
        self.assertEqual(response.status_code, 201)
        response_data = response.json()
        self.assertEqual(response_data['data']['name'], "New API Employee")
    
    def test_get_employee_detail_api(self):
        """Test GET /api/employees/{id}/"""
        response = self.client.get(f'/api/employees/{self.emp.id}/')
        self.assertEqual(response.status_code, 200)
    
    def test_update_employee_api(self):
        """Test PUT /api/employees/{id}/"""
        data = {
            "name": "Updated Name",
            "age": 31,
            "salary": 60000,
            "designation": "Senior Developer"
        }
        
        response = self.client.put(
            f'/api/employees/{self.emp.id}/',
            data,
            content_type='application/json'
        )
        
        self.assertEqual(response.status_code, 200)
        response_data = response.json()
        self.assertEqual(response_data['data']['name'], "Updated Name")
    
    def test_delete_employee_api(self):
        """Test DELETE /api/employees/{id}/"""
        emp_id = self.emp.id
        
        response = self.client.delete(f'/api/employees/{emp_id}/')
        self.assertEqual(response.status_code, 200)
        
        # Verify deletion
        with self.assertRaises(Employee.DoesNotExist):
            Employee.objects.get(id=emp_id)
    
    def test_search_employees_api(self):
        """Test GET /api/employees/search/?q="""
        response = self.client.get('/api/employees/search/?q=API')
        self.assertEqual(response.status_code, 200)


# ============================================
# INTEGRATION TESTS
# ============================================

class EmployeeIntegrationTests(APITestCase):
    """Test full flow through all layers"""
    
    def test_complete_employee_lifecycle(self):
        """Test create -> read -> update -> delete cycle"""
        
        # 1. Create employee
        create_data = {
            "name": "Integration Test User",
            "age": 28,
            "salary": 55000,
            "designation": "Full Stack Developer"
        }
        
        create_response = self.client.post(
            '/api/employees/',
            create_data,
            content_type='application/json'
        )
        self.assertEqual(create_response.status_code, 201)
        emp_id = create_response.json()['data']['id']
        
        # 2. Read employee
        read_response = self.client.get(f'/api/employees/{emp_id}/')
        self.assertEqual(read_response.status_code, 200)
        self.assertEqual(
            read_response.json()['data']['name'],
            "Integration Test User"
        )
        
        # 3. Update employee
        update_data = {
            "name": "Updated Integration User",
            "age": 29,
            "salary": 65000,
            "designation": "Senior Full Stack Developer"
        }
        
        update_response = self.client.put(
            f'/api/employees/{emp_id}/',
            update_data,
            content_type='application/json'
        )
        self.assertEqual(update_response.status_code, 200)
        self.assertEqual(
            update_response.json()['data']['salary'],
            65000
        )
        
        # 4. Delete employee
        delete_response = self.client.delete(f'/api/employees/{emp_id}/')
        self.assertEqual(delete_response.status_code, 200)
        
        # 5. Verify deletion
        verify_response = self.client.get(f'/api/employees/{emp_id}/')
        self.assertEqual(verify_response.status_code, 404)


if __name__ == '__main__':
    unittest.main()
