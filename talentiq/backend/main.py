import os,re
from collections import Counter
from io import BytesIO
import httpx
import fitz
from docx import Document
from fastapi import FastAPI,HTTPException,UploadFile,File,Form,Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel,Field
from dotenv import load_dotenv
load_dotenv()
app=FastAPI(title="TalentIQ API",version="1.2.0",description="Career discovery, resume intelligence and AI career copilot")
from security_config import validate_production_configuration

@app.on_event("startup")
async def enforce_production_configuration():
    validate_production_configuration()
from platform_api import router as platform_router, SessionLocal, User, Job
app.include_router(platform_router)
app.add_middleware(CORSMiddleware,allow_origins=os.getenv("CORS_ORIGINS","http://localhost:5173").split(","),allow_credentials=True,allow_methods=["*"],allow_headers=["*"])
class ChatRequest(BaseModel): message:str=Field(min_length=1,max_length=4000)
JOBS=[
{"id":1,"title":"Python Backend Developer","company":"Northstar Labs","location":"Bengaluru","mode":"Hybrid","type":"Full-time","salary":"₹8–12 LPA","skills":["Python","FastAPI","REST API","PostgreSQL","Docker"],"category":"Software Engineering","source":"Demo listing"},
{"id":2,"title":"AI / ML Engineer Intern","company":"NeuralWorks","location":"Remote, India","mode":"Remote","type":"Internship","salary":"₹25k–40k/month","skills":["Python","Machine Learning","NLP","Scikit-learn","Pandas"],"category":"AI & Data","source":"Demo listing"},
{"id":3,"title":"Full Stack Developer","company":"PixelForge","location":"Noida","mode":"On-site","type":"Full-time","salary":"₹6–9 LPA","skills":["React","JavaScript","Node.js","MongoDB","REST API"],"category":"Software Engineering","source":"Demo listing"},
{"id":4,"title":"Junior Data Analyst","company":"InsightGrid","location":"Gurugram","mode":"Hybrid","type":"Full-time","salary":"₹4–6 LPA","skills":["SQL","Python","Excel","Power BI","Pandas"],"category":"AI & Data","source":"Demo listing"},
{"id":5,"title":"Frontend Developer Intern","company":"BrightLayer","location":"Remote, India","mode":"Remote","type":"Internship","salary":"₹15k–25k/month","skills":["HTML","CSS","JavaScript","React","Git"],"category":"Software Engineering","source":"Demo listing"},
{"id":6,"title":"Java Developer Trainee","company":"CloudAxis","location":"Pune","mode":"On-site","type":"Full-time","salary":"₹4.5–7 LPA","skills":["Java","OOP","Spring Boot","SQL","Git"],"category":"Software Engineering","source":"Demo listing"},
{"id":7,"title":"Data Science Intern","company":"QuantSpring","location":"Remote, India","mode":"Remote","type":"Internship","salary":"₹20k/month","skills":["Python","Statistics","Machine Learning","NumPy","Pandas"],"category":"AI & Data","source":"Demo listing"},
{"id":8,"title":"Cloud Support Associate","company":"SkyRoute","location":"Hyderabad","mode":"Hybrid","type":"Full-time","salary":"₹5–7 LPA","skills":["Linux","AWS","Networking","Python","SQL"],"category":"Cloud & DevOps","source":"Demo listing"},
{"id":9,"title":"QA Automation Engineer","company":"TestCraft","location":"Noida","mode":"Hybrid","type":"Full-time","salary":"₹5–8 LPA","skills":["Python","Selenium","API Testing","Pytest","SQL"],"category":"Quality Engineering","source":"Demo listing"},
{"id":10,"title":"Business Analyst Intern","company":"MarketMint","location":"Mumbai","mode":"On-site","type":"Internship","salary":"₹18k/month","skills":["Excel","SQL","Power BI","Communication","Analytics"],"category":"Business & Analytics","source":"Demo listing"},
{"id":11,"title":"Cybersecurity Analyst Trainee","company":"SecureStack","location":"Pune","mode":"Hybrid","type":"Full-time","salary":"₹4–6 LPA","skills":["Networking","Linux","Python","Security","SIEM"],"category":"Cybersecurity","source":"Demo listing"},
{"id":12,"title":"SAP ABAP Developer Trainee","company":"CoreERP","location":"Bengaluru","mode":"On-site","type":"Full-time","salary":"₹4–6 LPA","skills":["SAP ABAP","OOP","SQL","CDS Views","OData"],"category":"Enterprise Technology","source":"Demo listing"},
{"id":13,"title":"Product Analyst","company":"LaunchPad","location":"Gurugram","mode":"Hybrid","type":"Full-time","salary":"₹7–10 LPA","skills":["SQL","Product Analytics","Excel","A/B Testing","Communication"],"category":"Product","source":"Demo listing"},
{"id":14,"title":"DevOps Intern","company":"DeployDock","location":"Remote, India","mode":"Remote","type":"Internship","salary":"₹20k–30k/month","skills":["Docker","Kubernetes","Linux","CI/CD","AWS"],"category":"Cloud & DevOps","source":"Demo listing"},
{"id":15,"title":"NLP Research Intern","company":"LanguageLab","location":"Chennai","mode":"Hybrid","type":"Internship","salary":"₹20k–35k/month","skills":["Python","NLP","Transformers","PyTorch","Machine Learning"],"category":"AI & Data","source":"Demo listing"}]
STOP=set("and the for with from this that your have will are you our into using".split())
def tokens(text): return set(re.findall(r"[a-zA-Z][a-zA-Z0-9+#.]{1,}",text.lower()))-STOP
@app.get("/health")
async def health(): return {"status":"ok","service":"TalentIQ API"}
@app.get("/api/jobs/recommend")
async def recommend(skills:str=Query(default=""),role:str="",location:str="",limit:int=Query(default=15,ge=1,le=15)):
    user_skills={x.strip().lower() for x in skills.split(",") if x.strip()}
    ranked=[]
    for job in JOBS:
        required={x.lower() for x in job["skills"]}; matched=sorted(required & user_skills)
        score=round(100*len(matched)/len(required)) if required else 0
        if role and role.lower() in job["title"].lower(): score=min(100,score+10)
        if location and location.lower() in job["location"].lower(): score=min(100,score+5)
        ranked.append({**job,"match_score":score,"matched_skills":matched,"missing_skills":sorted(required-user_skills),"explanation":f"{len(matched)} of {len(required)} listed skills match your profile"})
    ranked.sort(key=lambda x:(x["match_score"],len(x["matched_skills"])),reverse=True)
    db=SessionLocal()
    try:
        demo=db.query(User).filter(User.email=="talentiq-demo@local.test").first()
        if not demo:
            demo=User(name="TalentIQ Demo Listings",email="talentiq-demo@local.test",password_hash="disabled-demo-account",role="recruiter"); db.add(demo); db.commit(); db.refresh(demo)
        for item in JOBS:
            stored=db.query(Job).filter(Job.recruiter_id==demo.id,Job.title==item["title"],Job.company==item["company"]).first()
            if not stored:
                stored=Job(recruiter_id=demo.id,title=item["title"],company=item["company"],location=item["location"],job_type=item["type"],description="Sample listing for demonstrating TalentIQ matching. Verify employer details before applying.",skills=", ".join(item["skills"]),apply_url=""); db.add(stored); db.flush()
            item["platform_job_id"]=stored.id
        db.commit()
    finally: db.close()
    return {"count":min(limit,len(ranked)),"results":ranked[:limit],"notice":"Sample listings for product demonstration; replace with verified live listings before production."}
