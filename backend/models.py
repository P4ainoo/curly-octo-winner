"""
Recommendation model helpers.
Provides: rank_destinations(selected_interests: list[str], db_path: str) -> list[dict]

Scoring approach (simple, explainable):
- activity_score: how many interests match destination activities (normalized to 0-10)
- sustainability_score: normalized 0-10 (already stored 0-10)
- popularity_penalty: normalize popularity (0-10) and penalize heavily visited spots

total_score = 0.65 * activity_score + 0.3 * sustainability_score - 0.2 * popularity_penalty

Return top N destinations with fields: name, description, activities (list), sustainability_score, latitude, longitude, total_score
"""
import sqlite3
import json
from typing import List
import random
from datetime import datetime


def _normalize(value, min_v, max_v):
    if max_v == min_v:
        return 0
    return (value - min_v) / (max_v - min_v) * 10


def rank_destinations(selected_interests: List[str], db_path: str, top_n: int = 5):
    """
    Rank destinations by matching interests and sustainability. Returns top_n list of dicts.
    selected_interests: list of lowercase strings like ['cooking', 'diving']
    db_path: path to sqlite database file
    """
    selected = [s.strip().lower() for s in selected_interests]

    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    cur.execute("SELECT id, name, description, activities, sustainability_score, latitude, longitude, popularity FROM destinations")
    rows = cur.fetchall()

    dests = []
    pops = [r[7] if r[7] is not None else 5 for r in rows]
    min_pop, max_pop = (min(pops), max(pops)) if pops else (0, 1)

    for r in rows:
        id_, name, desc, activities_json, sus_score, lat, lon, popularity = r
        try:
            activities = json.loads(activities_json)
        except Exception:
            # fallback if stored as comma-separated
            activities = [a.strip() for a in (activities_json or "").split(",") if a.strip()]

        activities_lower = [a.lower() for a in activities]

        # activity match score: proportion of selected interests that appear in activities
        if selected:
            matches = sum(1 for s in selected if s in activities_lower)
            activity_score = matches / max(len(selected), 1) * 10
        else:
            activity_score = 0

        # sustainability_score expected 0-10 already; clamp
        try:
            sus = float(sus_score) if sus_score is not None else 5.0
        except Exception:
            sus = 5.0
        sus = max(0.0, min(10.0, sus))

        # popularity penalty: normalize popularity to 0-10
        pop = popularity if popularity is not None else (min_pop + max_pop) / 2
        pop_norm = _normalize(pop, min_pop, max_pop)

        # compute total score: weights chosen for explainability
        total_score = 0.65 * activity_score + 0.3 * sus - 0.2 * pop_norm

        dests.append(
            {
                "id": id_,
                "name": name,
                "description": desc,
                "activities": activities,
                "sustainability_score": sus,
                "latitude": lat,
                "longitude": lon,
                "popularity": pop,
                "total_score": total_score,
            }
        )

    conn.close()

    # sort by total_score desc
    dests_sorted = sorted(dests, key=lambda d: d["total_score"], reverse=True)

    # return top_n
    return dests_sorted[:top_n]


