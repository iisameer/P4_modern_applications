from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, status
from fastapi.responses import JSONResponse

from app.repositories.in_memory import InMemoryDeviceRepository
from app.schemas import (
    AlertResponse,
    DeviceCreate,
    DeviceResponse,
    DeviceSummary,
    ProbeResponse,
    StatusUpdate,
)
from app.services.device_service import (
    DeviceAlreadyExistsError,
    DeviceNotFoundError,
    DeviceService,
)
from app.services.probe import simulate_device_probe


repository = InMemoryDeviceRepository()
service = DeviceService(repository)


def get_device_service() -> DeviceService:
    return service


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    yield


app = FastAPI(title="NetPulse", lifespan=lifespan)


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
    device_service: DeviceService = Depends(get_device_service),
) -> DeviceResponse:
    return device_service.register_device(payload)


@app.get("/devices", response_model=list[DeviceResponse])
def list_devices(
    device_service: DeviceService = Depends(get_device_service),
) -> list[DeviceResponse]:
    return device_service.list_devices()


@app.get("/devices/summary", response_model=DeviceSummary)
def get_device_summary(
    device_service: DeviceService = Depends(get_device_service),
) -> DeviceSummary:
    return DeviceSummary(**device_service.get_device_summary())


@app.get("/devices/{device_id}/probe", response_model=ProbeResponse)
async def probe_device(
    device_id: str,
    device_service: DeviceService = Depends(get_device_service),
) -> ProbeResponse:
    device_service.get_device(device_id)
    return ProbeResponse(**await simulate_device_probe(device_id))


@app.get("/devices/{device_id}", response_model=DeviceResponse)
def get_device(
    device_id: str,
    device_service: DeviceService = Depends(get_device_service),
) -> DeviceResponse:
    return device_service.get_device(device_id)


@app.patch("/devices/{device_id}/status", response_model=DeviceResponse)
def update_device_status(
    device_id: str,
    payload: StatusUpdate,
    device_service: DeviceService = Depends(get_device_service),
) -> DeviceResponse:
    return device_service.update_status(device_id, payload.status)


@app.get("/alerts", response_model=list[AlertResponse])
def list_alerts(
    device_service: DeviceService = Depends(get_device_service),
) -> list[AlertResponse]:
    return device_service.list_alerts()