import json
import os
import re
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

import httpx
import jwt
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from passlib.context import CryptContext
from pydantic import BaseModel, Field
from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text, create_engine
from sqlalchemy.orm import Session, declarative_base, sessionmaker

from ai_logic import DEFAULT_SYSTEM_PROMPT, PROMPT_PRESETS, build_ai_messages

load_dotenv(Path(__file__).resolve().parent / ".env")

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./saas_app.db")
JWT_SECRET = os.getenv(
    "JWT_SECRET", "dev-secret-key-change-me-in-production-32bytes-min"
)
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
JWT_EXPIRE_MINUTES = int(os.getenv("JWT_EXPIRE_MINUTES", "1440"))

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "").strip()
GROQ_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b").strip()

if GROQ_API_KEY:
    AI_BASE_URL = "https://api.groq.com/openai/v1"
    AI_API_KEY = GROQ_API_KEY
    AI_MODEL = GROQ_MODEL
    AI_PROVIDER = "groq"
else:
    AI_BASE_URL = os.getenv("AI_BASE_URL", "http://localhost:11434/v1").rstrip("/")
    AI_API_KEY = os.getenv("AI_API_KEY", "ollama")
    AI_MODEL = os.getenv("AI_MODEL", "llama3.2")
    AI_PROVIDER = "ollama-compatible"

CORS_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:3000,http://localhost:3002,http://127.0.0.1:3000,http://127.0.0.1:3002,https://leadloop-saas.vercel.app",
    ).split(",")
    if origin.strip()
]

# ---------------------------------------------------------------------------
# Database Setup (SQLAlchemy + SQLite / PostgreSQL)
# ---------------------------------------------------------------------------
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, connect_args=connect_args, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, default="", nullable=False)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class BuyerLead(Base):
    __tablename__ = "buyer_leads"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    full_name = Column(String(160), nullable=False)
    phone = Column(String(40), default="", nullable=False)
    email = Column(String(160), default="", nullable=False)
    budget = Column(String(80), default="", nullable=False)
    property_type = Column(String(80), default="2 BHK Apartment", nullable=False)
    preferred_location = Column(String(160), default="", nullable=False)
    timeline = Column(String(80), default="Within 3 months", nullable=False)
    temperature = Column(String(20), default="Warm", nullable=False)  # Hot | Warm | Cold
    lead_score = Column(Integer, default=65, nullable=False)
    stage = Column(String(60), default="New", nullable=False)
    site_visit_date = Column(String(20), default="", nullable=False)
    notes = Column(Text, default="", nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class PropertyListing(Base):
    __tablename__ = "property_listings"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    title = Column(String(200), nullable=False)
    location = Column(String(160), default="", nullable=False)
    property_type = Column(String(80), default="Residential Apartment", nullable=False)
    price = Column(String(80), default="", nullable=False)
    area_sqft = Column(String(60), default="", nullable=False)
    bedrooms = Column(String(40), default="", nullable=False)
    status = Column(String(40), default="Available", nullable=False)
    highlights = Column(Text, default="", nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ---------------------------------------------------------------------------
# Security Helpers
# ---------------------------------------------------------------------------
pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")
bearer_scheme = HTTPBearer(auto_error=False)


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(user_id: int, email: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=JWT_EXPIRE_MINUTES)
    payload = {"sub": str(user_id), "email": email, "exp": expire}
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication credentials were not provided.",
        )
    try:
        payload = jwt.decode(
            credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM]
        )
        user_id = int(payload.get("sub", 0))
    except (jwt.PyJWTError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token.",
        )

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found."
        )
    return user


# ---------------------------------------------------------------------------
# Pydantic Schemas
# ---------------------------------------------------------------------------
class RegisterRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=255)
    password: str = Field(..., min_length=6, max_length=128)
    full_name: str = Field(default="", max_length=120)


class LoginRequest(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class LeadCreateRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=160)
    phone: str = Field(default="", max_length=40)
    email: str = Field(default="", max_length=160)
    budget: str = Field(default="", max_length=80)
    property_type: str = Field(default="2 BHK Apartment", max_length=80)
    preferred_location: str = Field(default="", max_length=160)
    timeline: str = Field(default="Within 3 months", max_length=80)
    temperature: str = Field(default="Warm", max_length=20)
    lead_score: int = Field(default=65, ge=0, le=100)
    stage: str = Field(default="New", max_length=60)
    site_visit_date: str = Field(default="", max_length=20)
    notes: str = Field(default="")


