from sqlalchemy import Column, Integer, Numeric, String

from .database import Base


class Employee(Base):
    __tablename__ = "employees"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    age = Column(Integer, nullable=False)
    salary = Column(Numeric(12, 2), nullable=False)
    designation = Column(String(100), nullable=False)
