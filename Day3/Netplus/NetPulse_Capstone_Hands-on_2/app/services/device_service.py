from datetime import datetime, timezone

from app.models import Alert, Device, DeviceStatus
from app.repositories.contracts import DeviceRepository
from app.schemas import DeviceCreate


class DeviceAlreadyExistsError(Exception):
    pass


class DeviceNotFoundError(Exception):
    pass


class DeviceService:
    def __init__(self, repository: DeviceRepository) -> None:
        self.repository = repository

    def register_device(self, payload: DeviceCreate) -> Device:
        if self.repository.get_device(payload.device_id) is not None:
            raise DeviceAlreadyExistsError(payload.device_id)
        device = Device(
            device_id=payload.device_id,
            name=payload.name,
            device_type=payload.device_type,
            ip_address=str(payload.ip_address),
            status=payload.status,
        )
        return self.repository.add_device(device)

    def get_device(self, device_id: str) -> Device:
        device = self.repository.get_device(device_id)
        if device is None:
            raise DeviceNotFoundError(device_id)
        return device

    def list_devices(self) -> list[Device]:
        return self.repository.list_devices()

    def get_device_summary(self) -> dict[str, int | list[str]]:
        devices = self.repository.list_devices()
        device_types = {device.device_type for device in devices}
        return {
            "total_devices": len(devices),
            "online_count": sum(device.status == "online" for device in devices),
            "offline_count": sum(device.status == "offline" for device in devices),
            "device_types": sorted(device_types),
        }

    def update_status(self, device_id: str, new_status: DeviceStatus) -> Device:
        device = self.get_device(device_id)
        was_online = device.status == "online"
        self.repository.update_status(device, new_status)
        if was_online and new_status == "offline":
            self.repository.add_alert(
                Alert(
                    device_id=device_id,
                    message=f"Device {device_id} went offline",
                    timestamp=datetime.now(timezone.utc),
                )
            )
        return device

    def list_alerts(self) -> list[Alert]:
        return self.repository.list_alerts()