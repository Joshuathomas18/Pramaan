"""Score preserved generations and count live outcomes. No network or GPU by default."""
from pathlib import Path
import sys,subprocess,hashlib,tempfile
root=Path(__file__).resolve().parent
for line in (root/'FROZEN.sha256').read_text().splitlines():
    digest,name=line.split()
    if hashlib.sha256((root/name).read_bytes()).hexdigest()!=digest:raise ValueError('Changed '+name)
args=sys.argv[1:]
if '--output' not in args: args+=['--output',str(Path(tempfile.mkdtemp())/'scores')]
subprocess.run([sys.executable,str(root/'run_evaluation.py'),*args],check=True)
print('Live outcome recount only, not a new inference run',flush=True)
from collections import Counter
log=[r.split() for r in (root/'live.txt').read_text().splitlines()]
assert len({x[0] for x in log})==len(log)==26
for group in ('h','d',''):
    sub=[r for r in log if r[0].startswith(group)]
    for j,name in ((4,'Direct'),(5,'Pramaan')):
        codes=''.join(r[j] for r in sub)
        assert len(codes)==len(sub)*16 and set(codes)<=set('CERA')
        c,e,r,a=[codes.count(k) for k in 'CERA']
        print(group or 'All',name,len(codes),c,e,r,a,'precision',round(100*c/(c+e),2),'coverage',round(100*(c+e)/len(codes),2),'accuracy',round(100*c/len(codes),2))
    import numpy as np
    print('Page p95 direct / structured / total',np.percentile([[float(x) for x in r[1:4]] for r in sub],95,axis=0))
