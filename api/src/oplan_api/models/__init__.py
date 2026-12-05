"""SQLAlchemy ORM models, one module per area.

Import every model module here, so ``Base.metadata`` (which Alembic compares
against the migrations) knows every table.
"""

from oplan_api.models.base import Base

__all__ = ["Base"]
