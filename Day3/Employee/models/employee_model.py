from pydantic import BaseModel


class EmployeeCreate(BaseModel):
    name: str
    age: int
    department: str
    salary: float


class EmployeeUpdate(BaseModel):
    name: str | None = None
    age: int | None = None
    department: str | None = None
    salary: float | None = None


class EmployeeResponse(BaseModel):
    id: int
    name: str
    age: int
    department: str
    salary: float