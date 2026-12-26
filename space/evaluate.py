"""Offline audit from the deployed Space. Python 3 standard library only."""
from pathlib import Path
from collections import Counter
import json,zipfile,unicodedata
root=Path(__file__).resolve().parent
def norm(x):return ' '.join(unicodedata.normalize('NFKC',str(x or '')).casefold().split())
def metrics(label,mask):
 n=len(mask);c,e,r,a=[mask.count(k) for k in 'CERA']
 assert n==c+e+r+a
 print(label,n,c,e,r,a,round(100*c/n,2),round(100*c/(c+e),2),round(100*(c+e)/n,2))
def main():
 with zipfile.ZipFile(root/'workspace.zip') as z:
  pages=json.loads(z.read('ui/runs.js').decode().split('=',1)[1].strip().rstrip(';'))['pages']
 with zipfile.ZipFile(root/'judge.zip') as z:
  live=[l.split() for l in z.read('live.txt').decode().splitlines()]
 print('Source / method / N / correct / silent / review / abstain / accuracy / precision / coverage')
 assert len(set(x[0] for x in live))==26
 for prefix in ['h','d','']:
  sub=[x for x in live if x[0].startswith(prefix)]
  for j,m in [(4,'direct'),(5,'standard')]:
   metrics('ZeroGPU '+(prefix or 'all')+' '+m,''.join(x[j] for x in sub))
  for j in (1,2,3):
   times=sorted(float(x[j]) for x in sub);i=.95*(len(times)-1);k=int(i)
   print('P95',('','direct','structured','comparison')[j],round(times[k]+(times[k+1]-times[k])*(i-k),3))
 for prefix in ('h','d','s0_','s1_','stress'):
  for method in ('direct','standard'):
   out=''
   for p in pages:
    if not p['name'].startswith(('s0_','s1_') if prefix=='stress' else prefix):continue
    for x,g in zip(p['rows'],p['gold']):
     v=x['p'] if method=='direct' else x['v']
     status=('accept' if v else 'abstain') if method=='direct' else x['status']
     out+=('C' if g is not None and norm(v)==norm(g) else 'E') if status=='accept' else status[0].upper()
   metrics('Saved Kaggle '+prefix+' '+method,out)
if __name__=='__main__':main()
