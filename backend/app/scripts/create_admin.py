"""
Life RPG - Administrator Provisioning CLI Script

Usage:
  # Interactive mode:
  python -m app.scripts.create_admin

  # Command line arguments:
  python -m app.scripts.create_admin --username grandmaster --email admin@liferpg.com --password SecretPassword123!

  # Promote an existing user to admin:
  python -m app.scripts.create_admin --promote <username_or_email>

  # Provision from environment variables (FIRST_ADMIN_EMAIL, FIRST_ADMIN_PASSWORD, FIRST_ADMIN_USERNAME):
  python -m app.scripts.create_admin --from-env
"""
import sys
import os
import argparse
import getpass
from datetime import datetime, timezone

# Ensure backend root is on path when run directly
backend_root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
if backend_root not in sys.path:
    sys.path.insert(0, backend_root)

from app.core.database import SessionLocal
from app.core.security import get_password_hash
from app.models.user import User
from app.models.character import Character
from app.models.streak import Streak


def provision_admin(username: str, email: str, password: str = None, promote_only: bool = False):
    db = SessionLocal()
    try:
        username = username.strip()
        email = email.strip().lower()

        existing_user = (
            db.query(User)
            .filter((User.email == email) | (User.username == username))
            .first()
        )

        now = datetime.now(timezone.utc)

        if existing_user:
            existing_user.role = "admin"
            existing_user.is_active = True
            if password:
                existing_user.password_hash = get_password_hash(password)
            existing_user.last_active_at = now
            db.commit()
            print(f"[SUCCESS] Existing user '{existing_user.username}' ({existing_user.email}) elevated to ADMINISTRATOR.")
            return existing_user

        if promote_only:
            print(f"[ERROR] No existing user found matching '{username}' or '{email}'.")
            sys.exit(1)

        if not password:
            print("[ERROR] Password is required to create a new administrator account.")
            sys.exit(1)

        if len(password) < 6:
            print("[ERROR] Administrator password must be at least 6 characters long.")
            sys.exit(1)

        # Create new admin user
        new_user = User(
            username=username,
            email=email,
            password_hash=get_password_hash(password),
            role="admin",
            is_active=True,
            last_active_at=now,
        )
        db.add(new_user)
        db.flush()

        # Create starter Character
        character = Character(
            user_id=new_user.id,
            name=f"High Arbiter {new_user.username}",
            level=10,
            total_xp=5000,
            current_xp=0,
            gold=1000,
            intellect=50,
            strength=50,
            health=50,
            discipline=50,
        )
        db.add(character)

        # Create starter Streak
        streak = Streak(
            user_id=new_user.id,
            current_streak=7,
            longest_streak=7,
            last_completion_date=now.date(),
        )
        db.add(streak)

        db.commit()
        print(f"[SUCCESS] High Administrator '{new_user.username}' ({new_user.email}) created successfully!")
        print(f"Role: {new_user.role} | Status: Active | Passwords secured with Argon2id.")
        return new_user
    finally:
        db.close()


def main():
    parser = argparse.ArgumentParser(description="Life RPG Secure Administrator Provisioning Tool")
    parser.add_argument("--username", help="Administrator username")
    parser.add_argument("--email", help="Administrator email address")
    parser.add_argument("--password", help="Administrator password")
    parser.add_argument("--promote", help="Username or email of an existing user to elevate to admin")
    parser.add_argument("--from-env", action="store_true", help="Read credentials from FIRST_ADMIN_* environment variables")

    args = parser.parse_args()

    if args.from_env:
        email = os.getenv("FIRST_ADMIN_EMAIL")
        password = os.getenv("FIRST_ADMIN_PASSWORD")
        username = os.getenv("FIRST_ADMIN_USERNAME", "admin")
        if not email or not password:
            print("[ERROR] FIRST_ADMIN_EMAIL and FIRST_ADMIN_PASSWORD must be defined in environment.")
            sys.exit(1)
        provision_admin(username=username, email=email, password=password)
        return

    if args.promote:
        identifier = args.promote.strip()
        provision_admin(username=identifier, email=identifier, password=None, promote_only=True)
        return

    username = args.username
    email = args.email
    password = args.password

    # Interactive mode if arguments are missing
    if not username:
        username = input("Enter Administrator Username: ").strip()
    if not email:
        email = input("Enter Administrator Email: ").strip()
    if not password:
        password = getpass.getpass("Enter Administrator Password (hidden): ").strip()
        confirm = getpass.getpass("Confirm Administrator Password (hidden): ").strip()
        if password != confirm:
            print("[ERROR] Passwords do not match.")
            sys.exit(1)

    provision_admin(username=username, email=email, password=password)


if __name__ == "__main__":
    main()
