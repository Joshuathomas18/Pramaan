"""Counts are descriptive only. Do not strip model warnings in production."""
import re,sys
from score10 import load,ev,norm,write
def kind(v,g):
    if g is None:return 'unanswerable'
    if re.search(r'<[^>]*illegible',v,re.I):return 'model warning'
    if re.fullmatch(r'\d{1,3}(,\d{3})+',v) and v.replace(',','')==str(g):return 'digit grouping'
    return 'other mismatch'
def diagnostics(paths):
    errors=[];transitions=[]
    from collections import Counter
    for path in paths:
        for d,bb in load(path):
            if d['single']:continue
            label='Stress' if d['name'].startswith('s') else d['kind']
            for x,g in zip(d['rows'],d['gold']):
                for mode in ['Patram','standard','guarded','strict']:
                    v=x['p'] if mode=='Patram' else x['policies'][mode]['answer']
                    status=lambda v:'held' if not v else 'correct' if g is not None and norm(v)==norm(g) else 'wrong'
                    transitions.append((label,mode,status(x['p']),status(v)))
                    if status(v)=='wrong':
                        errors.append(dict(group=label,page=d['name'],condition=d['kind'],mode=mode,row=x['r'],column=x['c'],value=v,expected=g,route=x['route'] if mode!='Patram' else 'direct',category=kind(v,g)))
    write('error_audit.csv',errors)
    write('transitions.csv',[dict(group=g,mode=m,direct=d,release=r,count=n) for (g,m,d,r),n in sorted(Counter(transitions).items())])
if __name__=='__main__':diagnostics(sys.argv[1:] or [ev/'Final10.zip',ev/'Development10.zip'])
