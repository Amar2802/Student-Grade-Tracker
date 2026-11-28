import os
from datetime import datetime
from flask import Flask, render_template, request, redirect, url_for, flash
from models import db, Subject, Grade

# ---------------------------------------------------------------------------
# App & Database Configuration
# ---------------------------------------------------------------------------
BASE_DIR = os.path.abspath(os.path.dirname(__file__))

app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-secret-key-change-in-production")
app.config["SQLALCHEMY_DATABASE_URI"] = f"sqlite:///{os.path.join(BASE_DIR, 'database.db')}"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db.init_app(app)

# ---------------------------------------------------------------------------
# Configurable Constants & Grading System
# ---------------------------------------------------------------------------
EXAM_TYPES = ["Internal", "Mid-Term", "Final", "Assignment"]

# Grading scale: (minimum_percentage, grade_letter, bootstrap_badge_class)
# Ordered from highest threshold to lowest. Easy to customize!
GRADE_SCALE = [
    (90, "A+", "bg-success"),
    (80, "A", "bg-primary"),
    (70, "B", "bg-info text-dark"),
    (60, "C", "bg-warning text-dark"),
    (50, "D", "bg-secondary"),
    (40, "E", "bg-orange"),
    (0, "F", "bg-danger"),
]


# ---------------------------------------------------------------------------
# Helper Functions: Calculations & Formatting
# ---------------------------------------------------------------------------
def calculate_percentage(obtained, maximum):
    """Return percentage rounded to 2 decimal places, guarding against division by zero."""
    if not maximum or maximum <= 0:
        return 0.0
    return round((obtained / maximum) * 100, 2)


def calculate_grade(percentage):
    """Return the letter grade corresponding to the given percentage."""
    for min_pct, grade_letter, _ in GRADE_SCALE:
        if percentage >= min_pct:
            return grade_letter
    return "F"


def get_grade_badge_class(grade_letter):
    """Return the CSS/Bootstrap badge class for a letter grade."""
    for _, letter, badge_class in GRADE_SCALE:
        if letter == grade_letter:
            return badge_class
    return "bg-secondary"


def get_progress_bar_class(percentage):
    """Return a Bootstrap background class for progress bars based on percentage."""
    if percentage >= 80:
        return "bg-success"
    if percentage >= 60:
        return "bg-info"
    if percentage >= 40:
        return "bg-warning"
    return "bg-danger"


def build_subject_stats(subjects):
    """Compute subject-wise performance summaries for dashboard and reports."""
    stats = []
    for subject in subjects:
        grades = subject.grades
        if grades:
            total_obtained = sum(g.obtained_marks for g in grades)
            total_max = sum(g.maximum_marks for g in grades)
            pct = calculate_percentage(total_obtained, total_max)
            grade_letter = calculate_grade(pct)
            percentages = [calculate_percentage(g.obtained_marks, g.maximum_marks) for g in grades]
            highest_pct = max(percentages)
            lowest_pct = min(percentages)
        else:
            total_obtained = 0.0
            total_max = 0.0
            pct = 0.0
            grade_letter = "N/A"
            highest_pct = 0.0
            lowest_pct = 0.0

        stats.append({
            "subject": subject,
            "exam_count": len(grades),
            "total_obtained": round(total_obtained, 2),
            "total_max": round(total_max, 2),
            "percentage": pct,
            "grade": grade_letter,
            "badge_class": get_grade_badge_class(grade_letter) if grade_letter != "N/A" else "bg-light text-dark border",
            "progress_class": get_progress_bar_class(pct),
            "highest_pct": highest_pct,
            "lowest_pct": lowest_pct,
        })
    return stats


