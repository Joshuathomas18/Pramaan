import engine,stress,hashlib,json,zipfile,time,io
from pathlib import Path
from PIL import Image
from functools import lru_cache
import numpy as np
import torch
from huggingface_hub import hf_hub_download,HfApi
import pandas as pd
repo='terryoo/TableVQA-Bench'
rev='17e291af2b1cbc9340509a0412a6f1c05b0a76b5'
@lru_cache(None)
def source(part):
    path=next(f.rfilename for f in HfApi().dataset_info(repo,revision=rev).siblings if f.rfilename.startswith('data/'+part+'-'))
    return pd.read_parquet(hf_hub_download(repo,path,repo_type='dataset',revision=rev))
def bench():
    engine.load()
    for i in [0,1]:engine.read66(Image.new('RGB',(200,200),'white'),i,'Read the image.',5)
    manifest=json.loads(Path('hold_manifest.json').read_text())
    folder=Path('results10');folder.mkdir(exist_ok=True)
    def task(name,kind,bb,q,y,single=False):
        dest=folder/(name+'.json')
        sha=hashlib.sha256(bb).hexdigest()
        if dest.exists() and json.loads(dest.read_text())['sha']==sha:return
        calls=[];actual=engine.read66
        def reader(im,d,prompt,limit=4096):
            r=actual(im,0 if single else d,prompt,limit)
            calls.append(dict(d=d,**r))
            return r
        engine.read66=reader
        class Serial:
            def submit(self,fn,*args):
                f=engine.cf.Future();f.set_result(fn(*args));return f
        pool=engine.pool66
        if single:engine.pool66=Serial()
        try:
            start=time.perf_counter();out=engine.predict(bb,q);wall=time.perf_counter()-start
        finally:engine.read66=actual;engine.pool66=pool
        item=dict(name=name,kind=kind,sha=sha,rows=out,gold=y,calls=calls,wall=wall,single=single)
        dest.write_text(json.dumps(item));(folder/(name+'.img')).write_bytes(bb)
        print('RUN10',name,round(wall,1),sum(x['status']=='accept' for x in out),flush=True)
    def save(label):
        with zipfile.ZipFile(label+'.zip','w',8) as z:
            for p in folder.glob('*'):z.write(p,p.name)
            z.writestr('config.json',json.dumps(dict(gpus=[torch.cuda.get_device_name(i) for i in [0,1]],model=engine.revision,torch=torch.__version__,source=rev)))
        print('SAVED',label,hashlib.sha256(Path(label+'.zip').read_bytes()).hexdigest(),flush=True)
    for i,name in enumerate(['Purchase order','Invoice','Goods receipt']):task('msme'+str(i),name,*stress.make(0,'Clean',name))
    for seed in range(2):
        for i,k in enumerate(stress.variants):task('s%d_%02d'%(seed,i),k,*stress.make(seed,k))
        save('Stress'+str(seed))
    for j,r in manifest['docs'].items():
        bb=source(r['part']).iloc[r['idx']].image['bytes']
        assert hashlib.sha256(bb).hexdigest()==r['sha']
        task('h'+j,'Holdout',bb,manifest['queries'][j],manifest['gold'][j])
    save('Paired10')
    for j,r in manifest['docs'].items():
        bb=source(r['part']).iloc[r['idx']].image['bytes']
        task('serial'+j,'One GPU',bb,manifest['queries'][j],manifest['gold'][j],True)
    save('Final10')
if __name__=='__main__':bench()
