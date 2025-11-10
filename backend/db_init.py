"""
Database initialization script.
Create the SQLite database and populate it with sample destinations.
Run: python db_init.py
"""
import sqlite3
import json
from pathlib import Path

DB_PATH = Path(__file__).parent / "data" / "destinations.db"
DB_PATH.parent.mkdir(parents=True, exist_ok=True)

SAMPLE_DESTINATIONS = [
    {
        "name": "Marrakech, Morocco",
        "description": "Vibrant markets, cooking workshops, rich cultural heritage.",
        "image": "https://source.unsplash.com/800x600/?Marrakech,Morocco",
        "activities": ["cooking", "photography", "languages"],
        "sustainability_score": 7.5,
        "latitude": 31.6295,
        "longitude": -7.9811,
        "popularity": 8,
    },
    {
        "name": "Bali, Indonesia",
        "description": "Beaches, diving, yoga, and cultural experiences.",
        "image": "https://source.unsplash.com/800x600/?Bali,Indonesia",
        "activities": ["diving", "photography", "cooking"],
        "sustainability_score": 6.0,
        "latitude": -8.3405,
        "longitude": 115.0920,
        "popularity": 9,
    },
    {
        "name": "Kyoto, Japan",
        "description": "Historic temples, language immersion, traditional cuisine.",
        "image": "https://source.unsplash.com/800x600/?Kyoto,Japan",
        "activities": ["languages", "cooking", "photography"],
        "sustainability_score": 8.8,
        "latitude": 35.0116,
        "longitude": 135.7681,
        "popularity": 7,
    },
    {
        "name": "Reykjavik, Iceland",
        "description": "Wild landscapes, sustainable tourism initiatives, photography.",
        "image": "https://source.unsplash.com/800x600/?Reykjavik,Iceland",
        "activities": ["photography", "languages"],
        "sustainability_score": 9.2,
        "latitude": 64.1466,
        "longitude": -21.9426,
        "popularity": 5,
    },
    {
        "name": "Cusco, Peru",
        "description": "Gateway to Machu Picchu, local community projects, culture.",
        "image": "https://source.unsplash.com/800x600/?Cusco,Peru",
        "activities": ["photography", "languages", "cooking"],
        "sustainability_score": 7.0,
        "latitude": -13.5319,
        "longitude": -71.9675,
        "popularity": 7,
    },
    {
        "name": "Lima, Peru",
        "description": "Culinary capital with cooking classes and coastal experiences.",
        "image": "https://source.unsplash.com/800x600/?Lima,Peru",
        "activities": ["cooking", "photography"],
        "sustainability_score": 6.5,
        "latitude": -12.0464,
        "longitude": -77.0428,
        "popularity": 6,
    },
    {
        "name": "Palau, Micronesia",
        "description": "World-class diving, marine conservation focus.",
        "image": "https://source.unsplash.com/800x600/?Palau,Micronesia",
        "activities": ["diving", "photography"],
        "sustainability_score": 9.5,
        "latitude": 7.5150,
        "longitude": 134.5825,
        "popularity": 4,
    },
    {
        "name": "Tuscany, Italy",
        "description": "Cooking, wine, slow travel and countryside stays.",
        "image": "https://source.unsplash.com/800x600/?Tuscany,Italy",
        "activities": ["cooking", "photography"],
        "sustainability_score": 8.0,
        "latitude": 43.7711,
        "longitude": 11.2486,
        "popularity": 8,
    },
    {
        "name": "Zanzibar, Tanzania",
        "description": "Beaches, local culture, diving and community-based tourism.",
        "image": "https://source.unsplash.com/800x600/?Zanzibar,Tanzania",
        "activities": ["diving", "languages", "photography"],
        "sustainability_score": 7.2,
        "latitude": -6.1659,
        "longitude": 39.2026,
        "popularity": 6,
    },
    {
        "name": "Lisbon, Portugal",
        "description": "Coastal city with a strong sustainability push and language schools.",
        "image": "https://source.unsplash.com/800x600/?Lisbon,Portugal",
        "activities": ["languages", "photography", "cooking"],
        "sustainability_score": 8.3,
        "latitude": 38.7223,
        "longitude": -9.1393,
        "popularity": 7,
    },
    {
        "name": "Palermo, Italy",
        "description": "Rich culinary traditions, smaller crowds than larger cities.",
        "image": "https://source.unsplash.com/800x600/?Palermo,Italy",
        "activities": ["cooking", "photography"],
        "sustainability_score": 6.8,
        "latitude": 38.1157,
        "longitude": 13.3615,
        "popularity": 5,
    },
    {
        "name": "Great Barrier Reef, Australia",
        "description": "Diving hotspot undergoing conservation efforts.",
        "image": "https://source.unsplash.com/800x600/?Great Barrier Reef,Australia",
        "activities": ["diving", "photography"],
        "sustainability_score": 7.9,
        "latitude": -18.2871,
        "longitude": 147.6992,
        "popularity": 9,
    }
]


