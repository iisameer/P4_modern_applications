# ============================================
# MODEL LAYER (ORM Database Schema)
# ============================================

from django.db import models


class Employee(models.Model):
    """
    Employee model representing an employee in the system.
    
    Fields:
    - id: Auto-incremented primary key
    - name: Employee full name
    - age: Employee age
    - salary: Employee salary
    - designation: Employee job designation
    - created_at: Timestamp when employee was created
    - updated_at: Timestamp when employee was last updated
    """
    
    name = models.CharField(max_length=100)
    age = models.IntegerField()
    salary = models.DecimalField(max_digits=10, decimal_places=2)
    designation = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'employees'
        verbose_name = 'Employee'
        verbose_name_plural = 'Employees'
        ordering = ['id']
        indexes = [
            models.Index(fields=['name']),
            models.Index(fields=['designation']),
            models.Index(fields=['salary']),
        ]

    def __str__(self):
        return f"{self.name} - {self.designation}"

    def __repr__(self):
        return f"<Employee: {self.name} ({self.designation})>"