def build_dashboard_summary():
    """Aggregate overall academic metrics, subject stats, and exam-type comparisons."""
    subjects = Subject.query.order_by(Subject.name.asc()).all()
    all_grades = Grade.query.order_by(Grade.exam_date.desc(), Grade.id.desc()).all()

    total_subjects = len(subjects)
    total_exams = len(all_grades)

    if total_exams > 0:
        total_obtained = sum(g.obtained_marks for g in all_grades)
        total_max = sum(g.maximum_marks for g in all_grades)
        overall_percentage = calculate_percentage(total_obtained, total_max)
        overall_grade = calculate_grade(overall_percentage)
        average_marks = round(total_obtained / total_exams, 2)
        highest_mark_record = max(
            all_grades,
            key=lambda g: calculate_percentage(g.obtained_marks, g.maximum_marks),
        )
        lowest_mark_record = min(
            all_grades,
            key=lambda g: calculate_percentage(g.obtained_marks, g.maximum_marks),
        )
    else:
        overall_percentage = 0.0
        overall_grade = "N/A"
        average_marks = 0.0
        highest_mark_record = None
        lowest_mark_record = None

    subject_stats = build_subject_stats(subjects)
    graded_subjects = [s for s in subject_stats if s["exam_count"] > 0]
    highest_scoring_subject = (
        max(graded_subjects, key=lambda s: s["percentage"]) if graded_subjects else None
    )

    # Exam-type comparison
    exam_type_stats = []
    for etype in EXAM_TYPES:
        type_grades = [g for g in all_grades if g.exam_type == etype]
        if type_grades:
            t_obtained = sum(g.obtained_marks for g in type_grades)
            t_max = sum(g.maximum_marks for g in type_grades)
            t_pct = calculate_percentage(t_obtained, t_max)
            t_grade = calculate_grade(t_pct)
            exam_type_stats.append({
                "exam_type": etype,
                "count": len(type_grades),
                "percentage": t_pct,
                "grade": t_grade,
                "badge_class": get_grade_badge_class(t_grade),
                "progress_class": get_progress_bar_class(t_pct),
            })

    return {
        "total_subjects": total_subjects,
        "total_exams": total_exams,
        "overall_percentage": overall_percentage,
        "overall_grade": overall_grade,
        "overall_badge_class": (
            get_grade_badge_class(overall_grade) if overall_grade != "N/A" else "bg-light text-dark border"
        ),
        "average_marks": average_marks,
        "highest_scoring_subject": highest_scoring_subject,
        "highest_mark_record": highest_mark_record,
        "lowest_mark_record": lowest_mark_record,
        "subject_stats": subject_stats,
        "exam_type_stats": exam_type_stats,
        "recent_grades": all_grades[:5],
    }


@app.context_processor
def inject_helpers():
    """Make calculation helpers available inside all Jinja2 templates."""
    return {
        "calculate_percentage": calculate_percentage,
        "calculate_grade": calculate_grade,
        "get_grade_badge_class": get_grade_badge_class,
        "get_progress_bar_class": get_progress_bar_class,
        "GRADE_SCALE": GRADE_SCALE,
    }


# ---------------------------------------------------------------------------
# Dashboard Route
# ---------------------------------------------------------------------------
@app.route("/")
def dashboard():
    summary = build_dashboard_summary()

    # Prepare Chart.js data for subject-wise performance
    chart_subject_labels = [s["subject"].name for s in summary["subject_stats"] if s["exam_count"] > 0]
    chart_subject_percentages = [s["percentage"] for s in summary["subject_stats"] if s["exam_count"] > 0]

    # Prepare Chart.js data for exam-type comparison
    chart_exam_labels = [e["exam_type"] for e in summary["exam_type_stats"]]
    chart_exam_percentages = [e["percentage"] for e in summary["exam_type_stats"]]

    return render_template(
        "dashboard.html",
        summary=summary,
        chart_subject_labels=chart_subject_labels,
        chart_subject_percentages=chart_subject_percentages,
        chart_exam_labels=chart_exam_labels,
        chart_exam_percentages=chart_exam_percentages,
    )


# ---------------------------------------------------------------------------
# Subject Management Routes (CRUD)
# ---------------------------------------------------------------------------
@app.route("/subjects")
def subjects():
    search_query = request.args.get("search", "").strip()
    query = Subject.query

    if search_query:
        query = query.filter(
            (Subject.name.ilike(f"%{search_query}%"))
            | (Subject.subject_code.ilike(f"%{search_query}%"))
        )

    subject_list = query.order_by(Subject.name.asc()).all()
    subject_stats = build_subject_stats(subject_list)
    return render_template(
        "subjects.html",
        subject_stats=subject_stats,
        search_query=search_query,
    )


@app.route("/subjects/add", methods=["GET", "POST"])
def add_subject():
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        subject_code = request.form.get("subject_code", "").strip().upper()
        max_marks_raw = request.form.get("max_marks", "").strip()

        # Server-side validation
        if not name or not subject_code or not max_marks_raw:
            flash("All fields are required.", "danger")
            return render_template("add_subject.html", form_data=request.form)

        try:
            max_marks = int(max_marks_raw)
            if max_marks <= 0:
                raise ValueError
        except ValueError:
            flash("Maximum marks must be a positive whole number.", "danger")
            return render_template("add_subject.html", form_data=request.form)

        existing = Subject.query.filter_by(subject_code=subject_code).first()
        if existing:
            flash(f"Subject code '{subject_code}' already exists.", "danger")
            return render_template("add_subject.html", form_data=request.form)

        new_subject = Subject(name=name, subject_code=subject_code, max_marks=max_marks)
        db.session.add(new_subject)
        db.session.commit()
        flash(f"Subject '{name}' ({subject_code}) added successfully!", "success")
        return redirect(url_for("subjects"))

    return render_template("add_subject.html", form_data={})


