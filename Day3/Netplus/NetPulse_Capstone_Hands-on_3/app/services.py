from app.db.models import AlertRow, DeviceRow
from app.repositories.device_repository import DeviceRepository
from app.schemas import DeviceCreate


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
        return self.repository.create(device)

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
        device = self.repository.update_status(device, status)
        if was_online and status == "offline":
            self.repository.add_alert(
                device_id, f"Device {device_id} went offline"
            )
        return device

    def list_alerts(self) -> list[AlertRow]:
        return self.repository.list_alerts()