"""The source manifest and its bank.toml override."""

from pathlib import Path, PurePosixPath

import pytest

from oplan_api.loader.errors import LoaderError
from oplan_api.loader.manifest import default_manifest, load_manifest


def test_default_manifest_lists_upcat_and_the_five_books() -> None:
    manifest = default_manifest()
    assert [(s.slug, s.level) for s in manifest.sources] == [
        ("upcat", "college"),
        ("pisay1", "high_school"),
        ("pisay2", "high_school"),
        ("pisay4", "high_school"),
        ("pisay5", "high_school"),
        ("mbb", "high_school"),
    ]
    upcat = manifest.sources[0]
    assert upcat.dir == PurePosixPath("UPCAT/bank")
    assert "language-proficiency.json" in upcat.files
    assert manifest.sources[-1].dir == PurePosixPath("_staging/mbb")
    every_file = {name for s in manifest.sources for name in s.files}
    assert "needs_visual.json" not in every_file


def test_default_paths_resolve_under_the_bank_dir(tmp_path: Path) -> None:
    paths = default_manifest().sources[1].paths(tmp_path)
    assert tmp_path / "_staging" / "pisay1" / "english.json" in paths


def test_without_bank_toml_the_default_is_used(tmp_path: Path) -> None:
    assert load_manifest(tmp_path).origin == "default"


def test_bank_toml_replaces_the_default(tmp_path: Path) -> None:
    (tmp_path / "bank.toml").write_text(
        '[[source]]\nslug = "x"\nlevel = "high_school"\n'
        'dir = "books/x"\nfiles = ["science.json"]\n',
        encoding="utf-8",
    )
    manifest = load_manifest(tmp_path)
    assert [s.slug for s in manifest.sources] == ["x"]
    assert manifest.sources[0].paths(tmp_path) == [tmp_path / "books" / "x" / "science.json"]
    assert manifest.origin.endswith("bank.toml")


def test_only_keeps_one_level() -> None:
    manifest = default_manifest().only("college")
    assert [s.slug for s in manifest.sources] == ["upcat"]
    assert default_manifest().only(None) == default_manifest()


@pytest.mark.parametrize(
    ("toml", "message"),
    [
        ("not toml [", "not valid TOML"),
        ("x = 1", "at least one"),
        ('[[source]]\nlevel = "college"\ndir = "a"\nfiles = ["a.json"]', "needs a slug"),
        ('[[source]]\nslug = "a"\nlevel = "uni"\ndir = "a"\nfiles = ["a.json"]', "level"),
        ('[[source]]\nslug = "a"\nlevel = "college"\nfiles = ["a.json"]', "needs a dir"),
        ('[[source]]\nslug = "a"\nlevel = "college"\ndir = "a"\nfiles = []', "files list"),
        ('[[source]]\nslug = "a"\nlevel = "college"\ndir = "../a"\nfiles = ["a.json"]', "relative"),
        ('[[source]]\nslug = "a"\nlevel = "college"\ndir = "a"\nfiles = ["../b.json"]', "inside"),
        ('[[source]]\nslug = "a"\nlevel = "college"\ndir = "D:/a"\nfiles = ["a.json"]', "relative"),
        ('[[source]]\nslug = "a"\nlevel = "college"\ndir = "/a"\nfiles = ["a.json"]', "relative"),
        ('[[source]]\nslug = "a"\nlevel = "college"\ndir = "a"\nfiles = ["C:/b.json"]', "inside"),
        ('[[source]]\nslug = "a"\nlevel = "college"\ndir = "a"\nfiles = ["/b.json"]', "inside"),
        (
            '[[source]]\nslug = "a"\nlevel = "college"\ndir = "a"\nfiles = ["a.json"]\n' * 2,
            "twice",
        ),
    ],
)
def test_bad_bank_toml_is_rejected(tmp_path: Path, toml: str, message: str) -> None:
    (tmp_path / "bank.toml").write_text(toml, encoding="utf-8")
    with pytest.raises(LoaderError, match=message):
        load_manifest(tmp_path)
