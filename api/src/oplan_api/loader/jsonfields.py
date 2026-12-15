"""Small typed getters for bank JSON, with errors that name the file and record."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from oplan_api.loader.errors import BankFormatError
from oplan_api.loader.shapes import FigureUse


def load_json_object(path: Path, rel_path: str) -> dict[str, Any]:
    """Parse a bank file, which must hold one JSON object."""
    if not path.is_file():
        raise BankFormatError(f"{rel_path}: file not found")
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, UnicodeDecodeError) as exc:
        raise BankFormatError(f"{rel_path}: not valid JSON ({exc})") from None
    if not isinstance(data, dict):
        raise BankFormatError(f"{rel_path}: expected a JSON object at the top")
    return data


def req_str(record: dict[str, Any], key: str, where: str) -> str:
    value = record.get(key)
    if not isinstance(value, str) or not value.strip():
        raise BankFormatError(f"{where}: '{key}' must be a non-empty string")
    return value


def opt_str(record: dict[str, Any], key: str, where: str) -> str | None:
    """A string or null; a missing key counts as null."""
    value = record.get(key)
    if value is None:
        return None
    if not isinstance(value, str):
        raise BankFormatError(f"{where}: '{key}' must be a string or null")
    return value


def opt_int(record: dict[str, Any], key: str, where: str) -> int | None:
    value = record.get(key)
    if value is None:
        return None
    if not isinstance(value, int) or isinstance(value, bool):
        raise BankFormatError(f"{where}: '{key}' must be an integer or null")
    return value


def req_list(record: dict[str, Any], key: str, where: str) -> list[Any]:
    value = record.get(key)
    if not isinstance(value, list):
        raise BankFormatError(f"{where}: '{key}' must be a list")
    return value


def req_object(value: Any, where: str) -> dict[str, Any]:
    if not isinstance(value, dict):
        raise BankFormatError(f"{where}: expected an object")
    return value


def require_keys(record: dict[str, Any], keys: tuple[str, ...], where: str) -> None:
    """Fail when any of ``keys`` is absent (a null value is fine)."""
    missing = [key for key in keys if key not in record]
    if missing:
        raise BankFormatError(f"{where}: missing {', '.join(missing)}")


def read_options(record: dict[str, Any], where: str) -> list[dict[str, str]]:
    """``[{"label", "text"}]``. Empty text is kept for the validator to report."""
    options = []
    for index, raw in enumerate(req_list(record, "options", where), 1):
        option = req_object(raw, f"{where} option {index}")
        label = req_str(option, "label", f"{where} option {index}")
        text = opt_str(option, "text", f"{where} option {index}") or ""
        options.append({"label": label, "text": text})
    return options


def opt_str_list(record: dict[str, Any], key: str, where: str) -> list[str]:
    """A list of strings; a missing key or null counts as an empty list."""
    value = record.get(key)
    if value is None:
        return []
    if not isinstance(value, list) or not all(isinstance(item, str) for item in value):
        raise BankFormatError(f"{where}: '{key}' must be a list of strings")
    return list(value)


def read_figure(raw: Any, base: Path, where: str) -> FigureUse | None:
    """A question's figure, relative to the bank file's folder ``base``.

    Either a path string (``"figures/x.webp"``, no alt text) or an object
    ``{"file": "figures/x.webp", "alt": "..." | null}``. Null or an empty
    string means no figure.
    """
    if raw is None or raw == "":
        return None
    if isinstance(raw, str):
        return FigureUse((base / raw).resolve(), None)
    if not isinstance(raw, dict):
        raise BankFormatError(f"{where}: 'figure' must be a path, an object or null")
    figure_where = f"{where} figure"
    path = (base / req_str(raw, "file", figure_where)).resolve()
    return FigureUse(path, opt_str(raw, "alt", figure_where))
