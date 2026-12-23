# 🌿 HarvestEye Lite — Enterprise Agricultural Tracking Dashboard

HarvestEye Lite is a high-performance, enterprise-grade agricultural tracking dashboard built for growers, field administrators, and operations managers. The platform consolidates master country/region records, grower registries, cultivation fields, crop allocations, and machine telemetry assets into a unified dashboard, enabling analytical reports and full database auditability.

---

## 🚀 Project Overview

The architecture is built to mirror modern SaaS systems, emphasizing clean separation of concerns, a decoupled Single Page Application (SPA) frontend, a versioned REST API, service-layer business logic, role-based access control, and transaction-driven bulk imports.

### Key Highlights
* **Versioned REST API (`/api/v1/`)**: Extensible and clean API routes with standardized response formats.
* **Role-Based Access Control**: Granular roles (Admin, Manager, Viewer) protecting write and delete routes.
* **Comprehensive Audit Trail**: Auto-logging of administrative changes, uploads, and authentication attempts.
* **Aggregations & Reports**: Real-time analytical endpoints grouping variety distribution, asset statuses, and cultivation areas.

---

## 🛠 Technology Stack

* **Backend Engine**: Python 3.11/3.12, Django 5.0.14, Django REST Framework
* **Authentication**: SimpleJWT (JSON Web Token), token blacklisting
* **Database Layer**: MySQL 8.0 with transactional processing
* **Excel Processing**: Pandas, OpenPyXL
* **Interactive APIs API Docs**: OpenAPI 3.0 via `drf-spectacular`
* **Frontend**: HTML5, Vanilla CSS3, Vanilla JavaScript (Consolidated SPA)
* **Reporting Utilities**: Chart.js (Interactive UI charts)

---

## 📐 Architecture Diagram

```mermaid
graph TD
    User([User / Browser])
    Frontend[SPA Frontend: HTML5/CSS3/JS]
    Router[config/urls.py Router]
    View[DRF ViewSet / APIView]
    Serializer[DRF Serializers - Validation]
    Service[Service Layer - Business Logic]
    ORM[Django ORM]
    DB[(MySQL 8 Database)]
    Logger[AuditLogService / File Logging]

    User <-->|HTTP/HTTPS| Frontend
    Frontend <-->|REST API v1 / JWT| Router
    Router <--> View
    View <--> Serializer
    Serializer <--> Service
    Service <--> ORM
    ORM <--> DB
    Service --> Logger
```

---

## 📂 Folders & Structure

### Project Folder Structure

```
project/
├── backend/                  # Django backend environment
│   ├── manage.py             # Django controller script
│   ├── requirements.txt      # Backend Python dependencies
│   ├── .env                  # Environment variables
│   ├── apps/                 # Django backend apps
│   ├── config/               # Settings, routers, and WSGI definitions
│   └── logs/                 # Active file log output
├── frontend/                 # Client UI application
│   ├── login.html            # Dark-green glassmorphic login template
│   ├── index.html            # Main SPA dashboard interface shell
│   ├── css/                  # Stylesheets folder
│   ├── js/                   # JavaScript folder
│   └── assets/               # Media and icons
├── docs/                     # Project documentation
│   ├── README.md             
│   └── walkthrough.md        
└── .gitignore
```

---

## ⚡ Main System Features & Modules

1. **Authentication (JWT & Profile)**: Standard register/login/logout endpoints backed by JSON Web Token verification. The JWT is kept strictly out of the UI for security. Redirect to dashboard automatically upon success.
2. **Grower Lifecycle Manager**: CRUD actions supporting advanced searches, region-country integrity constraints, and logical soft deletion.
3. **Fields & Cultivation Planes**: Tracks area dimensions and links fields with growers, validating positive acreage allocations.
4. **Crop Varieties**: Distributes distinct crop categories across configured fields, validating that absolute variety area allocations do not overshoot the boundary of the field.
5. **Assets & Telemetry Fleet**: Represents physical telemetry equipment maps, backing activation/deactivation toggles.
6. **Excel Ingestion & Import History**: Bulk parse grower sheets and inspect logs, tracking execution summaries and failure states.
7. **Administrative Audits**: Record DB writes, login attempts, and csv exports for security review.

---

## 📋 API Endpoints Reference (Version 1)

All endpoints are versioned and require `Authorization: Bearer <Access Token>` HTTP headers where applicable:

