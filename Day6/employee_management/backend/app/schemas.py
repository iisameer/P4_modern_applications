from pydantic import BaseModel, ConfigDict, Field, field_validator


class EmployeeBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    age: int = Field(..., ge=18, le=100)
    salary: float = Field(..., gt=0, le=9_999_999_999)
    designation: str = Field(..., min_length=2, max_length=100)

    @field_validator("name", "designation")
    @classmethod
    def strip_and_check(cls, value: str) -> str:
        value = value.strip()
        if len(value) < 2:
            raise ValueError("must contain at least 2 non-space characters")
        return value


class EmployeeCreate(EmployeeBase):
    pass


class EmployeeUpdate(EmployeeBase):
    pass


class EmployeeOut(EmployeeBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
