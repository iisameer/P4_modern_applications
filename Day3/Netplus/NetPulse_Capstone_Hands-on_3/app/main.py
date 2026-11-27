from contextlib import asynccontextmanager
from collections.abc import AsyncIterator

from fastapi import Depends, FastAPI, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from app.db.database import Base, engine, get_session
from app.db import models  # noqa: F401
from app.repositories.device_repository import SQLAlchemyDeviceRepository
from app.schemas import (
    AlertResponse,
    DeviceCreate,
    DeviceResponse,
    DeviceSummary,
    ProbeResponse,
    StatusUpdate,
)
from app.services import (
    DeviceAlreadyExistsError,
    DeviceNotFoundError,
    DeviceService,
)


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="NetPulse", lifespan=lifespan)


def get_device_service(
    session: Session = Depends(get_session, scope="function"),
) -> DeviceService:
    return DeviceService(SQLAlchemyDeviceRepository(session))


@app.exception_handler(DeviceAlreadyExistsError)
async def duplicate_device_handler(_, exc: DeviceAlreadyExistsError) -> JSONResponse:
    return JSONResponse(
        status_code=status.HTTP_409_CONFLICT,
        content={"detail": f"Device '{exc}' already exists"},
    )


@app.exception_handler(DeviceNotFoundError)
async def missing_device_handler(_, exc: DeviceNotFoundError) -> JSONResponse:
    return JSONResponse(
        status_code=status.HTTP_404_NOT_FOUND,
        content={"detail": f"Device '{exc}' not found"},
    )


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/devices", response_model=DeviceResponse, status_code=201)
def create_device(
    payload: DeviceCreate,
    service: DeviceService = Depends(get_device_service),
) -> DeviceResponse:
    return service.create_device(payload)


@app.get("/devices", response_model=list[DeviceResponse])
def list_devices(
    service: DeviceService = Depends(get_device_service),
) -> list[DeviceResponse]:
    return service.list_devices()


@app.get("/devices/summary", response_model=DeviceSummary)
def device_summary(
    service: DeviceService = Depends(get_device_service),
) -> DeviceSummary:
    devices = service.list_devices()
    return DeviceSummary(
        total_devices=len(devices),
        online_count=sum(device.status == "online" for device in devices),
        offline_count=sum(device.status == "offline" for device in devices),
        device_types=sorted({device.device_type for device in devices}),
    )


@app.get("/devices/{device_id}/probe", response_model=ProbeResponse)
async def probe_device(
    device_id: str,
    service: DeviceService = Depends(get_device_service),
) -> ProbeResponse:
    service.get_device(device_id)
    return ProbeResponse(device_id=device_id, simulated=True, reachable=True)


@app.get("/devices/{device_id}", response_model=DeviceResponse)
def get_device(
    device_id: str,
    service: DeviceService = Depends(get_device_service),
) -> DeviceResponse:
    return service.get_device(device_id)


@app.patch("/devices/{device_id}/status", response_model=DeviceResponse)
def update_device_status(
    device_id: str,
    payload: StatusUpdate,
    service: DeviceService = Depends(get_device_service),
) -> DeviceResponse:
    return service.update_status(device_id, payload.status)


@app.get("/alerts", response_model=list[AlertResponse])
def list_alerts(
    service: DeviceService = Depends(get_device_service),
) -> list[AlertResponse]:
    return service.list_alerts()