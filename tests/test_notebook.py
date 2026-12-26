"""Check both browser packaging paths without a GPU, account, or uploaded user file."""
import base64, json, subprocess, tempfile, os
from pathlib import Path
data=json.loads(Path('samples/Depots.json').read_text())
with tempfile.TemporaryDirectory() as td:
    tmp=Path(td)
    (tmp/'input').mkdir()
    (tmp/'input/page.png').write_bytes(base64.b64decode(data['png']))
    q=[[r['r'],r['c']] for r in data['rows']]+[["A 'quote' | ₹","\\nहिंदी"]]
    src="""const {webcrypto:crypto}=require('node:crypto'),fs=require('node:fs');\n"""+Path('ui/notebook.js').read_text()+Path('ui/kaggle.js').read_text()+"""
const page=new Blob([fs.readFileSync('input/page.png')]);page.name='page.png';
for(const include of [true,false])makeJudgeNotebook(page,QUERIES,1,include).then(v=>fs.writeFileSync(String(include)+'.ipynb',v))
""".replace('QUERIES',json.dumps(q))
    (tmp/'run.js').write_text(src)
    subprocess.run(['node','run.js'],cwd=td,check=True)
    os.chdir(td)
    for name in ('true','false'):
        notebook=json.load(open(name+'.ipynb'))
        s=''.join(notebook['cells'][-2]['source'])
        compile(s,'setup','exec')
        compile(''.join(notebook['cells'][-1]['source']),'run','exec')
        cfg=s[s.index('configuration ='):s.index('if torch.cuda')].replace('/kaggle/input','input')
        import hashlib
        exec(cfg)
        assert queries==q and source.read_bytes()==Path('input/page.png').read_bytes()
        assert bool(encoded)==(name=='true')
        print(name,'verified original image, labels and page selection.')
