import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.pool import StaticPool
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db
from app.main import app
from app.models import Device
from app.models import Alert

engine = create_engine(
    "sqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base.metadata.create_all(bind=engine)


@pytest.fixture()
def client():
    db = TestingSession()
    db.query(Device).delete()
    db.query(Alert).delete()
    db.commit()
    db.close()

    def override_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def test_list_devices_empty(client):
    assert client.get("/devices").json() == []


def test_filter_limit_offset_and_validation(client):
    db = TestingSession()
    for i in range(3):
        db.add(Device(name=f"Router-{i}", device_type="router", ip_address=f"10.0.0.{i}", status="online"))
    db.commit()
    db.close()

    assert len(client.get("/devices?limit=2&offset=1").json()) == 2
    assert len(client.get("/devices?status=online").json()) == 3
    assert len(client.get("/devices?device_type=router").json()) == 3
    assert client.get("/devices?limit=0").status_code == 422
    assert client.get("/devices?limit=101").status_code == 422
    assert client.get("/devices?offset=-1").status_code == 422


def test_create_and_duplicate_device(client):
    payload = {
        "name": "Chennai-Edge-Router",
        "device_type": "router",
        "ip_address": "192.168.80.10",
    }
    created = client.post("/devices", json=payload)
    assert created.status_code == 201
    assert created.json()["status"] == "offline"
    assert client.get("/devices?search=Chennai").json()[0]["name"] == "Chennai-Edge-Router"

    duplicate = client.post("/devices", json=payload)
    assert duplicate.status_code == 409
    assert "duplicate" in duplicate.json()["detail"].lower()


def test_registration_validation(client):
    assert client.post("/devices", json={
        "name": "AB",
        "device_type": "router",
        "ip_address": "192.168.80.10",
    }).status_code == 422


def test_empty_analytics(client):
    data = client.get("/analytics/devices").json()
    assert data["total_devices"] == 0
    assert data["total_alerts"] == 0
    assert data["repeated_alert_devices"] == []
    assert data["latest_alerts"] == []


def test_analytics_joins_repeated_and_latest(client):
    db = TestingSession()
    router = Device(name="RTR-103", device_type="router", ip_address="10.1.1.103", status="online")
    switch = Device(name="SW-200", device_type="switch", ip_address="10.1.1.200", status="offline")
    db.add_all([router, switch])
    db.commit()
    db.refresh(router)
    db.refresh(switch)

    db.add_all([
        Alert(device_id=router.device_id, title="DEMO-1", severity="critical"),
        Alert(device_id=router.device_id, title="DEMO-2", severity="warning"),
        Alert(device_id=switch.device_id, title="DEMO-3", severity="warning"),
    ])
    db.commit()
    db.close()

    data = client.get("/analytics/devices").json()
    assert data["total_devices"] == 2
    assert data["online_devices"] == 1
    assert data["offline_devices"] == 1
    assert data["total_alerts"] == 3
    assert data["repeated_alert_device_count"] == 1
    assert data["repeated_alert_devices"][0]["name"] == "RTR-103"
    assert data["repeated_alert_devices"][0]["alert_count"] == 2
    assert len(data["latest_alerts"]) == 2

    assert client.post("/devices", json={
        "name": "Valid-Device",
        "device_type": "firewall",
        "ip_address": "192.168.80.11",
    }).status_code == 422

    assert client.post("/devices", json={
        "name": "Valid-Device",
        "device_type": "router",
        "ip_address": "not-an-ip",
    }).status_code == 422
