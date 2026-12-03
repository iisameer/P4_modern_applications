
from fastapi import FastAPI, HTTPException
from fastapi.responses import JSONResponse
import httpx

app = FastAPI(title="Employee Management API Gateway")

EMPLOYEE_SERVICE_URL = "http://127.0.0.1:8000"
DEPARTMENT_SERVICE_URL = "http://127.0.0.1:8001"


@app.get("/employees/{employee_id}")
async def get_employee(employee_id: int):

    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                f"{EMPLOYEE_SERVICE_URL}/employees/{employee_id}"
            )

            return JSONResponse(
                content=response.json(),
                status_code=response.status_code
            )

        except httpx.RequestError:
            raise HTTPException(status_code=503, detail="Employee service unavailable")


@app.post("/employees")
async def create_employee(employee: dict):

    async with httpx.AsyncClient() as client:
        try:
            response = await client.post(
                f"{EMPLOYEE_SERVICE_URL}/employees",
                json=employee
            )

            return JSONResponse(
                content=response.json(),
                status_code=response.status_code
            )

        except httpx.RequestError:
            raise HTTPException(status_code=503, detail="Employee service unavailable")


@app.delete("/employees/{employee_id}")
async def delete_employee(employee_id: int):

    async with httpx.AsyncClient() as client:
        try:
            response = await client.delete(
                f"{EMPLOYEE_SERVICE_URL}/employees/{employee_id}"
            )

            return JSONResponse(
                content=response.json(),
                status_code=response.status_code
            )

        except httpx.RequestError:
            raise HTTPException(status_code=503, detail="Employee service unavailable")


@app.get("/departments/{department_id}")
async def get_department(department_id: int):

    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                f"{DEPARTMENT_SERVICE_URL}/departments/{department_id}"
            )

            return JSONResponse(
                content=response.json(),
                status_code=response.status_code
            )

        except httpx.RequestError:
            raise HTTPException(status_code=503, detail="Department service unavailable")
