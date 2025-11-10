import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from backend import models

if __name__ == '__main__':
    db = ROOT / 'backend' / 'data' / 'destinations.db'
    res = models.explain_rankings(['cooking', 'diving'], str(db), top_n=3)
    print('OK', len(res))
    for r in res:
        print(r['name'], r['scores'])
