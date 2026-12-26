import spaces
import gradio as gr
import json, os, threading, secrets, time, zipfile
from fastapi import HTTPException, UploadFile, Form, Response
from fastapi.staticfiles import StaticFiles
from pages import render
import engine

with zipfile.ZipFile("workspace.zip") as archive:
    archive.extractall("web")
with zipfile.ZipFile("judge.zip") as archive:
    archive.extractall("web/ui")
from labels import labels
ready = bool(os.getenv("HF_TOKEN"))
if ready:
    engine.load()

@spaces.GPU(duration=30)
def predict(png, labels):
    return engine.predict(png, labels)

usage=[]
running=threading.Event()
probe=secrets.token_urlsafe(32)
jobs = {}
lock = threading.Lock()

def expire():
    with lock:
        for key in list(jobs):
            if jobs[key][0] < time.monotonic():
                del jobs[key]
    task = threading.Timer(30, expire)
    task.daemon = True
    task.start()

def compare(key):
    if key==probe:return json.dumps({"connected":True})
    with lock:
        job = jobs.pop(key, None)
    if not job or job[0] < time.monotonic() or not ready:
        raise gr.Error("This upload expired or Patram is offline. Please retry.")
    _, png, labels, page = job
    try:
        results=predict(png,labels)
    except Exception as exc:
        return json.dumps(dict(failure='GPU unavailable'))
    return json.dumps(dict(rows=[dict(row,page=page) for row in results]))

def submit(file:UploadFile, queries:str=Form(...), page:int=Form(1)):
    if not ready:
        raise HTTPException(503,'Model access is pending')
    try:
        q=json.loads(queries)
        if not isinstance(q,list) or not 1<=len(q)<=16 or not all(isinstance(l,list) and len(l)==2 and all(isinstance(x,str) and 1<=len(x.strip())<=150 for x in l) for l in q):
            raise ValueError()
    except ValueError:
        raise HTTPException(422,'Invalid labels')
    png,_=render(file,page)
    key=secrets.token_urlsafe(32)
    import datetime
    before = datetime.datetime.now(datetime.timezone.utc)<datetime.datetime(2026,12,27,18,30,tzinfo=datetime.timezone.utc)
    with lock:
        now=time.monotonic()
        usage[:]=[(at,cost) for at,cost in usage if now-at<86400]
        if jobs or running.is_set() or (usage and now-usage[-1][0]<10):
            raise HTTPException(429,'Another comparison just ran. Wait at least ten seconds and try again.')
        if (before and len(usage)>=2) or sum(cost for _,cost in usage)+45>235:
            raise HTTPException(429,'Live demo budget paused. Open a recorded example in Workspace.')
        running.set()
        jobs[key]=(now+160,png,q,page)
    try:
        result=authenticated_call(key)
        if not isinstance(result.get('rows'),list) or len(result['rows'])!=len(q):
            raise HTTPException(503,'GPU unavailable or quota reached. Try a recorded example in Workspace.')
        return result
    except HTTPException:raise
    except Exception:raise HTTPException(503,'Queue busy. Try a recorded example in Workspace.')
    finally:
        with lock:
            jobs.pop(key,None)
            usage.append((time.monotonic(),min(45,max(15,1.5*(time.monotonic()-now)))))
            running.clear()

def authenticated_call(key):
    import requests
    with lock:
        if key!=probe and key not in jobs:raise HTTPException(404,'Expired')
    headers={'Authorization':'Bearer '+os.environ['HF_TOKEN']}
    url='https://joshzuzuzzu-pramaan-patram.hf.space/gradio_api/call/compare'
    res=requests.post(url,headers=headers,json={'data':[key]},timeout=15,allow_redirects=False)
    if res.status_code!=200:return dict(failure='Space authentication')
    with requests.get(url+'/'+res.json()['event_id'],headers=headers,stream=True,timeout=150,allow_redirects=False) as stream:
        event=''
        for raw in stream.iter_lines(chunk_size=1):
            line=raw.decode()
            if line.startswith('event:'):event=line[6:].strip()
            if event=='complete' and line.startswith('data:'):return json.loads(json.loads(line[5:])[0])
            if event=='error':break
    return dict(failure='Queue unavailable')

def preview(file:UploadFile,page:int=Form(1)):
    data,n=render(file,page)
    return Response(data,media_type='image/png',headers={'X-Pages':str(n),'Cache-Control':'no-store'})

def status():
    return dict(service='pramaan',gpu=ready)

if __name__=='__main__':
    expire()
    with gr.Blocks(title='Pramaan',css='footer{display:none!important} #pramaan{position:fixed;inset:0;width:100%;height:100%;border:0;background:white;z-index:9999}') as demo:
        gr.HTML('<iframe id="pramaan" title="Pramaan" src="/release12/"></iframe>')
        key=gr.Textbox(visible=False)
        result=gr.Textbox(visible=False)
        gr.Button(visible=False).click(compare,key,result,api_name='compare',concurrency_limit=1)
    app,_,_=demo.queue(max_size=5).launch(ssr_mode=False,prevent_thread_lock=True,server_name='0.0.0.0',server_port=7860,max_file_size='15mb')
    app.post('/api/labels')(labels)
    app.get('/api/status')(status)
    app.post('/api/page')(preview)
    app.post('/api/run')(submit)
    app.mount('/release12',StaticFiles(directory='web/ui',html=True))
    @app.get("/")
    def home():
        with open("web/ui/index.html",encoding="utf-8") as f:
            html=f.read().replace("<head>",'<head><base href="/release12/">')
        return Response(html,media_type="text/html",headers={"Cache-Control":"no-store"})
    # Resolve the workspace and API before the Gradio page fallback.
    app.router.routes[:] = app.router.routes[-6:] + app.router.routes[:-6]
    def check_queue():
        try:ok=authenticated_call(probe).get('connected') is True
        except Exception:ok=False
        print('Authenticated CPU queue test',ok,flush=True)
    threading.Timer(15,check_queue).start()
    demo.block_thread()
