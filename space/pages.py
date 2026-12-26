import io, json, os, threading, sys
from pathlib import Path
from contextlib import asynccontextmanager
import fitz
from PIL import Image,ImageOps
from fastapi import FastAPI, HTTPException, UploadFile, Form, Response,Request
from fastapi.staticfiles import StaticFiles
from starlette.middleware.trustedhost import TrustedHostMiddleware

pdf_lock=threading.Lock()
MAX=15*1024**2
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

