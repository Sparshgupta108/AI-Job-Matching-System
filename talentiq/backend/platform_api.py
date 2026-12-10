import os, json, hashlib, secrets
from datetime import datetime, timedelta, timezone
from typing import Optional
import httpx
from fastapi import APIRouter, Depends, HTTPException, Header
from pydantic import BaseModel, Field, EmailStr, field_validator
from sqlalchemy import create_engine, String, Integer, Text, DateTime, ForeignKey, select
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker, Session, relationship

DATABASE_URL=os.getenv("DATABASE_URL","sqlite:///./talentiq.db")
connect_args={"check_same_thread":False} if DATABASE_URL.startswith("sqlite") else {}
engine=create_engine(DATABASE_URL,connect_args=connect_args,pool_pre_ping=True)
SessionLocal=sessionmaker(bind=engine,autoflush=False,autocommit=False)
class Base(DeclarativeBase): pass
class User(Base):
    __tablename__="users"
    id:Mapped[int]=mapped_column(Integer,primary_key=True)
    name:Mapped[str]=mapped_column(String(120)); email:Mapped[str]=mapped_column(String(255),unique=True,index=True)
    password_hash:Mapped[str]=mapped_column(String(255)); role:Mapped[str]=mapped_column(String(20),default="candidate")
    skills:Mapped[str]=mapped_column(Text,default=""); created_at:Mapped[datetime]=mapped_column(DateTime,default=datetime.utcnow)
class Job(Base):
    __tablename__="platform_jobs"
    id:Mapped[int]=mapped_column(Integer,primary_key=True); recruiter_id:Mapped[int]=mapped_column(ForeignKey("users.id"))
    title:Mapped[str]=mapped_column(String(180)); company:Mapped[str]=mapped_column(String(180)); location:Mapped[str]=mapped_column(String(120),default="Remote")
    job_type:Mapped[str]=mapped_column(String(40),default="Full-time"); description:Mapped[str]=mapped_column(Text); skills:Mapped[str]=mapped_column(Text,default="")
    apply_url:Mapped[str]=mapped_column(String(500),default=""); created_at:Mapped[datetime]=mapped_column(DateTime,default=datetime.utcnow)
class Event(Base):
    __tablename__="career_events"
    id:Mapped[int]=mapped_column(Integer,primary_key=True); organizer_id:Mapped[int]=mapped_column(ForeignKey("users.id"))
    title:Mapped[str]=mapped_column(String(180)); category:Mapped[str]=mapped_column(String(80)); description:Mapped[str]=mapped_column(Text)
    deadline:Mapped[str]=mapped_column(String(40),default=""); registration_url:Mapped[str]=mapped_column(String(500),default=""); created_at:Mapped[datetime]=mapped_column(DateTime,default=datetime.utcnow)
class Application(Base):
    __tablename__="job_applications"
    id:Mapped[int]=mapped_column(Integer,primary_key=True); candidate_id:Mapped[int]=mapped_column(ForeignKey("users.id")); job_id:Mapped[int]=mapped_column(ForeignKey("platform_jobs.id"))
    status:Mapped[str]=mapped_column(String(40),default="Applied"); notes:Mapped[str]=mapped_column(Text,default=""); created_at:Mapped[datetime]=mapped_column(DateTime,default=datetime.utcnow)
Base.metadata.create_all(engine)
router=APIRouter(prefix="/api/platform",tags=["career platform"])
def db_session():
    db=SessionLocal()
    try: yield db
    finally: db.close()
def hash_password(p):
    salt=secrets.token_hex(16)
    digest=hashlib.pbkdf2_hmac("sha256",(os.getenv("AUTH_PEPPER","talentiq-dev-change-me")+p).encode(),salt.encode(),310000).hex()
    return salt+"$"+digest
def verify_password(p,stored):
    try:
        salt,expected=stored.split("$",1)
        actual=hashlib.pbkdf2_hmac("sha256",(os.getenv("AUTH_PEPPER","talentiq-dev-change-me")+p).encode(),salt.encode(),310000).hex()
        return secrets.compare_digest(actual,expected)
    except Exception: return False
def token_for(user):
    import base64,hmac
    payload=json.dumps({"uid":user.id,"role":user.role,"exp":int((datetime.now(timezone.utc)+timedelta(days=7)).timestamp())},separators=(",",":")).encode()
    body=base64.urlsafe_b64encode(payload).decode().rstrip("="); sig=hmac.new(os.getenv("JWT_SECRET","dev-secret-change-before-deploy").encode(),body.encode(),hashlib.sha256).hexdigest()
    return body+"."+sig
