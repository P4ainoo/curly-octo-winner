# Backend (Flask + SQLite)

This backend provides a /recommend endpoint to return top destination recommendations based on user interests.

Setup (Windows PowerShell):

```powershell
python -m venv .venv; .\.venv\Scripts\Activate.ps1; pip install -r requirements.txt; python db_init.py; python app.py
```

API:
- POST /recommend
  - body: { "interests": ["cooking","diving"] }
  - response: { "recommendations": [ {name, description, activities, sustainability_score, latitude, longitude}, ... ] }

Deployment:
- Enable CORS is already configured for a simple React frontend.
- You can deploy to Railway or Render by adding a simple Procfile: `web: python app.py` and setting the Python environment.
