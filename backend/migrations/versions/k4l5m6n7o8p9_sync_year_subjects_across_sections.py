"""sync year subjects across sections A and B

Revision ID: k4l5m6n7o8p9
Revises: j3k4l5m6n7o8
Create Date: 2026-12-06 20:55:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'k4l5m6n7o8p9'
down_revision = 'j3k4l5m6n7o8'
branch_labels = None
depends_on = None

YEAR_GROUPS = [
    ("UG_1A", "UG_1B"),
    ("UG_2A", "UG_2B"),
    ("UG_3A", "UG_3B"),
]


def upgrade():
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "subjects" not in set(inspector.get_table_names()):
        return

    rows = bind.execute(
        sa.text(
            "SELECT class_name, name, academic_year, semester, is_archived, created_by, created_at, updated_at "
            "FROM subjects"
        )
    ).fetchall()

    existing_keys = {
        (r[0], r[1], r[2], r[3]) for r in rows
    }

    sibling_map = {}
    for a, b in YEAR_GROUPS:
        sibling_map[a] = b
        sibling_map[b] = a

    for row in rows:
        class_name, name, academic_year, semester, is_archived, created_by, created_at, updated_at = row
        sibling = sibling_map.get(class_name)
        if not sibling:
            continue
        key = (sibling, name, academic_year, semester)
        if key in existing_keys:
            continue

        bind.execute(
            sa.text(
                "INSERT INTO subjects (class_name, name, academic_year, semester, is_archived, created_by, created_at, updated_at) "
                "VALUES (:class_name, :name, :academic_year, :semester, :is_archived, :created_by, :created_at, :updated_at)"
            ),
            {
                "class_name": sibling,
                "name": name,
                "academic_year": academic_year,
                "semester": semester,
                "is_archived": is_archived,
                "created_by": created_by,
                "created_at": created_at,
                "updated_at": updated_at,
            },
        )
        existing_keys.add(key)


def downgrade():
    pass