async def extract_resume(file:UploadFile):
    data=await file.read()
    if len(data)>8*1024*1024: raise HTTPException(413,"Resume must be smaller than 8 MB")
    name=(file.filename or "").lower()
    try:
        if name.endswith(".pdf"):
            doc=fitz.open(stream=data,filetype="pdf"); return "\n".join(p.get_text() for p in doc)
        if name.endswith(".docx"):
            doc=Document(BytesIO(data)); return "\n".join(p.text for p in doc.paragraphs)+"\n"+"\n".join(" ".join(c.text for c in row.cells) for t in doc.tables for row in t.rows)
    except Exception as exc: raise HTTPException(400,"Could not read this resume file") from exc
    raise HTTPException(400,"Upload a PDF or DOCX resume")
@app.post("/api/resume/analyze")
async def analyze_resume(file:UploadFile=File(...),job_description:str=Form(default="")):
    text=await extract_resume(file)
    if len(text.strip())<80: raise HTTPException(400,"Very little text was extracted. If this is a scanned PDF, OCR is needed.")
    resume_words=tokens(text); jd_words=tokens(job_description)
    keywords=sorted(jd_words & resume_words); missing=sorted(jd_words-resume_words)
    keyword_score=round(100*len(keywords)/max(1,len(jd_words))) if jd_words else min(100,round(len(resume_words)/2))
    sections={"Contact details":bool(re.search(r"@|\+?\d[\d\s-]{8,}",text)),"Summary / objective":bool(re.search(r"summary|objective|profile",text,re.I)),"Education":bool(re.search(r"education|bachelor|B\. ?Tech|degree|university",text,re.I)),"Experience / internships":bool(re.search(r"experience|internship|employment",text,re.I)),"Projects":bool(re.search(r"projects?",text,re.I)),"Skills":bool(re.search(r"skills|technologies|technical",text,re.I))}
    section_score=round(100*sum(sections.values())/len(sections))
    quantified=bool(re.search(r"\b\d+\s?%|\b\d+\+|\b\d{2,}\b",text))
    length_score=100 if 250<=len(resume_words)<=900 else 75 if 150<=len(resume_words)<=1200 else 50
    score=round(.55*keyword_score+.25*section_score+.10*(100 if quantified else 45)+.10*length_score)
    suggestions=[]
    if jd_words and missing: suggestions.append("Add relevant missing keywords only where they truthfully describe your skills: "+", ".join(missing[:18]))
    for name,ok in sections.items():
        if not ok: suggestions.append("Consider adding a clearly labelled "+name+" section if applicable.")
    if not quantified: suggestions.append("Add truthful measurable outcomes to project or experience bullets where possible.")
    if not suggestions: suggestions.append("Good baseline. Tailor project bullets and keywords to each specific job description.")
    return {"ats_score":score,"score_label":"Estimated resume-readiness score (not a score from a specific ATS vendor)","keyword_match":keyword_score,"section_completeness":section_score,"impact_signals":100 if quantified else 45,"length_signal":length_score,"matched_keywords":keywords[:35],"missing_keywords":missing[:35],"sections":sections,"suggestions":suggestions,"word_count":len(resume_words)}
