# ✦ ASTRAM AI — Intelligent Data & Work Automation Agent

> **"Give ASTRAM a goal. Let AI do the work."**

ASTRAM is an AI-assisted data intelligence and work automation platform that helps users upload datasets, analyze data, identify statistical anomalies, explore relationships, generate insights and create professional reports.

---

## 🎯 Value Proposition & Capabilities

1. **Zero Data Fabrication (No Fake Analytics)**: Every chart, statistic, correlation coefficient, and insight is mathematically derived from the uploaded dataset.
2. **Autonomous Execution Engine**: Converts natural-language requests into sequential tool executions (`dataset_inspector` $\rightarrow$ `data_analyzer` $\rightarrow$ `anomaly_detector` $\rightarrow$ `insight_generator` $\rightarrow$ `report_generator`).
3. **Autonomous Data Profiler**: Stream-parses `.csv`, `.xlsx`, and `.xls` files up to 25 MB with automatic schema inference, descriptive statistics, and quality audits.
4. **Interactive Visual Analytics**: Dynamic time-series trends, categorical Pareto frequency charts, binned distribution histograms, and bivariate scatter plots with Pearson correlation $r$.
5. **AI Insight Engine**: Deterministically categorizes mathematical observations into 5 distinct categories: Overview, Patterns, Data Quality, Relationships, and Potential Anomalies with severity badges.
6. **Boardroom-Ready Reports**: In-browser document preview, full section customizer, and server-side vector PDF compilation with PDFKit alongside JSON schema export.
7. **Guided Hackathon Demo Mode**: Preloaded sample dataset walkthrough with step-by-step navigation and safe sandbox reset.

---

## 🏗️ Technical Architecture

```
ASTRAM/
├── apps/
│   ├── web/                     # React 18 + Vite Frontend Application
│   │   ├── src/
│   │   │   ├── components/      # Glassmorphic UI, Charts, Reports, Demo Components
│   │   │   ├── context/         # DemoContext for Guided Walkthrough
│   │   │   ├── pages/           # Overview, Agent, DataAnalyzer, Files, Analytics, Reports, Settings, NotFound
│   │   │   └── services/        # Centralized API service with status mapping
│   │   └── package.json
│   │
│   └── api/                     # Node.js + Express Autonomous Backend API
│       ├── src/
│       │   ├── controllers/     # Task, File, Analytics, Report, Health, Demo Controllers
│       │   ├── middleware/      # RateLimiter, SecurityHeaders, ErrorHandler
│       │   ├── routes/          # Express REST API routes
│       │   ├── services/
│       │   │   ├── dataEngine/  # CSV/XLSX Parsers, Profiler, Statistics, Outliers, Correlations
│       │   │   ├── insightEngine.js # Categorized Fact-based Insight Engine
│       │   │   ├── reportService.js # Normalized Report Model & PDFKit Vector PDF Generator
│       │   │   ├── chartDataService.js # Dynamic Chart Aggregations & Slices
│       │   │   └── executionEngine.js  # Autonomous Task Engine
│       │   └── server.js        # Express Master Server (Port 5001)
│       └── package.json
│
├── docs/                        # Architecture & Complete REST API Documentation
│   ├── ARCHITECTURE.md
│   └── API.md
├── uploads/                     # Secure dataset storage directory
└── package.json                 # Root Workspace Scripts
```

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js >= 18.0.0
- npm >= 9.0.0

### Installation
```bash
# Clone the repository
git clone https://github.com/shreyansh-987/WD25VA251.git
cd WD25VA251

# Install dependencies across all workspaces
npm install
```

### Running Locally
```bash
# Start both Backend API (Port 5001) and Web Client (Port 5173) concurrently
npm run dev

# Or start individually:
npm run dev:api    # Starts Express API at http://localhost:5001
npm run dev:web    # Starts Vite App at http://localhost:5173
```

---

## 🧪 Automated Testing

ASTRAM includes automated end-to-end and unit test suites across all modules:

```bash
# Run all module test suites
cd apps/api
node test_module1.js   # Foundation & Task Planning
node test_module2.js   # AI Agent Execution Engine
node test_module3.js   # Autonomous Data Engine & Ingestion
node test_module4.js   # Visual Analytics & Insight Slices
node test_module5.js   # AI Report Generator & PDF Export
node test_module6.js   # Security, Rate Limiting & Demo Mode
```

### Production Build Verification
```bash
npm run build
```

---

## 🌐 Application Pages & Routes

| Route | Page | Key Features |
|---|---|---|
| `/` | **Overview** | Platform mission, quick actions, dataset telemetry, AI command bar, Launch Demo CTA. |
| `/agent` | **AI Agent** | Autonomous planning dispatcher, tool step inspector, live execution logs. |
| `/data-analyzer`| **Data Analyzer** | Drag & drop CSV/XLSX ingestion, schema table, descriptive statistics, Tukey IQR outliers. |
| `/files` | **Files** | Dataset repository index with type, row/column counts, and delete actions. |
| `/analytics` | **Analytics** | Dataset selector, dynamic KPIs, Recharts visualizations, Pearson correlation matrix. |
| `/reports` | **Reports** | Report builder, live A4 document preview, vector PDF download, JSON export, history. |
| `/settings` | **Settings** | Live system health diagnostics, demo mode reset, storage footprint. |

---

## 🔒 Security & Performance

- **Path Traversal Protection**: Enforced basename and safe root directory resolution.
- **Upload Restrictions**: Max 25 MB file limit restricted strictly to `.csv`, `.xlsx`, and `.xls`.
- **In-Memory Rate Limiter**: Sliding window limits (300 req/min general, 60 req/min sensitive actions).
- **Security Headers**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, and strict referrer policies.
- **Data Privacy**: No external paid LLM APIs required for profiling; complete zero-data-leakage local execution.

---

## 🚢 Deployment Guidelines

### Frontend (Static Hosting)
- **Platforms**: Vercel, Netlify, AWS CloudFront + S3, GitHub Pages.
- **Build Output**: `apps/web/dist`
- **Environment Variable**: `VITE_API_URL=https://your-backend-domain.com/api`

### Backend (Node.js Hosting)
- **Platforms**: Render, Railway, Fly.io, AWS EC2 / ECS, DigitalOcean App Platform.
- **Start Command**: `npm run start` (or `node src/server.js`)
- **Environment Variables**:
  - `PORT=5001`
  - `FRONTEND_URL=https://your-frontend-domain.com`
  - `NODE_ENV=production`

---

## 📜 License
MIT License • Built for Hackathon Excellence
