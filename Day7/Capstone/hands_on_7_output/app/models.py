import uuid
from sqlalchemy import Column, String
from sqlalchemy import DateTime
from datetime import datetime, timezone
from app.database import Base


class Device(Base):
    __tablename__ = "devices"

    device_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False, unique=True)
    device_type = Column(String, nullable=False)
    ip_address = Column(String, nullable=False)
    status = Column(String, nullable=False, default="offline")


class Alert(Base):
    __tablename__ = "alerts"

    alert_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    device_id = Column(String, nullable=False)
    title = Column(String, nullable=False)
    severity = Column(String, nullable=False)
    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))
