# 📊 DevOps Metrics Dashboard

A **comprehensive, real-time DevOps Metrics Dashboard** that visualizes CI/CD pipeline health, deployment tracking, infrastructure monitoring, incident management, and DORA performance metrics — built with React, Chart.js, and Node.js/Express.

![Dashboard Preview](https://img.shields.io/badge/Status-Active-brightgreen) ![Node](https://img.shields.io/badge/Node.js-18+-green) ![React](https://img.shields.io/badge/React-18-blue) ![Docker](https://img.shields.io/badge/Docker-Ready-blue) ![License](https://img.shields.io/badge/License-MIT-yellow)

---

## ✨ Features

### 📈 DORA Metrics (Key DevOps Performance Indicators)
- **Deployment Frequency** — How often deployments happen
- **Lead Time for Changes** — Time from commit to production
- **Mean Time to Recovery (MTTR)** — Average recovery time from failures
- **Change Failure Rate** — Percentage of deployments causing failures

### 🔧 CI/CD Pipeline Monitoring
- Real-time pipeline status tracking (Build → Test → Deploy)
- Stage-by-stage progress visualization
- Success/failure/running status with duration tracking

### 🚀 Deployment Tracking
- Deployment history across environments (Production, Staging, Dev, QA)
- Stacked bar charts for deployment frequency by environment
- Version tracking, rollback indicators

### 🖥️ Infrastructure Monitoring
- Real-time resource gauges (CPU, Memory, Disk, Network)
- Container health monitoring with Docker stats
- Cluster overview (Nodes, Pods, Namespaces)

### 🚨 Incident Management
- Incident logging with severity levels (Critical, High, Medium, Low)
- MTTR trend analysis
- Severity distribution charts

### 📋 Reports & Git Analytics
- Commit activity tracking
- Pull request analytics (open, merged, review time)
- Top contributor leaderboard
- **CSV export** of all metrics

---

## 🛠️ Tech Stack

| Component | Technology |
|-----------|-----------|
| Frontend | React 18 + Vite |
| Charts | Chart.js + react-chartjs-2 |
| Routing | React Router v6 |
| Backend | Node.js + Express |
| Styling | Vanilla CSS (Dark Glassmorphism) |
| Containerisation | Docker + Docker Compose |
| CI/CD | GitHub Actions |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- (Optional) Docker & Docker Compose

### Local Development

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/devops-metrics-dashboard.git
cd devops-metrics-dashboard

# 2. Install & start the backend
cd backend
npm install
node server.js
# Backend runs on http://localhost:4000

# 3. In a new terminal, install & start the frontend
cd frontend
npm install
npm run dev
# Frontend runs on http://localhost:5173
```

### Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up --build

# Access the dashboard at http://localhost:4000
```

---

## 📁 Project Structure

```
devops-metrics-dashboard/
├── backend/
│   ├── data/
│   │   └── generators.js        # Mock data generators
│   ├── server.js                # Express API server
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── vite.svg             # Favicon
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx      # Navigation sidebar
│   │   │   └── KPICard.jsx      # Reusable KPI card
│   │   ├── hooks/
│   │   │   └── useApi.js        # API fetch hook + utilities
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx    # Overview with DORA metrics
│   │   │   ├── Pipelines.jsx    # CI/CD pipeline monitoring
│   │   │   ├── Deployments.jsx  # Deployment tracking
│   │   │   ├── Infrastructure.jsx # Resource monitoring
│   │   │   ├── Incidents.jsx    # Incident management
│   │   │   └── Reports.jsx      # Analytics & CSV export
│   │   ├── App.jsx              # Root component with routes
│   │   ├── main.jsx             # Entry point
│   │   └── index.css            # Global design system
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── .github/
│   └── workflows/
│       └── ci.yml               # GitHub Actions CI/CD pipeline
├── Dockerfile                   # Multi-stage Docker build
├── docker-compose.yml           # Container orchestration
├── .dockerignore
├── .gitignore
└── README.md
```

---

## 🔌 API Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/overview` | DORA metrics, summary stats, pipeline success rate |
| `GET /api/pipelines` | CI/CD pipeline runs with stage details |
| `GET /api/deployments` | Deployment history and frequency by environment |
| `GET /api/infrastructure` | Cluster resources, container status |
| `GET /api/incidents` | Incident log, MTTR trend, severity distribution |
| `GET /api/git-analytics` | Commit activity, PR stats, top contributors |
| `GET /api/health` | Health check endpoint |

---

## 🎯 DevOps Concepts Demonstrated

This project covers the following major DevOps topics:

1. **Continuous Integration (CI)** — GitHub Actions builds and validates on every push
2. **Continuous Deployment (CD)** — Automated deployment pipeline configuration
3. **Containerisation** — Dockerfile with multi-stage builds + Docker Compose
4. **Monitoring & Observability** — Real-time infrastructure and application metrics
5. **Incident Management** — Tracking, triaging, and resolving production incidents
6. **DORA Metrics** — Industry-standard DevOps performance measurement
7. **Infrastructure as Code** — Docker Compose for reproducible environments
8. **Version Control Analytics** — Git-based development workflow tracking
9. **Health Checks** — Container and application health monitoring
10. **Environment Management** — Multi-environment deployment tracking

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

> Built with ❤️ as a college DevOps project
