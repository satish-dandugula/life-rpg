import os
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from app.core.config import settings

# Configure engine with connection pooling
# If using SQLite (for local dev/tests), connect_args allows multi-threading
connect_args = {}
engine_kwargs = {}

db_url = settings.DATABASE_URL
# If relative sqlite path like sqlite:///./life_rpg.db, anchor it to backend directory
if db_url.startswith("sqlite:///./"):
    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
    db_file = db_url.replace("sqlite:///./", "")
    abs_db_path = os.path.join(base_dir, db_file).replace("\\", "/")
    db_url = f"sqlite:///{abs_db_path}"

if os.environ.get("VERCEL") and db_url.startswith("sqlite") and ("/tmp" not in db_url):
    db_url = "sqlite:////tmp/life_rpg.db"

if db_url.startswith("sqlite"):
    connect_args = {"check_same_thread": False}
else:
    # PostgreSQL connection pooling settings
    engine_kwargs = {
        "pool_pre_ping": True,
        "pool_size": 10,
        "max_overflow": 20,
    }

engine = create_engine(
    db_url,
    connect_args=connect_args,
    **engine_kwargs
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# If using SQLite fallback, auto-create tables if they don't exist yet
if db_url.startswith("sqlite"):
    try:
        import app.models  # register models with Base
        Base.metadata.create_all(bind=engine)
    except Exception:
        pass


def get_db():
    """Dependency that yields a database session and safely closes it."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