@app.post("/api/assistant/chat")
async def chat(body:ChatRequest):
    provider=os.getenv("AI_PROVIDER","ollama").lower(); system="You are TalentIQ Copilot, a helpful career assistant. Give practical, honest resume, job-search, skill and interview guidance. Never invent credentials or guarantee hiring outcomes."
    if provider=="ollama":
        try:
            async with httpx.AsyncClient(timeout=90) as client:
                r=await client.post(os.getenv("OLLAMA_BASE_URL","http://localhost:11434")+"/api/chat",json={"model":os.getenv("OLLAMA_MODEL","llama3.2:3b"),"stream":False,"messages":[{"role":"system","content":system},{"role":"user","content":body.message}]}); r.raise_for_status(); data=r.json()
            return {"reply":data.get("message",{}).get("content","Please try again."),"provider":"ollama"}
        except Exception: return {"reply":"Local AI is not connected. Install Ollama, run ollama pull llama3.2:3b, and keep it running. You can still explore the demo dashboard.","provider":"demo"}
    if provider=="openai":
        key=os.getenv("OPENAI_API_KEY")
        if not key: raise HTTPException(503,"OPENAI_API_KEY is not configured")
        async with httpx.AsyncClient(timeout=60) as client:
            r=await client.post("https://api.openai.com/v1/chat/completions",headers={"Authorization":"Bearer "+key},json={"model":os.getenv("OPENAI_MODEL","gpt-4o-mini"),"messages":[{"role":"system","content":system},{"role":"user","content":body.message}]})
            r.raise_for_status(); data=r.json()
        return {"reply":data["choices"][0]["message"]["content"],"provider":"openai"}
    if provider=="gemini":
        key=os.getenv("GEMINI_API_KEY")
        if not key: raise HTTPException(503,"GEMINI_API_KEY is not configured")
        model=os.getenv("GEMINI_MODEL","gemini-2.5-flash"); url=f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
        async with httpx.AsyncClient(timeout=60) as client:
            r=await client.post(url,json={"system_instruction":{"parts":[{"text":system}]},"contents":[{"parts":[{"text":body.message}]}]}); r.raise_for_status(); data=r.json()
        return {"reply":data["candidates"][0]["content"]["parts"][0]["text"],"provider":"gemini"}
    raise HTTPException(400,"Unsupported AI_PROVIDER. Choose ollama or gemini.")
