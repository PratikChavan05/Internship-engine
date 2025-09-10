from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from typing import List
from .schemas import CandidateInput, InternshipOut
from .data_loader import load_internships
from .recommender import Recommender

app = FastAPI(title="PM Internship Recommendation API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

INTERNSHIPS = load_internships()
RECO = Recommender(INTERNSHIPS)

@app.get("/health")
def health():
    return {"ok": True}

@app.get("/internships", response_model=List[InternshipOut])
def get_internships():
    # Return the first 20 for demo purposes
    out = []
    for it in INTERNSHIPS[:20]:
        out.append({
            "id": it["id"],
            "title": it["title"],
            "company": it["company"],
            "location": it["location"],
            "sector": it["sector"],
            "skills": it["skills"],
            "match_score": 0.0,
            "apply_url": it["apply_url"],
        })
    return out

@app.post("/recommendations", response_model=List[InternshipOut])
def get_recommendations(payload: CandidateInput):
    return RECO.recommend(
        education=payload.education or "",
        skills=payload.skills or [],
        sector_interests=payload.sector_interests or [],
        location=payload.location or "",
        top_n=payload.top_n or 5,
    )
