# Deployment Guide — NAWI SMARTTEST (SIH26035)

## 1. Quick Start (Zero-Setup Local Development)

The platform is designed to run out-of-the-box using the embedded SQLite database and FastAPI backend:

```bash
# Terminal 1: Backend
cd backend
python -m uvicorn app.main:app --reload --port 8000

# Terminal 2: Frontend
cd frontend
npm run dev
```

- Open `http://localhost:3000` in your web browser.
- Backend Swagger API docs: `http://localhost:8000/docs`.

---

## 2. Production Docker Deployment

```bash
# Start PostgreSQL, Backend, and Frontend containers
docker-compose up -d --build

# View container logs
docker-compose logs -f
```

Services exposed:
- **Frontend Web UI**: `http://localhost:3000`
- **FastAPI REST Server**: `http://localhost:8000`
- **PostgreSQL Database**: `localhost:5432` (`nawi_smarttest`)
