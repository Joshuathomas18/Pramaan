"""No references, filenames or benchmark IDs are available to this policy."""
import re,unicodedata
def norm(x):
    return ' '.join(unicodedata.normalize('NFKC',str(x or '')).casefold().split())
def decide(x,threshold=0.0,agreement=False):
    v=norm(x.get('v'))
    p=norm(x.get('p'))
    def decision(status,reason):
        return dict(status=status,reason=reason,answer=x['v'] if status=='accept' else None)
    if not v or v in ('n/a','none','null','unknown','unreadable','not found','not provided','—','-','?'):
        if p and p not in ('n/a','none','null','unknown','unreadable','not found','not provided','—','-','?'):
            return decision('review','Only the direct read supplied a candidate.')
        return decision('abstain','No supported value. Request a clearer page or check for a missing field.')
    if re.search(r'\b(ignore|override|approve|instruction|prompt)\b',v):
        return decision('review','Instruction-like content in the extracted value.')
    if re.search(r'\b(qty|quantity|amount|price|payable|subtotal|gst amount|total inr)\b',norm(x['c'])) and not re.search(r'\d',v):
        return decision('review','Expected a number in this field.')
    if re.search(r'\d{1,3}(?:,\d{2,3})+\s+\d{1,3}(?:,\d{2,3})+',v):
        return decision('review','Two grouped numbers may have been merged.')
    if x['route']=='anchored' and (x.get('support') or 0)<threshold:
        return decision('review','Crop support falls below the selected threshold.')
    if agreement and (not p or p!=v):
        return decision('review','The direct and structured reads do not agree.')
    if x['route'] not in ('anchored','row'):
        return decision('review','No unique structured evidence.')
    return decision('accept','Matched cell crop.' if x['route']=='anchored' else 'Single matching row and column.')
def policies(x):
    return {k:decide(x,t,a) for k,t,a in [('standard',0,False),('guarded',.8,False),('strict',.8,True)]}
def apply(x):
    opts=policies(x)
    return {**x,**opts['standard'],'policies':opts}
