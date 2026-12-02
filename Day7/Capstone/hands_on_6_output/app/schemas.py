import ipaddress
from typing import Literal

from pydantic import BaseModel, field_validator


class DeviceRead(BaseModel):
    device_id: str
    name: str
    device_type: str
    ip_address: str
    status: str

    model_config = {"from_attributes": True}


class DeviceCreate(BaseModel):
    name: str
    device_type: Literal["router", "switch", "server"]
    ip_address: str

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        value = value.strip()
        if len(value) < 3:
            raise ValueError("Device name must be at least 3 characters")
        return value

    @field_validator("ip_address")
    @classmethod
    def validate_ip_address(cls, value: str) -> str:
        value = value.strip()
        try:
            ipaddress.ip_address(value)
        except ValueError as error:
            raise ValueError("IP address must be a valid IPv4 or IPv6 address") from error
        return value