@app.route("/subjects/edit/<int:subject_id>", methods=["POST"])
def edit_subject(subject_id):
    subject = db.session.get(Subject, subject_id)
    if not subject:
        flash("Subject not found.", "warning")
        return redirect(url_for("subjects"))

    name = request.form.get("name", "").strip()
    subject_code = request.form.get("subject_code", "").strip().upper()
    max_marks_raw = request.form.get("max_marks", "").strip()

    if not name or not subject_code or not max_marks_raw:
        flash("All subject fields are required.", "danger")
        return redirect(url_for("subjects"))

    try:
        max_marks = int(max_marks_raw)
        if max_marks <= 0:
            raise ValueError
    except ValueError:
        flash("Maximum marks must be a positive whole number.", "danger")
        return redirect(url_for("subjects"))

    duplicate = Subject.query.filter(
        Subject.subject_code == subject_code, Subject.id != subject_id
    ).first()
    if duplicate:
        flash(f"Another subject already uses code '{subject_code}'.", "danger")
        return redirect(url_for("subjects"))

    subject.name = name
    subject.subject_code = subject_code
    subject.max_marks = max_marks
    db.session.commit()
    flash(f"Subject '{name}' updated successfully!", "success")
    return redirect(url_for("subjects"))


@app.route("/subjects/delete/<int:subject_id>", methods=["POST"])
def delete_subject(subject_id):
    subject = db.session.get(Subject, subject_id)
    if not subject:
        flash("Subject not found.", "warning")
        return redirect(url_for("subjects"))

    subject_name = subject.name
    db.session.delete(subject)
    db.session.commit()
    flash(f"Subject '{subject_name}' and its associated marks were deleted.", "success")
    return redirect(url_for("subjects"))


# ---------------------------------------------------------------------------
# Marks Management Routes (CRUD + Filtering + Sorting)
# ---------------------------------------------------------------------------
@app.route("/marks")
def marks():
    subject_filter = request.args.get("subject_id", "").strip()
    exam_type_filter = request.args.get("exam_type", "").strip()
    sort_by = request.args.get("sort", "date_desc").strip()

    query = Grade.query.join(Subject)

    if subject_filter.isdigit():
        query = query.filter(Grade.subject_id == int(subject_filter))

    if exam_type_filter in EXAM_TYPES:
        query = query.filter(Grade.exam_type == exam_type_filter)

    # Apply database-level sorting for dates; percentage/marks sorting handled cleanly below
    if sort_by == "date_asc":
        grades_list = query.order_by(Grade.exam_date.asc(), Grade.id.asc()).all()
    elif sort_by == "marks_desc":
        grades_list = query.order_by(Grade.obtained_marks.desc()).all()
    elif sort_by == "marks_asc":
        grades_list = query.order_by(Grade.obtained_marks.asc()).all()
    elif sort_by == "pct_desc":
        grades_list = query.all()
        grades_list.sort(
            key=lambda g: calculate_percentage(g.obtained_marks, g.maximum_marks),
            reverse=True,
        )
    else:
        sort_by = "date_desc"
        grades_list = query.order_by(Grade.exam_date.desc(), Grade.id.desc()).all()

    all_subjects = Subject.query.order_by(Subject.name.asc()).all()
    return render_template(
        "marks.html",
        grades=grades_list,
        subjects=all_subjects,
        exam_types=EXAM_TYPES,
        subject_filter=subject_filter,
        exam_type_filter=exam_type_filter,
        sort_by=sort_by,
    )


