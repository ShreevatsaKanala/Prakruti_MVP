from collections.abc import Generator
import os

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import NullPool

from app.core.config import settings

# Serverless hosts (Vercel) cannot keep a persistent connection pool.
_serverless = os.environ.get("VERCEL") == "1"
engine = create_engine(
    settings.database_url,
    **({"poolclass": NullPool} if _serverless else {"pool_pre_ping": True}),
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
