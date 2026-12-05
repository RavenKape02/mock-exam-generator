"""SQLAlchemy ORM models, one module per area.

Import every model module here, so ``Base.metadata`` (which Alembic compares
against the migrations) knows every table.
"""

from oplan_api.models.bank import Figure, Passage
from oplan_api.models.base import Base
from oplan_api.models.catalog import Level, Section, Source, Subject, Topic

__all__ = ["Base", "Figure", "Level", "Passage", "Section", "Source", "Subject", "Topic"]
