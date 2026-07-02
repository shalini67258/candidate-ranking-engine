# Recruiter-Grade Candidate Ranking Engine

Built for the Data & AI Challenge (Hack2Skill). Ranks candidates against a job
description the way a great recruiter would — not by keyword matching, but by
combining semantic understanding of the role with structured signals a resume
alone won't show you.

## Why not just keyword match?

Keyword filters miss candidates who describe the same skill differently, and
they can't tell a candidate who *shipped* something from one who just listed a
buzzword. This engine scores on five independent signals and blends them:

| Signal | What it captures | Weight |
|---|---|---|
| Semantic fit | TF-IDF/cosine similarity between the full JD and the candidate's complete profile text (career history + skills + descriptions) — catches related/paraphrased skills, not just exact keyword hits | 35% |
| Requirement coverage | Explicit overlap against skills extracted from the JD | 25% |
| Experience signal | Years of experience, with diminishing returns past ~7 years so raw seniority doesn't dominate genuine fit | 15% |
| Behavioral signal | Commit frequency, communication quality (README/PR/docs quality), learning velocity | 15% |
| Platform activity | GitHub repos/stars, hackathon participation, public engagement | 10% |

Every sub-score is kept in the output — nothing is a black box. A recruiter
can see *why* a candidate ranked where they did.

## Run it

```bash
pip install -r requirements.txt
python ranking_engine.py --jd data/job_description.txt --candidates data/candidates.jsonl --out ranked_candidates.xlsx
```

## Project structure

```
.
├── ranking_engine.py      # core scoring + ranking pipeline
├── data/
│   ├── job_description.txt
│   └── candidates.jsonl
├── ranked_candidates.xlsx # output (generated)
├── requirements.txt
└── README.md
```

## Design notes

- **Extensible weighting**: `WEIGHTS` dict at the top of `ranking_engine.py` — tune
  per-role without touching scoring logic.
- **Swappable semantic layer**: `semantic_fit_scores()` uses TF-IDF/cosine similarity
  for a fast, dependency-light baseline that runs fully offline. It's a drop-in
  point to swap for sentence-transformer embeddings or an LLM-based reranker
  (OpenAI/Groq/Gemini) for higher semantic fidelity in production.
- **Explainable output**: `matched_skills` column shows exactly which JD
  requirements each candidate covers.
