"""Extra development rerun after benchmark.bench(), reusing the same replicas."""
from pathlib import Path
import json,zipfile,time,hashlib
import engine,benchmark

def development(manifest):
    folder=Path('development10')
    folder.mkdir(exist_ok=True)
    for j,r in manifest['docs'].items():
        bb=benchmark.source(r['part']).iloc[r['idx']].image['bytes']
        assert hashlib.sha256(bb).hexdigest()==r['sha']
        dest=folder/('d'+j+'.json')
        if dest.exists():continue
        actual=engine.read66
        calls=[]
        def reader(im,d,prompt,limit=4096):
            out=actual(im,d,prompt,limit)
            calls.append(dict(d=d,**out))
            return out
        engine.read66=reader
        try:
            start=time.perf_counter()
            out=engine.predict(bb,manifest['queries'][j])
            wall=time.perf_counter()-start
        finally:engine.read66=actual
        item=dict(name='d'+j,kind='Development',sha=r['sha'],rows=out,gold=manifest['gold'][j],calls=calls,wall=wall,single=False)
        dest.write_text(json.dumps(item))
        (folder/('d'+j+'.img')).write_bytes(bb)
        print('DEV10',j,round(wall,1),flush=True)
    with zipfile.ZipFile('Development10.zip','w',8) as z:
        for p in folder.glob('*'):z.write(p,p.name)
        z.writestr('config.json',zipfile.ZipFile('Final10.zip').read('config.json'))
    print('SAVED DEV',hashlib.sha256(Path('Development10.zip').read_bytes()).hexdigest())

if __name__=='__main__':
    z=zipfile.ZipFile(Path(__file__).resolve().parent / 'archives/Final86.zip')
    a=json.loads(z.read('run.json'))
    development(dict(docs=a['docs'],queries=a['queries'],gold=json.loads(z.read('gold.json'))))
