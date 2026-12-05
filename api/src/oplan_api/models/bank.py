"""Bank content: figures, passages and questions."""

from __future__ import annotations

from datetime import datetime

from sqlalchemy import CHAR, CheckConstraint, DateTime, ForeignKey, Integer, Text, text
from sqlalchemy.orm import Mapped, mapped_column

from oplan_api.models.base import Base


class Figure(Base):
    """A figure image in R2, served from ``FIGURES_BASE_URL`` + ``r2_key``."""

    __tablename__ = "figures"
    __table_args__ = (
        CheckConstraint("width > 0", name="width"),
        CheckConstraint("height > 0", name="height"),
        CheckConstraint("bytes > 0", name="bytes"),
    )

    # The file's basename without its extension, e.g. 'pisay1-ar-001'.
    id: Mapped[str] = mapped_column(Text, primary_key=True)
    source_id: Mapped[int] = mapped_column(Integer, ForeignKey("sources.id"))
    r2_key: Mapped[str] = mapped_column(Text, unique=True)
    original_path: Mapped[str] = mapped_column(Text)  # relative to BANK_DIR
    source_sha256: Mapped[str] = mapped_column(CHAR(64))  # of the original file
    sha256: Mapped[str] = mapped_column(CHAR(64))  # of the uploaded (resized) bytes
    content_type: Mapped[str] = mapped_column(Text, server_default=text("'image/webp'"))
    width: Mapped[int] = mapped_column(Integer)
    height: Mapped[int] = mapped_column(Integer)
    bytes: Mapped[int] = mapped_column(Integer)
    # The longest alt text among the questions that use the figure.
    alt: Mapped[str | None] = mapped_column(Text)
    uploaded_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