class LeadUpdateRequest(BaseModel):
    stage: Optional[str] = None
    temperature: Optional[str] = None
    lead_score: Optional[int] = Field(default=None, ge=0, le=100)
    site_visit_date: Optional[str] = None
    notes: Optional[str] = None


class PropertyCreateRequest(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    location: str = Field(default="", max_length=160)
    property_type: str = Field(default="Residential Apartment", max_length=80)
    price: str = Field(default="", max_length=80)
    area_sqft: str = Field(default="", max_length=60)
    bedrooms: str = Field(default="", max_length=40)
    status: str = Field(default="Available", max_length=40)
    highlights: str = Field(default="")


class QualifyLeadRequest(BaseModel):
    buyer_message: str = Field(..., min_length=5)
    agent_name: str = Field(default="Your Property Advisor")
    language: str = Field(default="English")


class FollowupRequest(BaseModel):
    buyer_name: str = Field(..., min_length=1)
    scenario: str = Field(..., min_length=3)
    property_details: str = Field(default="")
    budget: str = Field(default="")
    visit_date: str = Field(default="")
    language: str = Field(default="English")


class AITaskRequest(BaseModel):
    prompt: str = Field(..., min_length=1)
    task_type: Optional[str] = None
    system_prompt: Optional[str] = Field(default=DEFAULT_SYSTEM_PROMPT)
    model: Optional[str] = None
    temperature: Optional[float] = Field(default=0.6, ge=0.0, le=2.0)


class AITaskResponse(BaseModel):
    model: str
    result: str
    provider_url: str
    provider: str


# ---------------------------------------------------------------------------
# FastAPI Application
# ---------------------------------------------------------------------------
app = FastAPI(
    title="LeadLoop Real Estate AI OS API",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


async def _call_llm(
    messages: List[Dict[str, str]],
    target_model: str,
    temperature: float = 0.5,
    json_mode: bool = False,
) -> str:
    endpoint = f"{AI_BASE_URL}/chat/completions"
    headers = {"Content-Type": "application/json"}
    if AI_API_KEY:
        headers["Authorization"] = f"Bearer {AI_API_KEY}"

    body: Dict[str, Any] = {
        "model": target_model,
        "messages": messages,
        "temperature": temperature,
    }
    if json_mode and AI_PROVIDER == "groq":
        body["response_format"] = {"type": "json_object"}

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            resp = await client.post(endpoint, json=body, headers=headers)
            resp.raise_for_status()
            data = resp.json()
    except httpx.ConnectError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Could not connect to AI provider ({AI_PROVIDER}) at {AI_BASE_URL}.",
        )
    except httpx.HTTPStatusError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"AI provider returned {exc.response.status_code}: {exc.response.text}",
        )
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"AI request failed: {exc}",
        )

    choices = data.get("choices") or []
    if choices and isinstance(choices[0], dict):
        return (choices[0].get("message") or {}).get("content", "")
    return ""


def _serialize_lead(l: BuyerLead) -> Dict[str, Any]:
    return {
        "id": l.id,
        "full_name": l.full_name,
        "phone": l.phone,
        "email": l.email,
        "budget": l.budget,
        "property_type": l.property_type,
        "preferred_location": l.preferred_location,
        "timeline": l.timeline,
        "temperature": l.temperature,
        "lead_score": l.lead_score,
        "stage": l.stage,
        "site_visit_date": l.site_visit_date,
        "notes": l.notes,
        "created_at": l.created_at.isoformat() if l.created_at else "",
    }


def _serialize_property(p: PropertyListing) -> Dict[str, Any]:
    return {
        "id": p.id,
        "title": p.title,
        "location": p.location,
        "property_type": p.property_type,
        "price": p.price,
        "area_sqft": p.area_sqft,
        "bedrooms": p.bedrooms,
        "status": p.status,
        "highlights": p.highlights,
        "created_at": p.created_at.isoformat() if p.created_at else "",
    }


@app.get("/")
def root():
    return {
        "service": "LeadLoop Real Estate AI OS",
        "status": "running",
        "docs": "/docs",
        "health": "/health",
        "ai_provider": AI_PROVIDER,
        "ai_model": AI_MODEL,
    }


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "leadloop-api",
        "ai_provider": AI_PROVIDER,
        "ai_base_url": AI_BASE_URL,
        "ai_model": AI_MODEL,
    }


@app.get("/api/ai-presets")
def list_ai_presets() -> Dict[str, List[Dict[str, str]]]:
    return {"presets": PROMPT_PRESETS}


