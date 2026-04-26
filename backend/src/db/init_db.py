from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from src.db.database import Base, SessionLocal, engine
from src.models import Application, Job, QASession, Resume, TaskLog, User, UserPreference
from src.utils.security import get_password_hash


DEMO_USERS = [
    ("candidate@example.com", "candidate"),
    ("recruiter@example.com", "recruiter"),
    ("admin@example.com", "admin"),
]


def init_db() -> None:
    Base.metadata.create_all(bind=engine)

    db: Session = SessionLocal()
    try:
        for email, role in DEMO_USERS:
            user = db.query(User).filter(User.email == email).first()
            if user:
                continue
            db.add(
                User(
                    email=email,
                    password_hash=get_password_hash("password123"),
                    role=role,
                )
            )
            try:
                db.commit()
            except IntegrityError:
                db.rollback()
    finally:
        db.close()
