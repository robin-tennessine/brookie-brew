from app.core.database import engine, SessionLocal, Base
from app.models import models  # noqa: F401 — registers all ORM classes with Base


def init_db() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        from app.db.seed import seed
        seed(db)
    finally:
        db.close()
