import os
import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel,Field
from dotenv import load_dotenv
load_dotenv()
app=FastAPI(title="TalentIQ API",version="1.0.0")
app.add_middleware(CORSMiddleware,allow_origins=os.getenv("CORS_ORIGINS","http://localhost:5173").split(","),allow_credentials=True,allow_methods=["*"],allow_headers=["*"])
class ChatRequest(BaseModel):
    message:str=Field(min_length=1,max_length=4000)
@app.get("/health")
async def health(): return {"status":"ok","service":"TalentIQ API"}
@app.post("/api/assistant/chat")
async def chat(body:ChatRequest):
    provider=os.getenv("AI_PROVIDER","ollama").lower()
    system="You are TalentIQ Copilot, a helpful career assistant. Give practical, honest resume, job-search, skill and interview guidance. Never invent credentials or guarantee hiring outcomes."
    if provider=="ollama":
        try:
            async with httpx.AsyncClient(timeout=90) as client:
                r=await client.post(os.getenv("OLLAMA_BASE_URL","http://localhost:11434")+"/api/chat",json={"model":os.getenv("OLLAMA_MODEL","llama3.2:3b"),"stream":False,"messages":[{"role":"system","content":system},{"role":"user","content":body.message}]})
                r.raise_for_status(); data=r.json()
            return {"reply":data.get("message",{}).get("content","Please try again."),"provider":"ollama"}
        except Exception:
            return {"reply":"Local AI is not connected. Install Ollama, run ollama pull llama3.2:3b, and keep it running. You can still explore the demo dashboard.","provider":"demo"}
    if provider=="gemini":
        key=os.getenv("GEMINI_API_KEY")
        if not key: raise HTTPException(503,"GEMINI_API_KEY is not configured")
        model=os.getenv("GEMINI_MODEL","gemini-2.5-flash")
        url=f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
        async with httpx.AsyncClient(timeout=60) as client:
            r=await client.post(url,json={"system_instruction":{"parts":[{"text":system}]},"contents":[{"parts":[{"text":body.message}]}]})
            r.raise_for_status(); data=r.json()
        return {"reply":data["candidates"][0]["content"]["parts"][0]["text"],"provider":"gemini"}
    raise HTTPException(400,"Unsupported AI_PROVIDER. Choose ollama or gemini.")
