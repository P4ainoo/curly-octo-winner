# Aetheria Journeys (travel-ai)

This repository contains a full-stack travel demo: a React + Tailwind frontend and a Flask + SQLite backend. The app provides destination recommendations, an interactive map, and demo UI components.

NOTE: This README was generated automatically. Please review and remove any sensitive files (API keys, .env) before publishing.

## Quick start (local)

Prereqs: Node.js (16+), Python 3.8+, pip, and SQLite. On Windows PowerShell.

1. Backend

```powershell
cd "c:\Users\GAMING\Desktop\french project\backend"
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python db_init.py   # seeds the sample DB (creates backend/data/destinations.db)
python app.py       # starts Flask on http://localhost:5000
```

2. Frontend

```powershell
cd "c:\Users\GAMING\Desktop\french project\frontend"
npm install
npm start    # starts dev server (React) on http://localhost:3000
```

To build a production bundle:

```powershell
cd "c:\Users\GAMING\Desktop\french project\frontend"
npm run build
```

## Publish to GitHub

Choose one of the methods below.

Option A — via GitHub website (manual):
- Create a new repository on GitHub (no README, no .gitignore) using the web UI.
- Follow the instructions GitHub shows to push your local repository (commands similar to below).

Option B — from your machine using git (PowerShell):

```powershell
cd "c:\Users\GAMING\Desktop\french project"
# initialize repo (if not already a git repo)
git init
# ensure branch named 'main'
git checkout -b main
git add .
git commit -m "Initial commit: Aetheria Journeys"

# Create a new repo on GitHub (replace <YOUR-USERNAME> and <REPO-NAME>):
# 1) Create repository on github.com
# 2) Then run these commands (replace URL):
git remote add origin https://github.com/<YOUR-USERNAME>/<REPO-NAME>.git
git branch -M main
git push -u origin main
```

Option C — using GitHub CLI `gh` (if installed):

```powershell
cd "c:\Users\GAMING\Desktop\french project"
gh repo create <YOUR-USERNAME>/<REPO-NAME> --public --source=. --remote=origin --push
```

## What I added before committing
- `.gitignore` (excludes node_modules, frontend/build, backend DB files, .env, editor caches)
- `README.md` (this file)

## Security & size notes
- Remove any secrets (API keys) from the repo before pushing. Keep `.env` out of git.
- Verify large files are ignored (e.g., built frontend artifacts, local DB). If you have large binaries, use Git LFS.

## Help
If you'd like, I can: (a) create the local git commit for you (done), (b) help run `gh repo create` and push (you will need to authenticate), or (c) prepare a zip you can upload.

---
If you want me to proceed and try to run `gh repo create` from this environment, tell me which GitHub account/repo name to use and confirm you will authenticate locally (or supply a personal access token). Otherwise follow the instructions above to publish manually.
