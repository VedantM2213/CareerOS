from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.routes import resume, skill_gap, jobs, cover_letter
from app.config import get_settings

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Try to init DB — silently skip if not available (demo mode)
    try:
        from app.database import init_db
        await init_db()
        print("[startup] Database initialised.")
    except Exception as e:
        print(f"[startup] Running without database (demo mode): {e}")
    yield


app = FastAPI(
    title="Career Intelligence System API",
    description="Agentic AI for resume analysis, skill gap detection, job matching, and cover letter generation.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(resume.router)
app.include_router(skill_gap.router)
app.include_router(jobs.router)
app.include_router(cover_letter.router)


@app.get("/health")
async def health():
    return {"status": "ok", "app": settings.app_name, "mode": "demo" if not settings.anthropic_api_key and not settings.openai_api_key else "ai"}


@app.get("/")
async def root():
    return {"message": "Career Intelligence System API", "docs": "/docs", "version": "1.0.0"}
