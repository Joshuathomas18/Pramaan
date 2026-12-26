import json,zipfile,csv,numpy as np, re,unicodedata,collections
def norm(v):return ' '.join(unicodedata.normalize('NFKC',str(v or '')).casefold().split())
def clean(v):return re.sub(r'^([$£€₹])\s+(?=\d)',r'\1',v or '')
def status(v,y):return 'review' if not v else 'correct' if norm(v)==norm(y) else 'silent'
def read(z):return json.loads(zipfile.ZipFile(z).read('run.json'))
old=read('Final86.zip');gold=json.loads(zipfile.ZipFile('Final86.zip').read('gold.json'))
from pathlib import Path
new=read('Stage9.zip') if Path('Stage9.zip').exists() else None
if new:
 assert new['docs']==old['docs'] and new['queries']==old['queries'] and len(new['results'])==32
if Path("Stage91.zip").exists():new["results"].update(json.loads(zipfile.ZipFile("Stage91.zip").read("changes.json")))
if Path("Stage92.zip").exists():new=read("Stage92.zip")
rows=[]
for j,qs in old['queries'].items():
 for i,(x,y) in enumerate(qs):
    t=old['86'][j]['trace'][i];prev=old['86'][j]['values'][i];alt=t['alternative']
    raw=t['candidate'] if t['k'] else alt
    truth=gold[j][i]
    row=dict(page=j,id=i,label=x,header=y,reference=truth,previous=prev,baseline=status(prev,truth),raw=raw,replay=status(clean(raw),truth))
    if new:
        r=new['results'][j];v=r['values'][i]
        row.update(current=v,outcome=status(v,truth),path=r['trace'][i]['why'],wall=r['wall'])
    rows.append(row)
assert len(rows)==512
for k in ['baseline','replay']+(['outcome'] if new else []):
 c=collections.Counter(r[k] for r in rows);print(k,c,round(100*c['correct']/(512-c['review']),3));print(collections.Counter((r['baseline'],r[k]) for r in rows))
 if k=='outcome':
    for r in rows:
        if r[k]=='silent' or r[k]=='review' and r['baseline']=='correct':print(r['page'],r['id'],r['header'],r['reference'],r['current'])
for run in [old['86']]+([new['results']] if new else []):
 t=[v['wall'] for v in run.values()];print(np.percentile(t,[50,95,100]),sum(x>24 for x in t))
with open('paired.csv','w',encoding='utf-8-sig') as f:
 w=csv.DictWriter(f,fieldnames=rows[0].keys());w.writeheader();w.writerows(rows)
h=read('Hold9.zip');refs=json.loads(zipfile.ZipFile('Hold9.zip').read('gold.json'))
assert not {d['sha'] for d in old['docs'].values()}&{d['sha'] for d in h['docs'].values()}
def pairs(d):return {(a.strip().casefold(),b.strip().casefold()) for l in d['queries'].values() for a,b in l}
assert not pairs(h)&pairs(old) and len(pairs(h))==256
hold=[]
for j,qs in h['queries'].items():
 for i,(a,b) in enumerate(qs):
    row=dict(page=j,id=i,source=h['docs'][j]['part'],label=a,header=b,reference=refs[j][i])
    for k in ['86','92']:
        t=h['results'][k][j];v=t['values'][i];row['v'+k]=v;row['s'+k]=status(v,refs[j][i]);row['route'+k]=t['trace'][i]['why'];row['wall'+k]=t['wall']
    hold.append(row)
assert len(hold)==256
with open('hold.csv','w',encoding='utf-8-sig') as f:
 w=csv.DictWriter(f,fieldnames=hold[0].keys());w.writeheader();w.writerows(hold)
for k in ['86','92']:
 c=collections.Counter(r['s'+k] for r in hold);times=[t['wall'] for t in h['results'][k].values()]
 print(k,c,c['correct']/(256-c['review']),np.percentile(times,[50,95,100]), sum(t>24 for t in times))
print(collections.Counter((r['s86'],r['s92']) for r in hold))
for r in hold:
 if r['s92']=='silent':print(r['page'],r['header'],r['reference'],'->',r['v92'],r['s86'],r['route92'])
runs=[('Development','8.6',old['86']),('Development','9.0',read('Stage9.zip')['results']),('Development','9.1',dict(read('Stage9.zip')['results'],**json.loads(zipfile.ZipFile('Stage91.zip').read('changes.json')))),('Development','9.2',new['results']),('Holdout','8.6',h['results']['86']),('Holdout','9.2',h['results']['92'])]
with open('summary.csv','w',newline='') as f:
 w=csv.writer(f);w.writerow(['sample','system','questions','correct','silent','review','accuracy_pct','precision_pct','coverage_pct','review_pct','median_s','p95_s','max_s','pages_over_24s'])
 for split,arm,d in runs:
    y=refs if split=='Holdout' else gold
    c=collections.Counter(status(v,y[j][i]) for j,t in d.items() for i,v in enumerate(t['values']))
    n=sum(c.values());a,b,r=c['correct'],c['silent'],c['review'];times=[t['wall'] for t in d.values()]
    w.writerow([split,arm,n,a,b,r,*[round(v*100,3) for v in [a/n,a/(a+b),(a+b)/n,r/n]],*np.percentile(times,[50,95,100]),sum(t>24 for t in times)])