def explain_rankings(selected_interests: List[str], db_path: str, top_n: int = 10):
    """
    Return the top_n destinations with an explainable breakdown of scoring components.
    Each item includes a `scores` dict with activity_score, sustainability_score, popularity_norm and total_score.
    """
    selected = [s.strip().lower() for s in selected_interests]

    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    cur.execute("SELECT id, name, description, activities, sustainability_score, latitude, longitude, popularity FROM destinations")
    rows = cur.fetchall()

    dests = []
    pops = [r[7] if r[7] is not None else 5 for r in rows]
    min_pop, max_pop = (min(pops), max(pops)) if pops else (0, 1)

    for r in rows:
        id_, name, desc, activities_json, sus_score, lat, lon, popularity = r
        try:
            activities = json.loads(activities_json)
        except Exception:
            activities = [a.strip() for a in (activities_json or "").split(",") if a.strip()]

        activities_lower = [a.lower() for a in activities]

        # activity match score: proportion of selected interests that appear in activities
        if selected:
            matches = sum(1 for s in selected if s in activities_lower)
            activity_score = matches / max(len(selected), 1) * 10
        else:
            activity_score = 0

        try:
            sus = float(sus_score) if sus_score is not None else 5.0
        except Exception:
            sus = 5.0
        sus = max(0.0, min(10.0, sus))

        pop = popularity if popularity is not None else (min_pop + max_pop) / 2
        pop_norm = _normalize(pop, min_pop, max_pop)

        total_score = 0.65 * activity_score + 0.3 * sus - 0.2 * pop_norm

        dests.append(
            {
                "id": id_,
                "name": name,
                "description": desc,
                "activities": activities,
                "sustainability_score": sus,
                "latitude": lat,
                "longitude": lon,
                "popularity": pop,
                "scores": {
                    "activity_score": round(activity_score, 3),
                    "sustainability_score": round(sus, 3),
                    "popularity_norm": round(pop_norm, 3),
                    "total_score": round(total_score, 3),
                },
                # human readable explanation
                "explanation": (
                    f"Matches activities: {round(activity_score,1)}/10; "
                    f"Sustainability: {round(sus,1)}/10; "
                    f"Popularity penalty: {round(pop_norm,2)} → total {round(total_score,2)}"
                ),
            }
        )

    conn.close()

    dests_sorted = sorted(dests, key=lambda d: d["scores"]["total_score"], reverse=True)
    return dests_sorted[:top_n]


def predict_overcrowding(destination_id: int, db_path: str) -> float:
    """
    Very simple overcrowding predictor: uses destination popularity and a time decay/randomness to produce a 0-1 overcrowding probability.
    """
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    cur.execute("SELECT popularity FROM destinations WHERE id=?", (destination_id,))
    row = cur.fetchone()
    conn.close()
    pop = row[0] if row else 5
    # normalize approx 0.0-1.0
    prob = min(1.0, max(0.0, (pop / 10.0) * (0.6 + random.random() * 0.6)))
    return round(prob, 3)


def suggest_alternatives(destination_id: int, db_path: str, max_alts: int = 2):
    """
    Suggest similar destinations by matching activities and sustainability score proximity.
    Returns a list of alternative destination dicts.
    """
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    cur.execute("SELECT activities, sustainability_score FROM destinations WHERE id=?", (destination_id,))
    row = cur.fetchone()
    if not row:
        conn.close()
        return []
    try:
        activities = json.loads(row[0])
    except Exception:
        activities = [a.strip() for a in (row[0] or "").split(",") if a.strip()]
    sus = float(row[1]) if row[1] is not None else 5.0

    # find other destinations sharing at least one activity and within ±1.5 sustainability score
    cur.execute("SELECT id, name, description, activities, sustainability_score, latitude, longitude FROM destinations WHERE id<>?", (destination_id,))
    rows = cur.fetchall()
    candidates = []
    for r in rows:
        cid, name, desc, acts_json, csus, lat, lon = r
        try:
            acts = json.loads(acts_json)
        except Exception:
            acts = [a.strip() for a in (acts_json or "").split(",") if a.strip()]
        shared = len(set(a.lower() for a in acts) & set(a.lower() for a in activities))
        if shared > 0 and abs((csus or 5.0) - sus) <= 1.5:
            candidates.append({
                "id": cid,
                "name": name,
                "description": desc,
                "activities": acts,
                "sustainability_score": csus,
                "latitude": lat,
                "longitude": lon,
            })

    conn.close()
    # return up to max_alts
    random.shuffle(candidates)
    return candidates[:max_alts]