def current_user(authorization:Optional[str]=Header(default=None),db:Session=Depends(db_session)):
    import base64,hmac
    if not authorization or not authorization.startswith("Bearer "): raise HTTPException(401,"Sign in to continue")
    try:
        body,sig=authorization[7:].split("."); expected=hmac.new(os.getenv("JWT_SECRET","dev-secret-change-before-deploy").encode(),body.encode(),hashlib.sha256).hexdigest()
        if not hmac.compare_digest(sig,expected): raise ValueError()
        data=json.loads(base64.urlsafe_b64decode(body+"="*(-len(body)%4)))
        if data["exp"]<int(datetime.now(timezone.utc).timestamp()): raise ValueError()
        user=db.get(User,int(data["uid"]))
        if not user: raise ValueError()
        return user
    except Exception: raise HTTPException(401,"Invalid or expired session")
class RegisterIn(BaseModel): name:str=Field(min_length=2,max_length=120); email:EmailStr; password:str=Field(min_length=8,max_length=128); role:str="candidate"
class LoginIn(BaseModel): email:EmailStr; password:str
class JobIn(BaseModel):
    title:str=Field(min_length=2,max_length=180)
    company:str=Field(min_length=2,max_length=180)
    location:str=Field(default="Remote",max_length=120)
    job_type:str=Field(default="Full-time",max_length=40)
    description:str=Field(min_length=10,max_length=10000)
    skills:list[str]=Field(default_factory=list)
    apply_url:str=Field(default="",max_length=500)
    @field_validator("apply_url")
    @classmethod
    def validate_apply_url(cls,value):
        if value and not value.lower().startswith(("https://","http://")):
            raise ValueError("Application URL must start with http:// or https://")
        return value
class EventIn(BaseModel):
    title:str=Field(min_length=2,max_length=180)
    category:str=Field(default="Hackathon",max_length=80)
    description:str=Field(min_length=10,max_length=10000)
    deadline:str=Field(default="",max_length=40)
    registration_url:str=Field(default="",max_length=500)
    @field_validator("registration_url")
    @classmethod
    def validate_registration_url(cls,value):
        if value and not value.lower().startswith(("https://","http://")):
            raise ValueError("Registration URL must start with http:// or https://")
        return value
class ApplyIn(BaseModel): job_id:int; notes:str=""
class StatusIn(BaseModel): status:str; notes:str=""
class SkillsIn(BaseModel): skills:list[str]=Field(default_factory=list)
class CoachIn(BaseModel): prompt:str=Field(min_length=3,max_length=4000); context:str=Field(default="",max_length=4000)
@router.post("/auth/register")
def register(data:RegisterIn,db:Session=Depends(db_session)):
    role=data.role.lower()
    if role not in ("candidate","recruiter"): raise HTTPException(400,"Role must be candidate or recruiter")
    if db.scalar(select(User).where(User.email==data.email.lower())): raise HTTPException(409,"Email already registered")
    u=User(name=data.name,email=data.email.lower(),password_hash=hash_password(data.password),role=role); db.add(u); db.commit(); db.refresh(u)
    return {"token":token_for(u),"user":{"id":u.id,"name":u.name,"email":u.email,"role":u.role}}
@router.post("/auth/login")
def login(data:LoginIn,db:Session=Depends(db_session)):
    u=db.scalar(select(User).where(User.email==data.email.lower()))
    if not u or not verify_password(data.password,u.password_hash): raise HTTPException(401,"Incorrect email or password")
    return {"token":token_for(u),"user":{"id":u.id,"name":u.name,"email":u.email,"role":u.role}}
@router.get("/me")
def me(u:User=Depends(current_user)): return {"id":u.id,"name":u.name,"email":u.email,"role":u.role,"skills":[x for x in u.skills.split(",") if x]}
@router.put("/profile/skills")
def update_skills(data:SkillsIn,db:Session=Depends(db_session),u:User=Depends(current_user)):
    u.skills=", ".join(dict.fromkeys(x.strip() for x in data.skills if x.strip())); db.commit(); return {"skills":u.skills.split(", ") if u.skills else []}
@router.get("/jobs")
def list_jobs(db:Session=Depends(db_session)):
    rows=db.scalars(select(Job).order_by(Job.created_at.desc())).all()
    return {"results":[{"id":j.id,"title":j.title,"company":j.company,"location":j.location,"type":j.job_type,"description":j.description,"skills":j.skills.split(",") if j.skills else [],"apply_url":j.apply_url} for j in rows]}
@router.post("/jobs")
def create_job(data:JobIn,db:Session=Depends(db_session),u:User=Depends(current_user)):
    if u.role!="recruiter": raise HTTPException(403,"Recruiter account required")
    j=Job(recruiter_id=u.id,title=data.title,company=data.company,location=data.location,job_type=data.job_type,description=data.description,skills=", ".join(data.skills),apply_url=data.apply_url); db.add(j); db.commit(); db.refresh(j); return {"id":j.id,"message":"Job published"}
