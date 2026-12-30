# ASTRAM AI — REST API Documentation

Base URL: `http://localhost:5001/api`

---

## 1. System & Health

### `GET /api/health`
Checks server health, uptime, and AI status.

**Response `200 OK`:**
```json
{
  "success": true,
  "status": "ok",
  "service": "ASTRAM AI Autonomous Data Platform",
  "aiStatus": "ready",
  "version": "1.0.0",
  "uptime": 142,
  "timestamp": "2026-09-26T16:30:00.000Z"
}
```

---

## 2. File & Dataset Ingestion

### `POST /api/files/upload`
Uploads and profiles a CSV or Excel dataset (Max: 25 MB).
- **Content-Type**: `multipart/form-data`
- **Body Field**: `file` (`.csv`, `.xlsx`, `.xls`)

**Response `201 Created`:**
```json
{
  "success": true,
  "file": {
    "id": "file_1790419851605_1pwglj",
    "name": "sales.csv",
    "originalName": "sales.csv",
    "size": 1024,
    "extension": "CSV",
    "rowCount": 15,
    "columnCount": 5
  },
  "profile": { ... }
}
```

### `GET /api/files`
Lists all uploaded datasets.

### `GET /api/files/:id/profile`
Retrieves full profiling data (columns, statistics, correlations, outliers, quality audit).

### `DELETE /api/files/:id`
Deletes an uploaded dataset from the file store.

---

## 3. Visual Analytics & Slices

### `GET /api/analytics/:fileId`
Retrieves the comprehensive analytics payload for the dataset.

### `GET /api/analytics/:fileId/chart`
Dynamically slices dataset rows for lightweight chart rendering.

**Query Parameters:**
- `type`: `timeseries` | `category` | `distribution` | `scatter`
- `column`: column name for category or distribution
- `dateColumn`: column name for time-series X-axis
- `metric`: numeric column name for time-series Y-axis
- `x`, `y`: numeric column names for scatter plot

### `GET /api/analytics/:fileId/insights`
Generates categorized insights from the Insight Engine.

---

## 4. Reports & Exports

### `POST /api/reports`
Builds and persists a normalized report data model.

**Request Body:**
```json
{
  "datasetId": "file_1790419851605_1pwglj",
  "title": "Sales Performance Analysis",
  "subtitle": "Automated Audit",
  "author": "Analyst",
  "date": "2026-09-26",
  "sections": {
    "executiveSummary": true,
    "datasetOverview": true,
    "keyMetrics": true,
    "dataQuality": true,
    "statisticalAnalysis": true,
    "charts": true,
    "correlations": true,
    "potentialOutliers": true,
    "aiInsights": true,
    "methodology": true
  }
}
```

### `GET /api/reports`
Lists all generated reports in history.

### `GET /api/reports/:id`
Retrieves complete normalized report model.

### `POST /api/reports/pdf`
Directly generates and streams a binary PDF document.

### `GET /api/reports/:id/download?format=pdf|json`
Downloads the report as binary PDF (`format=pdf`) or structured JSON (`format=json`).

### `DELETE /api/reports/:id`
Deletes a report record from history.

---

## 5. AI Agent Execution

### `POST /api/tasks`
Creates a structured task execution plan.

### `POST /api/tasks/:id/execute`
Executes planned tools sequentially (`dataset_inspector`, `data_analyzer`, `anomaly_detector`, `insight_generator`, `report_generator`).

---

## 6. Demo Mode

### `POST /api/demo/seed`
Safely registers the sample dataset (`[DEMO DATA] sample-data.csv`).

### `POST /api/demo/reset`
Safely clears only the demo dataset and demo artifacts.

### `GET /api/demo/status`
Returns demo mode state and active demo dataset ID.
