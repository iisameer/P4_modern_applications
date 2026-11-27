from collections.abc import Generator

import pytest
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session, sessionmaker

from app.db import database
from app.db.database import Base
from app.db.models import AlertRow, DeviceRow
from app.repositories.device_repository import SQLAlchemyDeviceRepository


@pytest.fixture
def test_sessions(tmp_path) -> Generator[sessionmaker[Session], None, None]:
    engine = create_engine(f"sqlite:///{tmp_path / 'atomicity.db'}")
    Base.metadata.create_all(bind=engine)
    sessions = sessionmaker(bind=engine, expire_on_commit=False)
    yield sessions
    engine.dispose()


def test_status_and_alert_roll_back_together(
    test_sessions: sessionmaker[Session], monkeypatch: pytest.MonkeyPatch
) -> None:
    with test_sessions() as session:
        session.add(
            DeviceRow(
                device_id="RTR-101",
                name="Branch Router",
                device_type="router",
                ip_address="192.168.10.1",
                status="online",
            )
        )
        session.commit()

    monkeypatch.setattr(database, "SessionLocal", test_sessions)
    unit_of_work = database.get_session()
    session = next(unit_of_work)
    try:
        repository = SQLAlchemyDeviceRepository(session)
        device = repository.get("RTR-101")
        repository.update_status(device, "offline")
        repository.add_alert("RTR-101", "Device RTR-101 went offline")
        with pytest.raises(RuntimeError, match="injected failure"):
            unit_of_work.throw(RuntimeError("injected failure"))
    finally:
        unit_of_work.close()

    with test_sessions() as session:
        device = session.get(DeviceRow, "RTR-101")
        alerts = list(session.scalars(select(AlertRow)))
        assert device.status == "online"
        assert alerts == []