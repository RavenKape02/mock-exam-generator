"""Learn on the wire: Daily review, Quick 5 and the batch of answers the phone sends back."""

from __future__ import annotations

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.exams import SubjectSlug
from oplan_api.schemas.paper import PassageOut
from oplan_api.schemas.review import ReviewQuestion


class LearnQuestion(ReviewQuestion):
    """A bank question sent with its key and explanation, so feedback needs no request.

    ``key`` is the question's key now. ``before`` holds the questions this one
    depends on, root first (usually none): they are shown above it with their
    answers and are not asked.
    """

    subject: SubjectSlug
    before: list[ReviewQuestion]


class LearnReview(ApiModel):
    """Today's Daily review, in the order to ask. Passages are sent once, by id."""

    questions: list[LearnQuestion]
    passages: dict[str, PassageOut]
