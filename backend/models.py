from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, Date, JSON, Boolean
from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, autoincrement=True)
    email = Column(String, unique=True, nullable=False)
    full_name = Column(String)
    role = Column(String, default="owner")
    azure_oid = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, nullable=False)
    project_number = Column(String, unique=True)
    client_name = Column(String, nullable=True)
    sharepoint_url = Column(String, nullable=True)
    country = Column(String)
    jurisdiction = Column(String)
    industry = Column(String)
    sub_industry = Column(String)
    description = Column(String)
    date_open = Column(Date, nullable=True)
    draft_due = Column(Date, nullable=True)
    filing_date = Column(Date, nullable=True)
    pic_name = Column(String)
    pm_name = Column(String)
    ia_lead_name = Column(String)
    smes = Column(JSON, default=list)
    phases = Column(JSON, default=list)
    sync_to_report_builder = Column(Boolean, default=False)
    status = Column(String, default="draft")
    created_at = Column(DateTime, default=datetime.utcnow)