| Module | Method | Route | Description | Role Required |
|---|---|---|---|---|
| **Auth** | POST | `/api/v1/auth/register/` | Register new user | All |
| | POST | `/api/v1/auth/login/` | Request JWT token set | Anonymous |
| | POST | `/api/v1/auth/refresh/` | Renew access token | All |
| | POST | `/api/v1/auth/logout/` | Blacklist refresh token | Authenticated |
| | POST | `/api/v1/auth/change-password/` | Change account password | Authenticated |
| | GET/PATCH | `/api/v1/auth/profile/` | Manage user profile details | Authenticated |
| **Location** | GET/POST | `/api/v1/countries/` | List/Create countries | Viewer / Manager+ |
| | GET/POST | `/api/v1/regions/` | List/Create regions | Viewer / Manager+ |
| **Growers** | GET/POST | `/api/v1/growers/` | List/Create grower cards | Viewer / Manager+ |
| | GET/PATCH/DELETE | `/api/v1/growers/{id}/` | Single grower management | Viewer / Admin (Delete) |
| **Fields** | GET/POST | `/api/v1/fields/` | List/Create fields | Viewer / Manager+ |
| **Varieties** | GET/POST | `/api/v1/varieties/` | List/Create crop entries | Viewer / Manager+ |
| **Assets** | GET/POST | `/api/v1/assets/` | List/Create assets | Viewer / Manager+ |
| | POST | `/api/v1/assets/{id}/activate/` | Activate telemetry asset | Manager+ |
| | POST | `/api/v1/assets/{id}/deactivate/` | Deactivate telemetry asset | Manager+ |
| **Analytics** | GET | `/api/v1/dashboard/` | Core KPI count summaries | Authenticated |
| **Reports** | GET | `/api/v1/reports/growers-by-country/` | Countries pie aggregations | Authenticated |
| | GET | `/api/v1/reports/fields-by-year/` | Yearly bar charts | Authenticated |
| | GET | `/api/v1/reports/assets-by-grower/` | Asset distributions | Authenticated |
| | GET | `/api/v1/reports/variety-summary/` | Varieties list details | Authenticated |
| **Uploads** | POST | `/api/v1/uploads/growers/` | Upload excel grower template | Manager+ |
| | GET | `/api/v1/uploads/history/` | View Excel upload logs list | Manager+ |
| **Audits** | GET | `/api/v1/audit-logs/` | Query administrative logs | Admin |
| **APIs Documentation** | GET | `/api/v1/docs/` | Interactive Swagger API docs | Authenticated |

*(Note: Endpoints under `/api/...` may be automatically wrapped into `/api/v1/...` if missing by the UI requests).*

---

## 🔒 JWT Authentication Flow & Security Considerations

1. **Submit Credentials**: User enters credentials. Frontend sends a POST request with email and password to `/api/v1/auth/login/`.
2. **Retrieve Tokens**: Backend validates credentials, logs login event, and returns a JSON payload containing `access` token, `refresh` token, and `user` state.
3. **Local Session Cache**: Frontend caches tokens in browser `localStorage`. No raw JWT tokens are ever embedded or printed in the HTML UI or console.
4. **Dashboard Redirection**: Frontend displays success banner, prints user metadata badge, and redirects automatically to `index.html` after 1 second.
5. **Session Bearer Hook**: Subsequent requests attach the cached token under `Authorization: Bearer <token>` in the HTTP headers. If an API returns `401 Unauthorized` (expired token), the application invalidates the session and prompts a clean login reload.

---

## 🔧 Environment Configuration Requirements

Copy `.env.example` to `.env` and fill the variables. Use placeholders for sensitive information in documentation:

```env
DEBUG=True
SECRET_KEY=<your-django-secret-key>
JWT_SECRET_KEY=<your-jwt-secret-signing-key>
DB_NAME=<database-name>
DB_USER=<database-user>
DB_PASSWORD=<database-password>
DB_HOST=127.0.0.1
DB_PORT=3306
```

---

## 🚀 Installation & Server Startup

Follow these steps to deploy a local instance of the HarvestEye Lite application:

### Step 1: Initialize Database
Start the MySQL 8.0 server. Ensure you have mapped it to the correct port (default is 3306). 
*(A specific script example exists for our testing: `mysqld.exe --datadir=D:\Havereye\mysql_data --port=3306 --bind-address=127.0.0.1`)*

### Step 2: Configure Environment Variables
Ensure `.env` matches the configuration document format shown above.

### Step 3: Run Backend Server
Ensure virtual environment Python package dependencies are installed, then run the startup command:
```powershell
cd D:\Havereye\backend
python manage.py runserver 127.0.0.1:8000
```
Backend runs on `http://127.0.0.1:8000`.

### Step 4: Seed Data (Optional)
To load standard realistic dataset:
```powershell
cd D:\Havereye\backend
python manage.py seeddata
```

### Step 5: Serve Frontend Application
The frontend is now a fully decoupled **Next.js App Router** application built on React.
1. Navigate to the frontend directory:
```powershell
cd D:\Havereye\frontend
```
2. Run standard installation (or skip if installed):
```powershell
npm install
```
3. Start the Turbopack development server on port **3000**:
```powershell
npm run dev
```
Then navigate to: `http://localhost:3000/login`

---

## 🧪 Testing & Troubleshooting

### Backend Test Suite
The backend is covered by automated unit tests.
```bash
.\venv\Scripts\python manage.py test --noinput
```

### Troubleshooting
- **Cannot Reach Server at 5500/8000 error**: Make sure you have completely hard-refreshed the frontend using `Ctrl + F5` to clear out outdated origin caching.
- **Login fails repeatedly**: Verify database tables exist. Run `python manage.py migrate` and seed standard data. Check `logs/harvesteye_lite.log`.

---

## 📄 License
This project is licensed under the terms of the MIT License.
