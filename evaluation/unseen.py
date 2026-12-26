"""One standalone live-upload smoke test. Excluded from all selection metrics."""
from pathlib import Path
import json
from PIL import Image,ImageDraw,ImageFont
import engine,bundle

def smoke():
    image=Image.new('RGB',(1260,596),'white')
    d=ImageDraw.Draw(image)
    def font(sz,b=False):
        return ImageFont.truetype(str(engine.fontdir75/('LiberationSans-Bold.ttf' if b else 'LiberationSans-Regular.ttf')),sz)
    d.rectangle((0,0,1260,94),fill='#183e54')
    d.text((32,21),'Depot returns   /   Quarterly statement',font=font(38,True),fill='white')
    d.text((925,31),'Illustrative data',font=font(23),fill='#d3f2ed')
    data=[['Depot','Jan','Feb','Mar','Total'],['Udupi','120','86','107','313'],['Hassan','67','89','115','271'],['Mysuru','27','221','172','420'],['Kolar','218','71','105','394'],['Koppal','57','54','64','175']]
    for i,row in enumerate(data):
        y=125+67*i
        d.rectangle((27,y,1229,y+67),fill='#dbefea' if not i else '#f5f8fa' if i%2 else '#ffffff')
        for j,val in enumerate(row):
            d.text(([45,452,673,887,1101][j],y+15),val,font=font(29,not i or j==4),fill='#102d42')
    d.text((41,549),'Units returned   /   Internal logistics report   /   Sample',font=font(19),fill='#526070')
    image.save('Depots.png')
    cells=[(1,2),(2,1),(3,4),(4,3),(5,2),(1,4),(2,3),(4,1)]
    queries=[(data[i][0],data[0][j]) for i,j in cells]
    out=bundle.bundle('Depots.png',queries,output='Depots.json')
    expected=[data[i][j] for i,j in cells]
    print('DEPOTS',len(out),sum(x['answer']==g for x,g in zip(json.loads(Path('Depots.json').read_text())['rows'],expected)),expected,flush=True)
if __name__=='__main__':
    engine.load()
    smoke()
