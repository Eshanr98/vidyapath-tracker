from fastapi import FastAPI, Depends, HTTPException, Header, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, HTMLResponse
from sqlalchemy.orm import Session
from sqlalchemy import select, func
from datetime import datetime, timedelta, timezone, date
from typing import Optional, List
from .database import Base, engine, SessionLocal
from .models import Rule, Event
from .schemas import RuleIn, RuleOut, WebSampleIn, TimerStartIn, TimerStopIn, DaySummary, SummaryItem
from .settings import settings
import os

# ---------- DB setup ----------
Base.metadata.create_all(bind=engine)

# ---------- FastAPI ----------
app = FastAPI(title="VidyaPath Tracker API", version="0.1.0")

# CORS
origins = [o.strip() for o in settings.cors_origins.split(",")] if settings.cors_origins else ["*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def require_api_key(x_api_key: Optional[str] = Header(None)):
    if x_api_key is None or x_api_key != settings.api_key:
        raise HTTPException(status_code=401, detail="Invalid or missing API key")
    return True

@app.get("/", response_class=HTMLResponse)
def root():
    # Serve a tiny landing with link to static dashboard (to be served by frontend)
    return "<h2>VidyaPath Tracker API</h2><p>API running. Configure your frontend/extension with the same base URL.</p>"

# ---------- Rules CRUD ----------
@app.get("/rules", response_model=list[RuleOut])
def list_rules(_: bool = Depends(require_api_key), db: Session = Depends(get_db)):
    result = db.execute(select(Rule).order_by(Rule.id.desc())).scalars().all()
    return result

@app.post("/rules", response_model=RuleOut)
def add_rule(rule: RuleIn, _: bool = Depends(require_api_key), db: Session = Depends(get_db)):
    r = Rule(rule_type=rule.rule_type, pattern=rule.pattern, category=rule.category, label=rule.label)
    db.add(r); db.commit(); db.refresh(r)
    return r

@app.delete("/rules/{rule_id}")
def delete_rule(rule_id: int, _: bool = Depends(require_api_key), db: Session = Depends(get_db)):
    r = db.get(Rule, rule_id)
    if not r:
        raise HTTPException(404, "Rule not found")
    db.delete(r); db.commit()
    return {"ok": True}

# ---------- Helpers ----------
def classify(domain: str | None, yt_channel: str | None, db: Session):
    # YouTube channel overrides domain if present
    if yt_channel:
        r = db.execute(select(Rule).where(Rule.rule_type == "youtube_channel", Rule.pattern == yt_channel)).scalars().first()
        if r:
            return r.category, r.label or yt_channel
    if domain:
        r = db.execute(select(Rule).where(Rule.rule_type == "domain", Rule.pattern == domain)).scalars().first()
        if r:
            return r.category, r.label or domain
    # default
    return "other", (yt_channel or domain or "unlabeled")

# ---------- Web tracking ----------
@app.post("/track/sample")
def track_sample(sample: WebSampleIn, _: bool = Depends(require_api_key), db: Session = Depends(get_db)):
    cat, lbl = classify(sample.domain, sample.youtube_channel, db)
    ev = Event(
        source="web",
        label=lbl,
        category=cat,
        url=sample.url,
        domain=sample.domain,
        youtube_channel=sample.youtube_channel,
        duration_sec=sample.duration_sec
    )
    db.add(ev); db.commit()
    return {"ok": True, "category": cat, "label": lbl}

# ---------- Timers ----------
@app.post("/timer/start")
def timer_start(t: TimerStartIn, _: bool = Depends(require_api_key), db: Session = Depends(get_db)):
    # Simplified: create a fixed-duration event starting now
    ev = Event(
        source="timer",
        label=t.label,
        category=t.category,
        duration_sec=t.minutes * 60
    )
    db.add(ev); db.commit()
    return {"ok": True}

@app.post("/timer/stop")
def timer_stop(_: TimerStopIn, __: bool = Depends(require_api_key), ___: Session = Depends(get_db)):
    # MVP: timers are fixed-duration chunks; stopping early not yet supported
    return {"ok": True, "note": "MVP uses fixed-duration timers. Early stop not implemented."}

# ---------- Voice webhook ----------
@app.post("/voice/timer")
async def voice_timer(request: Request, _: bool = Depends(require_api_key), db: Session = Depends(get_db)):
    # Accept JSON or form (for IFTTT/Shortcuts)
    try:
        payload = await request.json()
    except:
        form = await request.form()
        payload = dict(form)
    label = payload.get("label") or payload.get("text") or "VoiceTimer"
    category = payload.get("category") or "study"
    minutes = int(payload.get("minutes") or payload.get("number") or 25)
    ev = Event(source="voice", label=str(label), category=str(category), duration_sec=int(minutes)*60)
    db.add(ev); db.commit()
    return {"ok": True, "label": label, "category": category, "minutes": minutes}

# ---------- Summary ----------
@app.get("/summary/day", response_model=DaySummary)
def summary_day(date_str: Optional[str] = None, _: bool = Depends(require_api_key), db: Session = Depends(get_db)):
    # date_str in YYYY-MM-DD, default today (server tz)
    if not date_str:
        date_str = datetime.now().date().isoformat()
    y, m, d = [int(x) for x in date_str.split("-")]
    start = datetime(y, m, d, 0, 0, 0, tzinfo=timezone.utc)
    end = start + timedelta(days=1)
    q = db.query(Event.category, Event.label, func.sum(Event.duration_sec))\
         .filter(Event.start_ts >= start, Event.start_ts < end)\
         .group_by(Event.category, Event.label)
    rows = q.all()
    totals = [SummaryItem(category=r[0] or "other", label=r[1] or "unlabeled", total_sec=int(r[2] or 0)) for r in rows]
    return {"date": date_str, "totals": totals}
