# ============================================
# PRESENTATION/VIEW LAYER
# ============================================

from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from .serializers import EmployeeSerializer, EmployeeListSerializer, EmployeeDetailSerializer
from .services import EmployeeService
from .exceptions import EmployeeNotFound, InvalidEmployeeData
import logging

logger = logging.getLogger(__name__)


# ============================================
# EMPLOYEE LIST/CREATE ENDPOINTS
# ============================================

@extend_schema(
    request=EmployeeSerializer,
    responses={
        201: EmployeeSerializer,
        200: EmployeeSerializer(many=True),
        400: {'type': 'object', 'properties': {'error': {'type': 'string'}}}
    },
    description="GET: Retrieve all employees. POST: Create a new employee",
    tags=['employees']
)
@api_view(['GET', 'POST'])
def employee_list(request):
    """
    GET: Retrieve all employees
    Returns a list of all employees with their details.
    
    POST: Create a new employee
    Creates a new employee with the provided information.
    Required fields: name, age, salary, designation
    """
    try:
        if request.method == 'GET':
            # Get all employees from service layer
            employees = EmployeeService.get_all_employees()
            serializer = EmployeeListSerializer(employees, many=True)
            
            return Response({
                "message": "All employees",
                "data": serializer.data
            }, status=status.HTTP_200_OK)
        
        elif request.method == 'POST':
            # Validate incoming data with serializer
            serializer = EmployeeSerializer(data=request.data)
            
            if not serializer.is_valid():
                return Response({
                    "error": "Validation failed",
                    "details": serializer.errors
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Call service layer to create employee
            try:
                employee = EmployeeService.create_employee(
                    name=serializer.validated_data['name'],
                    age=serializer.validated_data['age'],
                    salary=serializer.validated_data['salary'],
                    designation=serializer.validated_data['designation']
                )
                
                # Serialize the created employee
                result_serializer = EmployeeSerializer(employee)
                
                return Response({
                    "message": "Employee created successfully",
                    "data": result_serializer.data
                }, status=status.HTTP_201_CREATED)
            
            except InvalidEmployeeData as e:
                return Response({
                    "error": str(e.message)
                }, status=status.HTTP_400_BAD_REQUEST)
    
    except Exception as e:
        logger.error(f"Error in employee_list: {str(e)}")
        return Response({
            "error": "Internal server error",
            "details": str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ============================================
# EMPLOYEE DETAIL/UPDATE/DELETE ENDPOINTS
# ============================================

@extend_schema(
    request=EmployeeSerializer,
    responses={
        200: EmployeeSerializer,
        404: {'type': 'object', 'properties': {'error': {'type': 'string'}}},
        400: {'type': 'object', 'properties': {'error': {'type': 'string'}}}
    },
    description="GET: Retrieve a specific employee. PUT: Update an employee. DELETE: Delete an employee",
    tags=['employees']
)
@api_view(['GET', 'PUT', 'DELETE'])
def employee_detail(request, emp_id):
    """
    GET: Retrieve a specific employee by ID
    
    PUT: Update an employee with new information
    
    DELETE: Delete an employee from the system
    """
    try:
        if request.method == 'GET':
            # Get employee from service layer
            employee = EmployeeService.get_employee_by_id(emp_id)
            serializer = EmployeeDetailSerializer(employee)
            
            return Response({
                "message": "Employee found",
                "data": serializer.data
            }, status=status.HTTP_200_OK)
        
        elif request.method == 'PUT':
            # Validate incoming data
            serializer = EmployeeSerializer(data=request.data)
            
            if not serializer.is_valid():
                return Response({
                    "error": "Validation failed",
                    "details": serializer.errors
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Update employee through service layer
            try:
                employee = EmployeeService.update_employee(
                    emp_id,
                    name=serializer.validated_data['name'],
                    age=serializer.validated_data['age'],
                    salary=serializer.validated_data['salary'],
                    designation=serializer.validated_data['designation']
                )
                
                result_serializer = EmployeeSerializer(employee)
                
                return Response({
                    "message": "Employee updated successfully",
                    "data": result_serializer.data
                }, status=status.HTTP_200_OK)
            
            except InvalidEmployeeData as e:
                return Response({
                    "error": str(e.message)
                }, status=status.HTTP_400_BAD_REQUEST)
        
        elif request.method == 'DELETE':
            # Delete employee through service layer
            employee_data = EmployeeService.delete_employee(emp_id)
            
            return Response({
                "message": "Employee deleted successfully",
                "data": employee_data
            }, status=status.HTTP_200_OK)
    
    except EmployeeNotFound as e:
        return Response({
            "error": str(e.message)
        }, status=status.HTTP_404_NOT_FOUND)
    
    except Exception as e:
        logger.error(f"Error in employee_detail: {str(e)}")
        return Response({
            "error": "Internal server error",
            "details": str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ============================================
# SEARCH/FILTER ENDPOINTS
# ============================================

@extend_schema(
    parameters=[],
    responses={
        200: EmployeeListSerializer(many=True),
        400: {'type': 'object', 'properties': {'error': {'type': 'string'}}}
    },
    description="Search employees by name or designation",
    tags=['employees']
)
@api_view(['GET'])
def search_employees(request):
    """
    Search employees by name or designation.
    Query parameters: q (search term)
    """
    try:
        search_term = request.query_params.get('q', '').strip()
        
        if not search_term:
            return Response({
                "error": "Search term required",
                "details": "Please provide a search term using ?q=<search_term>"
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Search through service layer
        employees = EmployeeService.search_employees(search_term)
        serializer = EmployeeListSerializer(employees, many=True)
        
        return Response({
            "message": f"Search results for '{search_term}'",
            "count": len(serializer.data),
            "data": serializer.data
        }, status=status.HTTP_200_OK)
    
    except Exception as e:
        logger.error(f"Error in search_employees: {str(e)}")
        return Response({
            "error": "Search failed"
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ============================================
# STATISTICS/ANALYTICS ENDPOINTS
# ============================================

@extend_schema(
    responses={
        200: {'type': 'object', 'properties': {
            'total_employees': {'type': 'integer'},
            'total_salary': {'type': 'number'},
            'average_salary': {'type': 'number'}
        }}
    },
    description="Get employee statistics",
    tags=['statistics']
)
@api_view(['GET'])
def employee_statistics(request):
    """
    Get overall employee statistics.
    Returns total employees, total salary expense, and average salary.
    """
    try:
        total = EmployeeService.get_total_employees_count()
        total_salary = EmployeeService.get_total_salary_expense()
        avg_salary = EmployeeService.get_average_salary()
        
        return Response({
            "message": "Employee statistics",
            "data": {
                "total_employees": total,
                "total_salary_expense": total_salary,
                "average_salary": avg_salary
            }
        }, status=status.HTTP_200_OK)
    
    except Exception as e:
        logger.error(f"Error in employee_statistics: {str(e)}")
        return Response({
            "error": "Failed to fetch statistics"
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
