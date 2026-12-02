from collections.abc import Generator
from datetime import datetime
import logging
import json
import re
from io import StringIO

import pytest
import structlog
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.db.database import Base, get_session
from app.logging_config import configure_logging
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


@pytest.fixture
def json_log_output() -> Generator[StringIO, None, None]:
    configure_logging()
    logger = logging.getLogger("netpulse")
    output = StringIO()
    handler = logging.StreamHandler(output)
    handler.setFormatter(logger.handlers[0].formatter)
    logger.addHandler(handler)
    try:
        yield output
    finally:
        logger.removeHandler(handler)


def parse_log_events(output: str) -> list[dict[str, object]]:
    return [json.loads(line) for line in output.splitlines() if line.startswith("{")]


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


def test_request_id_is_generated_validated_and_returned(
    client: TestClient, json_log_output: StringIO
) -> None:
    generated = client.get("/health?token=query-secret")
    assert re.fullmatch(r"[0-9a-f]{32}", generated.headers["X-Request-ID"])

    supplied = client.get("/health", headers={"X-Request-ID": "lab-trace-101"})
    assert supplied.headers["X-Request-ID"] == "lab-trace-101"

    invalid = client.get("/health", headers={"X-Request-ID": "not a safe id"})
    assert re.fullmatch(r"[0-9a-f]{32}", invalid.headers["X-Request-ID"])

    output = json_log_output.getvalue()
    events = parse_log_events(output)
    completed = [event for event in events if event.get("event") == "request_completed"]
    assert any(event.get("request_id") == "lab-trace-101" for event in completed)
    assert "not a safe id" not in output
    assert "query-secret" not in output
    assert all(event.get("path") == "/health" for event in completed)
    datetime.fromisoformat(str(completed[0]["timestamp"]).replace("Z", "+00:00"))


def test_request_events_share_id_and_offline_transition_alerts_once(
    client: TestClient, json_log_output: StringIO
) -> None:
    assert client.post("/devices", json=device_payload("RTR-401")).status_code == 201
    trace_id = "lab-trace-401"
    response = client.patch(
        "/devices/RTR-401/status",
        json={"status": "offline"},
        headers={"X-Request-ID": trace_id},
    )
    assert response.status_code == 200
    assert response.headers["X-Request-ID"] == trace_id

    client.patch(
        "/devices/RTR-401/status",
        json={"status": "offline"},
        headers={"X-Request-ID": trace_id},
    )
    assert len(client.get("/alerts").json()) == 1

    events = parse_log_events(json_log_output.getvalue())
    traced = [event for event in events if event.get("request_id") == trace_id]
    event_names = [event.get("event") for event in traced]
    assert event_names.count("device_status_changed") == 1
    assert event_names.count("offline_alert_created") == 1
    assert event_names.count("request_completed") == 2
    assert all(event.get("device_id") == "RTR-401" for event in traced if "device_id" in event)
    assert all(event.get("duration_ms", 0) >= 0 for event in traced if event["event"] == "request_completed")


def test_not_found_is_warned_and_sensitive_log_fields_are_redacted(
    client: TestClient, json_log_output: StringIO
) -> None:
    missing = client.get(
        "/devices/unknown-404", headers={"X-Request-ID": "lab-trace-404"}
    )
    assert missing.status_code == 404
    assert missing.json() == {"detail": "Device 'unknown-404' not found"}

    structlog.get_logger("netpulse.tests").info(
        "redaction_check",
        token="DEMO-DO-NOT-USE",
        API_KEY="DEMO-API-KEY",
        device_id="RTR-TEST",
    )
    output = json_log_output.getvalue()
    records = parse_log_events(output)
    warning = next(record for record in records if record.get("event") == "device_not_found")
    redaction = next(record for record in records if record.get("event") == "redaction_check")
    completion = next(record for record in records if record.get("event") == "request_completed")
    assert warning["level"] == "warning"
    assert warning["device_id"] == "unknown-404"
    assert warning["request_id"] == "lab-trace-404"
    assert completion["status_code"] == 404
    assert redaction["token"] == "***"
    assert redaction["API_KEY"] == "***"
    assert redaction["device_id"] == "RTR-TEST"
    assert "DEMO-DO-NOT-USE" not in output
    assert "DEMO-API-KEY" not in output