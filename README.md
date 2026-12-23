# AgriPulse — Smart Agriculture Dashboard

Full-stack agricultural operations dashboard built with **Django REST Framework** (MySQL) and **Next.js** (Pages Router).

## Project Structure

```text
├── backend/    # Django 5 + DRF API (/api/v1/)
├── frontend/   # Next.js 16 (Pages Router) + React 19 UI
└── docs/       # Additional documentation & Postman collection
```

## Quick Start (Clone & Run)

### 1. Backend Setup

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `backend/.env` with your local MySQL credentials (`DB_NAME`, `DB_USER`, `DB_PASSWORD`), make sure the database exists in MySQL, then run migrations and create an admin account:

```powershell
python manage.py migrate
python manage.py createsuperuser
python manage.py seeddata   # Optional: populate initial DB records
python manage.py runserver 127.0.0.1:8000
```

API base URL: `http://127.0.0.1:8000/api/v1/`  
API docs (Swagger): `http://127.0.0.1:8000/api/v1/docs/`

### 2. Frontend Setup

In a second terminal:

```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open `http://localhost:3000/login` and sign in with the user you created (or register a new account from the Register tab).

## Notes

- All dashboard KPIs, charts, reports, tables, dropdown entities, and Excel exports load live from MySQL.
- `mysql_data/`, `.env`, `.env.local`, `node_modules/`, `.next/`, and local logs are excluded via `.gitignore`.
- See [`docs/README.md`](docs/README.md) and [`docs/HarvestEye_Lite.postman_collection.json`](docs/HarvestEye_Lite.postman_collection.json) for extended API documentation.
