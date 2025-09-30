# VidyaPath — Study & Distraction Tracker (MVP)

Minimal, privacy-first tool to track study/work vs. distractions across web, timers, and voice.

## Stack
- **Backend:** Python FastAPI + SQLite
- **Frontend:** React (Vite) — minimalist jade/ink theme
- **Browser Extension:** Chromium (Chrome/Edge/Brave) Manifest V3

## What it does
- **Categorize** sites (domains) and **YouTube channels** as *study/work/distraction*.
- **Track time** automatically while a tab is visible (samples every ~15s).
- **Start labeled timers** from the dashboard.
- **Voice timers** via Google Assistant / Siri Shortcuts hitting a webhook.
- **Daily pie chart** and label table.

## Quick Setup (Local)

### 1) Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env   # edit API_KEY
uvicorn app.main:app --reload --port 8000
```

### 2) Frontend
```bash
cd frontend
npm install
npm run dev   # http://localhost:5173
```
In the top bar, set **API Base** to `http://localhost:8000` and paste your **API Key**.

### 3) Browser Extension
- Chrome: `chrome://extensions` → Developer mode → Load unpacked → select `extension` folder.
- Open extension **Options** and set **API Base** + **API Key**.

### 4) Add Rules
- In the dashboard → **Rules** card:
  - `domain` examples: `wikipedia.org` → `study`; `x.com` → `distraction`
  - `youtube_channel` examples: `Khan Academy` → `study`; `BB Ki Vines` → `distraction`

### 5) Use the Timer
- In dashboard **Start a Timer** → label (e.g., *Physics—Gravitation*), category (*study*), minutes → **Start**.

## Voice Timers (Hands‑Free)

### Android (Hey Google)
Use **IFTTT** → *Google Assistant* → “Say a phrase with a text ingredient and a number”  
**Phrase:** `start $ for # minutes` (you say: *Hey Google, start physics for 30 minutes*)  
**Action:** *Webhooks* → **POST** `http://YOUR-IP-OR-DOMAIN:8000/voice/timer` with JSON body:
```json
{ "label": "{{TextField}}", "minutes": "{{NumberField}}", "category": "study" }
```
Headers: `X-API-Key: YOUR_KEY`, `Content-Type: application/json`

### iPhone (Siri Shortcuts)
Create a **Shortcut** “Start Study Timer”:  
- Ask for **Text** (Label) + **Number** (Minutes)  
- **Get Contents of URL** → POST to `http://YOUR-IP-OR-DOMAIN:8000/voice/timer`  
  Body (JSON): `{ "label": ProvidedInputLabel, "minutes": ProvidedInputMinutes, "category": "study" }`  
- Add as **Personal Automation** with “When I say ‘Start Study for X minutes’”.

> These approaches respect OS restrictions and work even when the app isn’t open.

## Deploying for Phone Access (Simple)
- Expose backend to internet with a free host (e.g., Render/Fly) or port‑forward via **tailscale/ngrok**.
- Build the frontend (`npm run build`) and host it (Vercel/Netlify) **or** serve it via the backend (advanced).
- Update extension/IFTTT/Shortcuts to use your public URL and HTTPS.

## Notes & Limits
- **Accuracy:** The extension counts only *visible* tab time; background tabs are ignored (good for focus).  
- **YouTube:** Channel detection uses page DOM; most watch/channel pages work. You can still map youtube.com to a category as a fallback.
- **Timers:** MVP uses fixed-duration chunks. Early-stop API is stubbed; can be added later.
- **Privacy:** Data lives in your SQLite file (`backend/tracker.db`).

## Next Up (nice to have)
- Per-app tracking (desktop apps) via OS APIs.
- Pause on system idle; Pomodoro cycles; notifications.
- Cloud sync & multi-user auth.
