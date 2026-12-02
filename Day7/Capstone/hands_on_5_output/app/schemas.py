from pydantic import BaseModel


class DeviceRead(BaseModel):
    device_id: str
    name: str
    device_type: str
    ip_address: str
    status: str

    model_config = {"from_attributes": True}


class DeviceCreate(BaseModel):
    name: str
    device_type: str
    ip_address: str
