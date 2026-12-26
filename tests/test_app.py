"""Exercise API and replay actual GPU calls as deterministic fixtures."""
import io, json,zipfile,fitz,os,sys
from pathlib import Path
from fastapi.testclient import TestClient
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server,engine
from unittest.mock import patch
from threadpoolctl import threadpool_limits
p=Path(__file__).resolve().parents[1]
def check():
    with patch.object(server,'LIVE',False),TestClient(server.app) as client:
        assert client.get('/').status_code==200
        assert not client.get('/api/status').json()['gpu']
        with fitz.open() as pdf:
            pdf.new_page();pdf.new_page().insert_text((40,40),'Page 2')
            f={'file':('hello.pdf',pdf.tobytes(),'application/pdf')}
        r=client.post('/api/page',files=f,data={'page':2})
        assert r.headers['x-pages']=='2' and r.content.startswith(b'\x89PNG')
        assert client.post('/api/page',files=f,data={'page':3}).status_code==422
        assert client.post('/api/page',files={'file':('bad.pdf',b'abc')}).status_code==422
        assert client.post('/api/run',files=f,data={'queries':'[]'}).status_code==503
        with patch.object(server,'LIVE',True),patch.object(engine,'predict',return_value=[{'v':'7'}]):
            assert client.post('/api/run',files=f,data={'queries':'[["Sales","Q1"]]'}).json()['rows'][0]['page']==1
            assert client.post('/api/run',files=f,data={'queries':'[["Sales"]]'}).status_code==422
    print('API checks passed')
    def run(name):return json.loads(zipfile.ZipFile(p/'evaluation/archives'/name).read('run.json'))
    a=run('Stage92.zip');b=run('Final86.zip')
    with threadpool_limits(limits=1):
        for j,q in a['queries'].items():
            d=a['results'][j]
            buf=io.BytesIO()
            Image.open(p/'ui/assets'/(j+'.webp')).convert('RGB').save(buf,format='PNG')
            calls=[c for c in d['calls'] if c]+[b['base'][j]['A']]
            def replay(im,dev,prompt,limit):
                for c in calls:
                    if c['prompt']==prompt:
                        calls.remove(c)
                        return c
                raise AssertionError((j,prompt[:120]))
            with patch.object(engine,'read66',replay):
                out=engine.predict(buf.getvalue(),q)
                assert not calls
                assert [x['v'] for x in out]==[v or '' for v in d['values']],j
                assert [x['p'] for x in out]==[b['base'][j]['A']['v'].get(str(i)) or '' for i in range(16)]
    print('All 512 baseline and 512 Pramaan values reproduced with recorded generations.')
if __name__=='__main__':check()
