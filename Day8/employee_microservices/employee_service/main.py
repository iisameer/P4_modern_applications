
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import httpx

from database import get_db_connection

app = FastAPI()


class Employee(BaseModel):
    name: str
    department_id: int


@app.get("/employees")
def get_all_employees():

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute("SELECT * FROM employees")
        employees = cursor.fetchall()

        return employees

    finally:
        cursor.close()
        connection.close()


@app.get("/employees/{employee_id}")
async def get_employee(employee_id: int):

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT * FROM employees WHERE id = %s",
            (employee_id,)
        )

        employee = cursor.fetchone()

    finally:
        cursor.close()
        connection.close()

    if employee is None:
        raise HTTPException(status_code=404, detail="Employee not found")

    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                f"http://127.0.0.1:8001/departments/{employee['department_id']}"
            )
            response.raise_for_status()
            department = response.json()

        except httpx.HTTPError:
            raise HTTPException(
                status_code=502,
                detail="Department service unavailable"
            )

    return {
        "employee_id": employee["id"],
        "employee_name": employee["name"],
        "department_id": employee["department_id"],
        "department_name": department["name"]
    }


@app.post("/employees", status_code=201)
def create_employee(employee: Employee):

    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            INSERT INTO employees (name, department_id)
            VALUES (%s, %s)
            """,
            (employee.name, employee.department_id)
        )

        connection.commit()

        employee_id = cursor.lastrowid

        return {
            "message": "Employee created successfully",
            "employee": {
                "id": employee_id,
                "name": employee.name,
                "department_id": employee.department_id
            }
        }

    except Exception:
        connection.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to create employee"
        )

    finally:
        cursor.close()
        connection.close()


@app.delete("/employees/{employee_id}")
def delete_employee(employee_id: int):

    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            "DELETE FROM employees WHERE id = %s",
            (employee_id,)
        )

        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="Employee not found"
            )

        connection.commit()

        return {
            "message": "Employee deleted successfully",
            "employee_id": employee_id
        }

    except HTTPException:
        connection.rollback()
        raise

    except Exception:
        connection.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to delete employee"
        )

    finally:
        cursor.close()
        connection.close()
