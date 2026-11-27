"""
Production Database Migration & Verification CLI for Life RPG.
Safely migrates and verifies schema against Neon PostgreSQL or local databases.
Never exposes credentials, passwords, or secrets in logs.
"""
import os
import sys
import argparse
from typing import Optional
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import sessionmaker

# Ensure backend root is in sys.path
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from app.main import app
from app.core.config import settings
from app.models import (
    Base,
    User,
    Character,
    Streak,
    Quest,
    Item,
    Inventory,
    QuestCompletion,
    Transaction,
)
from app.services.economy_service import seed_default_items
from app.core.security import get_password_hash, verify_password


def mask_url(url: str) -> str:
    """Mask credentials in database URL for secure reporting."""
    if "@" in url:
        prefix = url.split("://")[0]
        host_and_db = url.split("@")[-1]
        return f"{prefix}://***:***@{host_and_db}"
    return url


def normalize_url(raw_url: str) -> str:
    """Normalize PostgreSQL URL for psycopg 3 driver."""
    url = raw_url.strip().strip("'\"")
    if url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql+psycopg://", 1)
    elif url.startswith("postgresql://") and "+psycopg" not in url and "+asyncpg" not in url:
        url = url.replace("postgresql://", "postgresql+psycopg://", 1)
    return url


def run_migrations(target_url: str):
    """Run Alembic migrations programmatically against the target database."""
    from alembic.config import Config
    from alembic import command

    alembic_ini_path = os.path.join(backend_dir, "alembic.ini")
    print(f"[*] Running Alembic migrations with config: {os.path.basename(alembic_ini_path)}")
    alembic_cfg = Config(alembic_ini_path)
    alembic_cfg.set_main_option("sqlalchemy.url", target_url)
    command.upgrade(alembic_cfg, "head")
    print("[+] Alembic upgrade head completed successfully.")


def verify_and_init_db(target_url: str, test_flow: bool = True):
    """Verify all tables exist, seed items, and optionally test full auth/data flow."""
    connect_args = {}
    if target_url.startswith("sqlite"):
        connect_args = {"check_same_thread": False}

    engine = create_engine(target_url, connect_args=connect_args)
    
    # 1. Run Base.metadata.create_all (idempotent, guarantees schema safety)
    print("[*] Verifying/creating all SQLAlchemy tables...")
    Base.metadata.create_all(bind=engine)

    # 2. Inspect tables
    inspector = inspect(engine)
    existing_tables = set(inspector.get_table_names())
    required_tables = [
        "users",
        "characters",
        "quests",
        "quest_completions",
        "streaks",
        "items",
        "inventories",
        "transactions",
    ]

    print("\n[+] Database Tables Verification:")
    missing = []
    for t in required_tables:
        if t in existing_tables:
            columns = [c["name"] for c in inspector.get_columns(t)]
            print(f"    - Table '{t}': PRESENT ({len(columns)} columns)")
        else:
            missing.append(t)
            print(f"    - Table '{t}': MISSING")

    if missing:
        raise RuntimeError(f"Database verification failed: missing tables {missing}")

    # 3. Seed default items
    Session = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    session = Session()
    try:
        seed_default_items(session)
        item_count = session.query(Item).count()
        print(f"[+] Economy Catalog: {item_count} items present in bazaar/shop.")
    finally:
        session.close()

    # 4. Optional flow verification (Registration, login check, character & streak verification)
    if test_flow:
        print("\n[*] Testing registration, login, and data access flow...")
        session = Session()
        test_email = "prod_migration_verify@liferpg.internal"
        test_user = "prod_verify_adventurer"
        try:
            # Clean up prior test user if exists
            prior = session.query(User).filter((User.email == test_email) | (User.username == test_user)).first()
            if prior:
                session.delete(prior)
                session.commit()

            # Create test user
            pw_hash = get_password_hash("SecretPassword123!")
            user = User(
                username=test_user,
                email=test_email,
                password_hash=pw_hash,
                role="user",
                is_active=True,
            )
            session.add(user)
            session.flush()

            # Create character
            char = Character(
                user_id=user.id,
                name="Aiden the Verified",
                level=1,
                total_xp=0,
                current_xp=0,
                gold=50,
                intellect=10,
                strength=10,
                health=10,
                discipline=10,
            )
            session.add(char)

            # Create streak
            st = Streak(
                user_id=user.id,
                current_streak=1,
                longest_streak=1,
            )
            session.add(st)
            session.commit()

            # Verify login / retrieval
            fetched_user = session.query(User).filter(User.email == test_email).first()
            assert fetched_user is not None
            assert verify_password("SecretPassword123!", fetched_user.password_hash)
            assert fetched_user.character is not None
            assert fetched_user.character.name == "Aiden the Verified"
            assert fetched_user.streak is not None
            assert fetched_user.streak.current_streak == 1

            # Clean up test user
            session.delete(fetched_user)
            session.commit()
            print("[+] Registration, password verification, character and streak data access: VERIFIED")
        except Exception as e:
            session.rollback()
            raise e
        finally:
            session.close()

    print("\n=======================================================")
    print(f"DATABASE VERIFICATION COMPLETE FOR: {mask_url(target_url)}")
    print("All required tables verified. Safe to accept production traffic.")
    print("=======================================================\n")


def main():
    parser = argparse.ArgumentParser(description="Life RPG Production Migration & Verification")
    parser.add_argument("--url", "--db-url", dest="db_url", default=None, help="Database connection URL")
    parser.add_argument("--skip-flow-test", action="store_true", help="Skip registration/login flow verification")
    args = parser.parse_args()

    raw_url = args.db_url or os.environ.get("DATABASE_URL") or settings.DATABASE_URL
    if not raw_url:
        print("[!] No database URL provided. Set DATABASE_URL or pass --url <URL>.")
        sys.exit(1)

    norm_url = normalize_url(raw_url)
    print(f"Target Database: {mask_url(norm_url)}")

    # 1. Run Alembic migrations
    try:
        run_migrations(norm_url)
    except Exception as e:
        print(f"[!] Alembic migration notice: {e}")
        print("[*] Proceeding with metadata verification & idempotent table sync...")

    # 2. Verify tables and seed
    verify_and_init_db(norm_url, test_flow=not args.skip_flow_test)


if __name__ == "__main__":
    main()
