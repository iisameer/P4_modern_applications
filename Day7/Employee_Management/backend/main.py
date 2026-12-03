import logging
import os
from decimal import Decimal
from pathlib import Path

import mysql.connector
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from mysql.connector import Error
from pydantic import BaseModel

load_dotenv(Path(__file__).with_name(".env"))
logger = logging.getLogger(__name__)

app = FastAPI(title="Employee Management API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET"],
    allow_headers=["*"],
)


class Employee(BaseModel):
    id: int
    name: str
    age: int
    salary: Decimal
    designation: str


def fetch_employees(employee_id: int | None = None):
    try:
        connection = mysql.connector.connect(
            host=os.getenv("DB_HOST", "127.0.0.1"),
            port=int(os.getenv("DB_PORT", "3306")),
            user=os.getenv("DB_USER", "employee_reader"),
            password=os.getenv("DB_PASSWORD", ""),
            database=os.getenv("DB_NAME", "employee_management"),
        )
        try:
            cursor = connection.cursor(dictionary=True)
            try:
                if employee_id is None:
                    cursor.execute(
                        "SELECT id, name, age, salary, designation FROM employees ORDER BY id"
                    )
                    return cursor.fetchall()

                cursor.execute(
                    "SELECT id, name, age, salary, designation FROM employees WHERE id = %s",
                    (employee_id,),
                )
                return cursor.fetchone()
            finally:
                cursor.close()
        finally:
            connection.close()
    except Error as exc:
        logger.exception("Could not read employees from MySQL")
        raise HTTPException(status_code=503, detail="Database unavailable") from exc


@app.get("/employees", response_model=list[Employee])
def get_employees():
    return fetch_employees()


@app.get("/employees/{employee_id}", response_model=Employee)
def get_employee(employee_id: int):
    employee = fetch_employees(employee_id)
    if employee is None:
        raise HTTPException(status_code=404, detail="Employee not found")
    return employee
