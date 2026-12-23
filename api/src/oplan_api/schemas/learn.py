"""Learn on the wire: Daily review, Quick 5 and the batch of answers the phone sends back."""

from __future__ import annotations

import uuid

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.exams import ExamLevel, SubjectSlug, TopicSlug
from oplan_api.schemas.paper import PassageOut
from oplan_api.schemas.review import ReviewQuestion
from oplan_api.schemas.usage import Usage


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


class QuickFiveIn(ApiModel):
    """Ask for five new questions of one topic. ``id`` is made on the phone.

    Asking again with the same ``id`` returns the same set, so a reload or a lost
    reply is never charged twice.
    """

    id: uuid.UUID
    level: ExamLevel
    subject: SubjectSlug
    topic: TopicSlug


class QuickFive(ApiModel):
    """A Quick 5 to play, or to go on with.

    ``id`` can be an older, unfinished set's, so the page must use this one.
    ``questions`` are only those still to answer that may be shown now, in player
    order. ``answered`` says whether each question already answered was right.
    """

    id: uuid.UUID
    subject: SubjectSlug
    topic: str
    questions: list[LearnQuestion]
    passages: dict[str, PassageOut]
    answered: dict[str, bool]
    usage: Usage
