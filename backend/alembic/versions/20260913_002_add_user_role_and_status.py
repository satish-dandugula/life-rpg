"""Add role, is_active, and last_active_at to users

Revision ID: 20260913_002
Revises: 20260912_001
Create Date: 2026-09-13 10:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '20260913_002'
down_revision: Union[str, Sequence[str], None] = '20260912_001'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table('users') as batch_op:
        batch_op.add_column(
            sa.Column('role', sa.String(length=20), nullable=False, server_default='user')
        )
        batch_op.add_column(
            sa.Column('is_active', sa.Boolean(), nullable=False, server_default='1')
        )
        batch_op.add_column(
            sa.Column('last_active_at', sa.DateTime(timezone=True), nullable=True)
        )


def downgrade() -> None:
    with op.batch_alter_table('users') as batch_op:
        batch_op.drop_column('last_active_at')
        batch_op.drop_column('is_active')
        batch_op.drop_column('role')
