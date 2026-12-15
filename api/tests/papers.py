"""A small made-up exam in progress, laid out by hand, for the taking-an-exam tests."""

from dataclasses import dataclass

from sqlalchemy.orm import Session

from oplan_api.models import Exam, ExamSection, Question, User
from tests.factories import (
    add_item,
    make_exam,
    make_figure,
    make_passage,
    make_question,
    make_topic,
    seeded_subject,
)

EXPLANATION = "Made-up explanation that must never reach the paper."
FIVE_OPTIONS = [{"label": label, "text": f"choice {label}"} for label in "ABCDE"]


@dataclass
class PaperExam:
    exam: Exam
    questions: list[Question]  # in exam order

    @property
    def ids(self) -> list[str]:
        return [q.id for q in self.questions]


def paper_exam(session: Session, user: User, **exam_fields: object) -> PaperExam:
    """Math (2 questions, a depends_on pair with a wide figure) then Science (3, two on a passage).

    The last Science question's figure was never uploaded.
    """
    math = seeded_subject(session, slug="math")
    science = seeded_subject(session, slug="science")
    algebra = make_topic(session, math, slug="algebra")
    biology = make_topic(session, science, slug="biology")
    passage = make_passage(session, science, title="A made-up title", text="A made-up passage.")
    shown = make_figure(session, math, width=700, height=560, variant_widths=[480])
    hidden = make_figure(session, science, uploaded=False)

    first = make_question(session, algebra, explanation=EXPLANATION, sort_key=1)
    second = make_question(
        session,
        algebra,
        depends_on=first.id,
        figure_id=shown.id,
        figure_alt="A made-up chart",
        options=FIVE_OPTIONS,
        key="E",
        sort_key=2,
    )
    on_passage = [
        make_question(session, biology, passage_id=passage.id, explanation=EXPLANATION, sort_key=i)
        for i in (3, 4)
    ]
    no_figure = make_question(session, biology, figure_id=hidden.id, sort_key=5)
    questions = [first, second, *on_passage, no_figure]

    exam = make_exam(session, user, question_count=len(questions), **exam_fields)
    session.add_all(
        [
            ExamSection(
                exam_id=exam.id, position=0, subject_id=math.id, question_count=2, minutes=2
            ),
            ExamSection(
                exam_id=exam.id, position=1, subject_id=science.id, question_count=3, minutes=3
            ),
        ]
    )
    session.flush()
    for position, question in enumerate(questions):
        add_item(session, exam, question, position, section_position=0 if position < 2 else 1)
    return PaperExam(exam=exam, questions=questions)