def _validate_marks_form(form):
    """Validate add/edit marks form inputs. Returns (cleaned_data, error_message)."""
    subject_id_raw = form.get("subject_id", "").strip()
    exam_type = form.get("exam_type", "").strip()
    obtained_raw = form.get("obtained_marks", "").strip()
    maximum_raw = form.get("maximum_marks", "").strip()
    exam_date_raw = form.get("exam_date", "").strip()
    remarks = form.get("remarks", "").strip()

    if not subject_id_raw.isdigit():
        return None, "Please select a valid subject."

    subject = db.session.get(Subject, int(subject_id_raw))
    if not subject:
        return None, "Selected subject does not exist."

    if exam_type not in EXAM_TYPES:
        return None, "Please select a valid exam type."

    try:
        obtained_marks = float(obtained_raw)
        maximum_marks = float(maximum_raw)
    except ValueError:
        return None, "Obtained marks and maximum marks must be valid numbers."

    if maximum_marks <= 0:
        return None, "Maximum marks must be greater than 0."

    if obtained_marks < 0:
        return None, "Obtained marks cannot be negative."

    if obtained_marks > maximum_marks:
        return None, "Obtained marks cannot exceed maximum marks."

    try:
        exam_date = datetime.strptime(exam_date_raw, "%Y-%m-%d").date()
    except ValueError:
        return None, "Please enter a valid exam date."

    return {
        "subject_id": subject.id,
        "exam_type": exam_type,
        "obtained_marks": round(obtained_marks, 2),
        "maximum_marks": round(maximum_marks, 2),
        "exam_date": exam_date,
        "remarks": remarks,
    }, None


@app.route("/marks/add", methods=["GET", "POST"])
def add_marks():
    all_subjects = Subject.query.order_by(Subject.name.asc()).all()
    if not all_subjects:
        flash("Please add at least one subject before recording marks.", "warning")
        return redirect(url_for("add_subject"))

    if request.method == "POST":
        cleaned, error = _validate_marks_form(request.form)
        if error:
            flash(error, "danger")
            return render_template(
                "add_marks.html",
                subjects=all_subjects,
                exam_types=EXAM_TYPES,
                form_data=request.form,
            )

        new_grade = Grade(**cleaned)
        db.session.add(new_grade)
        db.session.commit()
        flash("Marks recorded successfully!", "success")
        return redirect(url_for("marks"))

    today_str = datetime.now().strftime("%Y-%m-%d")
    return render_template(
        "add_marks.html",
        subjects=all_subjects,
        exam_types=EXAM_TYPES,
        form_data={"exam_date": today_str},
    )


@app.route("/marks/edit/<int:grade_id>", methods=["GET", "POST"])
def edit_marks(grade_id):
    grade = db.session.get(Grade, grade_id)
    if not grade:
        flash("Marks record not found.", "warning")
        return redirect(url_for("marks"))

    all_subjects = Subject.query.order_by(Subject.name.asc()).all()

    if request.method == "POST":
        cleaned, error = _validate_marks_form(request.form)
        if error:
            flash(error, "danger")
            return render_template(
                "edit_marks.html",
                grade=grade,
                subjects=all_subjects,
                exam_types=EXAM_TYPES,
            )

        grade.subject_id = cleaned["subject_id"]
        grade.exam_type = cleaned["exam_type"]
        grade.obtained_marks = cleaned["obtained_marks"]
        grade.maximum_marks = cleaned["maximum_marks"]
        grade.exam_date = cleaned["exam_date"]
        grade.remarks = cleaned["remarks"]
        db.session.commit()
        flash("Marks record updated successfully!", "success")
        return redirect(url_for("marks"))

    return render_template(
        "edit_marks.html",
        grade=grade,
        subjects=all_subjects,
        exam_types=EXAM_TYPES,
    )


@app.route("/marks/delete/<int:grade_id>", methods=["POST"])
def delete_marks(grade_id):
    grade = db.session.get(Grade, grade_id)
    if not grade:
        flash("Marks record not found.", "warning")
        return redirect(url_for("marks"))

    db.session.delete(grade)
    db.session.commit()
    flash("Marks record deleted successfully.", "success")
    return redirect(url_for("marks"))


# ---------------------------------------------------------------------------
# Academic Report Route
# ---------------------------------------------------------------------------
@app.route("/report")
def report():
    summary = build_dashboard_summary()
    all_grades = (
        Grade.query.join(Subject)
        .order_by(Subject.name.asc(), Grade.exam_date.desc())
        .all()
    )
    generated_on = datetime.now().strftime("%B %d, %Y at %I:%M %p")
    return render_template(
        "report.html",
        summary=summary,
        all_grades=all_grades,
        generated_on=generated_on,
    )


# ---------------------------------------------------------------------------
# Application Entry Point
# ---------------------------------------------------------------------------
with app.app_context():
    db.create_all()

if __name__ == "__main__":
    app.run(debug=True)
