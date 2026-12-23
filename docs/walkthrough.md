---
description: Environment Verification Walkthrough for HarvestEye Lite
---

# HarvestEye Lite Walkthrough

This standardized document outlines step-by-step verification flows to ensure the HarvestEye Lite environment, APIs, and GUI are correctly configured.

## 1. Environment Setup

* **Action**: Ensure virtual environment is built and active. Read `.env` configuration file to ensure database parameters exist.
* **Expected Result**: Packages like Django, MySQL client, and Django REST framework are located in the venv without errors.

## 2. Start MySQL

* **Action**: Run the integrated MySQL server (e.g. `mysqld.exe`).
* **Expected Result**: A detached database process opens and actively listens on `127.0.0.1:3306`.
* **Status**: Tested and Verified.

## 3. Start Backend

* **Action**: Run `python manage.py runserver 8000` from the root project directory.
* **Expected Result**: Django starts with 0 unhandled issues. API is available at `http://127.0.0.1:8000/api/v1/docs/`.
* **Status**: Tested and Verified.

## 4. Start Frontend on Port 5500

* **Action**: Navigate into `frontend/` directory and execute `python -m http.server 5500`.
* **Expected Result**: Front-end is available via `http://localhost:5500/login.html`.
* **Status**: Tested and Verified.

## 5. Login Verification

* **Action**: Access `login.html`, submit credentials (e.g. `superadmin@harvesteye.com / admin123`), wait 1 second.
* **Expected Result**: Proper redirection to `index.html#/dashboard`, success banner shown, user badge visible (showing Name, Role, Email). No raw JWT visible in the UI at any point.
* **Status**: Tested and Verified using `browser_subagent`.

## 6. Dashboard Verification

* **Action**: View live aggregated counters on dashboard.
* **Expected Result**: Real metrics sync with database totals (e.g., Total Growers, Area in ha, Assets Deployed).
* **Status**: Tested and Verified.

## 7. Growers Verification

* **Action**: Click Growers in sidebar. Search for a grower, inspect fields.
* **Expected Result**: The active list correctly pulls from the API, search filters function correctly. Creating or deleting triggers database audit updates.
* **Status**: Tested and Verified.

## 8. Fields Verification

* **Action**: Navigate to Fields page.
* **Expected Result**: Table is populated with mapped crops and allocated sizes matching API schema.

## 9. Varieties Verification

* **Action**: Navigate to Varieties page. Check Area vs Field limits.
* **Expected Result**: Displays rows for every planted crop. Validation prevents entering sizes greater than the linked field.

## 10. Assets Verification

* **Action**: Navigate to Assets. Filtering by active status or type (Harvester, Handheld).
* **Expected Result**: Assets populate with correct labels and toggle active/inactive actions work safely.

## 11. Reports Verification

* **Action**: Navigate to Reports.
* **Expected Result**: Dynamic charts/summary components pull live intelligence (e.g., assets per grower, variety area).

## 12. Countries & Regions Verification

* **Action**: Click Locations setup. 
* **Expected Result**: Countries and linked Regions appear tabulated matching the database.

## 13. Excel Import Verification

* **Action**: Open Excel Upload module. Drop an `.xlsx` file.
* **Expected Result**: Backend parser runs through `pandas` and imports valid rows. Returns accurate transaction logs highlighting errors if rows are malformed.

## 14. Error Handling Verification

* **Action**: Trigger bad credentials on login or invalid form inputs on tables.
* **Expected Result**: Soft notification banners catch the error seamlessly. Backend drops a 400 series HTTP error rather than a 500 crash.

## 15. Authentication/Security Verification

* **Action**: Check UI console for secrets. Attempt manipulating token. Ensure login clears cache correctly on logout.
* **Expected Result**: `localStorage` retains JWT securely, HTTP headers include it safely, and zero secrets are hardcoded in the scripts. Logout reliably forces re-authentication. 
* **Status**: Tested and Verified securely. No exposed credentials in repo.
