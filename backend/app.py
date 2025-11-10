"""
Flask backend exposing /recommend endpoint.

Run:
  python -m venv .venv
  .\.venv\Scripts\activate
  pip install -r requirements.txt
  python db_init.py  # create database
  python app.py

Endpoint: POST /recommend
  body: { "interests": ["cooking","diving"] }
  returns: JSON list of top 5 destinations

"""
from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from pathlib import Path
import models
import sqlite3
from datetime import datetime

BASE_DIR = Path(__file__).parent
DB_PATH = BASE_DIR / "data" / "destinations.db"

app = Flask(__name__)
CORS(app)


@app.route("/recommend", methods=["POST"])
def recommend():
    data = request.get_json(silent=True) or {}
    interests = data.get("interests", [])
    mood = data.get("mood")
    if not isinstance(interests, list):
        return jsonify({"error": "interests must be a list"}), 400

    if not DB_PATH.exists():
        return jsonify({"error": "database not found; run db_init.py"}), 500

    try:
        # include mood in learning-path later
        results = models.rank_destinations(interests, str(DB_PATH), top_n=5)
        # simplify payload
        out = []
        for r in results:
            alts = models.suggest_alternatives(r['id'], str(DB_PATH))
            out.append(
                {
                    "name": r["name"],
                    "description": r["description"],
                    "activities": r["activities"],
                    "sustainability_score": r["sustainability_score"],
                    "latitude": r["latitude"],
                    "longitude": r["longitude"],
                    "alternatives": alts,
                }
            )
        # also generate a learning path
        learning_path = models.generate_learning_path(interests, [], str(DB_PATH), length=4, mood=mood)
        return jsonify({"recommendations": out, "learning_path": learning_path})
    except Exception as e:
        return jsonify({"error": str(e)}), 500



@app.route("/explain", methods=["POST"])
def explain():
    """Return explainable breakdowns for top destinations given interests.
    Request body: { "interests": [..], "top_n": 10 }
    """
    data = request.get_json(silent=True) or {}
    interests = data.get("interests", [])
    top_n = int(data.get("top_n", 10))
    if not isinstance(interests, list):
        return jsonify({"error": "interests must be a list"}), 400

    if not DB_PATH.exists():
        return jsonify({"error": "database not found; run db_init.py"}), 500

    try:
        explained = models.explain_rankings(interests, str(DB_PATH), top_n=top_n)
        # return as-is (fields already JSON-serializable)
        return jsonify({"explanations": explained})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/badges', methods=['GET', 'POST'])
def badges():
    # GET: list badges earned for a user_id query param
    if request.method == 'GET':
        user_id = int(request.args.get('user_id', 1))
        try:
            badges = models.get_badges_for_user(user_id, str(DB_PATH))
            return jsonify({'badges': badges})
        except Exception as e:
            return jsonify({'error': str(e)}), 500

    # POST: award a badge to a user
    data = request.get_json(silent=True) or {}
    user_id = int(data.get('user_id', 1))
    badge_name = data.get('badge_name')
    if not badge_name:
        return jsonify({'error': 'badge_name required'}), 400
    try:
        bid = models.award_badge_to_user(user_id, badge_name, str(DB_PATH))
        return jsonify({'badge_id': bid})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/chat', methods=['POST'])
def chat():
    data = request.get_json(silent=True) or {}
    q = data.get('q', '')
    # Simple local AI-like answer: route to recommend+learning path
    interests = data.get('interests', [])
    mood = data.get('mood')
    try:
        rec = models.rank_destinations(interests, str(DB_PATH), top_n=3)
        path = models.generate_learning_path(interests, [], str(DB_PATH), length=3, mood=mood)
        reply = {
            'answer': f"I suggest these places: {', '.join([r['name'] for r in rec])}. Here's a short learning path:",
            'recommendations': rec,
            'learning_path': path,
        }
        return jsonify(reply)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/community', methods=['GET', 'POST'])
def community():
    if request.method == 'GET':
        # return latest 25 posts
        conn = sqlite3.connect(str(DB_PATH))
        cur = conn.cursor()
        cur.execute("SELECT id, title, text, destination, image_url, created_at FROM community_posts ORDER BY created_at DESC LIMIT 25")
        rows = cur.fetchall()
        conn.close()
        posts = [{'id': r[0], 'title': r[1], 'text': r[2], 'destination': r[3], 'image_url': r[4], 'created_at': r[5]} for r in rows]
        return jsonify({'posts': posts})

    data = request.get_json(silent=True) or {}
    title = data.get('title')
    text = data.get('text')
    destination = data.get('destination')
    image_url = data.get('image_url', '')
    if not title or not text:
        return jsonify({'error': 'title and text required'}), 400
    try:
        conn = sqlite3.connect(str(DB_PATH))
        cur = conn.cursor()
        cur.execute("INSERT INTO community_posts (title, text, destination, image_url, created_at) VALUES (?,?,?,?,datetime('now'))", (title, text, destination, image_url))
        conn.commit()
        conn.close()
        return jsonify({'ok': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/leaderboard', methods=['GET'])
def leaderboard():
    try:
        board = models.get_leaderboard(str(DB_PATH), limit=10)
        return jsonify({'leaderboard': board})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/auth/register', methods=['POST'])
def auth_register():
    data = request.get_json(silent=True) or {}
    name = data.get('name')
    avatar_url = data.get('avatar_url', '')
    if not name:
        return jsonify({'error': 'name required'}), 400
    try:
        conn = sqlite3.connect(str(DB_PATH))
        cur = conn.cursor()
        cur.execute('INSERT INTO users (name, avatar_url) VALUES (?,?)', (name, avatar_url))
        uid = cur.lastrowid
        conn.commit()
        conn.close()
        return jsonify({'user': {'id': uid, 'name': name, 'avatar_url': avatar_url}})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/auth/login', methods=['POST'])
def auth_login():
    data = request.get_json(silent=True) or {}
    name = data.get('name')
    if not name:
        return jsonify({'error': 'name required'}), 400
    try:
        conn = sqlite3.connect(str(DB_PATH))
        cur = conn.cursor()
        cur.execute('SELECT id, name, avatar_url FROM users WHERE name = ?', (name,))
        row = cur.fetchone()
        if row:
            user = {'id': row[0], 'name': row[1], 'avatar_url': row[2]}
            conn.close()
            return jsonify({'user': user})
        # create new user automatically
        cur.execute('INSERT INTO users (name, avatar_url) VALUES (?,?)', (name, ''))
        uid = cur.lastrowid
        conn.commit()
        conn.close()
        return jsonify({'user': {'id': uid, 'name': name, 'avatar_url': ''}})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/auth/user', methods=['GET'])
def auth_user():
    user_id = request.args.get('user_id')
    if not user_id:
        return jsonify({'error': 'user_id required'}), 400
    try:
        conn = sqlite3.connect(str(DB_PATH))
        cur = conn.cursor()
        cur.execute('SELECT id, name, avatar_url FROM users WHERE id = ?', (int(user_id),))
        row = cur.fetchone()
        conn.close()
        if not row:
            return jsonify({'error': 'not found'}), 404
        return jsonify({'user': {'id': row[0], 'name': row[1], 'avatar_url': row[2]}})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
