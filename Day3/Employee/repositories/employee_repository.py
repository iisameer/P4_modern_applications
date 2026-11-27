from config.logger_config import logger

# List to store employee dictionaries
employees = []

# Set to maintain unique employee IDs
employee_ids = set()


# Generate next employee ID
def generate_employee_id():

    if not employee_ids:
        return 1

    return max(employee_ids) + 1


# Create Employee
def create_employee(employee_data):

    emp_id = generate_employee_id()

    employee = {
        "id": emp_id,
        **employee_data
    }

    employees.append(employee)
    employee_ids.add(emp_id)

    logger.debug(f"Employee stored: {emp_id}")

    return employee


# Get All Employees
def get_all_employees():

    logger.debug("Fetching all employees")

    return employees


# Get Employee By ID
def get_employee_by_id(emp_id):

    for employee in employees:

        if employee["id"] == emp_id:
            return employee

    return None


# Update Employee
def update_employee(emp_id, employee_data):

    employee = get_employee_by_id(emp_id)

    if employee:

        employee.update(employee_data)

        logger.debug(f"Employee updated in storage: {emp_id}")

        return employee

    return None


# Delete Employee
def delete_employee(emp_id):

    employee = get_employee_by_id(emp_id)

    if employee:

        employees.remove(employee)
        employee_ids.remove(emp_id)

        logger.debug(f"Employee deleted from storage: {emp_id}")

        return employee

    return None