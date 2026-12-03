from fastapi import FastAPI, Depends, HTTPException, Query, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import or_, func
from sqlalchemy.orm import aliased
from sqlalchemy.orm import Session

from app.database import Base, engine, get_db
from app.models import Device, Alert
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


@app.get("/analytics/devices")
def device_analytics(db: Session = Depends(get_db)):
    devices = db.query(Device).all()
    total = len(devices)
    online = sum(device.status.lower() == "online" for device in devices)
    offline = sum(device.status.lower() == "offline" for device in devices)

    grouped = (
        db.query(Device.device_type, Device.status, func.count(Device.device_id))
        .group_by(Device.device_type, Device.status)
        .all()
    )
    by_type = {}
    for device_type, status, count in grouped:
        key = (device_type or "unknown").lower()
        by_type.setdefault(key, {"online": 0, "offline": 0})
        if status.lower() in by_type[key]:
            by_type[key][status.lower()] = count

    alert_counts = (
        db.query(Alert.device_id, func.count(Alert.alert_id).label("count"))
        .group_by(Alert.device_id)
        .all()
    )
    count_by_device = {row.device_id: row.count for row in alert_counts}

    repeated_rows = (
        db.query(Device, func.count(Alert.alert_id).label("alert_count"))
        .outerjoin(Alert, Alert.device_id == Device.device_id)
        .group_by(Device.device_id, Device.name)
        .having(func.count(Alert.alert_id) > 1)
        .order_by(Device.name)
        .all()
    )
    repeated_alerts = [
        {
            "device_id": device.device_id,
            "name": device.name,
            "alert_count": alert_count,
        }
        for device, alert_count in repeated_rows
    ]

    latest = aliased(Alert)
    latest_rows = (
        db.query(Device, Alert)
        .join(Alert, Alert.device_id == Device.device_id)
        .filter(
            ~db.query(latest.alert_id)
            .filter(
                latest.device_id == Alert.device_id,
                latest.created_at > Alert.created_at,
            )
            .exists()
        )
        .order_by(Alert.created_at.desc(), Alert.alert_id.desc())
        .limit(10)
        .all()
    )
    latest_alerts = [
        {
            "alert_id": alert.alert_id,
            "device_id": device.device_id,
            "device_name": device.name,
            "title": alert.title,
            "severity": alert.severity,
            "created_at": alert.created_at.isoformat() if alert.created_at else None,
        }
        for device, alert in latest_rows
    ]

    return {
        "total_devices": total,
        "online_devices": online,
        "offline_devices": offline,
        "device_types": by_type,
        "total_alerts": sum(count_by_device.values()),
        "repeated_alert_device_count": len(repeated_alerts),
        "repeated_alert_devices": repeated_alerts,
        "latest_alerts": latest_alerts,
    }
