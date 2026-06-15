from datetime import date
from .models import User, Project


def seed_data(db):
    _seed_users(db)
    _seed_projects(db)


def _seed_users(db):
    users = [
        {"email": "colin.miller@erm.com",       "full_name": "Colin Miller",      "role": "admin"},
        {"email": "niki.paille@erm.com",         "full_name": "Niki Paille",       "role": "owner"},
        {"email": "ankit.b@greychain.com",       "full_name": "Ankit Bansal",      "role": "owner"},
        {"email": "sarah.miller@erm.com",        "full_name": "Sarah Miller",      "role": "owner"},
        {"email": "john.davis@erm.com",          "full_name": "John Davis",        "role": "owner"},
        {"email": "neeraj.n@erm.com",            "full_name": "Neeraj Nandurdikar","role": "owner"},
    ]
    for u in users:
        if not db.query(User).filter(User.email == u["email"]).first():
            db.add(User(**u))
    db.commit()


def _seed_projects(db):
    projects = [
        {
            "name": "Leaf River Wind Farm EIA",
            "project_number": "ERM-2026-031",
            "client_name": "Leaf River Energy Corp",
            "sharepoint_url": "https://ermgroup.sharepoint.com/sites/leafriver",
            "country": "Canada",
            "jurisdiction": "canada",
            "industry": "Renewables",
            "sub_industry": "Onshore Wind",
            "description": "Environmental Impact Assessment for the Leaf River Wind Farm development in Manitoba.",
            "date_open": date(2026, 1, 15),
            "draft_due": date(2026, 6, 30),
            "filing_date": date(2026, 9, 1),
            "pic_name": "Colin Miller",
            "pm_name": "Niki Paille",
            "ia_lead_name": "John Davis",
            "smes": [
                {"name": "Sarah Miller", "discipline": "Ecology"},
                {"name": "Ankit Bansal", "discipline": "Air Quality"},
            ],
            "phases": ["Construction", "Operation"],
            "sync_to_report_builder": True,
            "status": "active",
        },
        {
            "name": "Cromer Offshore Pipeline",
            "project_number": "ERM-2026-044",
            "client_name": "North Sea Energy Ltd",
            "sharepoint_url": "https://ermgroup.sharepoint.com/sites/cromer",
            "country": "UK & Ireland",
            "jurisdiction": "international",
            "industry": "Oil & Gas",
            "sub_industry": "Midstream Pipeline",
            "description": "Environmental and social impact assessment for the Cromer offshore gas pipeline.",
            "date_open": date(2026, 2, 1),
            "draft_due": date(2026, 7, 15),
            "filing_date": date(2026, 10, 1),
            "pic_name": "Neeraj Nandurdikar",
            "pm_name": "Niki Paille",
            "ia_lead_name": "Sarah Miller",
            "smes": [
                {"name": "John Davis", "discipline": "Marine Ecology"},
            ],
            "phases": ["Pre-Construction", "Construction"],
            "sync_to_report_builder": False,
            "status": "in_review",
        },
        {
            "name": "Atacama Copper Expansion",
            "project_number": "ERM-2026-047",
            "client_name": "Atacama Mining S.A.",
            "sharepoint_url": "https://ermgroup.sharepoint.com/sites/atacama",
            "country": "Latin America",
            "jurisdiction": "international",
            "industry": "Mining",
            "sub_industry": "Copper",
            "description": "ESIA for the expansion of the Atacama copper mine in northern Chile.",
            "date_open": date(2026, 3, 1),
            "draft_due": date(2026, 8, 31),
            "filing_date": date(2026, 11, 30),
            "pic_name": "Colin Miller",
            "pm_name": "Ankit Bansal",
            "ia_lead_name": "Neeraj Nandurdikar",
            "smes": [
                {"name": "Sarah Miller",  "discipline": "Hydrology"},
                {"name": "John Davis",    "discipline": "Social Impact"},
                {"name": "Niki Paille",   "discipline": "Biodiversity"},
            ],
            "phases": ["Construction", "Operation", "Decommissioning"],
            "sync_to_report_builder": False,
            "status": "draft",
        },
    ]
    for p in projects:
        if not db.query(Project).filter(Project.project_number == p["project_number"]).first():
            db.add(Project(**p))
    db.commit()
