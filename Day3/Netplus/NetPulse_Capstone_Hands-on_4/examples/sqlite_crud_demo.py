from pathlib import Path
from tempfile import TemporaryDirectory

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.db.database import Base
from app.db.models import DeviceRow
from app.repositories.device_repository import SQLAlchemyDeviceRepository


def main() -> None:
    with TemporaryDirectory() as directory:
        database_path = Path(directory) / "crud_demo.db"
        demo_engine = create_engine(f"sqlite:///{database_path}")
        Base.metadata.create_all(bind=demo_engine)
        demo_sessions = sessionmaker(bind=demo_engine, expire_on_commit=False)

        with demo_sessions() as session:
            repository = SQLAlchemyDeviceRepository(session)
            created = repository.create(
                DeviceRow(
                    device_id="DEMO-001",
                    name="Demo Router",
                    device_type="router",
                    ip_address="192.0.2.1",
                    status="online",
                )
            )
            session.commit()
            print(f"Create: {created.device_id} saved")

        with demo_sessions() as session:
            repository = SQLAlchemyDeviceRepository(session)
            found = repository.get("DEMO-001")
            print(f"Read: {found.device_id} ({found.status})")
            repository.update_status(found, "offline")
            session.commit()
            print(f"Update: {found.device_id} status={found.status}")
            session.delete(found)
            session.commit()
            print(f"Delete: {found.device_id} removed")

        demo_engine.dispose()


if __name__ == "__main__":
    main()