def generate_learning_path(user_interests: List[str], past_trip_ids: List[int], db_path: str, length: int = 4, mood: str = None):
    """
    Produce an ordered sequence of destinations (3-5) optimized for progressive skill building and sustainability.
    This is a heuristic approach: we pick destinations that cover the requested interests in increasing difficulty and avoid high-popularity places.
    """
    # basic gather
    selected = [s.strip().lower() for s in (user_interests or [])]
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    cur.execute("SELECT id, name, description, activities, sustainability_score, popularity, latitude, longitude FROM destinations")
    rows = cur.fetchall()

    # score candidates: prefer sustainability and activity match; penalize popularity and past visits
    candidates = []
    for r in rows:
        did, name, desc, acts_json, sus, pop, lat, lon = r
        try:
            acts = json.loads(acts_json)
        except Exception:
            acts = [a.strip() for a in (acts_json or "").split(",") if a.strip()]
        acts_lower = [a.lower() for a in acts]
        match_count = sum(1 for s in selected if s in acts_lower)
        match_score = match_count / max(1, len(selected)) if selected else 0
        sus = float(sus) if sus is not None else 5.0
        pop = pop if pop is not None else 5
        past_penalty = 0.5 if did in (past_trip_ids or []) else 0.0

        # mood adjustments
        mood_bonus = 0.0
        if mood == 'adventurous' and 'diving' in acts_lower or 'hiking' in acts_lower:
            mood_bonus = 0.15
        if mood == 'relaxed' and ('cooking' in acts_lower or 'wellness' in acts_lower):
            mood_bonus = 0.15
        if mood == 'social' and ('languages' in acts_lower or 'cultural' in acts_lower):
            mood_bonus = 0.15

        score = 0.6 * match_score + 0.35 * (sus / 10.0) - 0.25 * (pop / 10.0) - past_penalty + mood_bonus
        candidates.append((score, {
            "id": did,
            "name": name,
            "description": desc,
            "activities": acts,
            "sustainability_score": sus,
            "latitude": lat,
            "longitude": lon,
        }))

    conn.close()

    # sort by score descending
    candidates_sorted = [c for _, c in sorted(candidates, key=lambda x: x[0], reverse=True)]

    # pick top `length`, but ensure diversity across activities
    path = []
    seen_activities = set()
    for cand in candidates_sorted:
        if len(path) >= length:
            break
        acts_lower = [a.lower() for a in cand['activities']]
        if not seen_activities.intersection(acts_lower):
            path.append(cand)
            seen_activities.update(acts_lower)

    # if still short, fill with best remaining
    if len(path) < length:
        for cand in candidates_sorted:
            if cand not in path:
                path.append(cand)
            if len(path) >= length:
                break

    # attach order and predicted overcrowding and small learning hint
    for idx, p in enumerate(path, start=1):
        p['order'] = idx
        p['predicted_overcrowding'] = predict_overcrowding(p['id'], db_path)
        p['learning_tip'] = f"Start with basic workshops in {p['name']} and practice 1 hour daily to build skills."

    return path


def award_badge_to_user(user_id: int, badge_name: str, db_path: str):
    """
    Award a badge by name to a user (create badge if missing). Returns badge id.
    """
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    cur.execute("SELECT id FROM badges WHERE name=?", (badge_name,))
    r = cur.fetchone()
    if r:
        badge_id = r[0]
    else:
        cur.execute("INSERT INTO badges (name, description, icon_url) VALUES (?,?,?)", (badge_name, '', ''))
        badge_id = cur.lastrowid

    cur.execute("INSERT INTO badges_earned (user_id, badge_id, date_earned) VALUES (?,?,?)", (user_id, badge_id, datetime.utcnow().isoformat()))
    conn.commit()
    conn.close()
    return badge_id


def get_badges_for_user(user_id: int, db_path: str):
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    cur.execute(
        "SELECT b.id, b.name, b.description, b.icon_url, be.date_earned FROM badges_earned be JOIN badges b ON be.badge_id=b.id WHERE be.user_id=?",
        (user_id,),
    )
    rows = cur.fetchall()
    conn.close()
    return [{"id": r[0], "name": r[1], "description": r[2], "icon_url": r[3], "date_earned": r[4]} for r in rows]


def get_leaderboard(db_path: str, limit: int = 10):
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    cur.execute(
        "SELECT u.id, u.name, u.avatar_url, COALESCE(SUM(t.sustainable),0) as sustainable_trips, COUNT(be.id) as badges_count FROM users u LEFT JOIN trips t ON u.id=t.user_id LEFT JOIN badges_earned be ON u.id=be.user_id GROUP BY u.id ORDER BY badges_count DESC, sustainable_trips DESC LIMIT ?",
        (limit,),
    )
    rows = cur.fetchall()
    conn.close()
    result = []
    for r in rows:
        result.append({"id": r[0], "name": r[1], "avatar_url": r[2], "sustainable_trips": r[3], "badges_count": r[4]})
    return result


if __name__ == "__main__":
    # quick local test scaffold (won't run in production)
    import os
    db = os.path.join(os.path.dirname(__file__), "data", "destinations.db")
    print(rank_destinations(["cooking", "diving"], db))
