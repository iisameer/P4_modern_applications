# ============================================
# BUSINESS LOGIC LAYER (Services)
# ============================================

from django.db import transaction
from django.core.exceptions import ObjectDoesNotExist
from .models import Employee
from .exceptions import EmployeeNotFound, InvalidEmployeeData


class EmployeeService:
    """
    Business logic layer for employee management.
    Contains all business rules and operations.
    """

    @staticmethod
    def get_all_employees():
        """
        Retrieve all employees.
        
        Returns:
            QuerySet: All employees from database
        """
        return Employee.objects.all().order_by('id')

    @staticmethod
    def get_employee_by_id(emp_id):
        """
        Retrieve a single employee by ID.
        
        Args:
            emp_id (int): Employee ID
            
        Returns:
            Employee: Employee object
            
        Raises:
            EmployeeNotFound: If employee doesn't exist
        """
        try:
            return Employee.objects.get(id=emp_id)
        except ObjectDoesNotExist:
            raise EmployeeNotFound(f"Employee with ID {emp_id} not found")

    @staticmethod
    @transaction.atomic
    def create_employee(name, age, salary, designation):
        """
        Create a new employee with business logic validation.
        
        Args:
            name (str): Employee name
            age (int): Employee age
            salary (float): Employee salary
            designation (str): Employee designation
            
        Returns:
            Employee: Created employee object
            
        Raises:
            InvalidEmployeeData: If validation fails
        """
        # Business logic validation
        if age < 18:
            raise InvalidEmployeeData("Employee must be at least 18 years old")
        
        if salary < 0:
            raise InvalidEmployeeData("Salary cannot be negative")
        
        if len(name.strip()) == 0:
            raise InvalidEmployeeData("Employee name cannot be empty")

        # Create employee
        employee = Employee.objects.create(
            name=name,
            age=age,
            salary=salary,
            designation=designation
        )
        
        return employee

    @staticmethod
    @transaction.atomic
    def update_employee(emp_id, name=None, age=None, salary=None, designation=None):
        """
        Update an existing employee with business logic validation.
        
        Args:
            emp_id (int): Employee ID
            name (str, optional): New name
            age (int, optional): New age
            salary (float, optional): New salary
            designation (str, optional): New designation
            
        Returns:
            Employee: Updated employee object
            
        Raises:
            EmployeeNotFound: If employee doesn't exist
            InvalidEmployeeData: If validation fails
        """
        employee = EmployeeService.get_employee_by_id(emp_id)
        
        # Update fields with validation
        if name is not None:
            if len(name.strip()) == 0:
                raise InvalidEmployeeData("Employee name cannot be empty")
            employee.name = name
        
        if age is not None:
            if age < 18:
                raise InvalidEmployeeData("Employee must be at least 18 years old")
            employee.age = age
        
        if salary is not None:
            if salary < 0:
                raise InvalidEmployeeData("Salary cannot be negative")
            employee.salary = salary
        
        if designation is not None:
            if len(designation.strip()) == 0:
                raise InvalidEmployeeData("Designation cannot be empty")
            employee.designation = designation
        
        employee.save()
        return employee

    @staticmethod
    @transaction.atomic
    def delete_employee(emp_id):
        """
        Delete an employee.
        
        Args:
            emp_id (int): Employee ID
            
        Returns:
            dict: Deleted employee data
            
        Raises:
            EmployeeNotFound: If employee doesn't exist
        """
        employee = EmployeeService.get_employee_by_id(emp_id)
        
        # Store data before deletion for response
        employee_data = {
            'id': employee.id,
            'name': employee.name,
            'age': employee.age,
            'salary': employee.salary,
            'designation': employee.designation
        }
        
        employee.delete()
        return employee_data

    @staticmethod
    def search_employees(search_term):
        """
        Search employees by name or designation.
        
        Args:
            search_term (str): Search query
            
        Returns:
            QuerySet: Filtered employees
        """
        from django.db.models import Q
        
        return Employee.objects.filter(
            Q(name__icontains=search_term) |
            Q(designation__icontains=search_term)
        ).order_by('id')

    @staticmethod
    def get_employees_by_designation(designation):
        """
        Get all employees with specific designation.
        
        Args:
            designation (str): Designation to filter by
            
        Returns:
            QuerySet: Employees with given designation
        """
        return Employee.objects.filter(designation__iexact=designation).order_by('name')

    @staticmethod
    def get_employees_salary_range(min_salary, max_salary):
        """
        Get employees within salary range.
        
        Args:
            min_salary (float): Minimum salary
            max_salary (float): Maximum salary
            
        Returns:
            QuerySet: Employees in salary range
        """
        return Employee.objects.filter(
            salary__gte=min_salary,
            salary__lte=max_salary
        ).order_by('salary')

    @staticmethod
    def get_total_salary_expense():
        """
        Calculate total salary expense for all employees.
        
        Returns:
            float: Total salary expense
        """
        from django.db.models import Sum
        
        total = Employee.objects.aggregate(total=Sum('salary'))['total']
        return total or 0

    @staticmethod
    def get_average_salary():
        """
        Calculate average salary.
        
        Returns:
            float: Average salary
        """
        from django.db.models import Avg
        
        avg = Employee.objects.aggregate(average=Avg('salary'))['average']
        return avg or 0

    @staticmethod
    def get_total_employees_count():
        """
        Get total number of employees.
        
        Returns:
            int: Total employee count
        """
        return Employee.objects.count()

    @staticmethod
    def get_employees_by_age_group(min_age, max_age):
        """
        Get employees within age range.
        
        Args:
            min_age (int): Minimum age
            max_age (int): Maximum age
            
        Returns:
            QuerySet: Employees in age range
        """
        return Employee.objects.filter(
            age__gte=min_age,
            age__lte=max_age
        ).order_by('age')
