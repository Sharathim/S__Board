"""remove leave and timetable tables

Revision ID: j3k4l5m6n7o8
Revises: i2j3k4l5m6n7
Create Date: 2026-11-30 21:45:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'j3k4l5m6n7o8'
down_revision = 'i2j3k4l5m6n7'
branch_labels = None
depends_on = None


def upgrade():
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    tables = set(inspector.get_table_names())

    for table_name in (
        'department_leave_settings',
        'leave_requests',
        'leave_balances',
        'academic_years',
        'timetable_entries',
        'faculty_subject_mappings',
        'class_lab_configs',
    ):
        if table_name in tables:
            op.execute(sa.text(f'DROP TABLE IF EXISTS "{table_name}" CASCADE;'))

    op.execute("DROP TYPE IF EXISTS leaveduration;")
    op.execute("DROP TYPE IF EXISTS leavestatus;")
    op.execute("DROP TYPE IF EXISTS leavetype;")

    if 'faculty' in tables:
        faculty_cols = {c['name'] for c in inspector.get_columns('faculty')}
        if 'weekly_hours_limit' in faculty_cols:
            op.drop_column('faculty', 'weekly_hours_limit')


def downgrade():
    pass
