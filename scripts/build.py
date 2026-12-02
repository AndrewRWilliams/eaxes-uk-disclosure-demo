"""Build the public demo without recomputing literature or OCPM scores."""
from pathlib import Path
import json
ROOT = Path(__file__).resolve().parents[1]
out = (ROOT/'src/template.html').read_text()
for ident in ['review-data','score-commentary','score-status','presentation-corrections']:
    raw = (ROOT/'src/data'/f'{ident}.json').read_text()
    json.loads(raw)
    assert '</script' not in raw.lower(), f'Unsafe embedded JSON: {ident}'
    token = '@@JSON:'+ident+'@@'
    assert out.count(token) == 1, ident
    out = out.replace(token, raw)
assert '@@JSON:' not in out
(ROOT/'index.html').write_text(out)
print('Built index.html from the template and four validated evidence overlays')
