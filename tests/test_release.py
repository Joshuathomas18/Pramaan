"""Check documentation and the two sets of results displayed on the homepage."""
import json
import re
from collections import Counter
from pathlib import Path

root = Path(__file__).resolve().parents[1]
for folder in (root, root / 'docs', root / 'evaluation', root / 'space'):
    for doc in folder.glob('*.md'):
        for target in re.findall(r'\]\(([^)]+)\)', doc.read_text(encoding='utf-8')):
            if target.startswith(('https://', 'http://', '#')):
                continue
            assert (folder / target.split('#')[0]).exists(), (doc, target)

records = [line.split() for line in (root / 'ui/live.txt').read_text().splitlines()]
script = (root / 'ui/judge.js').read_text(encoding='utf-8')
data, _ = json.JSONDecoder().raw_decode(script.split('const live12=', 1)[1])
assert data == records, 'UI and recorded outcomes differ'
assert len(set(row[0] for row in records)) == len(records) == 26
for prefix, direct, verified in [
    ('', (357, 58, 0, 1), (400, 7, 9, 0)),
    ('h', (220, 36, 0, 0), (241, 6, 9, 0)),
]:
    subset = [r for r in records if r[0].startswith(prefix)]
    for column, expected in [(4, direct), (5, verified)]:
        counts = Counter(''.join(row[column] for row in subset))
        assert tuple(counts[k] for k in 'CERA') == expected
print('Documentation links, homepage and holdout counts verified.')
