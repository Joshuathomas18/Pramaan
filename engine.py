"""Stage 9.2. Adapted from the paired Kaggle run. No benchmark references needed."""
from pathlib import Path
from functools import lru_cache
from time import perf_counter as now
import concurrent.futures as cf
import copy, re, json, io, unicodedata, os
from PIL import Image, ImageOps, ImageStat, ImageFilter, ImageFont, ImageDraw
import numpy as np
from scipy.optimize import linear_sum_assignment
from threadpoolctl import threadpool_limits
pool66 = cf.ThreadPoolExecutor(2)
MAX66 = 4096
fontdir75 = Path(os.environ['PRAMAAN_FONTS']) if 'PRAMAAN_FONTS' in os.environ else next(Path('/usr/share/fonts').rglob('LiberationSans-Regular.ttf')).parent
revision = '02bef1fe7f87ee19288aacca852a7314567e3d96'

def load():
    global torch, model, proc, f66, folder, quant, AutoProcessor, AutoModelForImageTextToText
    import torch
    from transformers import AutoProcessor, AutoModelForImageTextToText, BitsAndBytesConfig
    from huggingface_hub import snapshot_download
    if torch.cuda.device_count() < 2:
        raise RuntimeError('Two NVIDIA GPUs required')
    torch.set_num_threads(1)
    folder = snapshot_download('bharatgenai/Patram1.5-7B', revision=revision)
    proc = AutoProcessor.from_pretrained(folder, trust_remote_code=True)
    quant = BitsAndBytesConfig(load_in_4bit=True, llm_int8_skip_modules=['vision_tower', 'adapter', 'lm_head'], bnb_4bit_quant_type='nf4', bnb_4bit_compute_dtype=torch.float16, bnb_4bit_use_double_quant=True)
    model = AutoModelForImageTextToText.from_pretrained(folder, trust_remote_code=True, torch_dtype=torch.float16, quantization_config=quant, device_map={'': 0}).eval()
    f66 = pool66.submit(second66)
    f66.result()

def second66():
    with torch.cuda.device(1):
        return (AutoModelForImageTextToText.from_pretrained(folder, trust_remote_code=True, torch_dtype=torch.float16, quantization_config=copy.deepcopy(quant), device_map={'': 1}).eval(), AutoProcessor.from_pretrained(folder, trust_remote_code=True))

def read66(im, d, prompt, limit=MAX66):
    with torch.inference_mode():
        m, p = (model, proc) if d == 0 else f66.result()
        with torch.cuda.device(d):
            torch.cuda.synchronize(d)
            start = now()
            p.image_processor.max_crops = 16
            content = [dict(type='image'), dict(type='text', text=prompt)]
            text = p.tokenizer.apply_chat_template([dict(role='user', content=content)], tokenize=False, add_generation_prompt=True)
            x = p(text=text, images=[im], return_tensors='pt').to(m.device)
            for k, v in x.items():
                if v.is_floating_point():
                    x[k] = v.half()
            n = x.input_ids.shape[1]
            cap = min(MAX66, 32768 - n - 64, limit)
            if cap < 1:
                return dict(raw='', stop='context', tokens=0, cap=0, n=n, seconds=now() - start)
            torch.cuda.synchronize(d)
            pre = now() - start
            gen = m.generate(**x, do_sample=False, max_new_tokens=cap)[0, n:]
            torch.cuda.synchronize(d)
            raw = p.tokenizer.decode(gen, skip_special_tokens=True).strip()
            eos = m.generation_config.eos_token_id
            stop = 'eos' if int(gen[-1]) in (eos if isinstance(eos, list) else [eos]) else 'limit' if len(gen) >= cap else 'other'
            return dict(raw=raw, stop=stop, tokens=len(gen), cap=cap, n=n, seconds=now() - start, pre=pre, prompt=prompt)

def norm64(s):
    return ' '.join(unicodedata.normalize('NFKC', str(s or '')).casefold().split())

@lru_cache(None)
def font75(b):
    return ImageFont.truetype(str(fontdir75 / ('LiberationSans-' + b + '.ttf')), 16)

def bands75(a):
    b = np.diff(np.r_[0, a.astype(int), 0])
    return [(int(x), int(y)) for x, y in zip(np.where(b == 1)[0], np.where(b == -1)[0])]

def trim75(a):
    y, x = np.where(a > 65)
    if len(x) < 2:
        return np.zeros((1, 1), dtype='uint8')
    return a[y.min():y.max() + 1, x.min():x.max() + 1]

