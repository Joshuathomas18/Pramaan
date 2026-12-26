let floor10=0,agree10=false,set10=runs.pages.some(d=>d.kind==='Holdout')?'Holdout':'Stress',pattern10='s0_05',row10=0
const page10=n=>runs.pages.find(p=>p.name===n)
const group10=g=>runs.pages.filter(d=>g==='Stress'?/^s[01]/.test(d.name):d.kind===g)
const num10=(v,n)=>n?(100*v/n).toFixed(1)+'%':'—'
const decision10=x=>x.status==='accept'&&((x.route==='anchored'&&(x.support??0)<floor10)||(agree10&&!x.agree))?'review':x.status
function counts10(xs){
 const n=xs.length,accepted=xs.filter(x=>decision10(x)==='accept'),ok=accepted.filter(x=>x.structuredOK).length,r=xs.filter(x=>decision10(x)==='review').length
 return {n,ok,e:accepted.length-ok,r,a:n-r-accepted.length,t:accepted.length}
}
function tiles10(list){return '<div class="tiles10">'+list.map(([v,l,c])=>`<div class="${c||''}"><strong>${esc(v)}</strong>${esc(l)}</div>`).join('')+'</div>'}
const head10=(title,text)=>`<div class="eyebrow blue">Pramaan 12 &nbsp; / &nbsp; Kaggle replay</div><h1>${title}</h1><p class="intro">${text}</p>`
function risk(){
 nav('risk')
 main.innerHTML=head10('Release <span class="blue">policy</span>','Change the decision rules on recorded answers. The source reads stay fixed.')+
 `<div class="panel controls10"><select aria-label="Dataset" id="ds10">${['Holdout','Stress','Development'].filter(s=>group10(s).length).map((s,i)=>`<option value="${s}" ${s===set10?'selected':''}>${s==='Stress'?'Synthetic stress · 320':s==='Development'?'Development · 512':'Prior holdout · 256'}</option>`).join('')}</select><label>Minimum crop support <output id="number10"></output><input id="slider10" type="range" min="0" max="100" value="${floor10*100}"></label><label><input type="checkbox" id="agree10" ${agree10?'checked':''}> Require direct agreement</label>${button('reset10','Reset','outline')}</div><div id="summary10"></div>`
 $('#slider10').oninput=e=>{floor10=+e.target.value/100;summary10()}
 $('#agree10').onchange=e=>{agree10=e.target.checked;summary10()}
 $('#ds10').onchange=e=>{set10=e.target.value;summary10()}
 summary10()
}
function summary10(){
 $('#number10').textContent=floor10.toFixed(2)
 const xs=group10(set10).flatMap(d=>d.rows.map((x,i)=>({...x,i,source:d.name}))),{n,t,ok,e,r,a}=counts10(xs)
 const rows=runs.stats.filter(x=>x.group===set10)
 $('#summary10').innerHTML=tiles10([[ok,'Correct releases'],[e,'Silent errors','red10'],[num10(ok,t),'Precision'],[num10(t,n),'Coverage'],[r,'Review'],[a,'Abstain']])+
 `<div class="stack10">${[ok,e,r,a].map((v,i)=>`<i style="width:${100*v/n}%;background:${['#167660','#bb493d','#edb962','#93a5ba'][i]}"></i>`).join('')}</div>
 <p>Of ${n} requests, ${t} would be released. ${r+a} remain unresolved (${num10(r+a,n)}). Crop support measures visual similarity. Row reads bypass this slider. Agreement applies to both routes.</p>
 <div class="spread section"><h2>Frozen policies</h2>${button('download10','Export decisions','outline')}</div><div class="panel scroll"><table><thead><tr><th>Method</th><th>Correct</th><th>Silent</th><th>Precision</th><th>Coverage</th><th>Review</th><th>Abstain</th><th>P95 / page</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${esc(x.mode)}</td><td>${x.correct}</td><td>${x.silent}</td><td>${x.precision??'—'}%</td><td>${x.coverage}%</td><td>${x.review}</td><td>${x.abstain}</td><td>${x.p95.toFixed(2)}s</td></tr>`).join('')}</tbody></table></div>
 <p>Standard checks field format and evidence. Guarded adds 0.80 crop support. Strict also requires direct agreement. P95 measures one T4 for direct reads, two for structured extraction and the full paired request for strict. A blank baseline counts as an abstention. All pages contain 16 lookups.</p>
 <details class="panel pad10"><summary>Inspect ${e} wrong releases under current settings</summary>${xs.filter(x=>decision10(x)==='accept'&&!x.structuredOK).map(x=>`<p>${button('inspect10:'+x.source+':'+x.i,'Inspect','outline')} ${esc(x.r)} / ${esc(x.c)} · ${esc(x.v)} → expected ${esc(x.gold??'no unique answer')}</p>`).join('')}</details>`
}
function lab(){
 nav('lab')
 const d=page10(pattern10),clean=page10(pattern10.slice(0,3)+'00'),x=d.rows[row10],q=clean.rows[row10],a=runs.stats.find(s=>s.group===d.kind&&s.mode==='standard')
 main.innerHTML=head10('Stress <span class="blue">lab</span>','Inspect two synthetic purchase ledgers under ten conditions. Each comparison uses the same lookup.')+
 `<div class="flex wrap"><select aria-label="Condition" id="pattern10">${group10('Stress').map(p=>`<option value="${p.name}" ${p===d?'selected':''}>${p.name[1]==='0'?'Kaveri':'Hubballi'} · ${esc(p.kind)}</option>`).join('')}</select><select aria-label="Field" id="row10">${d.rows.map((r,i)=>`<option value="${i}" ${row10===i?'selected':''}>${esc(r.r)} / ${esc(r.c)}</option>`).join('')}</select>${button('next10','Next condition →','primary')}</div>
 <div class="twins10">${[[clean,'Clean source',q],[d,d.kind,x]].map(([p,title,v])=>`<article class="panel pad10"><div class="spread"><h3>${esc(title)}</h3>${badge(v.status,v.status==='accept'?'good':'warn')}</div><button class="img10" data-a="image10:${p.name}"><img src="assets/${p.name}.webp" alt="Enlarge ${esc(title)}"></button><div class="spread"><span>Patram <b>${esc(v.p||'—')}</b></span><span>Pramaan <b>${esc(v.answer??'Held')}</b></span><span>Reference <b>${esc(v.gold??'Ambiguous / absent')}</b></span></div><p>${esc(v.reason)} ${v.status==='accept'&&!v.structuredOK?badge('Silent error','bad'):''}</p></article>`).join('')}</div>
 <h3>${esc(d.kind)} · both ledgers · 32 questions</h3>${tiles10([[a.correct,'Correct'],[a.silent,'Silent errors','red10'],[a.review,'Review'],[a.abstain,'Abstain'],[a.coverage+'%','Coverage'],[a.precision+'%','Precision']])}<p>Pen strokes are simulated. A value released for a masked, missing or ambiguous cell counts as an error. The lab uses the standard policy.</p>`
 $('#pattern10').onchange=e=>{pattern10=e.target.value;lab()}
 $('#row10').onchange=e=>{row10=+e.target.value;lab()}
}
function invoice(){
 nav('case')
 const ds=[0,1,2].map(i=>page10('msme'+i))
 const values=ds.map(p=>p.rows.map(x=>x.answer&&/^\d+$/.test(x.answer)?Number(x.answer):null))
 const [[qty,price,sub,tax,total],[iq,ip,is,it,billed],[got]]=values
 const complete=values.flat().every(v=>Number.isSafeInteger(v)&&v>0),expected=qty*price+tax
 const same=complete&&qty===iq&&got===qty&&price===ip&&sub===is&&sub===qty*price&&tax===it&&expected===total
 const fmt=n=>'₹'+n.toLocaleString('en-IN')
 const verdict=!same?'Verify source fields':expected!==billed?'Hold invoice':'Totals match'
 main.innerHTML=head10('Three-way <span class="blue">invoice check</span>','PO-417 · Synthetic MSME purchase · Steel brackets · INR')+
 `<div class="panel pad10 spread wrap"><div>${badge(verdict,verdict==='Totals match'?'good':'bad')}<h2>${same?fmt(Math.abs(billed-expected))+' difference':'Missing or inconsistent evidence'}</h2><p>${same?qty+' units × '+fmt(price)+' + '+fmt(tax)+' GST = '+fmt(expected)+' expected. Invoice shows '+fmt(billed)+'.':'Inspect the extracted fields below before reconciling.'}</p></div>${button('audit10','Export audit '+I('down'),'outline')}</div>
 <div class="tri10">${ds.map(p=>`<article class="panel pad10"><h3>${esc(p.kind)}</h3><button class="img10" data-a="image10:${p.name}"><img src="assets/${p.name}.webp" alt="Inspect ${esc(p.kind)}"></button>${p.rows.map(x=>`<div class="line10"><span>${esc(x.r==='Steel brackets'?x.c:x.r)}</span><b>${esc(x.answer??'Held')}</b></div>`).join('')}<small>Structured read · ${p.rows[0].time.toFixed(2)}s</small></article>`).join('')}</div>
 <div class="panel pad10"><h3>Reconciliation evidence</h3><p>${same?'The order and invoice agree on quantity, unit price, subtotal and GST. The receipt confirms '+got+' units. '+(billed!==expected?'The invoice total conflicts with its own line items. Route the invoice for review.':'The total balances.'):'Request a manual check of all three documents.'}</p><details><summary>Developer view · extraction, decisions and evidence</summary><pre>${esc(JSON.stringify({verdict,expected:same?expected:null,documents:ds.map(p=>p.rows.map(({r,c,p,v,status,reason,answer,box})=>({r,c,p,v,status,reason,answer,box})))},null,2))}</pre></details></div><p>Documents were paired in advance. This check uses accepted model reads only. No payment is initiated.</p>`
 main.querySelector('[data-a=audit10]').onclick=()=>download('PO-417',{verdict,expected:same?expected:null,documents:ds})
}
document.addEventListener('click',e=>{
 const [k,b,idx10]=(e.target.closest('[data-a]')?.dataset.a||'').split(':')
 if(['case','risk','lab'].includes(k))scrollTo(0,0)
 if(k==='reset10'){floor10=0;agree10=false;risk()}
 if(k==='next10'){pattern10=pattern10.slice(0,3)+String((+pattern10.slice(-2)+1)%10).padStart(2,'0');lab()}
 if(k==='inspect10'){
 const x=page10(b).rows[+idx10]
 modal.classList.add('big10');modal.onclose=()=>modal.classList.remove('big10')
 dialog(x.r+' / '+x.c,`<p>Direct · ${esc(x.p||'—')} &nbsp; Structured · ${esc(x.v)} &nbsp; Reference · ${esc(x.gold??'No unique value')}</p><img style="width:100%" src="assets/${b.replace(/^d/,'')}.webp" alt="Source"><pre>${esc(x.ev)}</pre>`)
 }
 if(k==='image10'){modal.classList.add('big10');modal.onclose=()=>modal.classList.remove('big10');dialog(page10(b).kind,`<img style="width:100%" src="assets/${b.replace(/^d/,'')}.webp" alt="Original page">`)}
 if(k==='download10')download('policy',{floor10,agree10,set10,rows:group10(set10).flatMap(d=>d.rows.map(x=>({...x,document:d.name,status:decision10(x),answer:decision10(x)==='accept'?x.v:null,reason:decision10(x)!==x.status?'Custom policy restriction':x.reason})))})
})
