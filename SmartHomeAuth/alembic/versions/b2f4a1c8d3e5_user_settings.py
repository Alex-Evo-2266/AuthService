"""user settings

Revision ID: b2f4a1c8d3e5
Revises: 943ae97bb2c4
Create Date: 2026-11-30 12:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b2f4a1c8d3e5'
down_revision: Union[str, None] = '943ae97bb2c4'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table('usersettings',
    sa.Column('id', sa.String(length=100), nullable=False),
    sa.Column('user', sa.String(length=100), nullable=True),
    sa.Column('data', sa.JSON(), nullable=False),
    sa.ForeignKeyConstraint(['user'], ['users.id'], name='fk_usersettings_users_user_id', onupdate='CASCADE', ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('user', name='uc_usersettings_user')
    )


def downgrade() -> None:
    op.drop_table('usersettings')
