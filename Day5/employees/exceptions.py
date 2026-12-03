# ============================================
# EXCEPTION LAYER (Custom Exceptions)
# ============================================

class EmployeeManagementException(Exception):
    """
    Base exception for all employee management operations.
    """
    pass


class EmployeeNotFound(EmployeeManagementException):
    """
    Exception raised when an employee is not found.
    """
    def __init__(self, message="Employee not found"):
        self.message = message
        super().__init__(self.message)


class InvalidEmployeeData(EmployeeManagementException):
    """
    Exception raised when employee data is invalid.
    """
    def __init__(self, message="Invalid employee data"):
        self.message = message
        super().__init__(self.message)


class DuplicateEmployeeError(EmployeeManagementException):
    """
    Exception raised when trying to create duplicate employee.
    """
    def __init__(self, message="Employee already exists"):
        self.message = message
        super().__init__(self.message)


class EmployeePermissionError(EmployeeManagementException):
    """
    Exception raised when user doesn't have permission for operation.
    """
    def __init__(self, message="Permission denied"):
        self.message = message
        super().__init__(self.message)
