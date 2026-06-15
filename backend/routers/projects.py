from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Project
from ..schemas import ProjectCreate, ProjectResponse

router = APIRouter()

_PROGRESS = {"draft": 10, "in_review": 55, "active": 75}


def _to_response(project: Project) -> dict:
    return {
        "id": project.id,
        "name": project.name,
        "project_number": project.project_number,
        "client_name": project.client_name,
        "sharepoint_url": project.sharepoint_url,
        "country": project.country,
        "jurisdiction": project.jurisdiction,
        "industry": project.industry,
        "sub_industry": project.sub_industry,
        "description": project.description,
        "date_open": project.date_open,
        "draft_due": project.draft_due,
        "filing_date": project.filing_date,
        "pic_name": project.pic_name,
        "pm_name": project.pm_name,
        "ia_lead_name": project.ia_lead_name,
        "smes": project.smes or [],
        "phases": project.phases or [],
        "sync_to_report_builder": project.sync_to_report_builder or False,
        "status": project.status,
        "created_at": project.created_at,
        "progress_pct": _PROGRESS.get(project.status, 10),
    }


@router.get("/projects")
def list_projects(db: Session = Depends(get_db)):
    projects = db.query(Project).order_by(Project.created_at.desc()).all()
    return [_to_response(p) for p in projects]


@router.post("/projects", status_code=201)
def create_project(body: ProjectCreate, db: Session = Depends(get_db)):
    project = Project(
        name=body.name,
        project_number=body.project_number,
        client_name=body.client_name,
        sharepoint_url=body.sharepoint_url,
        country=body.country,
        jurisdiction=body.jurisdiction,
        industry=body.industry,
        sub_industry=body.sub_industry,
        description=body.description,
        date_open=body.date_open or date.today(),
        draft_due=body.draft_due,
        filing_date=body.filing_date,
        pic_name=body.pic_name,
        pm_name=body.pm_name,
        ia_lead_name=body.ia_lead_name,
        smes=[s.model_dump() for s in body.smes],
        phases=body.phases,
        sync_to_report_builder=body.sync_to_report_builder,
        status="draft",
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    return _to_response(project)


@router.get("/projects/{project_id}")
def get_project(project_id: int, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return _to_response(project)
