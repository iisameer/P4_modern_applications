import structlog

from app.db.models import AlertRow, DeviceRow
from app.logging_config import safe_device_id
from app.repositories.device_repository import DeviceRepository
from app.schemas import DeviceCreate

logger = structlog.get_logger("netpulse.services")


class DeviceAlreadyExistsError(Exception):
    pass


class DeviceNotFoundError(Exception):
    pass


class DeviceService:
    def __init__(self, repository: DeviceRepository) -> None:
        self.repository = repository

    def create_device(self, payload: DeviceCreate) -> DeviceRow:
        if self.repository.get(payload.device_id) is not None:
            raise DeviceAlreadyExistsError(payload.device_id)
        device = DeviceRow(
            device_id=payload.device_id,
            name=payload.name,
            device_type=payload.device_type,
            ip_address=str(payload.ip_address),
            status=payload.status,
        )
        created = self.repository.create(device)
        logger.info("device_registered", device_id=safe_device_id(created.device_id))
        return created

    def get_device(self, device_id: str) -> DeviceRow:
        device = self.repository.get(device_id)
        if device is None:
            raise DeviceNotFoundError(device_id)
        return device

    def list_devices(self) -> list[DeviceRow]:
        return self.repository.list()

    def update_status(self, device_id: str, status: str) -> DeviceRow:
        device = self.get_device(device_id)
        was_online = device.status == "online"
        previous_status = device.status
        device = self.repository.update_status(device, status)
        if previous_status != status:
            logger.info(
                "device_status_changed",
                device_id=safe_device_id(device_id),
                old_status=previous_status,
                new_status=status,
            )
        if was_online and status == "offline":
            self.repository.add_alert(
                device_id, f"Device {device_id} went offline"
            )
            logger.info(
                "offline_alert_created", device_id=safe_device_id(device_id)
            )
        return device

    def list_alerts(self) -> list[AlertRow]:
        return self.repository.list_alerts()