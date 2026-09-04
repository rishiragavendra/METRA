import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.core.database import engine, Base, SessionLocal
from app.api.v1 import (
    auth,
    instruments,
    test_sessions,
    rules,
    sandbox,
    reports,
    evidence,
    analytics,
    investigations,
    digital_handoff,
    audit
)
from app.seeds.oiml_rules_seed import seed_oiml_rules
from app.seeds.demo_dataset_seed import seed_demo_dataset

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize Database Tables
    Base.metadata.create_all(bind=engine)
    
    # Run Seeds
    db = SessionLocal()
    try:
        seed_oiml_rules(db)
        seed_demo_dataset(db)
    finally:
        db.close()
        
    yield

app = FastAPI(
    title="NAWI SMARTTEST — Metrology Intelligence Platform",
    description=(
        "Digital Factory-to-Laboratory Quality Intelligence Platform for Non-Automatic Weighing Instruments (NAWI) "
        "as per OIML Recommendation R 76-1:2006 / R 76-2:2006. Smart India Hackathon 2026 (SIH26035)."
    ),
    version="1.0.0",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static file serving for evidence and reports
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_FOLDER), name="uploads")

# Include Routers under /api/v1
api_v1 = settings.API_V1_STR
app.include_router(auth.router, prefix=api_v1)
app.include_router(instruments.router, prefix=api_v1)
app.include_router(test_sessions.router, prefix=api_v1)
app.include_router(rules.router, prefix=api_v1)
app.include_router(sandbox.router, prefix=api_v1)
app.include_router(reports.router, prefix=api_v1)
app.include_router(evidence.router, prefix=api_v1)
app.include_router(analytics.router, prefix=api_v1)
app.include_router(investigations.router, prefix=api_v1)
app.include_router(digital_handoff.router, prefix=api_v1)
app.include_router(audit.router, prefix=api_v1)

@app.get("/", tags=["Health"])
def health_check():
    return {
        "status": "HEALTHY",
        "platform": "NAWI SMARTTEST",
        "sih_code": "SIH26035",
        "standard": "OIML R 76-1:2006 / OIML R 76-2:2006",
        "rule_engine": "R76-ENGINE-v1.0.0 (Locked)",
        "version": settings.PROJECT_VERSION
    }
