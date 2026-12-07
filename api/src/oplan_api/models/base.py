"""The declarative base every ORM model inherits from."""

from __future__ import annotations

from sqlalchemy import MetaData
from sqlalchemy.orm import DeclarativeBase

# Fixed constraint names, so hand-written migrations, the models and
# ``alembic check`` all agree on them (and a downgrade can drop them by name).
NAMING_CONVENTION = {
    "ix": "%(table_name)s_%(column_0_N_name)s_idx",
    "uq": "%(table_name)s_%(column_0_N_name)s_key",
    "ck": "%(table_name)s_%(constraint_name)s_check",
    "fk": "%(table_name)s_%(column_0_N_name)s_fkey",
    "pk": "%(table_name)s_pkey",
}


class Base(DeclarativeBase):
    """Base class for the ORM models in ``oplan_api.models``."""

    metadata = MetaData(naming_convention=NAMING_CONVENTION)
