import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.database import SessionLocal
from app.models import Alert


def main() -> None:
    db = SessionLocal()
    try:
        deleted = db.query(Alert).filter(Alert.alert_id.like("DEMO-%")).delete(synchronize_session=False)
        db.commit()
    finally:
        db.close()
    print(f"Deleted demo alerts: {deleted}")


if __name__ == "__main__":
    main()
