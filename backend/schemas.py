from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel


class LoginRequest(BaseModel):
    email: str
    password: str


class LoginResponse(BaseModel):
    user_id: int
    email: str
    full_name: str
    role: str
    token: str


class SmeEntry(BaseModel):
    name: str
    discipline: str


class ProjectCreate(BaseModel):
    name: str
    project_number: str
    client_name: Optional[str] = None
    sharepoint_url: Optional[str] = None
    country: str
    jurisdiction: str
    industry: str
    sub_industry: Optional[str] = None
    description: Optional[str] = None
    date_open: Optional[date] = None
    draft_due: Optional[date] = None
    filing_date: Optional[date] = None
    pic_name: str
    pm_name: str
    ia_lead_name: Optional[str] = None
    smes: list[SmeEntry] = []
    phases: list[str] = []
    sync_to_report_builder: bool = False


class ProjectResponse(BaseModel):
    id: int
    name: str
    project_number: str
    client_name: Optional[str] = None
    sharepoint_url: Optional[str] = None
    country: str
    jurisdiction: str
    industry: str
    sub_industry: Optional[str] = None
    description: Optional[str] = None
    date_open: Optional[date] = None
    draft_due: Optional[date] = None
    filing_date: Optional[date] = None
    pic_name: str
    pm_name: str
    ia_lead_name: Optional[str] = None
    smes: list[SmeEntry] = []
    phases: list[str] = []
    sync_to_report_builder: bool = False
    status: str
    created_at: datetime
    progress_pct: int

    class Config:
        from_attributes = True
