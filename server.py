"""Local-only service. Bind to loopback. Use one Uvicorn process per pair of GPUs."""
import io, json, os, threading, sys
from pathlib import Path
from contextlib import asynccontextmanager
import fitz
from PIL import Image,ImageOps
from fastapi import FastAPI, HTTPException, UploadFile, Form, Response,Request
from fastapi.staticfiles import StaticFiles
from starlette.middleware.trustedhost import TrustedHostMiddleware

# Preserve the flat module imports used by the frozen Kaggle runtime.
sys.path.insert(0, str(Path(__file__).resolve().parent / 'backend'))
LIVE = os.getenv('PRAMAAN_LIVE')=='1'
lock=threading.Lock()
pdf_lock=threading.Lock()
MAX=15*1024**2
@asynccontextmanager
async def lifespan(app):
    if LIVE:
        import engine
        engine.load()
    yield

app=FastAPI(lifespan=lifespan)
app.add_middleware(TrustedHostMiddleware,allowed_hosts=['localhost','127.0.0.1','testserver'])
@app.middleware('http')
async def protect(request:Request,call_next):
    if request.method=='POST':
        if request.headers.get('sec-fetch-site','same-origin') not in ('same-origin','none'):
            return Response(status_code=403)
        if not request.headers.get('content-length','').isdigit() or int(request.headers['content-length'])>MAX+65536:
            return Response(status_code=413)
    r=await call_next(request)
    if request.url.path.startswith('/api/'):r.headers['Cache-Control']='no-store'
    return r

def render(file,page):
    data=file.file.read(MAX+1)
    if len(data)>MAX:raise HTTPException(413,'15 MB maximum')
    try:
        if data.startswith(b'%PDF'):
            with pdf_lock,fitz.open(stream=data,filetype='pdf') as pdf:
                if pdf.needs_pass or not 1<=page<=len(pdf)<=50:raise ValueError()
                p=pdf[page-1]
                scale=min(2.5,2400/max(p.rect.width,p.rect.height))
                return p.get_pixmap(matrix=fitz.Matrix(scale,scale),alpha=False).tobytes('png'),len(pdf)
        with Image.open(io.BytesIO(data),formats=('PNG','JPEG','WEBP')) as im:
            if page!=1 or im.width*im.height>20000000:raise ValueError()
            buf=io.BytesIO()
            ImageOps.exif_transpose(im).convert('RGB').save(buf,format='PNG')
            return buf.getvalue(),1
    except Exception as e:
        raise HTTPException(422,'Use a readable unlocked PDF of 1–50 pages or an image up to 20 megapixels.') from e

@app.get('/api/status')
def status():
    return dict(service='pramaan',gpu=LIVE)
@app.post('/api/page')
def preview(file:UploadFile,page:int=Form(1)):
    data,n=render(file,page)
    return Response(data,media_type='image/png',headers={'X-Pages':str(n)})
@app.post('/api/run')
def run(file:UploadFile,queries:str=Form(...),page:int=Form(1)):
    if not LIVE:raise HTTPException(503,'GPU service disabled')
    import engine
    try:
        q=json.loads(queries)
        if not isinstance(q,list) or not 1<=len(q)<=16 or not all(isinstance(l,list) and len(l)==2 and all(isinstance(x,str) and 1<=len(x.strip())<=150 for x in l) for l in q): raise ValueError()
    except ValueError:raise HTTPException(422,'Invalid row and column labels')
    bb,_=render(file,page)
    with lock:
        rows=engine.predict(bb,q)
    return {'rows':[dict(x,page=page) for x in rows]}
app.mount('/',StaticFiles(directory=Path(__file__).parent/'ui',html=True))
