import asyncio

import pytest

from app.repositories.in_memory import InMemoryDeviceRepository
from app.schemas import DeviceCreate
from app.services.device_service import (
    DeviceAlreadyExistsError,
    DeviceNotFoundError,
    DeviceService,
)
from app.services.probe import simulate_device_probe


def make_service() -> DeviceService:
    return DeviceService(InMemoryDeviceRepository())


def make_device(
    device_id: str = "RTR-101",
    device_type: str = "router",
    status: str = "online",
) -> DeviceCreate:
    return DeviceCreate(
        device_id=device_id,
        name="Branch Router",
        device_type=device_type,
        ip_address="192.168.10.1",
        status=status,
    )


def test_empty_summary() -> None:
    assert make_service().get_device_summary() == {
        "total_devices": 0,
        "online_count": 0,
        "offline_count": 0,
        "device_types": [],
    }


def test_populated_summary_counts_and_sorts_unique_types() -> None:
    service = make_service()
    service.register_device(make_device("RTR-101", "router"))
    service.register_device(make_device("SW-102", "switch"))
    service.register_device(make_device("RTR-103", "router"))
    service.update_status("RTR-101", "offline")

    assert service.get_device_summary() == {
        "total_devices": 3,
        "online_count": 2,
        "offline_count": 1,
        "device_types": ["router", "switch"],
    }


def test_duplicate_device_raises_domain_error() -> None:
    service = make_service()
    service.register_device(make_device())
    with pytest.raises(DeviceAlreadyExistsError):
        service.register_device(make_device())


def test_missing_device_raises_domain_error() -> None:
    with pytest.raises(DeviceNotFoundError):
        make_service().get_device("UNKNOWN")


def test_only_online_to_offline_creates_one_alert() -> None:
    service = make_service()
    service.register_device(make_device())

    service.update_status("RTR-101", "offline")
    service.update_status("RTR-101", "offline")

    alerts = service.list_alerts()
    assert len(alerts) == 1
    assert alerts[0].device_id == "RTR-101"


def test_probe_returns_simulated_result() -> None:
    result = asyncio.run(simulate_device_probe("RTR-101"))
    assert result == {
        "device_id": "RTR-101",
        "reachable": True,
        "simulated": True,
    }


def test_probe_does_not_change_device_or_alerts() -> None:
    service = make_service()
    device = service.register_device(make_device())
    result = asyncio.run(simulate_device_probe(device.device_id))

    assert result["simulated"] is True
    assert service.get_device(device.device_id).status == "online"
    assert service.list_alerts() == []