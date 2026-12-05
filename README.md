# GradePulse — Student Grade Tracker (MERN Stack)

A clean, beginner-friendly yet professional **Student Grade Tracker** web application built with the **MERN stack** (**MongoDB, Express.js, React, Node.js**) and **Bootstrap 5**. It allows students to manage their subjects, record exam/assignment marks, automatically calculate percentages and letter grades, visualize performance with charts, filter/sort records, and generate printable academic reports.

---

## Features

- **JWT Authentication & Student Profile**: Register and sign in securely with `bcryptjs` + `jsonwebtoken`. Store student name, roll number, university, and degree to auto-populate printed reports.
- **Academic Dashboard & Trend Analytics**: View total subjects, total exams, overall percentage, overall grade, credit-weighted **GPA / CGPA (4.0 & 10.0 scales)**, at-risk subject warnings, upcoming deadlines, and Chart.js visualizations.
- **Weighted Exam Categories (Syllabus Rubrics)**: Optionally configure category weights (`Internal`, `Mid-Term`, `Final`, `Assignment`) per subject or use raw total marks.
- **Attendance Tracker**: Track attended vs total classes per subject with quick `+1`/`-1` controls and a `75%` minimum attendance alert.
- **Subject Detail View**: Dedicated `/subjects/:id` page showing category breakdowns, attendance, score range, exam history, and next-exam grade targets.
- **Upcoming Exams & Deadlines**: Schedule upcoming exams/assignments with countdown badges (`Today`, `Tomorrow`, `Overdue`) on the Dashboard.
- **Target Grade Predictor**: Calculate the exact marks and percentage needed on an upcoming exam to achieve any target grade (`A+` through `E`).
- **CSV Import/Export & Full JSON Backup**: Bulk-import marks via CSV, export marks/reports to CSV, and download/restore full JSON account backups.
- **Premium Neumorphism (Light & Dark Themes)**: Ocean Blue-to-Teal Soft UI with circular gauges and print-friendly academic reports.

---

## Technology Stack

- **MongoDB & Mongoose**: NoSQL database and ODM models (`Subject` and `Grade`)
- **Express.js & Node.js**: RESTful API backend
- **React (Vite) & React Router**: Single-page frontend application
- **Bootstrap 5 & Bootstrap Icons**: Responsive UI and sidebar navigation
- **Chart.js & react-chartjs-2**: Performance charts
- **Axios**: HTTP client for API communication

---

## Project Structure

```text
GradeTracker/
├── server/                         # Node.js + Express + MongoDB backend
│   ├── config/
│   │   └── db.js                   # MongoDB connection setup
│   ├── models/
│   │   ├── Subject.js              # Subject Mongoose schema
│   │   └── Grade.js                # Grade Mongoose schema
│   ├── routes/
│   │   ├── subjectRoutes.js        # Subject CRUD + search API
│   │   ├── gradeRoutes.js          # Marks CRUD + filter/sort API
│   │   └── dashboardRoutes.js      # Dashboard stats & report API
│   ├── utils/
│   │   └── gradeCalculator.js      # Percentage, grade scale, and aggregation helpers
│   ├── .env.example                # Environment variables template
│   ├── package.json
│   └── server.js                   # Express app entry point
├── client/                         # React + Vite frontend
│   ├── src/
│   │   ├── api/api.js              # Axios API service
│   │   ├── components/             # Reusable UI components (Sidebar, GradeBadge, etc.)
│   │   ├── pages/                  # Dashboard, Subjects, Marks, Report pages
│   │   ├── utils/gradeUtils.js     # Frontend grade scale & date helpers
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js              # Vite config with /api proxy to Express
├── .gitignore
└── README.md
```

---

## Installation & Setup

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (local MongoDB Community Server or MongoDB Atlas connection string)

### 1. Configure & Start the Backend (`server/`)
```bash
cd server
npm install
```
Create a `.env` file in `server/` (a `.env.example` is provided):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/grade_tracker
```
Start the Express server:
```bash
npm run dev
```
The API will run at `http://localhost:5000`.

### 2. Start the Frontend (`client/`)
Open a new terminal:
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/dashboard?semester=` | Dashboard KPIs, GPA, trend points, and chart data |
| `GET` | `/api/report?semester=` | Full academic report data |
| `POST` | `/api/predict` | Target grade predictor for an upcoming exam |
| `GET` | `/api/subjects?search=` | List all subjects with performance stats |
| `POST` | `/api/subjects` | Create a new subject |
| `PUT` | `/api/subjects/:id` | Update a subject |
| `DELETE` | `/api/subjects/:id` | Delete a subject and its associated marks |
| `GET` | `/api/grades?subject_id=&exam_type=&sort=` | List, filter, and sort marks records |
| `GET` | `/api/grades/:id` | Get a single marks record |
| `POST` | `/api/grades` | Create a new marks record (with validation) |
| `PUT` | `/api/grades/:id` | Update a marks record |
| `DELETE` | `/api/grades/:id` | Delete a marks record |

---

## Grading System

Configured in `server/utils/gradeCalculator.js` and `client/src/utils/gradeUtils.js`:

| Percentage | Grade |
| :--- | :--- |
| 90% – 100% | **A+** |
| 80% – 89% | **A** |
| 70% – 79% | **B** |
| 60% – 69% | **C** |
| 50% – 59% | **D** |
| 40% – 49% | **E** |
| Below 40% | **F** |
