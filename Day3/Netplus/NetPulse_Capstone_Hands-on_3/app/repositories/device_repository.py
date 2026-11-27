from __future__ import annotations

from typing import Protocol

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models import AlertRow, DeviceRow


class DeviceRepository(Protocol):
    def create(self, device: DeviceRow) -> DeviceRow: ...

    def get(self, device_id: str) -> DeviceRow | None: ...

    def list(self) -> list[DeviceRow]: ...

    def update_status(self, device: DeviceRow, status: str) -> DeviceRow: ...

    def add_alert(self, device_id: str, message: str) -> AlertRow: ...

    def list_alerts(self) -> list[AlertRow]: ...


class SQLAlchemyDeviceRepository:
    def __init__(self, session: Session) -> None:
        self.session = session

    def create(self, device: DeviceRow) -> DeviceRow:
        self.session.add(device)
        self.session.flush()
        return device

    def get(self, device_id: str) -> DeviceRow | None:
        return self.session.scalar(
            select(DeviceRow).where(DeviceRow.device_id == device_id)
        )

    def list(self) -> list[DeviceRow]:
        statement = select(DeviceRow).order_by(DeviceRow.device_id)
        return list(self.session.scalars(statement))

    def update_status(self, device: DeviceRow, status: str) -> DeviceRow:
        device.status = status
        self.session.add(device)
        self.session.flush()
        return device

    def add_alert(self, device_id: str, message: str) -> AlertRow:
        alert = AlertRow(device_id=device_id, message=message)
        self.session.add(alert)
        self.session.flush()
        return alert

    def list_alerts(self) -> list[AlertRow]:
        statement = select(AlertRow).order_by(AlertRow.id)
        return list(self.session.scalars(statement))