from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class RuleIn(BaseModel):
    rule_type: str  # 'domain' | 'youtube_channel'
    pattern: str
    category: str   # 'study' | 'work' | 'distraction'
    label: Optional[str] = None

class RuleOut(RuleIn):
    id: int
    class Config:
        from_attributes = True

class WebSampleIn(BaseModel):
    url: str
    domain: str
    title: Optional[str] = None
    youtube_channel: Optional[str] = None
    duration_sec: int = Field(ge=1, le=300)  # send chunks up to 5 min
    ts_iso: Optional[str] = None

class TimerStartIn(BaseModel):
    label: str
    category: str
    minutes: int

class TimerStopIn(BaseModel):
    label: str

class SummaryItem(BaseModel):
    category: str
    label: str
    total_sec: int

class DaySummary(BaseModel):
    date: str
    totals: List[SummaryItem]
