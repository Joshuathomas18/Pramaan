"""Rebuild all tables from frozen generations. No model weights required."""
from pathlib import Path
import json,zipfile,io,csv,hashlib,sys
from PIL import Image
import numpy as np
from policy import decide,norm,policies
root=Path(__file__).resolve().parent
ev=root/'evaluation'
def load(path):
    with zipfile.ZipFile(path) as z:
        for name in sorted(z.namelist()):
            if not name.endswith('.json') or name=='config.json':continue
            d=json.loads(z.read(name))
            bb=z.read(d['name']+'.img')
            assert hashlib.sha256(bb).hexdigest()==d['sha']
            assert len(d['rows'])==len(d['gold'])
            for x in d['rows']:assert x['policies']==policies(x)
            yield d,bb
def score(pages,mode,t=0,agree=False):
    n=ok=err=review=abstain=0
    times=[]
    for d in pages:
        a=d['rows'][0]
        times.append(a['base'] if mode=='Patram' else d['wall'] if agree or mode=='strict' else a['time'])
        for x,g in zip(d['rows'],d['gold']):
            n+=1
            if mode in ['Patram','9.2']:
                v=x['p' if mode=='Patram' else 'v']
                status='accept' if v else 'abstain'
            else:
                y=decide(x,t,agree) if mode=='sweep' else x['policies'][mode]
                status,v=y['status'],y['answer']
            if status=='review':review+=1
            elif status=='abstain':abstain+=1
            elif g is not None and norm(v)==norm(g):ok+=1
            else:err+=1
    pct=lambda a,b:round(100*a/b,2) if b else None
    return dict(mode=mode,n=n,correct=ok,silent=err,review=review,abstain=abstain,precision=pct(ok,ok+err),coverage=pct(ok+err,n),accuracy=pct(ok,n),p50=round(np.median(times),3),p95=round(np.percentile(times,95),3))
def write(name,rows):
    with open(ev/name,'w',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
def main():
    data=[];stats=[];sweep=[]
    archives=sys.argv[1:] or [ev/'Final10.zip',ev/'Development10.zip']
    for d,bb in (pair for path in archives for pair in load(path)):
        k=d['name']
        d.pop('calls')
        if k.startswith(('s0','s1','msme','h')):
            Image.open(io.BytesIO(bb)).save(root/'ui/assets'/(k+'.webp'),lossless=True)
        for x,g in zip(d['rows'],d['gold']):
            x['gold']=g
            x['directOK']=g is not None and norm(x['p'])==norm(g)
            x['structuredOK']=g is not None and norm(x['v'])==norm(g)
            x['agree']=bool(norm(x['p'])) and norm(x['p'])==norm(x['v'])
        data.append(d)
    stress=[d for d in data if d['name'].startswith(('s0','s1'))]
    groups={'Development':[d for d in data if d['kind']=='Development'],'Holdout':[d for d in data if d['kind']=='Holdout'],'Stress':stress,'Serial':[d for d in data if d['single']],'MSME':[d for d in data if d['name'].startswith('msme')]}
    groups.update({k:[d for d in stress if d['kind']==k] for k in sorted(set(d['kind'] for d in stress))})
    for label,ds in groups.items():
        if not ds:continue
        for mode in ['Patram','9.2','standard','guarded','strict']:
            row=dict(group=label,**score(ds,mode));stats.append(row)
            if label in ('Development','Holdout','Stress','Serial','MSME'):print(*row.values())
        for t in [0,.5,.6,.7,.75,.8,.85,.9,.95,1]:
            for a in (False,True):sweep.append(dict(group=label,threshold=t,agreement=a,**score(ds,'sweep',t,a)))
    write('metrics10.csv',stats);write('sweep.csv',sweep)
    payload=dict(pages=data,stats=stats)
    (root/'ui/runs.js').write_text('const runs='+json.dumps(payload,separators=(',',':'))+';')
if __name__=='__main__':main()
