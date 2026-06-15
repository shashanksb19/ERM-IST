import os
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
import msal
from dotenv import load_dotenv

from ..database import get_db
from ..models import User
from ..schemas import LoginRequest, LoginResponse

load_dotenv()

router = APIRouter()

_auth_flows: dict = {}


def _get_msal_app():
    client_id = os.getenv("AZURE_CLIENT_ID", "")
    client_secret = os.getenv("AZURE_CLIENT_SECRET", "")
    tenant_id = os.getenv("AZURE_TENANT_ID", "")
    authority = f"https://login.microsoftonline.com/{tenant_id}"
    return msal.ConfidentialClientApplication(
        client_id,
        authority=authority,
        client_credential=client_secret,
    )


@router.post("/auth/login", response_model=LoginResponse)
def login(body: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == body.email).first()
    if not user:
        name_part = body.email.split("@")[0].replace(".", " ").title()
        user = User(email=body.email, full_name=name_part, role="owner")
        db.add(user)
        db.commit()
        db.refresh(user)
    return LoginResponse(
        user_id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        token=f"mock-jwt-{user.id}",
    )


@router.get("/auth/microsoft/url")
def microsoft_url():
    redirect_uri = os.getenv("REDIRECT_URI", "http://localhost:5173/auth/callback")
    app = _get_msal_app()
    flow = app.initiate_auth_code_flow(
        scopes=["User.Read"],
        redirect_uri=redirect_uri,
    )
    state = flow.get("state", "")
    _auth_flows[state] = flow
    return {"auth_url": flow["auth_uri"]}


@router.post("/auth/microsoft/callback", response_model=LoginResponse)
def microsoft_callback(body: dict, db: Session = Depends(get_db)):
    code = body.get("code")
    state = body.get("state")

    if not code or not state:
        raise HTTPException(status_code=400, detail="Missing code or state")

    flow = _auth_flows.pop(state, None)
    if not flow:
        raise HTTPException(status_code=400, detail="Invalid or expired state")

    app = _get_msal_app()
    result = app.acquire_token_by_auth_code_flow(flow, {"code": code, "state": state})

    if "error" in result:
        raise HTTPException(
            status_code=401,
            detail=result.get("error_description", "Authentication failed"),
        )

    claims = result.get("id_token_claims", {})
    azure_oid = claims.get("oid", "")
    email = claims.get("preferred_username") or claims.get("email", "")
    full_name = claims.get("name", email.split("@")[0].replace(".", " ").title())

    user = db.query(User).filter(User.azure_oid == azure_oid).first() if azure_oid else None
    if not user:
        user = db.query(User).filter(User.email == email).first()
    if not user:
        user = User(email=email, full_name=full_name, role="owner", azure_oid=azure_oid or None)
        db.add(user)
        db.commit()
        db.refresh(user)
    elif azure_oid and not user.azure_oid:
        user.azure_oid = azure_oid
        db.commit()
        db.refresh(user)

    return LoginResponse(
        user_id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        token=f"mock-jwt-{user.id}",
    )


@router.get("/auth/me")
def get_me(authorization: Optional[str] = Header(default=None), db: Session = Depends(get_db)):
    if not authorization or not authorization.startswith("Bearer mock-jwt-"):
        raise HTTPException(status_code=401, detail="Invalid or missing token")
    try:
        user_id = int(authorization.split("mock-jwt-")[1])
    except (IndexError, ValueError):
        raise HTTPException(status_code=401, detail="Invalid token format")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role,
        "created_at": user.created_at,
    }
