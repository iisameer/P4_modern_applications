from fastapi import FastAPI, Depends, HTTPException, Query, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.database import Base, engine, get_db
from app.models import Device
from app.schemas import DeviceCreate, DeviceRead

Base.metadata.create_all(bind=engine)

app = FastAPI(title="NetPulse API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def request_id_middleware(request: Request, call_next):
    request_id = request.headers.get("X-Request-ID", "netpulse-request")
    response: Response = await call_next(request)
    response.headers["X-Request-ID"] = request_id
    return response


@app.get("/devices", response_model=list[DeviceRead])
def list_devices(
    status: str | None = None,
    device_type: str | None = None,
    search: str | None = None,
    limit: int | None = Query(default=None, ge=1, le=100),
    offset: int | None = Query(default=None, ge=0),
    db: Session = Depends(get_db),
):
    query = db.query(Device)
    if status:
        query = query.filter(Device.status == status.lower())
    if device_type:
        query = query.filter(Device.device_type == device_type.lower())
    if search:
        pattern = f"%{search}%"
        query = query.filter(
            or_(Device.name.ilike(pattern), Device.ip_address.ilike(pattern),
                Device.device_type.ilike(pattern), Device.status.ilike(pattern))
        )

    query = query.order_by(Device.device_id)
    if offset is not None and limit is None:
        limit = 100
    if offset is not None:
        query = query.offset(offset)
    if limit is not None:
        query = query.limit(limit)
    return query.all()


@app.post("/devices", response_model=DeviceRead, status_code=201)
def create_device(payload: DeviceCreate, db: Session = Depends(get_db)):
    existing = db.query(Device).filter(
        (Device.name == payload.name) | (Device.ip_address == payload.ip_address)
    ).first()
    if existing:
        raise HTTPException(status_code=409, detail="Duplicate device: name or IP address already exists")

    device = Device(
        name=payload.name,
        device_type=payload.device_type,
        ip_address=payload.ip_address,
        status="offline",
    )
    db.add(device)
    db.commit()
    db.refresh(device)
    return device
