import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.pool import StaticPool
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db
from app.main import app
from app.models import Device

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
