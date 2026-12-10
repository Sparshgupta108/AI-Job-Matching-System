from main import MatchRequest, rank_jobs


def test_rank_jobs_returns_explainable_ranked_results():
    request = MatchRequest(
        resume_text="Python developer with FastAPI REST API and PostgreSQL experience",
        jobs=[
            {"id": "a", "title": "Python Backend Developer", "description": "Build APIs using Python FastAPI and PostgreSQL", "skills": ["Python", "FastAPI", "PostgreSQL"], "location": "Noida"},
            {"id": "b", "title": "Graphic Designer", "description": "Create brand illustrations and visual systems", "skills": ["Illustrator", "Figma"], "location": "Mumbai"},
        ],
        top_k=2,
        location_preference="Noida",
    )
    result = rank_jobs(request, None)
    assert len(result["results"]) == 2
    assert result["results"][0]["job"]["id"] == "a"
    assert "tfidf_similarity" in result["results"][0]["components"]
    assert "Python" in result["results"][0]["matched_skills"]
    assert result["notice"].startswith("Baseline TF-IDF")


def test_rank_jobs_respects_top_k():
    request = MatchRequest(resume_text="Python backend API developer", jobs=[
        {"title": "Python Engineer", "description": "Python API"},
        {"title": "Python Intern", "description": "Python"},
    ], top_k=1)
    result = rank_jobs(request, None)
    assert len(result["results"]) == 1
