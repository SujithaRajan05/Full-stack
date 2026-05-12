# EventVista — Visual Analytics for College Events

EventVista is a full-stack demo app to collect, store, analyze and visualize college events.

## Features
- Add events via form (name, date, department, type, participants)
- RESTful backend using Flask and SQLite
- Analytics endpoints: event-wise, department-wise, monthly trends, type distribution
- Interactive charts using Chart.js
- Responsive frontend UI

## Folder structure
- `backend/` — Flask app and database
- `frontend/` — static HTML/CSS/JS (served by Flask for convenience)

## Setup (Windows)
1. Create a Python virtual environment and activate it:
```powershell
python -m venv venv
venv\Scripts\Activate.ps1   # or venv\Scripts\activate
```
2. Install dependencies:
```powershell
pip install -r backend\requirements.txt
```
3. Run the app:
```powershell
python backend\app.py
```
4. Open your browser at `http://localhost:5000/`.

## API routes
- `POST /api/events` — Create event. JSON body: `name`, `date` (YYYY-MM-DD), `department`, `type`, `participants`
- `GET /api/events` — List events
- `GET /api/analytics/event-wise` — Sum participants per event
- `GET /api/analytics/department-wise` — Sum participants per department
- `GET /api/analytics/monthly-trends` — Sum participants per month (YYYY-MM)
- `GET /api/analytics/type-distribution` — Count events per type

## Database schema (SQLite)
Table `Event`:
- `id` INTEGER PRIMARY KEY
- `name` TEXT
- `date` DATE (YYYY-MM-DD)
- `department` TEXT
- `type` TEXT
- `participants` INTEGER

## Deployment notes
- For production, consider using a WSGI server (gunicorn, Waitress on Windows) and a managed RDBMS (MySQL/Postgres).
- Update `SQLALCHEMY_DATABASE_URI` in `backend/app.py` accordingly.

## Next steps / Improvements
- User authentication and role-based access
- Export reports (CSV / PDF)
- Filters and date-range selectors on the UI
- Pagination and event edit/delete
