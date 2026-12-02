# ============================================
# DATA ACCESS LAYER (Repository Pattern)
# ============================================

from .models import Employee
from django.db.models import Q, Sum, Avg, Count
from django.core.exceptions import ObjectDoesNotExist


class BaseRepository:
    """
    Base repository class with common CRUD operations.
    """
    model = None

    def __init__(self):
        if self.model is None:
            raise ValueError("Model must be defined in repository")

    def get_all(self):
        """Get all records"""
        return self.model.objects.all()

    def get_by_id(self, obj_id):
        """Get single record by ID"""
        try:
            return self.model.objects.get(id=obj_id)
        except ObjectDoesNotExist:
            return None

    def create(self, **kwargs):
        """Create new record"""
        return self.model.objects.create(**kwargs)

    def update(self, obj_id, **kwargs):
        """Update record"""
        obj = self.get_by_id(obj_id)
        if obj:
            for key, value in kwargs.items():
                setattr(obj, key, value)
            obj.save()
            return obj
        return None

    def delete(self, obj_id):
        """Delete record"""
        obj = self.get_by_id(obj_id)
        if obj:
            obj.delete()
            return True
        return False

    def count(self):
        """Count total records"""
        return self.model.objects.count()


class EmployeeRepository(BaseRepository):
    """
    Repository for Employee model.
    Handles all database operations for employees.
    """
    model = Employee

    def get_all_ordered(self):
        """Get all employees ordered by ID"""
        return self.model.objects.all().order_by('id')

    def find_by_name(self, name):
        """Find employee by name"""
        return self.model.objects.filter(name__icontains=name)

    def find_by_designation(self, designation):
        """Find employees by designation"""
        return self.model.objects.filter(designation__iexact=designation)

    def find_by_age_range(self, min_age, max_age):
        """Find employees within age range"""
        return self.model.objects.filter(age__gte=min_age, age__lte=max_age)

    def find_by_salary_range(self, min_salary, max_salary):
        """Find employees within salary range"""
        return self.model.objects.filter(
            salary__gte=min_salary,
            salary__lte=max_salary
        )

    def search(self, search_term):
        """Search employees by name or designation"""
        return self.model.objects.filter(
            Q(name__icontains=search_term) |
            Q(designation__icontains=search_term)
        )

    def get_total_salary(self):
        """Calculate total salary expense"""
        result = self.model.objects.aggregate(total=Sum('salary'))
        return result['total'] or 0

    def get_average_salary(self):
        """Calculate average salary"""
        result = self.model.objects.aggregate(avg=Avg('salary'))
        return result['avg'] or 0

    def get_salary_statistics(self):
        """Get salary statistics"""
        return self.model.objects.aggregate(
            total=Sum('salary'),
            average=Avg('salary'),
            count=Count('id')
        )

    def get_employees_by_designation_with_count(self):
        """Get employees grouped by designation with count"""
        return self.model.objects.values('designation').annotate(
            count=Count('id')
        ).order_by('designation')

    def exists_by_name(self, name):
        """Check if employee with name exists"""
        return self.model.objects.filter(name__exact=name).exists()

    def get_employees_above_salary(self, salary_threshold):
        """Get employees earning above threshold"""
        return self.model.objects.filter(salary__gt=salary_threshold)

    def get_youngest_employee(self):
        """Get the youngest employee"""
        return self.model.objects.order_by('age').first()

    def get_oldest_employee(self):
        """Get the oldest employee"""
        return self.model.objects.order_by('-age').first()

    def get_highest_earner(self):
        """Get the highest earning employee"""
        return self.model.objects.order_by('-salary').first()

    def get_lowest_earner(self):
        """Get the lowest earning employee"""
        return self.model.objects.order_by('salary').first()

    def bulk_create(self, employees_list):
        """Create multiple employees at once"""
        return self.model.objects.bulk_create(employees_list)

    def bulk_update(self, employees_list, fields):
        """Update multiple employees at once"""
        return self.model.objects.bulk_update(employees_list, fields)

    def delete_by_designation(self, designation):
        """Delete all employees with specific designation"""
        return self.model.objects.filter(designation__iexact=designation).delete()

    def get_paginated(self, page, page_size=10):
        """Get paginated employees"""
        start = (page - 1) * page_size
        end = start + page_size
        return self.model.objects.all()[start:end]
