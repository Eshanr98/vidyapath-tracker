# VidyaPath Tracker — Backend (FastAPI)

**Features**
- Add rules for domains and YouTube channels → categorize as `study | work | distraction`.
- Receive time chunks from the browser extension (`/track/sample`).
- Start timers from web UI or voice assistants (`/timer/start`, `/voice/timer`).
- Get daily summaries (`/summary/day`).

## Quick start

```bash
cd backend
python -m venv .venv && source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env   # edit API_KEY
uvicorn app.main:app --reload --port 8000
```

The API will run at `http://localhost:8000`.

Make sure to set the same `API_KEY` in the frontend and the browser extension.
