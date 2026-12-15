# 🚀 Career Intelligence System — Agentic AI

A full-stack hackathon prototype with **4 autonomous AI agents**: resume parsing, skill gap detection, job matching, and cover letter generation.

> ✅ Works on **Windows + Python 3.13** · No database required · Demo mode (no API key needed)

---

## ⚡ Quickstart on Windows (VS Code)

### Option A — One-click setup (Recommended)

1. Extract the zip and open the folder in VS Code
2. Open a terminal (`Ctrl + \``) and run:

```bat
setup.bat
```

This creates a virtual environment, installs all packages, and installs frontend deps automatically.

3. **Start Backend** — open a new terminal and run:
```bat
start_backend.bat
```

4. **Start Frontend** — open another terminal and run:
```bat
start_frontend.bat
```

5. Open **http://localhost:3000** in your browser 🎉

---

### Option B — Manual setup

**Backend (Terminal 1)**
```bat
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r ..\requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Frontend (Terminal 2)**
```bat
cd frontend
npm install
npm run dev
```

---

## 🔑 Adding an API Key (for real AI responses)

The app runs in **demo mode** by default with realistic mock responses — no key needed.

To enable real AI, edit `backend\.env`:

```env
LLM_PROVIDER=anthropic
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

Get a free key at: https://console.anthropic.com

---

## 🏗️ Project Structure

```
career-agent/
├── setup.bat               ← Run this first on Windows
├── start_backend.bat       ← Start API server
├── start_frontend.bat      ← Start UI
├── requirements.txt        ← Python 3.13-compatible deps
│
├── backend/
│   ├── .env                ← API keys go here
│   └── app/
│       ├── agents/
│       │   ├── profile_agent.py        ← Resume → JSON profile
│       │   ├── gap_analysis_agent.py   ← Skills vs target role
│       │   ├── job_matching_agent.py   ← Semantic job ranking
│       │   ├── application_agent.py    ← Cover letter writer
│       │   └── orchestrator.py         ← Multi-agent pipeline
│       ├── routes/         ← API endpoints
│       ├── services/       ← LLM, PDF, job data
│       ├── models/         ← Schemas
│       └── main.py
│
└── frontend/
    ├── pages/
    │   ├── index.tsx        ← Resume Upload
    │   ├── profile.tsx      ← Skill Dashboard
    │   ├── gap-analysis.tsx ← Gap Detection
    │   ├── jobs.tsx         ← Job Recommendations
    │   └── cover-letter.tsx ← Cover Letter Generator
    └── components/
```

---

## 📡 API Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/upload-resume` | Upload PDF → extract skills |
| POST | `/api/skill-gap` | Detect gaps for a target role |
| GET  | `/api/job-recommendations?resume_id=...` | Ranked job matches |
| POST | `/api/generate-cover-letter` | Generate cover letter |
| GET  | `/docs` | Interactive Swagger UI |

---

## 🤖 The 4 AI Agents

| Agent | Does |
|-------|------|
| **ProfileAgent** | Parses PDF text → extracts skills, experience, tools, education |
| **GapAnalysisAgent** | Compares your skills vs a target role, ranks gaps by importance |
| **JobMatchingAgent** | Scores 6 job postings by skill overlap, returns ranked list |
| **ApplicationAgent** | Writes a tailored professional cover letter in your chosen tone |

---

## 🐳 Docker (Optional — needs Docker Desktop)

```bat
docker compose up --build
```

Services: Frontend → :3000 · Backend → :8000 · PostgreSQL → :5432

---

## ❓ Troubleshooting

**`numpy` build error** → Already fixed in this version (uses numpy 2.1.2 which supports Python 3.13)

**`uvicorn` not found** → Make sure you activated the venv: `.venv\Scripts\activate`

**Frontend blank page** → Make sure backend is running on port 8000 first

**Port already in use** → Kill the process or change port:
```bat
uvicorn app.main:app --reload --port 8001
```
Then update `frontend\.env.local`: `NEXT_PUBLIC_API_URL=http://localhost:8001`
