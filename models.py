from datetime import datetime, timezone
from flask_sqlalchemy import SQLAlchemy

# Initialize SQLAlchemy instance (bound to the Flask app in app.py)
db = SQLAlchemy()


class Subject(db.Model):
    """Represents a course/subject registered by the student."""

    __tablename__ = "subjects"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    subject_code = db.Column(db.String(20), nullable=False, unique=True)
    max_marks = db.Column(db.Integer, nullable=False, default=100)

    # One-to-many relationship: one Subject can have many Grade records.
    # cascade="all, delete-orphan" ensures deleting a subject also removes its marks.
    grades = db.relationship(
        "Grade",
        backref="subject",
        lazy=True,
        cascade="all, delete-orphan",
    )

    def __repr__(self):
        return f"<Subject {self.subject_code}: {self.name}>"


class Grade(db.Model):
    """Represents a single exam or assignment mark entry for a subject."""

    __tablename__ = "grades"

    id = db.Column(db.Integer, primary_key=True)
    subject_id = db.Column(db.Integer, db.ForeignKey("subjects.id"), nullable=False)
    exam_type = db.Column(db.String(50), nullable=False)
    obtained_marks = db.Column(db.Float, nullable=False)
    maximum_marks = db.Column(db.Float, nullable=False)
    exam_date = db.Column(db.Date, nullable=False)
    remarks = db.Column(db.Text, nullable=True)
    created_at = db.Column(
        db.DateTime,
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    def __repr__(self):
        return f"<Grade {self.exam_type}: {self.obtained_marks}/{self.maximum_marks}>"
