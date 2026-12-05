"""Small FastAPI dependencies shared by the routers."""

from __future__ import annotations

from typing import Annotated

from fastapi import Depends, Request

from oplan_api.config import Settings


def app_settings(request: Request) -> Settings:
    """The settings the app was built with (tests pass their own to ``create_app``)."""
    return request.app.state.settings


AppSettings = Annotated[Settings, Depends(app_settings)]
