"""Learn on the wire: Daily review, Quick 5 and the batch of answers the phone sends back."""

from __future__ import annotations

import uuid
from typing import Annotated, Literal

from pydantic import AwareDatetime, Field, StrictBool, StringConstraints

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.common import OptionLabel
from oplan_api.schemas.exams import ExamLevel, SubjectSlug, TopicSlug
from oplan_api.schemas.paper import PassageOut, QuestionKey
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


# "college/math/algebra/1-like-terms": the lesson's level, subject and topic, then its own slug.
LessonId = Annotated[
    str,
    StringConstraints(
        pattern=r"^(college|high_school)/[a-z]+/[a-z0-9-]{1,64}/[0-9]-[a-z0-9-]{1,48}$"
    ),
]
StepId = Annotated[str, StringConstraints(pattern=r"^[a-z0-9.-]{1,32}$")]


class ReviewAnswerIn(ApiModel):
    """An answer to a question of the Daily review. The server grades ``chosen``."""

    kind: Literal["review"]
    id: uuid.UUID
    question_id: QuestionKey
    chosen: OptionLabel
    at: AwareDatetime


class QuickAnswerIn(ApiModel):
    """An answer to a question of a Quick 5. The server grades ``chosen``."""

    kind: Literal["quick5"]
    id: uuid.UUID
    set_id: uuid.UUID
    question_id: QuestionKey
    chosen: OptionLabel
    at: AwareDatetime


class LessonAnswerIn(ApiModel):
    """A lesson step's result. Lessons live in the web app, so ``correct`` is taken as sent."""

    kind: Literal["lesson"]
    id: uuid.UUID
    lesson_id: LessonId
    step_id: StepId
    correct: StrictBool
    at: AwareDatetime


class ReviewFinishIn(ApiModel):
    kind: Literal["review"]
    id: uuid.UUID
    level: ExamLevel
    at: AwareDatetime


class QuickFinishIn(ApiModel):
    """``id`` is the set's own id, so a set finishes once however often its page is reloaded."""

    kind: Literal["quick5"]
    id: uuid.UUID
    at: AwareDatetime


class LessonFinishIn(ApiModel):
    kind: Literal["lesson"]
    id: uuid.UUID
    lesson_id: LessonId
    at: AwareDatetime


AnswerIn = Annotated[ReviewAnswerIn | QuickAnswerIn | LessonAnswerIn, Field(discriminator="kind")]
FinishIn = Annotated[ReviewFinishIn | QuickFinishIn | LessonFinishIn, Field(discriminator="kind")]


class SyncIn(ApiModel):
    """What the phone has saved since its last send, oldest first.

    ``at`` and ``sentAt`` are both from the phone's clock. Only the time between
    them is used, so a clock that is days off does not matter.
    """

    sent_at: AwareDatetime
    answers: list[AnswerIn] = Field(default_factory=list, max_length=50)
    finishes: list[FinishIn] = Field(default_factory=list, max_length=20)


RejectCode = Literal["not_on_list", "not_in_set", "not_an_option", "unknown_topic", "unknown_set"]


class Rejected(ApiModel):
    """An item that can never be saved, and why. The phone drops it."""

    id: uuid.UUID
    code: RejectCode


class SyncOut(ApiModel):
    """Every id sent is in exactly one of the two lists, and the phone drops both."""

    saved: list[uuid.UUID]
    rejected: list[Rejected]