def create_schema(conn: sqlite3.Connection):
    cur = conn.cursor()
    cur.execute(
        """
    CREATE TABLE IF NOT EXISTS destinations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        image_url TEXT,
        activities TEXT,
        sustainability_score REAL,
        latitude REAL,
        longitude REAL,
        popularity INTEGER
    )
    """
    )
    # users table (simple placeholder)
    cur.execute(
        """
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        avatar_url TEXT
    )
    """
    )

    # badges table
    cur.execute(
        """
    CREATE TABLE IF NOT EXISTS badges (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        icon_url TEXT
    )
    """
    )

    # badges earned by users
    cur.execute(
        """
    CREATE TABLE IF NOT EXISTS badges_earned (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        badge_id INTEGER,
        date_earned TEXT,
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(badge_id) REFERENCES badges(id)
    )
    """
    )

    # community posts
    cur.execute(
        """
    CREATE TABLE IF NOT EXISTS community_posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        text TEXT,
        destination TEXT,
        image_url TEXT,
        created_at TEXT
    )
    """
    )

    # trips table for leaderboard
    cur.execute(
        """
    CREATE TABLE IF NOT EXISTS trips (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        destination_id INTEGER,
        sustainable INTEGER DEFAULT 0,
        completed_at TEXT,
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(destination_id) REFERENCES destinations(id)
    )
    """
    )
    conn.commit()


def populate(conn: sqlite3.Connection):
    cur = conn.cursor()
    cur.execute("DELETE FROM destinations")
    cur.execute("DELETE FROM users")
    cur.execute("DELETE FROM badges")
    cur.execute("DELETE FROM badges_earned")
    cur.execute("DELETE FROM community_posts")
    cur.execute("DELETE FROM trips")
    for d in SAMPLE_DESTINATIONS:
        cur.execute(
            "INSERT INTO destinations (name, description, image_url, activities, sustainability_score, latitude, longitude, popularity) VALUES (?,?,?,?,?,?,?,?)",
            (
                d["name"],
                d["description"],
                d.get("image", ""),
                json.dumps(d["activities"]),
                d["sustainability_score"],
                d["latitude"],
                d["longitude"],
                d.get("popularity", 5),
            ),
        )
    conn.commit()

    # seed a couple of users
    cur.execute("INSERT INTO users (name, avatar_url) VALUES (?,?)", ("Alice", "https://i.pravatar.cc/80?u=alice"))
    cur.execute("INSERT INTO users (name, avatar_url) VALUES (?,?)", ("Bob", "https://i.pravatar.cc/80?u=bob"))
    conn.commit()

    # seed some badges
    badges = [
        ("Sustainable Traveler", "Completed a trip with high sustainability score", "https://via.placeholder.com/48?text=S"),
        ("Skill Seeker", "Completed a learning path", "https://via.placeholder.com/48?text=L"),
        ("Community Helper", "Posted helpful community content", "https://via.placeholder.com/48?text=C"),
    ]
    for b in badges:
        cur.execute("INSERT INTO badges (name, description, icon_url) VALUES (?,?,?)", b)
    conn.commit()

    # seed community posts
    cur.execute(
        "INSERT INTO community_posts (title, text, destination, image_url, created_at) VALUES (?,?,?,?,datetime('now'))",
        ("Best cooking class in Tuscany", "I loved this small family-run cooking class in Chianti...", "Tuscany, Italy", "",),
    )
    conn.commit()


def main():
    conn = sqlite3.connect(str(DB_PATH))
    create_schema(conn)
    # If the DB existed before we added `image_url`, ensure the column exists so seeding works.
    try:
        cur = conn.cursor()
        cur.execute("PRAGMA table_info(destinations)")
        cols = [r[1] for r in cur.fetchall()]
        if 'image_url' not in cols:
            cur.execute("ALTER TABLE destinations ADD COLUMN image_url TEXT")
            conn.commit()
    except Exception:
        # If anything goes wrong here, continue — populate() will raise a clearer error.
        pass
    populate(conn)
    conn.close()
    print(f"Database created at {DB_PATH}")


if __name__ == "__main__":
    main()
