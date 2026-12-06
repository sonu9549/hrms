import uuid
from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.db import get_db
from app.models import Employee

router = APIRouter()

class EmployeeCreate(BaseModel):
    employee_code: str
    first_name: str
    last_name: str
    work_email: str
    date_of_joining: date

class EmployeeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    employee_code: str
    first_name: str
    last_name: str
    work_email: str
    date_of_joining: date
    employment_status: str

@router.get("/employees", response_model=list[EmployeeOut])
async def list_employees(db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(select(Employee).order_by(Employee.first_name))).scalars().all()
    return list(rows)

@router.post("/employees", response_model=EmployeeOut, status_code=201)
async def create_employee(payload: EmployeeCreate, db: AsyncSession = Depends(get_db)):
    emp = Employee(**payload.model_dump())
    db.add(emp)
    try:
        await db.commit()
    except Exception:
        await db.rollback()
        raise HTTPException(400, "Could not create employee")
    await db.refresh(emp)
    return emp