@app.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    normalized_email = payload.email.strip().lower()
    if "@" not in normalized_email:
        raise HTTPException(status_code=400, detail="Please provide a valid email.")
    if db.query(User).filter(User.email == normalized_email).first():
        raise HTTPException(
            status_code=409, detail="An account with this email already exists."
        )
    user = User(
        email=normalized_email,
        full_name=payload.full_name.strip(),
        hashed_password=hash_password(payload.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token(user.id, user.email)
    return AuthResponse(
        access_token=token,
        user=UserResponse(id=user.id, email=user.email, full_name=user.full_name),
    )


@app.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    normalized_email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == normalized_email).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    token = create_access_token(user.id, user.email)
    return AuthResponse(
        access_token=token,
        user=UserResponse(id=user.id, email=user.email, full_name=user.full_name),
    )


@app.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return UserResponse(
        id=current_user.id,
        email=current_user.email,
        full_name=current_user.full_name,
    )


# ---------------------------------------------------------------------------
# Real Estate Lead CRM Endpoints (/api/leads)
# ---------------------------------------------------------------------------
@app.get("/api/leads")
def list_leads(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    rows = (
        db.query(BuyerLead)
        .filter(BuyerLead.user_id == current_user.id)
        .order_by(BuyerLead.lead_score.desc(), BuyerLead.id.desc())
        .all()
    )
    leads = [_serialize_lead(r) for r in rows]
    hot_count = sum(1 for l in leads if l["temperature"] == "Hot")
    visits_count = sum(1 for l in leads if l["site_visit_date"])
    return {
        "count": len(leads),
        "hot_count": hot_count,
        "scheduled_visits": visits_count,
        "leads": leads,
    }


@app.post("/api/leads", status_code=status.HTTP_201_CREATED)
def create_lead(
    payload: LeadCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    lead = BuyerLead(
        user_id=current_user.id,
        full_name=payload.full_name.strip(),
        phone=payload.phone.strip(),
        email=payload.email.strip(),
        budget=payload.budget.strip(),
        property_type=payload.property_type.strip(),
        preferred_location=payload.preferred_location.strip(),
        timeline=payload.timeline.strip(),
        temperature=payload.temperature.strip(),
        lead_score=payload.lead_score,
        stage=payload.stage.strip(),
        site_visit_date=payload.site_visit_date.strip(),
        notes=payload.notes.strip(),
    )
    db.add(lead)
    db.commit()
    db.refresh(lead)
    return _serialize_lead(lead)


@app.patch("/api/leads/{lead_id}")
def update_lead(
    lead_id: int,
    payload: LeadUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    lead = (
        db.query(BuyerLead)
        .filter(BuyerLead.id == lead_id, BuyerLead.user_id == current_user.id)
        .first()
    )
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found.")
    if payload.stage is not None:
        lead.stage = payload.stage.strip()
    if payload.temperature is not None:
        lead.temperature = payload.temperature.strip()
    if payload.lead_score is not None:
        lead.lead_score = payload.lead_score
    if payload.site_visit_date is not None:
        lead.site_visit_date = payload.site_visit_date.strip()
    if payload.notes is not None:
        lead.notes = payload.notes.strip()
    db.commit()
    db.refresh(lead)
    return _serialize_lead(lead)


@app.delete("/api/leads/{lead_id}")
def delete_lead(
    lead_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    lead = (
        db.query(BuyerLead)
        .filter(BuyerLead.id == lead_id, BuyerLead.user_id == current_user.id)
        .first()
    )
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found.")
    db.delete(lead)
    db.commit()
    return {"deleted": True, "id": lead_id}


# ---------------------------------------------------------------------------
# Property Inventory Endpoints (/api/properties)
# ---------------------------------------------------------------------------
@app.get("/api/properties")
def list_properties(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    rows = (
        db.query(PropertyListing)
        .filter(PropertyListing.user_id == current_user.id)
        .order_by(PropertyListing.id.desc())
        .all()
    )
    return {"count": len(rows), "properties": [_serialize_property(r) for r in rows]}


@app.post("/api/properties", status_code=status.HTTP_201_CREATED)
def create_property(
    payload: PropertyCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    prop = PropertyListing(
        user_id=current_user.id,
        title=payload.title.strip(),
        location=payload.location.strip(),
        property_type=payload.property_type.strip(),
        price=payload.price.strip(),
        area_sqft=payload.area_sqft.strip(),
        bedrooms=payload.bedrooms.strip(),
        status=payload.status.strip(),
        highlights=payload.highlights.strip(),
    )
    db.add(prop)
    db.commit()
    db.refresh(prop)
    return _serialize_property(prop)


@app.delete("/api/properties/{prop_id}")
def delete_property(
    prop_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    prop = (
        db.query(PropertyListing)
        .filter(
            PropertyListing.id == prop_id, PropertyListing.user_id == current_user.id
        )
        .first()
    )
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found.")
    db.delete(prop)
    db.commit()
    return {"deleted": True, "id": prop_id}


# ---------------------------------------------------------------------------
# AI Lead Qualification & Follow-Up Sequence Endpoints
# ---------------------------------------------------------------------------
@app.post("/api/qualify-lead")
async def qualify_lead(
    payload: QualifyLeadRequest,
    current_user: User = Depends(get_current_user),
) -> Dict[str, Any]:
    system = (
        "You are LeadLoop, an expert Real Estate Lead Qualification AI. "
        f"Write reply messages in {payload.language}. "
        "Analyze the buyer inquiry and return ONLY valid JSON with these exact keys:\n"
        '- "lead_score": integer 0 to 100 (Hot >= 75, Warm 45-74, Cold < 45)\n'
        '- "temperature": "Hot", "Warm", or "Cold"\n'
        '- "extracted_budget": string (or "Not specified")\n'
        '- "extracted_location": string (or "Not specified")\n'
        '- "extracted_property_type": string\n'
        '- "extracted_timeline": string\n'
        '- "missing_questions": array of 3 crisp qualifying questions to ask next\n'
        '- "whatsapp_reply": friendly, concise WhatsApp reply proposing 2 site visit slots\n'
        '- "email_subject": compelling follow-up email subject line\n'
        '- "email_body": polished professional follow-up email\n'
    )
    raw = await _call_llm(
        messages=[
            {"role": "system", "content": system},
            {
                "role": "user",
                "content": f"Agent Name: {payload.agent_name}\nBuyer Inquiry:\n{payload.buyer_message}",
            },
        ],
        target_model=AI_MODEL,
        temperature=0.4,
        json_mode=True,
    )
    cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw.strip())
    try:
        parsed = json.loads(cleaned)
        if isinstance(parsed, dict):
            return {"model": AI_MODEL, **parsed}
    except Exception:
        pass
    return {
        "model": AI_MODEL,
        "lead_score": 70,
        "temperature": "Warm",
        "extracted_budget": "Not specified",
        "extracted_location": "Not specified",
        "extracted_property_type": "Residential",
        "extracted_timeline": "Soon",
        "missing_questions": [
            "What is your target budget range?",
            "When are you planning to move in or close?",
            "Would you prefer a weekday or weekend site visit?",
        ],
        "whatsapp_reply": raw,
        "email_subject": "Property Options & Site Visit Slots",
        "email_body": raw,
    }


@app.post("/api/followup-sequence")
async def generate_followup_sequence(
    payload: FollowupRequest,
    current_user: User = Depends(get_current_user),
) -> Dict[str, Any]:
    prompt = (
        f"Generate a ready-to-send Real Estate WhatsApp + Email follow-up pack in {payload.language}.\n"
        f"Buyer Name: {payload.buyer_name}\n"
        f"Scenario: {payload.scenario}\n"
        f"Property Details: {payload.property_details or 'Shortlisted property'}\n"
        f"Budget: {payload.budget or 'As discussed'}\n"
        f"Site Visit Date: {payload.visit_date or 'Flexible slots'}\n\n"
        "Provide:\n"
        "1. Short WhatsApp Message (under 80 words, warm & high-reply)\n"
        "2. Professional Email (with Subject line)\n"
        "3. Day-3 Gentle Follow-up Nudge (WhatsApp)\n"
    )
    content = await _call_llm(
        messages=[
            {"role": "system", "content": DEFAULT_SYSTEM_PROMPT},
            {"role": "user", "content": prompt},
        ],
        target_model=AI_MODEL,
        temperature=0.6,
    )
    return {"model": AI_MODEL, "sequence": content}


@app.post("/api/ai-task", response_model=AITaskResponse)
async def run_ai_task(
    payload: AITaskRequest,
    current_user: User = Depends(get_current_user),
):
    target_model = payload.model or AI_MODEL
    messages = build_ai_messages(
        prompt=payload.prompt,
        task_type=payload.task_type,
        system_prompt=payload.system_prompt,
    )
    content = await _call_llm(
        messages=messages,
        target_model=target_model,
        temperature=payload.temperature if payload.temperature is not None else 0.6,
    )
    return AITaskResponse(
        model=target_model,
        result=content,
        provider_url=AI_BASE_URL,
        provider=AI_PROVIDER,
    )