def vec75(a):
    a = trim75(a)
    v = np.asarray(Image.fromarray(a).resize((56, 18), Image.Resampling.BILINEAR), dtype=float).ravel()
    return (v / max(1, np.linalg.norm(v)), a.shape[1] / a.shape[0])

@lru_cache(3000)
def render75(s, b):
    f = font75(b)
    im = Image.new('L', (int(f.getlength(s)) + 12, 30))
    ImageDraw.Draw(im).text((3, 2), s, font=f, fill=255)
    return vec75(np.asarray(im))

def flatten75(a):
    a = trim75(a)
    lines = bands75((a > 65).any(1))
    lines = [(l, h) for l, h in lines if h - l >= 4]
    if len(lines) < 2:
        return a
    arr = [trim75(a[l:h]) for l, h in lines]
    height = max(map(len, arr))
    out = np.zeros((height, sum((x.shape[1] + 4 for x in arr))), dtype=np.uint8)
    off = 0
    for x in arr:
        out[-len(x):, off:off + x.shape[1]] = x
        off += x.shape[1] + 4
    return out

def clean75(s):
    return ' '.join(re.sub('<[^>]+>', ' ', str(s or '')).split())

def score75(s, a, styles=('Regular', 'Bold')):
    if not clean75(s):
        return 0.0
    v, r = vec75(flatten75(a))
    best = 0.0
    for b in styles:
        w, t = render75(clean75(s), b)
        best = max(best, float(v @ w) * min(r / t, t / r) ** 0.32)
    return round(best, 4)

def match75(labels, patches):
    labs = list(dict.fromkeys(labels))
    M = np.array([[score75(s, a) for a in patches] for s in labs])
    out = {}
    rr, cc = linear_sum_assignment(-M)
    for i, j in zip(rr, cc):
        out[labs[i]] = (int(j) + 1, float(M[i, j]), round(float(M[i, j] - max(np.delete(M[i], j), default=0)), 4))
    return out

def prepare75(bb, kind):
    im = Image.open(io.BytesIO(bb)).convert('RGB')
    if kind == 'direct':
        im.thumbnail((1250, 1500))
        return im
    im = ImageOps.exif_transpose(im)
    im.thumbnail((1600, 2100), Image.Resampling.LANCZOS)
    if ImageStat.Stat(im.convert('L')).stddev[0] < 48:
        im = ImageOps.autocontrast(im, cutoff=0.25)
    return im.filter(ImageFilter.UnsharpMask(1, 65, 5))

def query75(q, kind):
    qs = {str(i): 'What is the value of ' + b + ' for ' + a + '?' for i, (a, b) in enumerate(q)}
    if kind == 'direct':
        return 'Answer these questions from the table. Return a single JSON object mapping each question ID to the exact printed cell value as a string or null if unreadable. Keep signs, punctuation, units and zeros. No explanation. ' + json.dumps(qs)
    return 'Answer the 16 questions from this table in order. Return only one JSON array of 16 strings, one exact printed cell value per question in the original order. Use null for any blank or unreadable cell. Preserve signs, punctuation, units and zeros. Do not include question IDs or explanations. ' + json.dumps(qs)

