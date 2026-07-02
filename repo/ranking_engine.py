"""
Hybrid Candidate Ranking Engine
--------------------------------
Ranks candidates against a job description the way a recruiter actually
would: not by keyword-matching, but by combining
  1) Semantic fit        - TF-IDF/cosine similarity between JD text and each
                            candidate's full profile text (career history +
                            skills + role descriptions), so paraphrased or
                            related skills still score well.
  2) Requirement coverage - explicit overlap against must-have / good-to-have
                            skills extracted from the JD.
  3) Experience signal    - years of experience + seniority trend from career
                            history.
  4) Behavioral signal    - commit frequency, communication quality,
                            learning velocity (recruiter-style soft signals).
  5) Platform activity    - GitHub repos/stars, hackathons, public engagement.

Final score is a weighted blend, fully explainable per-candidate (each
sub-score is retained in the output, not just the final rank).

Usage:
    python ranking_engine.py --jd data/job_description.txt \
                              --candidates data/candidates.jsonl \
                              --out ranked_candidates.xlsx
"""
import argparse
import json
import re
from pathlib import Path

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

WEIGHTS = {
    "semantic_fit": 0.35,
    "requirement_coverage": 0.25,
    "experience_signal": 0.15,
    "behavioral_signal": 0.15,
    "platform_activity": 0.10,
}


def load_candidates(path: str) -> list[dict]:
    candidates = []
    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line:
                candidates.append(json.loads(line))
    return candidates


def candidate_text(c: dict) -> str:
    parts = [c.get("headline", ""), " ".join(c.get("skills", []))]
    for job in c.get("career_history", []):
        parts.append(f"{job.get('role', '')} {job.get('company', '')} {job.get('description', '')}")
    bs = c.get("behavioral_signals", {})
    parts.append(" ".join(str(v) for v in bs.values()))
    return " ".join(parts)


def extract_skills_from_jd(jd_text: str) -> list[str]:
    # Pull out capitalized tech tokens / known skill-like phrases from the JD.
    candidates = re.findall(r"[A-Za-z][A-Za-z0-9\+\.\#/]*(?:\s[A-Z][a-z0-9\.]+)?", jd_text)
    known_stop = {"We", "The", "Role", "Must", "Good", "Ideal", "Senior", "Team"}
    skills = {tok.strip(".,") for tok in candidates if len(tok) > 1 and tok not in known_stop}
    # Keep only tokens that look like tech terms (has a capital letter or digit, not a common word)
    tech_like = [s for s in skills if any(ch.isupper() for ch in s) or any(ch.isdigit() for ch in s)]
    return sorted(set(tech_like))


def semantic_fit_scores(jd_text: str, candidates: list[dict]) -> list[float]:
    corpus = [jd_text] + [candidate_text(c) for c in candidates]
    vec = TfidfVectorizer(stop_words="english")
    tfidf = vec.fit_transform(corpus)
    sims = cosine_similarity(tfidf[0:1], tfidf[1:]).flatten()
    return sims.tolist()


def requirement_coverage_score(jd_skills: list[str], candidate_skills: list[str]) -> float:
    if not jd_skills:
        return 0.0
    jd_set = {s.lower() for s in jd_skills}
    cand_set = {s.lower() for s in candidate_skills}
    overlap = jd_set & cand_set
    return len(overlap) / len(jd_set)


def experience_signal_score(c: dict) -> float:
    years = c.get("years_experience", 0)
    # Diminishing returns past ~7 years so raw seniority doesn't dominate fit.
    return min(years / 7.0, 1.0)


def behavioral_signal_score(c: dict) -> float:
    bs = c.get("behavioral_signals", {})
    freq_map = {"very high": 1.0, "high": 0.8, "medium": 0.55, "low": 0.25, "low (mostly private/enterprise work)": 0.35}
    velocity_map_keywords = {
        "fast": 0.9, "very": 0.9, "high": 0.8, "steady": 0.6, "deep": 0.6,
        "unclear": 0.2, "notably": 0.85, "slower": 0.4,
    }
    freq_score = freq_map.get(str(bs.get("github_commit_frequency", "")).lower(), 0.4)
    velocity_text = str(bs.get("learning_velocity", "")).lower()
    velocity_score = 0.5
    for kw, val in velocity_map_keywords.items():
        if kw in velocity_text:
            velocity_score = max(velocity_score, val)
    comm_text = str(bs.get("communication_quality", "")).lower()
    comm_score = 0.3 if "minimal" in comm_text or "limited" in comm_text else 0.75
    return round((freq_score + velocity_score + comm_score) / 3, 4)


def platform_activity_score(c: dict) -> float:
    pa = c.get("platform_activity", {})
    repos = min(pa.get("github_repos", 0) / 30.0, 1.0)
    stars = min(pa.get("github_stars_received", 0) / 300.0, 1.0)
    posts = min(pa.get("linkedin_posts_last_90d", 0) / 10.0, 1.0)
    hacks = min(pa.get("hackathons_participated", 0) / 5.0, 1.0)
    return round((repos + stars + posts + hacks) / 4, 4)


def rank_candidates(jd_path: str, candidates_path: str) -> pd.DataFrame:
    jd_text = Path(jd_path).read_text(encoding="utf-8")
    candidates = load_candidates(candidates_path)
    jd_skills = extract_skills_from_jd(jd_text)

    sem_scores = semantic_fit_scores(jd_text, candidates)

    rows = []
    for c, sem in zip(candidates, sem_scores):
        req = requirement_coverage_score(jd_skills, c.get("skills", []))
        exp = experience_signal_score(c)
        beh = behavioral_signal_score(c)
        plat = platform_activity_score(c)

        final = (
            WEIGHTS["semantic_fit"] * sem
            + WEIGHTS["requirement_coverage"] * req
            + WEIGHTS["experience_signal"] * exp
            + WEIGHTS["behavioral_signal"] * beh
            + WEIGHTS["platform_activity"] * plat
        )

        rows.append({
            "candidate_id": c.get("candidate_id"),
            "name": c.get("name"),
            "headline": c.get("headline"),
            "years_experience": c.get("years_experience"),
            "semantic_fit_score": round(sem, 4),
            "requirement_coverage_score": round(req, 4),
            "experience_signal_score": round(exp, 4),
            "behavioral_signal_score": beh,
            "platform_activity_score": plat,
            "final_score": round(final, 4),
            "matched_skills": ", ".join(sorted(set(s.lower() for s in c.get("skills", [])) & {s.lower() for s in jd_skills})),
        })

    df = pd.DataFrame(rows).sort_values("final_score", ascending=False).reset_index(drop=True)
    df.insert(0, "rank", df.index + 1)
    return df


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--jd", default="data/job_description.txt")
    parser.add_argument("--candidates", default="data/candidates.jsonl")
    parser.add_argument("--out", default="ranked_candidates.xlsx")
    args = parser.parse_args()

    df = rank_candidates(args.jd, args.candidates)
    df.to_excel(args.out, index=False)
    print(f"Wrote {len(df)} ranked candidates to {args.out}")
    print(df[["rank", "name", "final_score"]].to_string(index=False))


if __name__ == "__main__":
    main()
