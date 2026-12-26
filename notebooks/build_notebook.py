"""Package the same frozen engine into the browser-side private notebook builder."""
import json
from pathlib import Path
root=Path(__file__).parent
nb=json.loads((root/'Pramaan_Kaggle.ipynb').read_text())
nb['cells'][0]['source']=['# Pramaan · Private judge run\n','This notebook contains your lookup labels and may contain the entire source file. Keep it private. Use a permitted sample. Select T4 x2, enable Internet and attach your own HF_TOKEN with Patram access in Add-ons → Secrets. If the file was not embedded, attach the original under Input. Run All. The pinned model loads custom code. Results include a copy of the selected page.']
for i,f in enumerate(['engine.py','policy.py','bundle.py'],2):
    assert ''.join(nb['cells'][i]['source'])=='%%writefile '+f+'\n'+(root.parent/'backend'/f).read_text()
nb['cells'][-2]['source']="""import os, json, base64, hashlib, torch
from pathlib import Path
from kaggle_secrets import UserSecretsClient
configuration = json.loads(base64.b64decode('PRAMAAN_CONFIGURATION'))
queries = configuration['queries']
page = configuration['page']
encoded = configuration['attachment']
if encoded:
    source = Path('judge_source' + configuration['suffix'])
    source.write_bytes(base64.b64decode(encoded, validate=True))
else:
    source = next((p for p in Path('/kaggle/input').rglob('*') if p.is_file() and p.stat().st_size == configuration['size'] and hashlib.sha256(p.read_bytes()).hexdigest()==configuration['sha']),None)
    if source is None:
        raise ValueError('Attach the exact original file as private Kaggle Input, then rerun.')
assert hashlib.sha256(source.read_bytes()).hexdigest()==configuration['sha']
if torch.cuda.device_count()<2:
    raise RuntimeError('Select GPU T4 x2 in Settings and restart the notebook.')
try:
    os.environ['HF_TOKEN']=UserSecretsClient().get_secret('HF_TOKEN')
except Exception:
    raise RuntimeError('Enable your HF_TOKEN in Add-ons → Secrets and rerun.') from None
import engine, bundle
engine.load()
print('Patram ready. Reading page',page)
""".splitlines(True)
nb['cells'][-1]['source']="""from IPython.display import display, Image
import pandas as pd
bundle.bundle(source,queries,page=page)
result=json.loads(Path('Pramaan_run.json').read_text())
display(Image(data=base64.b64decode(result['png']),width=860))
display(pd.DataFrame([dict(Row=x['r'],Column=x['c'],Direct=x['p'],Candidate=x['v'],Decision=x['status'],Released=x['answer'],Reason=x['reason']) for x in result['rows']]))
print('Download Pramaan_run.json from Output and open it in the Pramaan workspace. Stop the GPU session when finished.')
""".splitlines(True)
(root.parent/'ui/notebook.js').write_text('const judgeTemplate='+json.dumps(nb)+';\n')
