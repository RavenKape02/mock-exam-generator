"""The link preview card: the picture in the web app is the one its tags describe.

Facebook and X read the tags in ``web-app/src/app.html`` and fetch the picture
by its full address, so a wrong size or name would only show up after a deploy.
"""

import re
import struct
from pathlib import Path

WEB_APP = Path(__file__).resolve().parents[2] / "web-app"
PICTURE = WEB_APP / "static/og-image.png"
MAX_BYTES = 300 * 1024


def tags() -> dict[str, str]:
    page = (WEB_APP / "src/app.html").read_text(encoding="utf-8")
    return dict(re.findall(r'<meta\s+(?:property|name)="([^"]+)"\s+content="([^"]*)"', page))


def test_the_picture_tag_names_the_real_file_on_the_live_site() -> None:
    contact = (WEB_APP / "src/lib/data/contact.ts").read_text(encoding="utf-8")
    site = re.search(r"SITE_URL = '([^']+)'", contact)

    assert site is not None
    assert tags()["og:image"] == f"{site[1]}/{PICTURE.name}"


def test_the_picture_has_the_size_its_tags_give() -> None:
    data = PICTURE.read_bytes()
    width, height = struct.unpack(">II", data[16:24])

    assert data.startswith(b"\x89PNG\r\n\x1a\n")
    assert (width, height) == (1200, 630)
    assert (tags()["og:image:width"], tags()["og:image:height"]) == ("1200", "630")
    assert len(data) <= MAX_BYTES


def test_the_card_never_names_a_real_test() -> None:
    card = " ".join(v for k, v in tags().items() if k.startswith(("og:", "twitter:")))

    assert not re.search(r"upcat|pshs|philippine science", card, re.IGNORECASE)