def strip75(im, boxes, idx):
    pieces = [im.crop(boxes[i]['box']) for i in idx]
    w = max(172, max((p.width for p in pieces)))
    height = sum((max(32, p.height + 6) for p in pieces))
    dst = Image.new('RGB', (w + 56, height + 1), 'white')
    draw = ImageDraw.Draw(dst)
    y = 0
    for n, p in enumerate(pieces):
        h = max(32, p.height + 6)
        draw.rectangle([0, y, w + 55, y + h], outline='#555555')
        draw.line([43, y, 43, y + h], fill='#555555')
        draw.text((8, y + h // 2 - 10), str(n), font=font75('Bold'), fill='black')
        dst.paste(p, (49, y + (h - p.height) // 2))
        y += h
    factor = min(3, 1200 / max(dst.size))
    return dst.resize((round(dst.width * factor), round(dst.height * factor)), Image.Resampling.LANCZOS)

def json80(out):
    try:

        def pairs(items):
            if len(dict(items)) != len(items):
                raise ValueError('duplicate ids')
            return dict(items)
        a = json.loads(re.sub('^\\x60\\x60\\x60(?:json)?\\s*|\\s*\\x60\\x60\\x60$', '', out['raw'].strip()), object_pairs_hook=pairs)
        return {str(k): str(v).strip() if isinstance(v, (str, float, int)) and norm64(v) not in ['null', 'unreadable'] else '' for k, v in a.items()}
    except Exception:
        return {}

def crop80(im, g, keys, d):
    if not keys:
        return ({}, None)
    b = [dict(box=g['boxes'][k]) for k in keys]
    tile = strip75(im, b, list(range(len(b))))
    r = read66(tile, d, 'Transcribe this two-column table. Return only one JSON object mapping each left-column ID to the exact printed text of its right cell. Keep punctuation, spaces, bracketed references, accents, signs and zeros. Join wrapped lines with a space. Use null if blank. No explanation.', min(385, 30 + 24 * len(keys)))
    a = json80(r)
    return ({k: re.sub('(?<=%)\\s+(?=\\[\\d+\\])', '', a.get(str(i), '')) for i, k in enumerate(keys)}, r)

def fallback80(bb, qs, d):
    if not qs:
        return ([], None)
    im = prepare75(bb, 'direct')
    r = read66(im, d, query75(qs, 'direct'), min(440, 60 + 36 * len(qs)))
    a = json80(r)
    return ([a.get(str(i), '') for i in range(len(qs))], r)

def parse58(raw, fields):
    try:
        vals = json.loads(raw[raw.index('{'):raw.rindex('}') + 1])
    except (ValueError, TypeError):
        return {}
    if not isinstance(vals, dict):
        return {}
    values = {}
    for k, v in vals.items():
        if norm64(k) not in fields:
            continue
        if v is None or norm64(v) in ('unknown', 'null', 'not found', 'not provided', 'n/a', 'none', ''):
            values[norm64(k)] = None
        elif type(v) in (str, int, float):
            values[norm64(k)] = ' '.join(str(v).split())
    return values

def tx64(v):
    return ''.join((c for c in norm64(v) if c.isalnum()))

def parse66(s):
    rows = []
    for line in s.splitlines():
        line = line.strip()
        if '|' not in line or not line.strip('| :-'):
            continue
        rows.append([v.strip() for v in line.removeprefix('|').removesuffix('|').split('|')])
    return rows

def grid81(im):
    a = np.asarray(im.convert('L'))
    choices = []
    for lim in [210, 180, 168, 195]:
        ys, xs = [[(l + r) // 2 for l, r in bands75((v < lim).mean(1) > 0.73) if r - l < 6] for v in (a, a.T)]
        if 3 <= len(xs) <= 80 and 3 <= len(ys) <= 250 and (min(np.diff(xs)) >= 9) and (min(np.diff(ys)) >= 9):
            choices.append((len(xs) * len(ys), lim, xs, ys))
    if not choices:
        return dict(boxes={}, xs=[], ys=[], limits=[])
    _, lim, xs, ys = max(choices, key=lambda x: x[0])
    return dict(xs=xs, ys=ys, lim=lim, limits=[[l, len(xx), len(yy)] for _, l, xx, yy in choices], boxes={f'{r},{c}': [x + 2, y + 2, xs[c + 1] - 2, ys[r + 1] - 2] for r, y in enumerate(ys[:-1]) for c, x in enumerate(xs[:-1])})

def axes82(im, g, q):
    if not g['boxes']:
        return [dict(k=None, why='grid') for _ in q]
    xs, ys = (g['xs'], g['ys'])
    a = 255 - np.asarray(im.convert('L'))

    def patch(i, j):
        return a[ys[i] + 3:ys[i + 1] - 3, xs[j] + 3:xs[j + 1] - 3]
    rs = match75([x for x, y in q], [patch(i, 0) for i in range(1, len(ys) - 1)])
    cs = match75([y for x, y in q], [patch(0, i) for i in range(1, len(xs) - 1)])
    log = []
    for x, y in q:
        i, u, m = rs.get(x, (0, 0, 0))
        j, v, n = cs.get(y, (0, 0, 0))
        ok = min(u, v) >= 0.7 and min(m, n) >= 0.005 and (u >= 0.79 or m >= 0.055) and (v >= 0.77 or n >= 0.045)
        log.append(dict(k=f'{i},{j}' if ok else None, why='match' if ok else 'uncertain', row=[i, u, m], col=[j, v, n]))
    return log

def occupied83(im, box):
    g = np.asarray(im.crop(box).convert('L')).astype(float)
    return int((g < min(180, np.percentile(g, 85) - 35)).sum()) >= 5

def plan83(im, q):
    g = grid81(im)
    links = axes82(im, g, q)
    for t in links:
        if t['k'] and (not occupied83(im, g['boxes'][t['k']])):
            t['why'] = 'blank'
    return (g, links)

def rows84(im, q, d):
    if not q:
        return ([], None)
    labels = list(dict.fromkeys((a for a, b in q)))
    ev = read66(im, d, 'Transcribe only the table header and rows with these first-column labels: ' + json.dumps(labels) + '. Return a Markdown table, header first. Copy ALL columns in original order, including first column. Preserve blank cells, signs, symbols and exact punctuation. No explanation.', 720)
    rows = parse66(ev['raw'])
    if not rows or ev['stop'] != 'eos':
        return ([None] * len(q), ev)
    ans = []
    for a, b in q:
        hits = [v for row in rows[1:] if len(row) == len(rows[0]) and tx64(a) and (tx64(row[0]) == tx64(a)) for col, v in zip(rows[0][1:], row[1:]) if tx64(b) and tx64(col) == tx64(b)]
        ans.append(hits[0] if len(hits) == 1 else None)
    return (ans, ev)

def clean9(v):
    return re.sub('^([$£€₹])\\s+(?=\\d)', '\\1', v or '')

def run92(bb, q):
    im = Image.open(io.BytesIO(bb)).convert('RGB')
    g, t = plan83(im, q)
    if g['ys'] and g['ys'][0] > 2 * np.median(np.diff(g['ys'])) and (len(set((x['k'].split(',')[1] for x in t if x['k']))) < 2):
        t = [dict(k=None, why='suspect header') for _ in q]
    keys = list(dict.fromkeys((z['k'] for z in t if z['why'] == 'match')))
    miss = [i for i, z in enumerate(t) if not z['k']]
    labels = list(dict.fromkeys((q[i][0] for i in miss)))
    n = max(0, len(labels) // 2 - round(len(keys) / 4)) if len(labels) > 4 else 0
    if labels and all((re.fullmatch('\\d{1,3}(?:\\s*!\\s*\\d+)?', x.strip()) for x in labels)):
        n = 0
    group = set(labels[:n])
    left = [i for i in miss if q[i][0] in group]
    right = [i for i in miss if q[i][0] not in group]

    def worker(ids, d):
        vals, c = crop80(im, g, keys, d) if d == 0 else ({}, None)
        a, r = rows84(prepare75(bb, 'compact'), [q[i] for i in ids], d) if ids else ([], None)
        return (vals, c, dict(zip(ids, a)), r)
    f = pool66.submit(worker, left, 0)
    _, _, b, r = worker(right, 1)
    cells, c, a, l = f.result()
    a.update(b)
    out = []
    for i, z in enumerate(t):
        k = z['k']
        v = cells.get(k, '') if k else a.get(i)
        z.update(candidate=v, alternative=None)
        if k and v:
            tile = 255 - np.asarray(im.crop(g['boxes'][k]).convert('L'))
            support = score75(v, tile, ('Regular', 'Bold', 'Italic'))
            z['support'] = support
            if support < 0.48 and min(z['row'][1], z['col'][1]) < 0.77:
                v = ''
        if re.search('\\b(distance|mileage|length|weight)\\b', q[i][1], re.I) and v and (not re.search('\\d', v)):
            v = ''
        z['why'] = 'pending' if not v else 'anchored' if k else 'row'
        out.append(clean9(v))
    return dict(values=out, trace=t, grid=g, calls=[c, l, r], left=left, right=right)

def predict(bb, q):
    with threadpool_limits(limits=1):
        start = now()
        h = run92(bb, q)
        elapsed = now() - start
        orig = prepare75(bb, 'direct')
        raw = read66(orig, 0, query75(q, 'direct'), 440)
        baseline = parse58(raw['raw'], [str(i) for i in range(len(q))])
        answer = []
        for i, (r, c) in enumerate(q):
            t = h['trace'][i]
            b = h['grid']['boxes'].get(t['k'])
            if b:
                dims = Image.open(io.BytesIO(bb)).size
                b = [round(100 * n / dims[ii % 2], 4) for ii, n in enumerate(b)]
            alt = h['calls'][1 if i in h['left'] else 2] if i in h['left'] or i in h['right'] else None
            answer.append(dict(r=r, c=c, p=baseline.get(str(i)) or '', v=h['values'][i] or '', support=t.get('support'), route=t['why'], box=b, kind='cell' if b else 'page', ev=alt['raw'] if alt else '', time=elapsed, base=raw['seconds']))
        from policy import apply
    return [apply(x) for x in answer]