@router.get("/jobs/mine")
def my_jobs(db:Session=Depends(db_session),u:User=Depends(current_user)):
    if u.role!="recruiter": raise HTTPException(403,"Recruiter account required")
    rows=db.scalars(select(Job).where(Job.recruiter_id==u.id)).all(); return {"results":[{"id":j.id,"title":j.title,"company":j.company} for j in rows]}
@router.post("/applications")
def apply(data:ApplyIn,db:Session=Depends(db_session),u:User=Depends(current_user)):
    if u.role!="candidate": raise HTTPException(403,"Candidate account required")
    if not db.get(Job,data.job_id): raise HTTPException(404,"Job not found")
    old=db.scalar(select(Application).where(Application.candidate_id==u.id,Application.job_id==data.job_id))
    if old: raise HTTPException(409,"Already applied to this job")
    a=Application(candidate_id=u.id,job_id=data.job_id,notes=data.notes); db.add(a); db.commit(); db.refresh(a); return {"id":a.id,"status":a.status}
@router.get("/applications")
def applications(db:Session=Depends(db_session),u:User=Depends(current_user)):
    if u.role=="candidate": rows=db.scalars(select(Application).where(Application.candidate_id==u.id).order_by(Application.created_at.desc())).all()
    else:
        jobs=db.scalars(select(Job).where(Job.recruiter_id==u.id)).all(); ids=[j.id for j in jobs]
        rows=db.scalars(select(Application).where(Application.job_id.in_(ids)).order_by(Application.created_at.desc())).all() if ids else []
    out=[]
    for a in rows:
        j=db.get(Job,a.job_id); candidate=db.get(User,a.candidate_id)
        out.append({"id":a.id,"job_id":j.id,"job_title":j.title,"company":j.company,"candidate":candidate.name,"candidate_email":candidate.email,"status":a.status,"notes":a.notes,"created_at":a.created_at.isoformat()})
    return {"results":out}
@router.patch("/applications/{application_id}")
def update_application(application_id:int,data:StatusIn,db:Session=Depends(db_session),u:User=Depends(current_user)):
    allowed={"Applied","Viewed","Shortlisted","Interview","Rejected","Selected"}
    if data.status not in allowed: raise HTTPException(400,"Unsupported application status")
    a=db.get(Application,application_id)
    if not a: raise HTTPException(404,"Application not found")
    j=db.get(Job,a.job_id)
    if u.role!="recruiter" or j.recruiter_id!=u.id: raise HTTPException(403,"Only the job owner can update this application")
    a.status=data.status; a.notes=data.notes; db.commit(); return {"id":a.id,"status":a.status}
@router.post("/events")
def create_event(data:EventIn,db:Session=Depends(db_session),u:User=Depends(current_user)):
    if u.role!="recruiter": raise HTTPException(403,"Organizer/recruiter account required")
    e=Event(organizer_id=u.id,title=data.title,category=data.category,description=data.description,deadline=data.deadline,registration_url=data.registration_url); db.add(e); db.commit(); db.refresh(e); return {"id":e.id,"message":"Event published"}
@router.get("/events")
def list_events(db:Session=Depends(db_session)):
    rows=db.scalars(select(Event).order_by(Event.created_at.desc())).all(); return {"results":[{"id":e.id,"title":e.title,"category":e.category,"description":e.description,"deadline":e.deadline,"registration_url":e.registration_url} for e in rows]}
@router.post("/career/coach")
async def career_coach(data:CoachIn,u:User=Depends(current_user)):
    prompt="Act as TalentIQ career coach. Provide a practical, honest, concise action plan. Do not invent qualifications.\nCandidate context: "+data.context+"\nQuestion: "+data.prompt
    provider=os.getenv("AI_PROVIDER","ollama").lower()
    if provider=="ollama":
        try:
            async with httpx.AsyncClient(timeout=90) as client:
                r=await client.post(os.getenv("OLLAMA_BASE_URL","http://localhost:11434")+"/api/chat",json={"model":os.getenv("OLLAMA_MODEL","llama3.2:3b"),"stream":False,"messages":[{"role":"user","content":prompt}]}); r.raise_for_status(); return {"reply":r.json()["message"]["content"],"provider":"ollama"}
        except Exception: raise HTTPException(503,"Ollama is not running or the selected model is unavailable")
    if provider=="openai":
        key=os.getenv("OPENAI_API_KEY")
        if not key: raise HTTPException(503,"OPENAI_API_KEY is not configured")
        async with httpx.AsyncClient(timeout=90) as client:
            r=await client.post("https://api.openai.com/v1/chat/completions",headers={"Authorization":"Bearer "+key},json={"model":os.getenv("OPENAI_MODEL","gpt-4o-mini"),"messages":[{"role":"user","content":prompt}]}); r.raise_for_status(); return {"reply":r.json()["choices"][0]["message"]["content"],"provider":"openai"}
    if provider=="gemini":
        key=os.getenv("GEMINI_API_KEY")
        if not key: raise HTTPException(503,"Gemini API key is not configured")
        model=os.getenv("GEMINI_MODEL","gemini-2.5-flash"); url=f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
        async with httpx.AsyncClient(timeout=60) as client:
            r=await client.post(url,json={"contents":[{"parts":[{"text":prompt}]}]}); r.raise_for_status(); return {"reply":r.json()["candidates"][0]["content"]["parts"][0]["text"],"provider":"gemini"}
    raise HTTPException(400,"Unsupported AI provider")

