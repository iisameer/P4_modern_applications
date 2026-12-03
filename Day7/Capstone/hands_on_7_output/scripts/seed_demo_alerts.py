import shutil
import sys
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.database import SessionLocal
from app.models import Alert, Device


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    database = root / "netpulse.db"
    backup = root / "netpulse.db.before-hands-on-7.backup"
    if database.exists() and not backup.exists():
        shutil.copy2(database, backup)
        print(f"Backup created: {backup}")

    db = SessionLocal()
    inserted = 0
    skipped = 0
    try:
        router = db.query(Device).filter(Device.device_type == "router").order_by(Device.name).first()
        offline_switch = db.query(Device).filter(Device.device_type == "switch", Device.status == "offline").first()
        targets = [router, offline_switch]

        for index, device in enumerate(targets):
            if not device:
                continue
            title = "DEMO_LINK_FAILURE" if index == 0 else "DEMO_HIGH_LATENCY"
            existing = db.query(Alert).filter(
                Alert.device_id == device.device_id,
                Alert.title == title,
            ).count()
            if existing:
                skipped += 1
                continue
            db.add(Alert(
                alert_id=f"DEMO-{title}-{device.device_id}",
                device_id=device.device_id,
                title=title,
                severity="critical" if index == 0 else "warning",
            ))
            inserted += 1

        if router:
            title = "DEMO_DEVICE_UNREACHABLE"
            existing = db.query(Alert).filter(
                Alert.device_id == router.device_id,
                Alert.title == title,
            ).first()
            if not existing:
                db.add(Alert(
                    alert_id=f"DEMO-{title}-{router.device_id}",
                    device_id=router.device_id,
                    title=title,
                    severity="critical",
                ))
                inserted += 1
            else:
                skipped += 1

        if router:
            title = "DEMO_LOGIN_FAILURE"
            existing = db.query(Alert).filter(
                Alert.device_id == router.device_id,
                Alert.title == title,
            ).first()
            if not existing:
                db.add(Alert(
                    alert_id=f"DEMO-{title}-{router.device_id}",
                    device_id=router.device_id,
                    title=title,
                    severity="warning",
                ))
                inserted += 1
            else:
                skipped += 1

        db.commit()
    finally:
        db.close()

    print(f"Demo alert seed complete: inserted={inserted}, skipped={skipped}")


if __name__ == "__main__":
    main()
