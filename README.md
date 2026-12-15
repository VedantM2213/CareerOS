# CareerOS

**Know what your resume is ready for.** Upload a PDF resume and CareerOS:

1. **Builds a skill profile:** finds every skill, project, internship and degree, grouped into areas (frontend, backend, AI/ML…).
2. **Finds your skill gaps:** checks you against a target role (SDE, Full Stack, AI Engineer… or any role you type) and writes a learning plan.
3. **Ranks jobs for you:** scores listings by shared skills and by TF-IDF text similarity.
4. **Drafts cover letters:** built only from facts on your resume.

Live demo: https://career-os-five-lilac.vercel.app

## How it works

| Part | What it does |
|---|---|
| Resume reading | `pdfplumber` pulls the text. A 100+ skill dictionary finds skills with no AI needed. An LLM (Groq) adds structure: experience, projects, education. AI-suggested skills are kept only if they actually appear in the resume. |
| Match score | Rule-based and explainable: each role requirement is *core* (3 points), *important* (2) or *bonus* (1). Score = points you have ÷ total points. |
| Job ranking | 75% skill overlap (required skills count double) + 25% **TF-IDF cosine similarity** between your resume and the job description (scikit-learn). |
| Cover letters | LLM prompt that may only use facts from your profile. |
| Without an API key | Everything still works using rules and templates, and the app says it's in basic mode. |
| Storage | None on the server. Results are saved in the browser (localStorage), so free-tier server restarts lose nothing. |

**Stack:** FastAPI (Python 3.13) on Render, Next.js 16 + Tailwind CSS 4 on Vercel, Groq (`openai/gpt-oss-120b`) via the OpenAI SDK.

```
CareerOS/
├── requirements.txt        Python libraries for the backend
├── .python-version         tells Render to use Python 3.13
├── backend/
│   ├── .env.example        copy to .env and add your Groq key
│   └── app/
│       ├── main.py         API routes
│       ├── config.py       settings from environment variables
│       ├── llm.py          talks to Groq/OpenAI
│       ├── agents/         profile, gap, job and letter logic
│       └── data/           skill dictionary, roles, sample jobs
└── frontend/
    ├── app/page.tsx        landing page
    ├── app/app/            the app: upload, profile, gaps, jobs, letter
    ├── components/         shared UI pieces
    └── lib/                API calls, saved state, types
```

## Run it on your laptop (Windows)

You need Python 3.13 and Node.js 20+.

**Backend** (terminal 1):
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r ..\requirements.txt
copy .env.example .env        # then put your Groq key in .env
uvicorn app.main:app --reload --port 8000
```
Check http://localhost:8000/health. It should say `"ai": true` once your key is set.

**Frontend** (terminal 2):
```powershell
cd frontend
npm install
npm run dev
```
Open http://localhost:3000.

## Deploy

**Render (backend):** Web Service, root directory empty.
- Build: `pip install -r requirements.txt`
- Start: `cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Environment: `LLM_PROVIDER=groq`, `GROQ_API_KEY`, `GROQ_MODEL`

**Vercel (frontend):** root directory `frontend`, environment variable `NEXT_PUBLIC_API_URL` = your Render URL (no trailing `/`). Redeploy after changing it.

## Notes

- Job listings are samples with fictional companies, kept in `backend/app/data/jobs.py`. Swap in a real job API later without changing the matcher.
- The free Render server sleeps when idle; the first request after that can take up to a minute.
