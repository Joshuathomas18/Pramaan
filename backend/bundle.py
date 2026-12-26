"""Create a single-page run for offline inspection. No references are accepted."""
from pathlib import Path
import io,base64,json
from PIL import Image,ImageOps

def bundle(path,queries,page=1,output='Pramaan_run.json'):
    import engine
    path=Path(path)
    if not 1<=len(queries)<=16 or any(len(q)!=2 or not all(isinstance(v,str) and 0<len(v.strip())<=150 for v in q) for q in queries):
        raise ValueError('Use 1–16 pairs of nonempty row and column labels')
    if path.suffix.lower()=='.pdf':
        import fitz
        with fitz.open(path) as doc:
            if not 1<=page<=len(doc):raise ValueError('Page out of range')
            p=doc[page-1]
            z=min(2.5,2400/max(p.rect.width,p.rect.height))
            data=p.get_pixmap(matrix=fitz.Matrix(z,z),alpha=False).tobytes('png')
    else:
        with Image.open(path) as img:
            img=ImageOps.exif_transpose(img).convert('RGB')
            img.thumbnail((2400,2400))
            raw=io.BytesIO();img.save(raw,format='PNG');data=raw.getvalue()
    rows=engine.predict(data,queries)
    payload=json.dumps(dict(version='pramaan-run-1',name=path.name+' · '+str(page),png=base64.b64encode(data).decode(),rows=rows))
    if len(payload)>15*1024**2:raise ValueError('Reduce image size for import')
    Path(output).write_text(payload)
    return [(r['r'],r['c'],r['p'],r['v']) for r in rows]
