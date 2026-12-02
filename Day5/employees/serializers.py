# ============================================
# SERIALIZER LAYER (Data Transfer Objects)
# ============================================

from rest_framework import serializers
from .models import Employee


class EmployeeSerializer(serializers.ModelSerializer):
    """
    Serializer for Employee model.
    Handles validation and serialization of employee data.
    """
    class Meta:
        model = Employee
        fields = ['id', 'name', 'age', 'salary', 'designation']
        read_only_fields = ['id']

    def validate_age(self, value):
        """Validate age is within acceptable range"""
        if value < 0:
            raise serializers.ValidationError("Age must be a positive number")
        if value > 100:
            raise serializers.ValidationError("Age must be less than 100")
        if value < 18:
            raise serializers.ValidationError("Employee must be at least 18 years old")
        return value

    def validate_salary(self, value):
        """Validate salary is positive"""
        if value < 0:
            raise serializers.ValidationError("Salary must be a positive number")
        if value > 100000000:
            raise serializers.ValidationError("Salary seems unrealistic")
        return value

    def validate_name(self, value):
        """Validate name is not empty"""
        if not value or value.strip() == '':
            raise serializers.ValidationError("Name cannot be empty")
        if len(value) < 2:
            raise serializers.ValidationError("Name must be at least 2 characters")
        if len(value) > 100:
            raise serializers.ValidationError("Name must not exceed 100 characters")
        return value.strip()

    def validate_designation(self, value):
        """Validate designation is not empty"""
        if not value or value.strip() == '':
            raise serializers.ValidationError("Designation cannot be empty")
        if len(value) > 100:
            raise serializers.ValidationError("Designation must not exceed 100 characters")
        return value.strip()


class EmployeeListSerializer(serializers.ModelSerializer):
    """
    Lightweight serializer for listing employees.
    """
    class Meta:
        model = Employee
        fields = ['id', 'name', 'designation', 'salary']
        read_only_fields = ['id']


class EmployeeDetailSerializer(serializers.ModelSerializer):
    """
    Detailed serializer with additional computed fields.
    """
    full_info = serializers.SerializerMethodField()
    
    class Meta:
        model = Employee
        fields = ['id', 'name', 'age', 'salary', 'designation', 'full_info']
        read_only_fields = ['id', 'full_info']

    def get_full_info(self, obj):
        """Return full employee information as string"""
        return f"{obj.name} - {obj.designation} (Age: {obj.age})"


class EmployeeStatisticsSerializer(serializers.Serializer):
    """
    Serializer for employee statistics.
    """
    total_employees = serializers.IntegerField()
    total_salary_expense = serializers.FloatField()
    average_salary = serializers.FloatField()
    highest_salary = serializers.FloatField()
    lowest_salary = serializers.FloatField()
    average_age = serializers.FloatField()
