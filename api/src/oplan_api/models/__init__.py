"""SQLAlchemy ORM models, one module per area.

Import every model module here, so ``Base.metadata`` (which Alembic compares
against the migrations) knows every table.
"""

from oplan_api.models.audit import AuditLog
from oplan_api.models.bank import Figure, Passage, Question
from oplan_api.models.base import Base
from oplan_api.models.catalog import Level, Section, Source, Subject, Topic
from oplan_api.models.exams import Answer, Exam, ExamItem, ExamSection
from oplan_api.models.generation import Fallback, GenerationItem, GenerationRun, RunBankItem
from oplan_api.models.learn import LearnAnswer, LearnFinish, QuickSet, ReviewItem
from oplan_api.models.reports import QuestionReport
from oplan_api.models.results import (
    ExamSubjectScore,
    ExamTopicResult,
    SavedQuestion,
    SeenQuestion,
)
from oplan_api.models.users import DeletedUser, UsageDay, User

__all__ = [
    "Answer",
    "AuditLog",
    "Base",
    "DeletedUser",
    "Exam",
    "ExamItem",
    "ExamSection",
    "ExamSubjectScore",
    "ExamTopicResult",
    "Fallback",
    "Figure",
    "GenerationItem",
    "GenerationRun",
    "LearnAnswer",
    "LearnFinish",
    "Level",
    "Passage",
    "Question",
    "QuestionReport",
    "QuickSet",
    "ReviewItem",
    "RunBankItem",
    "SavedQuestion",
    "Section",
    "SeenQuestion",
    "Source",
    "Subject",
    "Topic",
    "UsageDay",
    "User",
]
