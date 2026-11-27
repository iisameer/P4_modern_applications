from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.db.database import Base, get_session
from app.main import app


@pytest.fixture
def client(tmp_path, monkeypatch: pytest.MonkeyPatch) -> Generator[TestClient, None, None]:
    engine = create_engine(
        f"sqlite:///{tmp_path / 'test_netpulse.db'}",
        connect_args={"check_same_thread": False},
    )
    Base.metadata.create_all(bind=engine)
    monkeypatch.setattr("app.main.engine", engine)
    test_sessions = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)

    def override_session() -> Generator[Session, None, None]:
        session = test_sessions()
        try:
            yield session
            session.commit()
        except Exception:
            session.rollback()
            raise
        finally:
            session.close()

    app.dependency_overrides[get_session] = override_session
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    engine.dispose()


def device_payload(device_id: str = "RTR-101") -> dict[str, str]:
    return {
        "device_id": device_id,
        "name": "Branch Router",
        "device_type": "router",
        "ip_address": "192.168.10.1",
        "status": "online",
    }


def test_device_lifecycle_summary_and_single_alert(client: TestClient) -> None:
    created = client.post("/devices", json=device_payload())
    assert created.status_code == 201
    assert created.json()["device_id"] == "RTR-101"

    second = device_payload("SW-102")
    second.update(name="Floor Switch", device_type="switch", ip_address="192.168.10.2")
    assert client.post("/devices", json=second).status_code == 201
    assert client.get("/devices/summary").json() == {
        "total_devices": 2,
        "online_count": 2,
        "offline_count": 0,
        "device_types": ["router", "switch"],
    }

    assert client.patch(
        "/devices/RTR-101/status", json={"status": "offline"}
    ).status_code == 200
    assert len(client.get("/alerts").json()) == 1
    client.patch("/devices/RTR-101/status", json={"status": "offline"})
    assert len(client.get("/alerts").json()) == 1

    assert client.get("/devices/RTR-101/probe").json() == {
        "device_id": "RTR-101",
        "simulated": True,
        "reachable": True,
    }
    assert client.get("/devices/RTR-101").json()["status"] == "offline"


def test_duplicate_missing_and_validation_errors(client: TestClient) -> None:
    assert client.post("/devices", json=device_payload()).status_code == 201
    assert client.post("/devices", json=device_payload()).status_code == 409
    assert client.get("/devices/UNKNOWN").status_code == 404
    assert client.post("/devices", json={"device_id": "invalid"}).status_code == 422
    assert client.patch(
        "/devices/RTR-101/status", json={"status": "unknown"}
    ).status_code == 422


def test_database_records_survive_separate_sessions(client: TestClient) -> None:
    client.post("/devices", json=device_payload())
    assert client.get("/devices").json()[0]["device_id"] == "RTR-101"