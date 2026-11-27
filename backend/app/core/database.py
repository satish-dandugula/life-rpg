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

# Check for production environment
is_production = (
    os.environ.get("VERCEL") is not None
    or settings.ENVIRONMENT.lower() in ("production", "prod")
) and os.environ.get("TESTING") != "true" and settings.ENVIRONMENT.lower() != "testing"

# In production, require persistent PostgreSQL and forbid ephemeral SQLite
if is_production and db_url.startswith("sqlite"):
    raise RuntimeError(
        "Production environment requires a persistent PostgreSQL DATABASE_URL "
        "(e.g., postgresql+psycopg://user:password@host:port/database). "
        "Ephemeral SQLite storage is disabled in production to guarantee data persistence."
    )

# Normalize PostgreSQL driver URLs for psycopg 3
if db_url.startswith("postgres://"):
    db_url = db_url.replace("postgres://", "postgresql+psycopg://", 1)
elif db_url.startswith("postgresql://") and "+psycopg" not in db_url and "+asyncpg" not in db_url:
    db_url = db_url.replace("postgresql://", "postgresql+psycopg://", 1)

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

def init_db(engine_instance=None):
    """
    Ensure all application tables and starter catalog items are created.
    Idempotent and safe: uses IF NOT EXISTS, preserving all existing user data.
    Works across both SQLite and PostgreSQL (e.g. Neon in production).
    """
    target_engine = engine_instance or engine
    try:
        import app.models  # register models with Base
        Base.metadata.create_all(bind=target_engine)

        # Seed default bazaar items if table is empty
        from app.services.economy_service import seed_default_items
        session = SessionLocal()
        try:
            seed_default_items(session)
        finally:
            session.close()
    except Exception:
        # Avoid crashing module import if remote DB is temporarily unreachable during build
        pass


# Ensure tables and starter items are created safely
init_db()


def get_db():
    """Dependency that yields a database session and safely closes it."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
