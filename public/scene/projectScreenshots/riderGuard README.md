# 🛡️ RIDERGUARD

> **Smart Two-Wheeler Rider Safety & Behavior Monitoring Research System**  
> An end-to-end analytical pipeline and telemetry visualization platform that processes multi-channel IMU and GPS sensor streams, detects hazardous riding patterns and collision events, computes composite safety scores, and simulates automated emergency response workflows.

---

## 📑 Table of Contents

- [Overview](#-overview)
- [System Architecture](#-system-architecture)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Quick Start Guide](#-quick-start-guide)
  - [1. Backend Setup (FastAPI)](#1-backend-setup-fastapi)
  - [2. Frontend Setup (React + Vite)](#2-frontend-setup-react--vite)
- [How to Use the Application](#-how-to-use-the-application)
  - [Option A: Instant One-Click Demo Benchmarks](#option-a-instant-one-click-demo-benchmarks-no-file-needed)
  - [Option B: Uploading Your Own Telemetry Data](#option-b-uploading-your-own-telemetry-data)
  - [Ready-to-Use Test Datasets in sample_data/](#-ready-to-use-test-datasets-in-sample_data)
  - [Features Walkthrough](#features-walkthrough)
- [Configuration & Environment Variables](#-configuration--environment-variables)
- [API Documentation](#-api-documentation)
- [Running Tests & Linting](#-running-tests--linting)
- [Project Directory Structure](#-project-directory-structure)
- [Troubleshooting & FAQs](#-troubleshooting--faqs)

---

## 🔍 Overview

**RIDERGUARD** bridges the gap between raw hardware telemetry (accelerometers, gyroscopes, speedometers, GPS) and actionable rider safety intelligence. It is designed for road safety researchers, fleet managers, and IoT telematics developers.

### Key Capabilities:
- **Flexible Sensor Ingestion:** Ingest multi-worksheet Excel files (`.xlsx`, `.xls`) and CSVs (`.csv`) with automatic column detection and user-configurable physical unit conversions ($g$ vs $\text{m/s}^2$, $\text{deg/s}$ vs $\text{rad/s}$, $\text{km/h}$ vs $\text{m/s}$).
- **Rule-Based & Statistical Event Detection:** Real-time extraction of sudden braking, excessive acceleration, abrupt rotations, instability swerves, and severe collision/impact anomalies.
- **Weighted Safety Scoring (0–100):** Multi-dimensional safety score breakdown categorized into *Lower Risk*, *Moderate Risk*, *Elevated Risk*, and *High Risk*.
- **Interactive Multi-Channel Waveform Studio:** Synchronized time-series charting (Chart.js) across all 3-axis accelerometer, gyroscope, and speed curves.
- **Geospatial Route & Collision Mapping:** Interactive Leaflet maps pinpointing ride paths and geo-located high-impact flags.
- **Automated Emergency Dispatch Simulator:** Simulates connected IoT e-Call behavior: 10-second false-alarm cancellation timer, GPS coordinate packaging, and emergency contact dispatch.
- **Publication-Grade PDF Reports:** Export downloadable PDF trip audit reports powered by ReportLab.
- **Built-in Synthetic Data Generator:** Instant demo generation for safe riding, aggressive riding, and crash scenarios with no external dataset required.

---

## 🏛️ System Architecture

```text
┌────────────────────────────────────────────────────────┐
│                   Input Data Streams                   │
│   • CSV / Excel Files (Triaxial Accel, Gyro, GPS)      │
│   • Built-in Synthetic Preset Scenarios (Safe / Crash) │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│               FastAPI Backend (:8000)                  │
│  • Data Ingestion & Quality Validation (Pandas/NumPy)  │
│  • Normalization to Canonical Units                    │
│  • Feature Engineering & Magnitude Vector Calculation  │
│  • Event Detection & Threshold Evaluation Engine       │
│  • Composite Safety Scoring Pipeline                   │
│  • SQLite Storage (AsyncIO / aiosqlite)                │
│  • PDF Export Generator (ReportLab)                    │
└───────────────────────────┬────────────────────────────┘
                            │  JSON REST API / Proxy
                            ▼
┌────────────────────────────────────────────────────────┐
│              React 19 + Vite Frontend (:5173)          │
│  • Telemetry Ingestion & Interactive Column Mapper     │
│  • Real-Time Scoring & Metric Dashboards               │
│  • Multi-Channel Sensor Waveform Studio (Chart.js)     │
│  • Geospatial GPS Route & Collision Mapping (Leaflet)  │
│  • Interactive Emergency Response Simulation Center    │
│  • Historical Trip Browser & Configuration Settings    │
└────────────────────────────────────────────────────────┘
```

---

## 💻 Tech Stack

| Layer | Technologies |
|---|---|
| **Backend** | Python 3.11, FastAPI, Uvicorn, Pandas, NumPy, Scikit-learn, ReportLab, aiosqlite, Pydantic v2 |
| **Frontend** | React 19, Vite, Chart.js, react-chartjs-2, Leaflet, Lucide Icons, Vanilla CSS |
| **Storage** | SQLite (`riderguard.db`) with async queries |
| **Testing & Linting** | Pytest, pytest-asyncio, Oxlint |

---

## ⚙️ Prerequisites

Before running the application, make sure you have the following installed on your system:

1. **Python**: Version `3.10` or higher (`3.11+` recommended)
   - Verify with: `python --version`
2. **Node.js**: Version `18.0` or higher (`20+` or `22+` recommended)
   - Verify with: `node --version`
3. **npm**: Version `9.0` or higher
   - Verify with: `npm --version`
4. **Git** (optional, to clone repository)

---

## 🚀 Quick Start Guide

The project consists of two separate modules: **`backend/`** (FastAPI) and **`frontend/`** (Vite + React). They should be run simultaneously in two separate terminal windows.

### 1. Backend Setup (FastAPI)

Open your first terminal and navigate to the `backend` folder:

#### On Windows (PowerShell or Command Prompt):
```powershell
# 1. Navigate to the backend directory
cd backend

# 2. (Recommended) Create a Python virtual environment
python -m venv venv

# 3. Activate the virtual environment
.\venv\Scripts\Activate.ps1
# If using CMD: .\venv\Scripts\activate.bat

# 4. Install dependencies
pip install -r requirements.txt

# 5. Launch the FastAPI server with hot-reload
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

#### On macOS / Linux:
```bash
# 1. Navigate to the backend directory
cd backend

# 2. (Recommended) Create a Python virtual environment
python3 -m venv venv

# 3. Activate the virtual environment
source venv/bin/activate

# 4. Install dependencies
pip install -r requirements.txt

# 5. Launch the FastAPI server with hot-reload
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

#### ✅ Verify Backend:
- Backend Health Check: [http://127.0.0.1:8000/api/health](http://127.0.0.1:8000/api/health) (Should return `{"status":"ok",...}`)
- Interactive Swagger UI: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- Alternative Redoc UI: [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)

---

### 2. Frontend Setup (React + Vite)

Open a **second terminal** and navigate to the `frontend` folder:

```bash
# 1. Navigate to the frontend directory
cd frontend

# 2. Install Node dependencies
npm install

# 3. Start the Vite development server
npm run dev
```

The terminal will display the local development URL:
```text
  VITE v8.3.4  ready in 250 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

#### ✅ Access the Application:
Open your browser and navigate to:
👉 **`http://localhost:5173`**

*(Note: The frontend is pre-configured via `vite.config.js` to automatically proxy all `/api` requests to `http://127.0.0.1:8000`.)*

---

## 🎮 How to Use the Application

### Option A: Instant One-Click Demo Benchmarks (No file needed)
If you don't have a sensor data file ready, RIDERGUARD includes an instant benchmark generator:
1. In the top bar or under the **Upload** section on the main page, find the **Instant Research Demonstration Benchmarks** cards:
   - **Safe Commute:** Generates smooth, low-risk riding data with steady speeds and minimal G-forces.
   - **Aggressive Ride:** Generates harsh acceleration, high-speed cornering, and sudden braking events.
   - **Crash / Severe Impact:** Simulates a high-G collision event (> 8g impact) triggering automated emergency warnings.
2. Click any scenario button. The pipeline will instantly synthesize data, perform pipeline analysis, compute scores, and load all visualizations.

### Option B: Uploading Your Own Telemetry Data
1. Prepare a `.csv`, `.xlsx`, or `.xls` file containing your sensor logs.
2. Drag and drop the file into the upload zone or click **Browse File**.
3. If your Excel workbook has multiple sheets, select the target worksheet from the dropdown.
4. Review the **Column Mapping Interface**:
   - RIDERGUARD will auto-detect common column names (`accel_x`, `gyro_z`, `speed`, `latitude`, etc.).
   - Manually map or adjust any unassigned columns.
   - Select your recording units (e.g., $g$ vs $\text{m/s}^2$ for acceleration, $\text{deg/s}$ vs $\text{rad/s}$ for gyroscope).
5. Click **Run Safety Analysis**.

### 📁 Ready-to-Use Test Datasets in `sample_data/`
We have pre-generated test datasets in the [`sample_data/`](sample_data/) folder that you can drag and drop immediately:
- **`sample_data/riderguard_sample_trip.xlsx`**: A full 15-minute simulated trip (~9,000 rows at 10 Hz) with 3 worksheets:
  - `Sensor Data`: Accel ($X, Y, Z$), Gyro ($X, Y, Z$), Speed, GPS Lat/Lon, and event labels.
  - `Data Dictionary`: Definitions, recommended units, and sensor descriptions.
  - `Metadata`: Generation timestamps and parameters.
- **`sample_data/safe_riding_trip.xlsx`**: A clean, low-risk 5-minute trip scenario.
- **`sample_data/crash_incident_trip.xlsx`**: A 3-minute scenario containing severe impact and high-G collision anomalies (ideal for testing emergency workflow).
- **`sample_data/safe_riding_trip.csv`**: CSV formatted sample file.

*Note: You can also download a fresh sample Excel file at any time directly from the web UI by clicking **"Download Sample Excel (.xlsx)"** under the Upload section.*

---

### Features Walkthrough

| Tab / Section | Description |
|---|---|
| **Telemetry & Scoring** | Displays the composite **Safety Score (0–100)**, risk badge (*Lower*, *Moderate*, *Elevated*, *High Risk*), executive verdict, metric cards, sub-score breakdown, data quality warnings, and the detected **Events Table**. |
| **Waveform Studio** | Synchronized multi-channel visualization showing 3-axis accelerometer ($X, Y, Z$, magnitude), gyroscope ($X, Y, Z$), and speed curves with zoom and hover tooltips. |
| **GPS Route Map** | Interactive Leaflet map plotting the spatial trajectory, trip start/end pins, and geolocated hazard markers. |
| **Emergency Center** | Interactive crash-dispatch simulator. If a severe impact is detected, it triggers a 10-second countdown with an audible warning tone, allowing false alarm cancellation or dispatching an emergency SMS payload. |
| **Trip History** | View, re-inspect, or delete past analyses stored in the local SQLite database. |
| **PDF Report** | Click **Export PDF Report** in the top navigation to download an audit report with tabular breakdowns and methodology summaries. |
| **Settings Modal** | Click the ⚙️ **Settings** icon to tune rule-based thresholds (harsh braking $g$, impact threshold $g$, rotation limits) and configure emergency contacts. |

---

## 🔧 Configuration & Environment Variables

The backend uses Pydantic Settings and supports environment variables defined in a `.env` file located in the `backend/` directory.

Create `backend/.env` (optional):
```env
# Server
HOST=0.0.0.0
PORT=8000
DEBUG=True

# File Upload Limits
MAX_UPLOAD_SIZE_MB=50
MAX_ROW_COUNT=500000

# Event Detection Thresholds (in canonical units: g, deg/s, km/h)
HARSH_BRAKING_THRESHOLD_G=0.6
HIGH_ACCEL_MAGNITUDE_G=3.0
ABRUPT_ROTATION_THRESHOLD_DPS=200.0
SUSPECTED_IMPACT_G=5.0
CRASH_THRESHOLD_G=8.0
SUDDEN_SPEED_DROP_KMH=30.0

# Emergency Contact Defaults
EMERGENCY_CONTACT_NAME="Local Emergency Dispatch"
EMERGENCY_CONTACT_PHONE="+1-800-555-0199"
EMERGENCY_SIMULATION_ENABLED=True
```

---

## 📡 API Documentation

When the backend is running, complete interactive documentation is available at:
- **Swagger UI:** `http://127.0.0.1:8000/docs`
- **ReDoc:** `http://127.0.0.1:8000/redoc`

### Primary Endpoints:

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Backend status and service health check |
| `POST` | `/api/upload/` | Upload CSV or Excel file; returns column schema and data quality audit |
| `POST` | `/api/upload/validate-mapping` | Validates custom column-to-sensor assignments |
| `POST` | `/api/analysis/run` | Executes feature extraction, event detection, and scoring |
| `GET` | `/api/analysis/{analysis_id}` | Fetch detailed results, timeseries, and events for a past trip |
| `POST` | `/api/demo/load-preset` | Generates and analyzes a synthetic trip (`safe`, `mixed`, `crash`) |
| `GET` | `/api/demo/dataset/xlsx` | Download synthetic sample dataset as `.xlsx` |
| `GET` | `/api/demo/dataset/csv` | Download synthetic sample dataset as `.csv` |
| `GET` | `/api/reports/{analysis_id}/pdf`| Generates and downloads a formatted PDF report |
| `GET` | `/api/history/` | Lists all stored analyses from SQLite |
| `DELETE`| `/api/history/{analysis_id}` | Removes an analysis record and its events |
| `GET` | `/api/settings/` | Retrieve current detection thresholds and config |
| `PUT` | `/api/settings/` | Update detection thresholds and weights |

---

## 🧪 Running Tests & Linting

### Backend Tests (Pytest)
The backend includes a comprehensive test suite covering file parsing, canonical unit conversions, event detection, accident classification, scoring logic, and synthetic generation:

```bash
# From the project root or backend directory:
cd backend
pytest tests/ -v
```

### Frontend Linting
To run static code analysis with Oxlint on the frontend:
```bash
cd frontend
npm run lint
```

### Frontend Production Build
To verify production bundle compilation:
```bash
cd frontend
npm run build
npm run preview
```

---

## 📁 Project Directory Structure

```text
Rider-Guard/
├── README.md                     # Project documentation (this file)
│
├── sample_data/                  # Ready-to-use sample test datasets
│   ├── riderguard_sample_trip.xlsx # 15-min multi-sheet Excel dataset
│   ├── safe_riding_trip.xlsx     # 5-min safe ride Excel scenario
│   ├── crash_incident_trip.xlsx  # 3-min impact/crash Excel scenario
│   └── safe_riding_trip.csv      # CSV formatted dataset
│
├── backend/                      # FastAPI Python Backend
│   ├── main.py                   # FastAPI application entry point & CORS
│   ├── requirements.txt          # Python dependencies
│   ├── riderguard.db             # Local SQLite database (auto-generated)
│   ├── uploads/                  # Temporary uploaded files directory
│   ├── models/                   # Machine learning models storage (optional)
│   ├── app/
│   │   ├── analytics/            # Core computation pipeline
│   │   │   ├── accident_detection.py   # High-G impact & crash classifiers
│   │   │   ├── event_detection.py      # Braking, acceleration, rotation logic
│   │   │   ├── feature_engineering.py  # Units conversion, magnitude vectors
│   │   │   ├── scoring.py              # Composite safety scoring formulas
│   │   │   └── pipeline.py             # Orchestration pipeline
│   │   ├── api/                  # FastAPI routers
│   │   │   ├── upload.py         # File ingestion & column mapping endpoints
│   │   │   ├── analysis.py       # Analysis execution & retrieval
│   │   │   ├── history.py        # Past trips query & deletion
│   │   │   ├── reports.py        # ReportLab PDF report generation
│   │   │   ├── settings_api.py   # Threshold & config CRUD
│   │   │   └── demo.py           # Synthetic dataset generator & presets
│   │   ├── core/
│   │   │   ├── config.py         # App settings & default thresholds
│   │   │   └── database.py       # SQLite connection & table schemas
│   │   ├── schemas/
│   │   │   └── models.py         # Pydantic schemas & enums
│   │   └── services/
│   │       ├── file_ingestion.py # Excel / CSV parsing & quality checks
│   │       └── synthetic_data.py # Realistic synthetic rider data synthesis
│   └── tests/
│       └── test_analytics.py     # 37+ unit & integration test cases
│
└── frontend/                     # React 19 + Vite Frontend
    ├── package.json              # Frontend scripts & NPM dependencies
    ├── vite.config.js            # Vite config with backend /api proxy
    ├── index.html                # Single-page application root HTML
    └── src/
        ├── App.jsx               # Main UI container & tab routing
        ├── api.js                # Frontend API client for FastAPI
        ├── index.css             # Theme, design tokens, and CSS layout
        └── components/
            ├── Header.jsx             # Top bar, status indicator, PDF download
            ├── UploadSection.jsx      # File upload, column mapper & presets
            ├── OverviewDashboard.jsx  # Safety score, metric cards, verdicts
            ├── EventTable.jsx         # Severity-coded event log table
            ├── SensorStudio.jsx       # Multi-channel Chart.js waveform visualizer
            ├── GpsMap.jsx             # Leaflet geospatial route & collision map
            ├── EmergencyModal.jsx     # e-Call interactive countdown & dispatch
            ├── HistoryView.jsx        # Trip history browser
            └── SettingsModal.jsx      # Detection threshold configuration dialog
```

---

## ❓ Troubleshooting & FAQs

### 1. The top header shows "Backend Offline"
- Make sure the FastAPI backend is running on `http://127.0.0.1:8000`.
- Verify the health check by navigating to [http://127.0.0.1:8000/api/health](http://127.0.0.1:8000/api/health) in your browser.
- Check the terminal where `uvicorn` is running for any Python traceback errors.

### 2. Port conflicts (Port 8000 or 5173 already in use)
- **Backend:** You can run uvicorn on another port:
  ```bash
  uvicorn main:app --reload --port 8080
  ```
  *(Remember to update the proxy target in `frontend/vite.config.js` if you change this).*
- **Frontend:** Vite will automatically prompt you to use the next available port (e.g., `5174`).

### 3. Missing dependencies or C++ build tools on Windows
- If `pip install -r requirements.txt` reports issues building wheels, ensure you have an up-to-date `pip`:
  ```powershell
  python -m pip install --upgrade pip
  ```
- All dependencies (`numpy`, `pandas`, `scikit-learn`, `reportlab`) provide pre-built binary wheels for Windows on Python 3.10 and 3.11.

### 4. Database locked or permission errors
- RIDERGUARD uses SQLite stored in `backend/riderguard.db`.
- Ensure no other SQLite browser holds an exclusive write-lock on the file while running the server.

---

## 📜 License

This project is developed for academic, experimental, and research demonstration purposes.
