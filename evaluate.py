"""python evaluate.py or python evaluate.py --gpu for a full development rerun."""
from pathlib import Path
import os,io,sys,json,zipfile,subprocess,time
import numpy as np
from PIL import Image
from unicodedata import normalize
root=Path(__file__).resolve().parent
ev=root/'evaluation'
def norm(s):return ' '.join(normalize('NFKC',str(s or '')).casefold().split())
def show(label,pairs,t):
    n=len(pairs)
    correct=sum(bool(v) and norm(v)==norm(g) for v,g in pairs)
    held=sum(not v for v,g in pairs)
    print(label,'correct',correct,'silent',n-held-correct,'held',held,'precision',round(100*correct/max(1,n-held),2),'coverage',round(100*(n-held)/n,2),'accuracy',round(100*correct/n,2),'p50 / p95',np.percentile(t,[50,95]))
def main():
    subprocess.run([sys.executable,'compare.py'],cwd=ev,check=True,stdout=subprocess.DEVNULL)
    print((ev/'summary.csv').read_text())
    z=zipfile.ZipFile(ev/'Final86.zip')
    a=json.loads(z.read('run.json'))
    y=json.loads(z.read('gold.json'))
    pairs=[(a['base'][k]['A']['v'].get(str(i)),g) for k,row in y.items() for i,g in enumerate(row)]
    show('Patram saved',pairs,[r['A']['wall'] for r in a['base'].values()])
    if '--gpu' not in sys.argv:return
    import engine
    engine.load()
    for i in [0,1]:engine.read66(Image.new('RGB',(200,200),'white'),i,'Read the image.',5)
    res={}
    for k,q in a['queries'].items():
        buf=io.BytesIO()
        Image.open(root/'ui/assets'/(k+'.webp')).convert('RGB').save(buf,'PNG')
        res[k]=engine.predict(buf.getvalue(),q)
        print('Page',k,'completed',flush=True)
    Path('rerun.json').write_text(json.dumps(res))
    for label,key,t in [('Patram live','p','base'),('Pramaan live','v','time')]:
        show(label,[(r[key],g) for k,rr in res.items() for r,g in zip(rr,y[k])],[rr[0][t] for rr in res.values()])
if __name__=='__main__':main()
