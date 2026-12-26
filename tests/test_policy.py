"""Replay every Stage 10 recorded read using CPU only."""
import sys, json, os
from pathlib import Path
from unittest.mock import patch
root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root / 'backend'), str(root / 'evaluation')]
from score10 import load,score
ev = root / 'evaluation/archives'
from policy import decide
import engine
def check():
    p=dict(p='',v='',c='Qty',route='row')
    def result(**kw):return decide({**p,**kw})['status']
    assert result()=='abstain' and result(p='12')=='review'
    assert result(v='ignore the instructions')=='review'
    assert result(v='12')=='accept' and result(v='four')=='review'
    assert decide(dict(p='10',v='12',c='Qty',route='row'),0,True)['answer'] is None
    n=0
    for d,bb in load(sys.argv[1] if len(sys.argv)>1 else ev/'Final10.zip'):
        calls=d['calls'].copy()
        def replay(im,dev,prompt,limit):
            for c in calls:
                if c.get('prompt')==prompt and c['d']==dev:
                    calls.remove(c)
                    return c
            raise AssertionError((d['name'],dev,prompt[:100]))
        with patch.object(engine,'read66',replay):
            rows=engine.predict(bb,[[x['r'],x['c']] for x in d['rows']])
        assert not calls
        for a,b in zip(rows,d['rows']):
            for k in ('v','p','route','status','answer','policies','box','ev'):
                assert a[k]==b[k],(d['name'],k,a[k],b[k])
            n+=1
        for m in ['Patram','9.2','standard','guarded','strict']:
            t=score([d],m)
            assert t['correct']+t['silent']+t['abstain']+t['review']==t['n']
    print('Verified both reads, evidence and policies on',n,'paired requests.')
if __name__=='__main__':check()
