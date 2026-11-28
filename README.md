# Student Grade Tracker

A clean, beginner-friendly yet professional **Student Grade Tracker** web application built with **Python, Flask, SQLite, Flask-SQLAlchemy, and Bootstrap 5**. It allows students to manage their subjects, record exam/assignment marks, automatically calculate percentages and letter grades, visualize performance with charts, filter/sort records, and generate printable academic reports.

---

## Features

- **Academic Dashboard**: View total subjects, total exams, overall percentage, overall grade, highest-scoring subject, average marks, and highest/lowest exam highlights.
- **Subject Management (CRUD)**: Add, search, edit, and delete subjects with Subject ID, Subject Name, Subject Code, and Default Maximum Marks.
- **Marks Management (CRUD)**: Record, edit, and delete exam/assignment marks (`Internal`, `Mid-Term`, `Final`, `Assignment`) with exam dates, optional remarks, and strict validation (obtained marks cannot be negative or exceed maximum marks).
- **Automatic Grade Calculation**: Automatically computes percentages and assigns grades (`A+` through `F`) using an easily configurable grading scale in `app.py`.
- **Performance Tracking & Charts**: Interactive Chart.js visualizations for subject-wise performance and exam-type comparisons, plus Bootstrap progress bars and color-coded grade badges.
- **Search, Filtering & Sorting**: Search subjects by name or code; filter marks by subject or exam type; sort by exam date, marks, or percentage.
- **Printable Academic Report**: View a complete subject-wise and exam-wise academic report and print or save it as PDF using browser print (`window.print()`).
- **Persistent Storage**: All data is stored locally in SQLite (`database.db`) via Flask-SQLAlchemy.

---

## Technology Stack

- **Backend**: Python 3, Flask, Flask-SQLAlchemy
- **Database**: SQLite
- **Frontend**: HTML5, CSS3, Bootstrap 5, JavaScript, Chart.js (CDN)
- **Tools**: VS Code, Git & GitHub, Python Virtual Environment (`venv`)

---

## Project Structure

```text
GradeTracker/
├── app.py                  # Flask application, routes, validation, and grade helpers
├── models.py               # SQLAlchemy database models (Subject and Grade)
├── requirements.txt        # Python dependencies
├── database.db             # SQLite database (auto-created on first run)
├── templates/
│   ├── base.html           # Base layout with responsive sidebar navigation
│   ├── dashboard.html      # Academic overview, KPIs, and Chart.js charts
│   ├── subjects.html       # Subject list, search, edit modal, and delete
│   ├── add_subject.html    # Form to register a new subject
│   ├── marks.html          # Marks table with filters and sorting
│   ├── add_marks.html      # Form to add exam marks
│   ├── edit_marks.html     # Form to edit existing marks
│   └── report.html         # Printable academic performance report
├── static/
│   ├── css/style.css       # Custom styling, sidebar layout, and print styles
│   └── js/script.js        # Sidebar toggle, auto-fill max marks, form validation
└── README.md
```

---

## Installation & Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/student-grade-tracker.git
   cd student-grade-tracker
   ```

2. **Create and activate a virtual environment**
   - On Windows (PowerShell):
     ```powershell
     python -m venv venv
     .\venv\Scripts\Activate.ps1
     ```
   - On macOS / Linux:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```

3. **Install dependencies**
   ```bash
   python -m pip install -r requirements.txt
   ```

4. **Run the application**
   ```bash
   python app.py
   ```

5. **Open in your browser**
   Visit `http://127.0.0.1:5000`

---

## Database Structure

The application uses SQLite with two relational tables managed by Flask-SQLAlchemy:

### 1. `subjects` (`Subject` Model)
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | Integer (PK) | Unique Subject ID |
| `name` | String(100) | Subject Name |
| `subject_code` | String(20) | Unique Subject Code (e.g., `CS201`) |
| `max_marks` | Integer | Default maximum marks for the subject |

### 2. `grades` (`Grade` Model)
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | Integer (PK) | Unique Grade Record ID |
| `subject_id` | Integer (FK) | References `subjects.id` (One-to-Many) |
| `exam_type` | String(50) | `Internal`, `Mid-Term`, `Final`, or `Assignment` |
| `obtained_marks` | Float | Marks scored by the student |
| `maximum_marks` | Float | Maximum marks for that exam |
| `exam_date` | Date | Date of the exam |
| `remarks` | Text | Optional notes/remarks |
| `created_at` | DateTime | Timestamp when record was created |

---

## Grading System

Configured via `GRADE_SCALE` in `app.py`:

| Percentage | Grade |
| :--- | :--- |
| 90% – 100% | **A+** |
| 80% – 89% | **A** |
| 70% – 79% | **B** |
| 60% – 69% | **C** |
| 50% – 59% | **D** |
| 40% – 49% | **E** |
| Below 40% | **F** |

---

## Screenshots

> Add screenshots of your running application here before pushing to GitHub:
> - `screenshots/dashboard.png` – Academic Dashboard & Charts
> - `screenshots/subjects.png` – Subject Management
> - `screenshots/marks.png` – Marks & Filtering
> - `screenshots/report.png` – Printable Academic Report

---

## Future Improvements

- User authentication (multi-student login & registration)
- Semester/term-wise grouping and GPA/CGPA calculation
- Export academic reports to CSV or PDF directly from the backend
- Target grade predictor ("What score do I need on the final exam to get an A?")

---

## Uploading to GitHub

Run these Git commands from the project root to push your project to GitHub:

```bash
git init
git add .
git commit -m "Initial commit: Student Grade Tracker Flask web application"
git branch -M main
git remote add origin https://github.com/<your-username>/student-grade-tracker.git
git push -u origin main
```
