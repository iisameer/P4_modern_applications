
from fastapi import FastAPI

app = FastAPI()

departments = {
    101: {"id": 101, "name": "Software Engineering"},
    102: {"id": 102, "name": "Testing"},
    103: {"id": 103, "name": "Human Resources"}
}

@app.get("/departments/{department_id}")
def get_department(department_id: int):

    department = departments.get(department_id)

    if department is None:
        return {"message": "Department not found"}

    return department
