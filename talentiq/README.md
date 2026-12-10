# TalentIQ — AI Career Intelligence Platform

This scaffold adds a modern React dashboard with Redux Toolkit state, Framer Motion interactions, and a Python FastAPI assistant endpoint.

## Stack
React, Vite, Tailwind-ready CSS, Redux Toolkit, Framer Motion, Lucide React, Recharts, FastAPI, Pydantic and HTTPX.

## Run the backend
From talentiq/backend, create and activate a Python virtual environment, then install requirements.txt. Copy .env.example to .env and run: uvicorn main:app --reload --port 8000

## Optional local AI at no API cost
Install Ollama and run: ollama pull llama3.2:3b. Keep Ollama running and set AI_PROVIDER=ollama in backend/.env. Local inference uses your own computer resources.

## Frontend
From talentiq/frontend run npm install then npm run dev. Open http://localhost:5173.

## Cloud AI option
Gemini API offers a limited free tier subject to model, quota and policy conditions. Add your own GEMINI_API_KEY and set AI_PROVIDER=gemini. Do not commit API keys.

OpenAI/ChatGPT API can be added as an optional provider, but API billing is separate from a ChatGPT subscription. The default local setup does not require a paid API key.

## Current status
The dashboard currently uses sample job/profile data. The assistant can call Ollama or Gemini. Resume parsing, persistent MongoDB records, real semantic matching, recruiter workflows, RAG and interview evaluation are planned next. Match scores must be treated as relevance signals, not hiring probabilities or sole hiring criteria.
