from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from database import get_connection

app = FastAPI(title="Employee Management System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["*"],
)


# Request model for adding an employee
class Employee(BaseModel):
    name: str
    age: int = Field(gt=0)
    salary: float = Field(ge=0)
    designation: str


# 1. GET: Display all employees
@app.get("/employees")
def get_all_employees():
    connection = None
    cursor = None

    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("SELECT * FROM employees")
        employees = cursor.fetchall()

        return employees

    except Exception:
        raise HTTPException(status_code=500, detail="Unable to fetch employees")

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# 2. GET: Display employee by ID
@app.get("/employees/{id}")
def get_employee_by_id(id: int):
    connection = None
    cursor = None

    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("SELECT * FROM employees WHERE id = %s", (id,))
        employee = cursor.fetchone()

        if employee is None:
            raise HTTPException(status_code=404, detail="Employee not found")

        return employee

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=500, detail="Unable to fetch employee")

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# 3. POST: Add a new employee
@app.post("/employees", status_code=201)
def add_employee(employee: Employee):
    connection = None
    cursor = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        query = """
            INSERT INTO employees (name, age, salary, designation)
            VALUES (%s, %s, %s, %s)
        """

        values = (
            employee.name,
            employee.age,
            employee.salary,
            employee.designation
        )

        cursor.execute(query, values)
        connection.commit()

        return {
            "message": "Employee added successfully",
            "employee_id": cursor.lastrowid
        }

    except Exception:
        if connection:
            connection.rollback()
        raise HTTPException(status_code=500, detail="Unable to add employee")

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# 4. DELETE: Delete all employees
@app.delete("/employees")
def delete_all_employees():
    connection = None
    cursor = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        cursor.execute("DELETE FROM employees")
        deleted_count = cursor.rowcount

        connection.commit()

        return {
            "message": "Employee records deleted successfully",
            "deleted_count": deleted_count
        }

    except Exception:
        if connection:
            connection.rollback()
        raise HTTPException(status_code=500, detail="Unable to delete employees")

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# 5. DELETE: Delete employee by ID
@app.delete("/employees/{id}")
def delete_employee_by_id(id: int):
    connection = None
    cursor = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        cursor.execute("DELETE FROM employees WHERE id = %s", (id,))

        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Employee not found")

        connection.commit()

        return {
            "message": "Employee deleted successfully",
            "employee_id": id
        }

    except HTTPException:
        raise
    except Exception:
        if connection:
            connection.rollback()
        raise HTTPException(status_code=500, detail="Unable to delete employee")

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()