# ASTRAM AI — System Architecture

ASTRAM AI is an autonomous, local data intelligence and work automation platform. It is architected for zero-data-leakage, high reliability, and zero hallucination.

```
+-----------------------------------------------------------------------------------+
|                                  ASTRAM FRONTEND                                  |
|                            (React 18 + Vite + Recharts)                           |
+-----------------------------------------------------------------------------------+
                                          |
                                          | REST API (JSON / Multipart / Binary)
                                          v
+-----------------------------------------------------------------------------------+
|                                   EXPRESS API                                     |
|           (Port 5001 • Rate Limiting • Security Headers • CORS Guard)             |
+-----------------------------------------------------------------------------------+
       |                  |                    |                  |
       v                  v                    v                  v
+--------------+  +---------------+  +------------------+  +----------------+
| File Service |  | Task Planner  |  | Analytics Engine |  | Report Service |
+--------------+  +---------------+  +------------------+  +----------------+
       |                  |                    |                  |
       v                  v                    v                  v
+-----------------------------------------------------------------------------------+
|                             AUTONOMOUS DATA ENGINE                                |
|  - CSV / XLSX Stream Parser (xlsx)                                                |
|  - Inferred Schema & Type Classifier (Numeric, Categorical, ISO Dates)            |
|  - Descriptive Statistics Engine (Mean, Median, StdDev, Min, Max, Sum, Quartiles) |
|  - Tukey's 1.5x IQR Anomaly & Outlier Detector                                    |
|  - Pearson Product-Moment Correlation Matrix (r)                                  |
|  - Data Quality & Completeness Auditor                                            |
+-----------------------------------------------------------------------------------+
       |                                                                  |
       v                                                                  v
+-----------------------------+                    +--------------------------------+
|     AI INSIGHT ENGINE       |                    |     REPORT GENERATOR (PDFKit)  |
| - Overview Insights         |                    | - Normalized JSON Report Model |
| - Pattern Detection         |                    | - Server-Side Vector PDF Engine|
| - Data Quality Audits       |                    | - Section Configuration Engine |
| - Correlation Syntheses     |                    | - Report History Management    |
| - IQR Anomaly Highlights    |                    |                                |
+-----------------------------+                    +--------------------------------+
```

---

## 1. System Layers

### 1.1 Presentation Layer (Web)
- **Framework**: React 18 with Vite for sub-millisecond HMR and optimized production bundles.
- **Visual Design**: Dark-mode glassmorphic interface, custom gradient accents, and Lucide icons.
- **Visual Analytics**: SVG-rendered Recharts for Time-Series Line Charts, Pareto Bar Charts, Binned Histograms, and Bivariate Scatter Plots.
- **Resilience**: Centralized `ErrorBoundary` preventing global crashes, dynamic network polling indicator (🟢 Online / 🔴 Offline), and standard `404` handling.

### 1.2 API Gateway & Security Layer (API)
- **Framework**: Node.js & Express.
- **Security Headers**: Custom middleware setting `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, and restrictive permissions.
- **Rate Limiting**: Sliding-window rate limiter protecting upload, AI task execution, and PDF rendering endpoints without external Redis dependencies.
- **Path Traversal Protection**: Multi-layered path sanitization ensuring all file operations remain constrained to registered workspace paths.

### 1.3 Autonomous Data Engine
- **Ingestion**: Supports `.csv`, `.xlsx`, and `.xls` up to 25 MB.
- **Type Classification**: Multi-pass pattern matching differentiating continuous numerics, discrete categories, and ISO/standard date formats.
- **Statistics**: Exact descriptive statistics calculated across sample distributions without sampling distortion.
- **Anomalies**: Tukey’s 1.5×IQR rule ($Q_1 - 1.5\times\text{IQR}$ to $Q_3 + 1.5\times\text{IQR}$).
- **Correlations**: Standard Pearson product-moment correlation coefficient $r$.

### 1.4 AI Insight Engine
- **Deterministic Synthesis**: Translates numerical facts, distributions, quality audits, and correlation coefficients into 5 structured insight categories:
  1. 📊 **Overview**
  2. 🔎 **Patterns**
  3. ⚠️ **Data Quality**
  4. 📈 **Relationships**
  5. 🚨 **Potential Anomalies**
- **Severity Tagging**: Categorized into `info`, `notice`, and `warning`.

### 1.5 Report Generator & Export Engine
- **PDF Generation**: Server-side document construction powered by `pdfkit`. Renders professional typography, vector chart bars, structured data tables, and pagination footers.
- **JSON Export**: Complete machine-readable report object schema (`astram-report.json`).

---

## 2. Execution Flow

1. **User Uploads Dataset** $\rightarrow$ `POST /api/files/upload`
2. **Data Engine Profiles File** $\rightarrow$ Statistics, outliers, correlations, data quality generated.
3. **User Navigates to Analytics** $\rightarrow$ Slices requested for time-series, histograms, categories, and scatter plots (`GET /api/analytics/:fileId/chart`).
4. **User Configures Report** $\rightarrow$ Selects desired analytical sections $\rightarrow$ `POST /api/reports`.
5. **PDF / JSON Download** $\rightarrow$ Streams binary PDF or structured JSON directly to user browser.