class ResumeGenerateIn(BaseModel): name:str=Field(default="",max_length=120); role:str=Field(default="",max_length=180); skills:list[str]=Field(default_factory=list); projects:str=Field(default="",max_length=8000); experience:str=Field(default="",max_length=8000); education:str=Field(default="",max_length=2000)
class InterviewIn(BaseModel): role:str=Field(default="Software Developer",max_length=180); level:str=Field(default="Fresher",max_length=40); question:str=Field(default="",max_length=4000); answer:str=Field(default="",max_length=8000)
async def generate_ai_text(prompt:str):
    provider=os.getenv("AI_PROVIDER","ollama").lower()
    if provider=="ollama":
        async with httpx.AsyncClient(timeout=100) as client:
            r=await client.post(os.getenv("OLLAMA_BASE_URL","http://localhost:11434")+"/api/chat",json={"model":os.getenv("OLLAMA_MODEL","llama3.2:3b"),"stream":False,"messages":[{"role":"user","content":prompt}]}); r.raise_for_status(); return r.json()["message"]["content"]
    if provider=="openai":
        key=os.getenv("OPENAI_API_KEY")
        if not key: raise HTTPException(503,"OPENAI_API_KEY is not configured")
        async with httpx.AsyncClient(timeout=100) as client:
            r=await client.post("https://api.openai.com/v1/chat/completions",headers={"Authorization":"Bearer "+key},json={"model":os.getenv("OPENAI_MODEL","gpt-4o-mini"),"messages":[{"role":"user","content":prompt}]})
            r.raise_for_status()
            return r.json()["choices"][0]["message"]["content"]
    if provider=="gemini":
        key=os.getenv("GEMINI_API_KEY")
        if not key: raise HTTPException(503,"Gemini API key is not configured")
        model=os.getenv("GEMINI_MODEL","gemini-2.5-flash"); url=f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
        async with httpx.AsyncClient(timeout=90) as client:
            r=await client.post(url,json={"contents":[{"parts":[{"text":prompt}]}]}); r.raise_for_status(); return r.json()["candidates"][0]["content"]["parts"][0]["text"]
    raise HTTPException(400,"Unsupported AI provider")
@router.post("/resume/generate")
async def generate_resume(data:ResumeGenerateIn,u:User=Depends(current_user)):
    prompt="Create concise ATS-friendly resume content from only the facts supplied. Never invent employers, degrees, dates, metrics or skills. Return sections: Professional Summary, Project Bullet Improvements, Skills Grouping. If facts are missing, use [ADD ACCURATE DETAIL] placeholders.\n"+data.model_dump_json()
    try: return {"content":await generate_ai_text(prompt)}
    except HTTPException: raise
    except Exception: raise HTTPException(503,"AI provider unavailable; configure Ollama or Gemini")
@router.post("/interview/question")
async def interview_question(data:InterviewIn,u:User=Depends(current_user)):
    prompt=f"Act as a placement interviewer. Generate exactly one realistic {data.level} interview question for the {data.role} role. Do not include the answer. Return only the question."
    try: return {"question":await generate_ai_text(prompt)}
    except HTTPException: raise
    except Exception: raise HTTPException(503,"AI provider unavailable")
@router.post("/interview/evaluate")
async def interview_evaluate(data:InterviewIn,u:User=Depends(current_user)):
    if not data.question.strip() or not data.answer.strip(): raise HTTPException(400,"Question and answer are required")
    prompt=f"Evaluate this fresher interview response fairly for a {data.role} role. Give strengths, gaps, one improved example answer, and 3 actionable tips. Do not fabricate facts.\nQuestion: {data.question}\nCandidate answer: {data.answer}"
    try: return {"feedback":await generate_ai_text(prompt)}
    except HTTPException: raise
    except Exception: raise HTTPException(503,"AI provider unavailable")
