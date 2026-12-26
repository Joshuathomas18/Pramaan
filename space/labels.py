"""Suggestions from embedded PDF text only. No OCR or model call."""
import io
from fastapi import UploadFile, Form
from pages import fitz,pdf_lock,MAX
def labels(file:UploadFile,page:int=Form(1)):
    blank={'rows':[],'columns':[]}
    raw=file.file.read(MAX+1)
    if len(raw)>MAX or not raw.startswith(b'%PDF'):return blank
    try:
        with pdf_lock,fitz.open(stream=raw,filetype='pdf') as pdf:
            if pdf.needs_pass or not 1<=page<=len(pdf)<=50:return blank
            lines={}
            for x,y,r,b,t,*_ in pdf[page-1].get_text('words',sort=True)[:2500]:
                lines.setdefault(round(y/4),[]).append((x,r,t))
            table=[]
            for _,words in sorted(lines.items()):
                cells=[];end=-1e6
                for x,r,t in sorted(words):
                    if x-end>12:cells.append(t)
                    else:cells[-1]+=' '+t
                    end=r
                if len(cells)>1:table.append(cells)
            if len(table)<2:return blank
            header=max(table[:3],key=len)
            unique=lambda a:list(dict.fromkeys(t for t in a if 0<len(t)<=150 and '|' not in t))[:80]
            return dict(rows=unique(row[0] for row in table if row!=header),columns=unique(header[1:]))
    except Exception:return blank
