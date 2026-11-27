from fastapi import APIRouter, HTTPException

from models.employee_model import (
    EmployeeCreate,
    EmployeeUpdate,
    EmployeeResponse
)

from services import employee_service
from config.logger_config import logger


router = APIRouter(
    prefix="/employees",
    tags=["Employee Management"]
)


# CREATE EMPLOYEE
@router.post("/", response_model=EmployeeResponse)
def create_employee(employee: EmployeeCreate):

    logger.info("POST /employees called")

    result = employee_service.create_employee(
        employee.model_dump()
    )

    return result


# GET ALL EMPLOYEES
@router.get("/", response_model=list[EmployeeResponse])
def get_all_employees():

    logger.info("GET /employees called")

    return employee_service.get_all_employees()


# GET EMPLOYEE BY ID
@router.get("/{emp_id}", response_model=EmployeeResponse)
def get_employee(emp_id: int):

    logger.info(f"GET /employees/{emp_id} called")

    employee = employee_service.get_employee_by_id(emp_id)

    if not employee:

        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    return employee


# UPDATE EMPLOYEE
@router.put("/{emp_id}", response_model=EmployeeResponse)
def update_employee(emp_id: int, employee: EmployeeUpdate):

    logger.info(f"PUT /employees/{emp_id} called")

    employee_data = employee.model_dump(exclude_unset=True)

    result = employee_service.update_employee(
        emp_id,
        employee_data
    )

    if not result:

        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    return result


# DELETE EMPLOYEE
@router.delete("/{emp_id}")
def delete_employee(emp_id: int):

    logger.info(f"DELETE /employees/{emp_id} called")

    result = employee_service.delete_employee(emp_id)

    if not result:

        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    return {
        "message": "Employee deleted successfully",
        "employee": result
    }