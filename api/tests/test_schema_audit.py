"""The audit log keeps entries for accounts that no longer exist."""

from sqlalchemy.orm import Session

from oplan_api.models import AuditLog


def test_an_entry_needs_no_user_row(db_session: Session) -> None:
    entry = AuditLog(
        actor_id="user_goneadmin",
        action="question.remove",
        target_type="question",
        target_id="test-q-1",
        before={"status": "active"},
        after={"status": "removed"},
    )
    db_session.add(entry)
    db_session.flush()
    db_session.refresh(entry)

    assert entry.id is not None
    assert entry.created_at is not None
    assert entry.after == {"status": "removed"}
