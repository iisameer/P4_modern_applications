from repositories import employee_repository
from config.logger_config import logger


# Create Employee
def create_employee(employee_data):

    logger.info("Creating employee")

    employee = employee_repository.create_employee(
        employee_data
    )

    logger.info(
        f"Employee created successfully. ID: {employee['id']}"
    )

    return employee


# Get All Employees
def get_all_employees():

    logger.info("Fetching employee records")

    employees = employee_repository.get_all_employees()

    logger.info(
        f"Total employees found: {len(employees)}"
    )

    return employees


# Get Employee By ID
def get_employee_by_id(emp_id):

    logger.info(f"Searching employee ID: {emp_id}")

    employee = employee_repository.get_employee_by_id(emp_id)

    if not employee:

        logger.warning(f"Employee not found: {emp_id}")

        return None

    logger.info(f"Employee found: {emp_id}")

    return employee


# Update Employee
def update_employee(emp_id, employee_data):

    logger.info(f"Updating employee ID: {emp_id}")

    employee = employee_repository.update_employee(
        emp_id,
        employee_data
    )

    if not employee:

        logger.warning(
            f"Employee not found for update: {emp_id}"
        )

        return None

    logger.info(f"Employee updated successfully: {emp_id}")

    return employee


# Delete Employee
def delete_employee(emp_id):

    logger.info(f"Deleting employee ID: {emp_id}")

    employee = employee_repository.delete_employee(emp_id)

    if not employee:

        logger.warning(
            f"Employee not found for deletion: {emp_id}"
        )

        return None

    logger.info(f"Employee deleted successfully: {emp_id}")

    return employee