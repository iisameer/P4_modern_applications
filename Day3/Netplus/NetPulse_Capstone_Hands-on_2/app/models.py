from dataclasses import dataclass
from datetime import datetime
from typing import Literal


DeviceStatus = Literal["online", "offline"]


@dataclass
class Device:
    device_id: str
    name: str
    device_type: str
    ip_address: str
    status: DeviceStatus


@dataclass
class Alert:
    device_id: str
    message: str
    timestamp: datetime