'use strict'
const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog')
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))
const paths={logo:'M12 2 3 6v6q1 7 9 10 8-3 9-10V6z M7.5 12l3 3 6-6',up:'M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5',down:'M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5',right:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',ok:'M4 12l5 5L20 6',close:'M5 5l14 14M5 19 19 5',add:'M5 12h14M12 5v14',sub:'M5 12h14',fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',copy:'M8 8h12v13H8z M4 16H3V3h12v1',doc:'M5 3h10l4 4v14H5zM9 11h6m-6 4h4',help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 3q-1 .6-1 2m0 3v.1',switch:'M3 7h17l-4-4M21 17H4l4 4',zoom:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M6 10h8m-4-4v8'}
const I=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"><path d="${paths[k]}"/></svg>`
const button=(action,label,cls='',title='')=>`<button data-a="${action}" class="${cls}" ${title?'aria-label="'+title+'" title="'+title+'"':''}>${label}</button>`
const icon=(a,k,title)=>button(a,I(k),'icon',title)
const badge=(text,cls='')=>`<span class="pill ${cls}">${esc(text)}</span>`
const normal=s=>String(s||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase()
const outcome=(v,g)=>!v?'Review':g===undefined?'Returned':normal(v)===normal(g)?'Correct':'Mismatch'
const flag=(v,g)=>!v?badge('No value','warn'):badge(outcome(v,g),{Correct:'good',Mismatch:'bad',Review:'warn'}[outcome(v,g)]||'')
const records=docs.flatMap(d=>d.q.map((x,i)=>({...x,id:d.id,i})))
let log=[],recent=[],doc,idx=0,zoom=1,page=1,view='home',mode=0,filter='all',gpu=false,backend=false,busy=false,uploads=[],file,serial=0
try{log=JSON.parse(localStorage.getItem('pramaan92log')||'[]');recent=JSON.parse(localStorage.getItem('pramaan92recent')||'[]')}catch{}
const lookup=id=>[...docs,...uploads].find(d=>d.id===id)
const reviewed=(id,i)=>log.find(r=>r.id===id&&r.i===i)
const pending=()=>[...records,...uploads.flatMap(d=>d.q.map((x,i)=>({...x,id:d.id,i})))].filter(x=>(x.status?x.status!=='accept':!x.v)&&!reviewed(x.id,x.i))
function persist(){try{localStorage.setItem('pramaan92log',JSON.stringify(log.filter(l=>!l.id.startsWith('u'))));localStorage.setItem('pramaan92recent',JSON.stringify(recent))}catch{notice('This browser only supports session history.')}}
let tm
function notice(msg){clearTimeout(tm);$('#toast').textContent=msg;tm=setTimeout(()=>$('#toast').textContent='',3400)}
function nav(v){
 showGuide(v)
 view=v;document.body.className=v==='doc'?'work':''
 $('header').innerHTML=`<div class="brand">${button('home',I('logo')+' Pramaan','logo')}<span class="tag">Patram 1.5</span></div><nav>${[['home','Workspace'],['review','Review ('+pending().length+')'],['lab','Stress lab'],['case','Invoice check'],['proof','Live results'],['risk','Reliability'],['eval','History']].map(([a,l])=>button(a,l,(v==='doc'?'home':v)===a?'active':'')).join('')}</nav><div class="flex">${badge(v==='doc'&&doc?.imported?'Imported run':v==='doc'&&doc?.user?(gpu?'ZeroGPU · on demand':'Kaggle setup'):gpu?'ZeroGPU · on demand':'Benchmark replay',gpu?'good':'blue')}${icon('help','help','About Pramaan')}</div>`
}
function dialog(title,html){modal.innerHTML=`<div class="spread"><h2>${esc(title)}</h2>${icon('close','close','Close')}</div>`+html;if(!modal.open)modal.showModal()}
function mini(n){return `<div class="mini"><i></i><i></i><svg viewBox="0 0 64 32" fill="none" stroke="currentColor" stroke-width="2">${['<path d="M1 27L13 18L23 22L35 7L46 13L61 2"/><path opacity=".15" fill="currentColor" d="M1 27L13 18L23 22L35 7L46 13L61 2V31H1Z"/>','<path stroke-width="7" d="M6 31V19M19 31V10M32 31V15M45 31V5M58 31V13"/>','<circle cx="31" cy="16" r="12" opacity=".24" stroke-width="7"/><path stroke-width="7" d="M31 4a12 12 0 1 1-12 12"/>'][n]}</svg><i></i></div>`}
function home(){
 nav('home')
 main.innerHTML=`<div class="lead12"><div><div class="eyebrow blue">Track 03 &nbsp; / &nbsp; Patram 1.5 · Table verification</div><h1>87.9% fewer <span class="blue">silent errors</span></h1><p>58 wrong releases fell to 7 on 416 lookups across 26 previously tested tables.</p></div><div class="counts12"><div><b>98.28%</b>Precision</div><div><b>97.84%</b>Coverage</div><div><b>2.16%</b>Review</div></div></div>
 <div class="bar12">${button('proof','Explore results & 7 failures '+I('right'),'blue')}<a href="https://huggingface.co/spaces/JOSHZUZUZZU/pramaan-patram/tree/main" target="_blank" rel="noopener">Public code ↗</a><a href="https://pramaan-patram-92.lenskart-vis-3085.chatgpt.site/Pramaan12_evaluation.zip">Evaluation kit ↓</a></div>
 <div class="hero"><article class="feature"><div class="eyebrow">Guided example &nbsp; / &nbsp; Finance</div><div><h2>Spot the<br>silent error.</h2><p>Trace a misread digit back to the original table.</p>${button('open:3:1','Inspect example '+I('right'),'dark')}</div>
 <div class="paper" aria-hidden="true">Market performance<i></i><i></i><div class="grid">${['Index','2008','2009','2010','Stryker','54.01','68.44','73.84','S&P 500','63.00','79.68','91.68','Health','77.19','92.40','95.08'].map(v=>`<span class="${v==='92.40'?'target':''}">${v}</span>`).join('')}</div><i></i><i></i></div>
 <div class="float"><div class="spread">Patram <b><s>82.40</s></b></div><div class="spread">Pramaan <b class="blue">92.40 ${I('ok')}</b></div></div></article>
 <article class="drop"><div><span class="uploadicon">${I('up')}</span><b>Try your own table</b><p>${gpu?'Choose a file. Enter a question or select row and column labels. Only upload documents you may share with Hugging Face.':'Try an image or PDF in the public Patram workspace. Choose a page and confirm the fields before running.'}</p>${gpu?button('upload','Choose file '+I('up'),'primary'):'<a class="launch12" href="https://joshzuzuzzu-pramaan-patram.hf.space/" target="_blank" rel="noopener">Open live upload ↗</a>'+button('upload','Local preview or import','outline')}<small>PDF, JPG, PNG or WebP · 15 MB · Shared GPU</small></div></article></div>
 <div class="teaser spread"><div><b>Would you release this invoice?</b> &nbsp; Three documents, one payment discrepancy.</div>${button('case','Reconcile PO-417 '+I('right'),'outline')}</div>
 <div class="spread section"><h2>Explore documents</h2>${button('browse','All 32 documents '+I('right'),'blue')}</div>
 <div class="examples">${[['Financials','Consolidated earnings','4'],['Sport','Race winners','21'],['Review queue','Player transfers','15']].map(([cat,title,id],i)=>`<button class="example tone${i}" data-a="open:${id}:${i===1?7:i===2?docs[15].q.findIndex(x=>!x.v):0}"><div><div class="eyebrow">${cat}</div><strong>${title}</strong><small>16 questions &nbsp; ↗</small></div>${mini(i)}</button>`).join('')}</div>
 ${recent.length||uploads.length?'<h3 class="miniheading">Recently opened</h3><div class="panel">'+[...uploads,...recent.map(lookup).filter(Boolean)].slice(0,5).map(card).join('')+'</div>':''}
 <div class="spread foot">Pramaan 12 &nbsp; · &nbsp; Built with Patram 1.5-7B ${button('about','Data & methodology ↗')}</div>`
 const dr=$('.drop');dr.ondragover=e=>{e.preventDefault();dr.classList.add('over')};dr.ondragleave=()=>dr.classList.remove('over');dr.ondrop=e=>{e.preventDefault();dr.classList.remove('over');loadFile(e.dataTransfer.files[0])}
}
function card(d){return `<button class="record" data-a="open:${d.id}:0">${d.pdf?I('doc'):'<img alt="" src="'+d.src+'">'}<span>${esc(d.name)}<small>${esc(d.part)} · ${d.q.length} questions</small></span>${I('right')}</button>`}
function browse(){
 dialog('Document library','<p>Search by document, row or column. Select a result to open its source and questions.</p><input id="find" style="margin-top:14px" placeholder="Search documents, fields or rows" aria-label="Search documents"><div id="library" class="list"></div>')
 $('#find').oninput=e=>$('#library').innerHTML=[...uploads,...docs].filter(d=>normal(d.name+' '+d.q.map(q=>q.r+' '+q.c).join(' ')).includes(normal(e.target.value))).map(card).join('')||'<p>No matching documents.</p>'
 $('#find').dispatchEvent(new Event('input'));$('#find').focus()
}
function openDoc(id,i){
 doc=lookup(id);if(!doc)return notice('Reopen the original file first.')
 idx=+i||0;zoom=1;filter='all';page=doc.q[idx]?.page||1
 if(idx<0||idx>=doc.q.length||!Number.isInteger(idx))idx=0; if(!doc.user){recent=[id,...recent.filter(v=>v!==id)].slice(0,5);persist()}
 workspace();scrollTo(0,0)
}
function answer(name,v,g){return `<div class="answer">${name}<b>${esc(v||'Held')}</b>${flag(v,g)}</div>`}
function source(x){
 if(!x)return ''
 if(x.kind==='annotation')return 'Hand-marked cell for this example'
 if(x.box)return 'Detected cell · '+x.box.slice(0,2).map(v=>v.toFixed(1)+'%').join(', ')
 if(x.ev)return 'Row transcript · No cell coordinates'
 return 'Source page · No cell coordinates'
}
function workspace(){
 nav('doc')
 const x=doc.q[idx],d=doc,u=d.user
 main.innerHTML=`<div class="spread wrap"><div class="flex">${icon('home','back','Back to workspace')}<h2 class="docTitle">${esc(d.name)}</h2></div><div class="actions">${button('browse',I('switch')+' Switch document','outline')}${d.q.length?button('export',I('down')+' Export','primary'):''}</div></div>
 <div class="panels"><article class="panel viewer"><div class="bar spread"><h3>Source document</h3><div class="tools">${icon('minus','sub','Zoom out')}<small id="scale">100%</small>${icon('plus','add','Zoom in')}${icon('fit','fit','Fit width')}${button('wide','Expand','chip')}</div></div>
 ${d.pdf&&backend?`<div class="pagebar flex">${icon('prevpage','back','Previous page')} Page ${page} of ${d.count} ${icon('nextpage','right','Next page')}</div>`:''}
 <div class="canvas">${d.pdf&&!backend?`<object data="${d.src}" type="application/pdf"><a href="${d.src}" target="_blank">Open PDF</a></object>`:`<div class="sheet"><img src="${d.pdf?d.pages[page]:d.src}" alt="${esc(d.name)}">${x?.box&&(!d.pdf||page===x.page)?`<div class="mark" style="left:${x.box[0]}%;top:${x.box[1]}%;width:${x.box[2]-x.box[0]}%;height:${x.box[3]-x.box[1]}%"></div>`:''}</div>`}</div>
 <div class="lens" hidden><div><b>Source detail</b><small>Enlarged from the original</small></div><canvas></canvas></div><div class="caption"><div class="small">${x?source(x):'Document preview'} ${x?.page?' · Result from page '+x.page:''}</div>${x?`<b>${esc(x.r)}</b> &nbsp; / &nbsp; ${esc(x.c)}`:esc(d.part)}</div></article>
 <article class="panel side"><div class="spread"><span class="eyebrow blue">${u?d.part:'Benchmark replay'}</span>${badge(u?'My document':'TableVQA-Bench')}</div>
 ${u&&!d.imported?queryForm():''}
 ${x?result(x):''}</article></div>
 ${d.q.length?`<div class="spread section"><h2>All questions (${d.q.length})</h2><div class="actions">${['all','different','held','errors'].map((v,i)=>button('filter:'+v,['All','Disagreements','Held','Mismatches'][i],filter===v?'chip primary':'chip')).join('')}</div></div><div id="rows" class="panel scroll"></div>`:''}`
 if(d.q.length)table()
 if(x?.box&&$('.mark')){
  const img=$('.sheet img'),lens=$('.lens'),cv=$('.lens canvas')
  const draw=()=>{
   const [l,t,r,b]=x.box.map((v,i)=>v*(i%2?img.naturalHeight:img.naturalWidth)/100)
   cv.width=Math.round(r-l);cv.height=Math.round(b-t)
   cv.getContext('2d').drawImage(img,l,t,r-l,b-t,0,0,cv.width,cv.height)
   cv.style.width=Math.min(310,cv.width*2.4)+'px';lens.hidden=false
   if(img.naturalHeight>img.naturalWidth*.65)$('.canvas').scrollTop=(t+b)/2*img.width/img.naturalWidth-$('.canvas').clientHeight/2
  }
  if(img.complete&&img.naturalWidth)draw();else img.onload=draw
 }
 setZoom(zoom)
 if($('#ask')){ $('#ask').onsubmit=ask;if(gpu)assist12() }
}
function result(x){
 const h=reviewed(doc.id,idx)
 return `<label for="questions">Choose a lookup</label><select id="questions">${doc.q.map((q,i)=>`<option value="${i}" ${idx===i?'selected':''}>${i+1}. ${esc(q.r)} · ${esc(q.c)}</option>`).join('')}</select>
 <h2>${/^\d{4}$/.test(x.c)?'What was the value of '+esc(x.r)+' in '+esc(x.c)+'?':'What is the '+esc(x.c)+' for '+esc(x.r)+'?'}</h2>
 <div class="pair">${answer('Patram 1.5',x.p,x.gold)}${answer('Structured read',x.v,x.gold)}</div>
 <div class="verdict">${badge(x.status||'Legacy run',x.status==='accept'?'good':'warn')} ${esc(x.reason||'No decision recorded.')}</div><div class="evidence"><strong>${x.gold!==undefined?'Reference answer · '+esc(x.gold):'Unlabelled document'}</strong>
 <p>${!x.v?'Pramaan could not resolve a unique, readable value. Check the source before release.':x.route==='anchored'?'Pramaan read a crop at the matched row and column. A location match can still contain an OCR error.':'Patram transcribed the row. Pramaan matched the row label and column heading to a single value. This is a single read.'}</p>
 ${x.ev?`<details><summary>Inspect row transcript</summary><pre>${esc(x.ev)}</pre></details>`:''}</div>
 ${h?`<p><b>Human decision</b> · ${esc(h.action)} ${esc(h.value)}</p>`:''}
 <div class="actions">${button('decide',I('ok')+' '+(h?'Edit decision':'Review answer'),'outline')}${x.box?button('locate',I('zoom')+' Locate cell','blue'):''}${x.v&&(!x.status||x.status==='accept')?icon('copy','copy','Copy answer'):''}</div>
 <p class="small" style="font-size:12px;margin-top:16px">${doc.user?'Recorded call · Patram '+x.base.toFixed(2)+'s / Pramaan '+x.time.toFixed(2)+'s':`Recorded page time · Patram ${doc.base}s / Pramaan ${doc.time}s · 16 lookups`}</p>`
}
function setZoom(v){zoom=Math.max(.5,Math.min(6,v));if($('.sheet'))$('.sheet').style.width=zoom*100+'%';$('#scale').textContent=Math.round(zoom*100)+'%'}
function table(){
 const selected=doc.q.map((x,i)=>({...x,i})).filter(x=>filter==='all'||filter==='different'&&normal(x.v)!==normal(x.p)||filter==='held'&&(x.status?x.status!=='accept':!x.v)||filter==='errors'&&outcome(x.v,x.gold)==='Mismatch')
 $('#rows').innerHTML=`<table><thead><tr><th>Row</th><th>Column</th><th>Patram</th><th>Pramaan</th><th>Result</th><th>Decision</th></tr></thead><tbody>${selected.map(x=>`<tr data-a="choose:${x.i}" class="pick ${x.i===idx?'selected':''}"><td>${button('choose:'+x.i,esc(x.r),'blue')}</td><td>${esc(x.c)}</td><td>${esc(x.p||'—')}</td><td>${esc(x.v||'—')}</td><td>${x.status&&x.status!=='accept'?badge(x.status,'warn'):flag(x.v,x.gold)}</td><td>${esc(reviewed(doc.id,x.i)?.action||'—')}</td></tr>`).join('')}</tbody></table>${selected.length?'':'<p class="info">No results for this filter.</p>'}`
}
function review(){
 nav('review');let a=pending()
 main.innerHTML=`<h1>Review <span class="blue">queue</span></h1><p class="intro">${a.length} unresolved answers. Decisions are saved separately from the original results.</p>
 <div class="panel">${a.map(x=>`<button class="record" data-a="open:${x.id}:${x.i}">${badge(x.status||'Held','warn')}<span>${esc(x.r)} · ${esc(x.c)}<small>${esc(lookup(x.id).name)}</small></span>${I('right')}</button>`).join('')||'<p class="info">All held answers have a decision.</p>'}</div>
 <div class="spread section"><h2>Decision history</h2>${button('history','Export history','outline')}</div><div class="panel">${log.map(l=>`<button class="record" data-a="open:${l.id}:${l.i}"><span>${esc(l.action)} · ${esc(l.value)}<small>${esc(l.r)} / ${esc(l.c)} · ${new Date(l.time).toLocaleString()}</small></span>${I('right')}</button>`).join('')||'<p class="info">Your first decision will appear here.</p>'}</div>`
}
function decide(){
 const x=doc.q[idx]
 dialog('Review answer',`<p>${esc(x.r)} / ${esc(x.c)}</p><label for="decision">Final value</label><input id="decision" maxlength="400" value="${esc(reviewed(doc.id,idx)?.value||x.v)}"><p>Choose Accept original to keep a candidate. To correct it, edit Final value and choose Save value. Reject leaves it unanswered. Scores stay unchanged.</p><div class="actions">${x.v?button('save:Accepted','Accept original','outline'):''}${button('save:Rejected','Reject','outline')}${button('save:Corrected','Save value','primary')}</div>`)
}
function save(a){
 const x=doc.q[idx],v=a==='Accepted'?x.v:a==='Rejected'?'':$('#decision').value.trim()
 if(!v&&a==='Corrected')return $('#decision').focus()
 log.unshift({id:doc.id,i:idx,r:x.r,c:x.c,time:Date.now(),action:a,value:v});persist();modal.close();workspace();notice('Decision saved')
}
const pct=n=>(n*100).toFixed(2)+'%'
function evalView(){
 nav('eval')
 const a=mode?hold:records,keys=mode?['v86','v92']:['p','v'],labels=mode?['Pramaan 8.6','Pramaan 9.2']:['Patram 1.5','Pramaan 9.2']
 const stats=keys.map(k=>{
  const n=a.length,c=a.filter(x=>outcome(x[k],mode?x.reference:x.gold)==='Correct').length,h=a.filter(x=>!x[k]).length,e=n-c-h
  const times=mode?[...new Map(a.map(x=>[x.page,+x['wall'+k.slice(1)]])).values()]:docs.map(d=>k==='p'?d.base:d.time)
  times.sort((x,y)=>x-y)
  const quant=f=>{const b=(times.length-1)*f,i=Math.floor(b);return (times[i]+(b-i)*(times[i+1]-times[i])).toFixed(2)+' s'}
  return [c,e,h,pct(c/(n-h)),pct(c/n),pct((n-h)/n),pct(h/n),quant(.5),quant(.95)]
 })
 const [s,t]=stats
 main.innerHTML=`<h1>Historical <span class="blue">results</span></h1><p class="intro">Stage 9.2 · Kaggle · Two Tesla T4 GPUs · Patram 1.5-7B · 16 questions per table</p>
 <div class="actions">${button('eval:0','Development · 512',mode?'outline':'primary')}${button('eval:1','Holdout · 256',mode?'primary':'outline')}${button('audit',I('down')+' Export results','blue')}</div>
 <div class="kpis">${[['Silent errors',s[1]+' → '+t[1]],['Correct answers',s[0]+' → '+t[0]],['P95 latency',t[8]]].map(([k,n],i)=>`<div class="tone${i}"><span class="eyebrow">${k}</span><b>${n}</b></div>`).join('')}</div>
 <div class="hero"><div class="panel scroll"><table class="tally"><thead><tr><th>Metric</th><th>${labels[0]}</th><th>${labels[1]}</th></tr></thead><tbody>${['Correct','Silent errors','Held for review','Precision','Overall accuracy','Coverage','Review rate','Median per page','P95 per page'].map((k,i)=>`<tr><td>${k}</td><td>${s[i]}</td><td><b>${t[i]}</b></td></tr>`).join('')}</tbody></table></div>
 <div class="panel info"><h3>How to read these results</h3><p>${mode?'16 additional tables, selected after the policy was frozen. Open Reliability for the later paired Patram run.':'32 tables used during development. Patram used one GPU per page. Pramaan could use both. Use the holdout for the independent check.'}</p>
 ${stats.map((v,i)=>`<strong>${labels[i]}</strong><div class="meter">${v.slice(0,3).map(n=>`<i style="width:${n/a.length*100}%"></i>`).join('')}</div>`).join('')}
 <small>Green · Correct &nbsp; Red · Silent error &nbsp; Gold · Review</small>
 <p>Precision counts correct releases among answers given. Accuracy uses every question. Coverage includes every released answer. Review includes blanks.</p>
 <p>Times start with loaded models and resident images. Upload, PDF rendering and model startup are excluded.</p>${button('about','View methodology ↗','blue')}</div></div>
 <div class="section spread"><h2>Remaining silent errors</h2></div><div class="panel scroll"><table><thead><tr><th>Row / column</th><th>Reference</th><th>Pramaan 9.2</th></tr></thead><tbody>${a.filter(x=>outcome(x[keys[1]],mode?x.reference:x.gold)==='Mismatch').map(x=>`<tr><td>${mode?esc(x.label+' / '+x.header):button('open:'+x.id+':'+x.i,esc(x.r+' / '+x.c),'blue')}</td><td>${esc(mode?x.reference:x.gold)}</td><td>${esc(x[keys[1]])}</td></tr>`).join('')}</tbody></table></div>`
}
function download(name,obj){
 const url=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'})),a=document.createElement('a')
 a.href=url;a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
function queryForm(){
 if(!gpu)return kaggleForm()
 return `<form id="ask"><h3 class="miniheading">Look up table values</h3><div id="assist12"></div><p>One row and column per line, separated by |. Up to 16 questions.</p><label for="queries">Row | Column</label><textarea id="queries" required rows="3" placeholder="Net income | 2012"></textarea><button class="primary" id="run" type="submit">Run on ZeroGPU</button><p id="progress" role="status"></p></form>`
}
async function ask(e){
 e.preventDefault();if(busy)return
 const q=$('#queries').value.trim().split('\n').map(l=>l.split('|').map(s=>s.trim()))
 if(q.length>16||q.some(x=>x.length!==2||x.some(y=>!y||y.length>150)))return notice('Use 1–16 lines of Row | Column, up to 150 characters each.')
 if(!gpu)return packageForKaggle(doc,q)
 const d=doc,pg=page
 busy=true;document.body.classList.add('busy');$('#progress').textContent='Reading page '+pg+' with Patram and Pramaan…'
 try{
 const form=new FormData();form.append('file',d.file);form.append('page',pg);form.append('queries',JSON.stringify(q))
 const r=await fetch('/api/run',{method:'POST',body:form}),a=await r.json()
 if(!r.ok)throw Error(a.detail||'Inference failed.')
 const result=a;if(!Array.isArray(a.rows))throw Error('No answers returned. Try the recorded examples.');const pos=d.q.length;d.q.push(...result.rows);if(doc===d&&view==='doc'){idx=pos;page=pg;workspace()}notice('Saved '+result.rows.length+' lookups.')
 }catch(e){notice(e.message);if($('#progress'))$('#progress').textContent=e.message}finally{busy=false;document.body.classList.remove('busy')}
}
async function renderPDF(d,pg){
 if(d.pages[pg])return
 const f=new FormData();f.append('file',d.file);f.append('page',pg)
 const r=await fetch('/api/page',{method:'POST',body:f})
 if(!r.ok)throw Error('Could not render this PDF. Use an unlocked PDF of up to 50 pages.')
 d.count=+r.headers.get('X-Pages');d.pages[pg]=URL.createObjectURL(await r.blob())
}
async function loadFile(f){
 if(!f)return
 try{
 if(f.size>15*1024**2)throw Error('Choose a file up to 15 MB.')
 if(/\.json$/i.test(f.name)){
 const data=JSON.parse(await f.text())
 if(data.version==='pramaan-run-1'){
   if(typeof data.png!=='string'||!/^[a-zA-Z0-9+/]+=*$/.test(data.png)||!Array.isArray(data.rows)||!data.rows.length||data.rows.length>16)throw Error('Invalid run bundle.')
   const src='data:image/png;base64,'+data.png,img=new Image();img.src=src;await img.decode()
   if(img.naturalWidth*img.naturalHeight>20000000)throw Error('Image too large.')
   const q=data.rows.map(x=>{
    if(!['r','c','v','p','route','ev'].every(k=>typeof x[k]==='string')||![x.time,x.base].every(v=>Number.isFinite(v)&&v>=0))throw Error('Invalid result fields.')
    const box=Array.isArray(x.box)&&x.box.length===4&&x.box.every(v=>Number.isFinite(v)&&v>=0&&v<=100)&&x.box[2]>x.box[0]&&x.box[3]>x.box[1]?x.box:null
    const status=['accept','review','abstain'].includes(x.status)?x.status:null
    return {status,answer:status==='accept'?x.v:null,reason:typeof x.reason==='string'?x.reason:'',r:x.r,c:x.c,v:x.v,p:x.p,route:x.route,ev:x.ev,time:x.time,base:x.base,box,kind:box?'cell':'page'}
   })
   const d={id:'u'+ ++serial,user:true,imported:true,name:String(data.name||'Kaggle page').slice(0,160),q,src,part:'Imported run',pdf:false}
   uploads.unshift(d);openDoc(d.id,0);return
  }
  if(data.version!=='pramaan92'||!Number.isInteger(data.sample)||!docs[data.sample])throw Error('Use a Kaggle run JSON or benchmark example export.')
 openDoc(String(data.sample),Number.isInteger(data.selection)?data.selection:0);return
 }
 const pdf=/\.pdf$/i.test(f.name)
 if(!pdf&&!/\.(jpg|jpeg|png|webp)$/i.test(f.name))throw Error('Choose a PDF, JPG, PNG or WebP.')
 const d={id:'u'+ ++serial,user:true,name:f.name,src:URL.createObjectURL(f),q:[],pages:{},part:gpu?'Live inference':'Kaggle setup',file:f,pdf}
 if(pdf&&backend)await renderPDF(d,1)
 if(!pdf){const img=new Image();img.src=d.src;await img.decode()}
 uploads.unshift(d);openDoc(d.id,0)
 }catch(e){notice(e.message)}
}
function about(){dialog('Data & methodology',`<p>Pramaan 12 uses BharatGen’s <a href="https://huggingface.co/bharatgenai/Patram1.5-7B" target="_blank" rel="noopener">Patram 1.5-7B</a> for all reading. It matches table coordinates, reads selected cells and reads uncertain rows in groups. A single row read can still be wrong.</p><p>Replay uses saved Kaggle predictions on generated cell lookups. Scores normalize Unicode, case and repeated whitespace. P95 uses linear interpolation. The development and holdout sets contain different images and label pairs.</p><p>Source images and derived questions from <a href="https://huggingface.co/datasets/terryoo/TableVQA-Bench" target="_blank" rel="noopener">terryoo/TableVQA-Bench</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Images converted to WebP. The market performance overlay is hand annotated.</p><p>Independent hackathon project. Benchmark decisions stay in this browser. Uploaded document history lasts for the session only.</p>`)}
document.addEventListener('click',async e=>{
 const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return
 const [k,b,c]=a.split(':')
 if(modal.open&&k!=="fail12")modal.close()
 if(['home','eval','review','risk','lab','case'].includes(k))scrollTo(0,0)
 switch(k){
 case 'risk':risk();break
 case 'lab':lab();break
 case 'case':invoice();break
 case 'home':home();break
 case 'browse':browse();break
 case 'open':openDoc(b,c);break
 case 'review':review();break
 case 'eval':mode=+(b||0);evalView();break
 case 'audit':download(mode?'holdout':'development',mode?hold:records);break
 case 'about':about();break
 case 'help':dialog('How to use Pramaan',`<p>Start with the market performance example. Choose any recorded lookup to compare the two answers and inspect its source. Open Review to resolve held answers.</p><p>Open live upload to ask a table question. Confirm the proposed pair before running. The recorded examples use no GPU time. Only use public, synthetic or permitted documents.</p>${button('open:3:1','Inspect example','primary')}${button('about','Methodology','blue')}`);break
 case 'choose':idx=+b;page=doc.q[idx].page||1;workspace();scrollTo(0,0);break
 case 'filter':filter=b;workspace();break
 case 'wide':document.body.classList.toggle('focus');e.target.textContent=document.body.classList.contains('focus')?'Restore':'Expand';break
 case 'minus':setZoom(zoom-.25);break
 case 'plus':setZoom(zoom+.25);break
 case 'fit':setZoom(1);break
 case 'locate':if(doc.pdf&&doc.q[idx].page!==page){page=doc.q[idx].page;workspace()}setZoom(2.5);$('.mark')?.scrollIntoView({block:'center',inline:'center',behavior:'smooth'});break
 case 'copy':try{await navigator.clipboard.writeText(doc.q[idx].v);notice('Answer copied')}catch{notice('Select the displayed answer to copy it.')};break
 case 'decide':decide();break
 case 'save':save(b);break
 case 'history':download('decisions',log);break
 case 'export':download('pramaan-results',{version:'pramaan92',sample:doc.user?null:+doc.id,name:doc.name,selection:idx,questions:doc.q,history:log.filter(l=>l.id===doc.id)});break
 case 'upload':$('#file').click();break
 case 'prevpage':case 'nextpage':{
 let pg=page+(k==='prevpage'?-1:1);if(pg<1||pg>doc.count)return
 try{await renderPDF(doc,pg);page=pg;idx=doc.q.findIndex(x=>x.page===pg);workspace()}catch(err){notice(err.message)}break}
 }
})
document.addEventListener('change',e=>{if(e.target.id==='questions'){idx=+e.target.value;page=doc.q[idx].page||1;workspace()}if(e.target.id==='file'){loadFile(e.target.files[0]);e.target.value=''}})
home()
if(location.protocol.startsWith('http'))fetch('/api/status').then(r=>r.json()).then(a=>{if(a.service==='pramaan'){backend=true;gpu=a.gpu;if(view==='home')home()}}).catch(()=>{})

