const live12=[["h0", "3.854", "10.649", "18.095", "ECCECCECCCECCCEC", "CCCRCCRCCCCCCCRC"], ["h1", "3.635", "5.479", "10.992", "CCCCCCCCCCCCCCCC", "CCRRCCCCRCCCCCEC"], ["h2", "3.874", "12.261", "18.397", "CCCCECCCCCCCEECC", "CCCCCCCCCCCCCCCC"], ["h3", "4.178", "18.178", "27.179", "CCCECCEEEECCEECE", "CCCCCCECCCCCCCCC"], ["h4", "3.88", "7.339", "13.412", "CCCCCCCCCCCCCCCC", "CCCCCCCCCCCCCCCC"], ["h5", "4.041", "7.464", "13.598", "CCCCCCCECCCCCCCC", "CCCCCCCCCCCCCCCC"], ["h6", "3.975", "6.881", "13.231", "CCCCCCCCCCCCCCCC", "CCCCCCCCCCCCCCCC"], ["h7", "3.687", "4.626", "10.245", "CCCCCCCCCCCCCCCC", "CCCCCCCCCCCCCCCC"], ["h8", "3.16", "5", "10.206", "CCECCCCCCCCCCCCC", "CCECCCCCCCCCCCCC"], ["h9", "4.108", "5.334", "11.399", "CCCCCCCCCCCCCCCC", "CCCCCCCCCCCCCCCC"], ["h10", "3.995", "7.536", "13.926", "CCCCECEECCCEECCC", "CCCCCCCCCCCCCCCC"], ["h11", "2.902", "3.867", "8.759", "CCCCCCECCCEECECE", "CCCCCCCCCCCCCCCC"], ["h12", "3.082", "5.103", "9.786", "CCCCCCCCCCCCCCCC", "CCCCCCCCCCCCCCCC"], ["h13", "3.814", "7.142", "13.491", "CCCCCECEEECCCCCC", "CCCCCCCCCCCCCCCC"], ["h14", "3.577", "8.019", "13.909", "CCCCCCCCCCCCCCCC", "CRCCCCCCCCCCRCRC"], ["h15", "4.118", "8.038", "14.434", "CECCECECCCCECCCC", "CCCCECCCCCEECCCC"], ["d0", "3.958", "5.702", "11.731", "CCCECCCCCEECCEEC", "CCCCCCCCCCCCCCCC"], ["d1", "3.859", "10.072", "16.367", "CCCCCCCCCCCCCCCC", "CCCCCCCCCCCCCCCC"], ["d2", "3.661", "7.312", "13.429", "CCCCCCCCCCCCCCCC", "CCCCCCCCCCCCCCCC"], ["d3", "3.214", "4.034", "9.213", "CEECCECECECEEEEE", "CCCCCCCCCCCCCCCC"], ["d4", "3.973", "7.948", "14.132", "CCCCCCECCCCCCCCE", "CCCCCCCCCCCCCCCC"], ["d5", "3.128", "4.714", "13.021", "CCCCCCCCCCCCCCCC", "CCCCCCCCCCCCCCCC"], ["d6", "3.574", "6.655", "13.291", "CCCCCCCCCCCCCCCC", "CCCCCCCCCCCCCCCC"], ["d7", "3.09", "3.958", "9.358", "CCCCCCCCCCCCCCCC", "CCCCCCCCCCCCCCCC"], ["d8", "5.458", "13.513", "21.219", "CEECCCCCCCCECECC", "CCCCCCCCCCCCCCCC"], ["d9", "4.31", "9.299", "16.947", "CCCCCCCACCCCECCC", "CCCCCCCCCCCCECCC"]]
function parse12(text){
 const s=text.trim().replace(/[?？]+$/,'').replace(/^(?:(?:what|how much) (?:is|was|were|are)|show me|find|give me) (?:the )?/i,'')
 let m=s.match(/^(.+?)\s+(?:in|for|during)\s+((?:FY\s*)?(?:19|20)\d\d(?:[-–/]\d{2,4})?|Q[1-4](?:\s+\d{4})?)$/i)
 if(m)return [m[1],m[2]]
 m=s.match(/^(.+?)\s+(?:for|of)\s+(.+)$/i)
 if(m)return [m[2],m[1]]
 m=s.match(/^(.+?)\s*\|\s*([^|]+)$/)
 return m&&!m[1].includes('|')?[m[1],m[2]]:null
}
function assist12(){
 const root=$('#assist12'),d=doc,pg=page
 root.innerHTML='<label for="question12">Ask about one cell</label><input id="question12" placeholder="What was revenue in 2024?"><button type="button" class="outline" id="parse12">Suggest labels</button><small id="hint12" role="status">Try “What is the Budget for Design?” or enter labels below.</small><div class="pair12"><label>Row<input list="rowList12" id="row12" maxlength="150" placeholder="Design"></label><label>Column<input list="colList12" id="col12" maxlength="150" placeholder="Budget"></label></div><datalist id="rowList12"></datalist><datalist id="colList12"></datalist><button type="button" class="outline" id="swap12">Swap</button> <button type="button" class="outline" id="add12">Add lookup</button><small id="origin12"></small>'
 const q=$('#question12'),r=$('#row12'),c=$('#col12'),hint=$('#hint12'),list=$('#queries')
 function suggest(){
  const parts=parse12(q.value)
  if(!parts){r.value=c.value='';hint.textContent='Use “Budget for Design” or type the two printed labels.';return}
  ;[r.value,c.value]=parts;hint.textContent='Check the order and exact wording. Then choose Add lookup.'
 }
 $('#parse12').onclick=suggest
 $('#swap12').onclick=()=>{[r.value,c.value]=[c.value,r.value]}
 root.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(e.target===q)suggest();else $('#add12').click()}}
 $('#add12').onclick=()=>{
  if([r,c].some(x=>!x.value.trim()||x.value.length>150||x.value.includes('|'))){hint.textContent='Enter two valid labels.';return}
  const a=list.value.trim().split('\n').filter(Boolean),s=r.value.trim()+' | '+c.value.trim()
  if(a.length>=16||a.includes(s)){hint.textContent='Duplicate lookup or 16-row limit.';return}
  list.value=[...a,s].join('\n');hint.textContent='Added. Check the list below before running.';q.value=''
 }
 const rows=new Set(),cols=new Set()
 function show(){
  if(!root.isConnected)return
  for(const [id,vals] of [['row',rows],['col',cols]])$('#'+id+'List12').innerHTML=[...vals].slice(0,80).map(x=>'<option value="'+esc(x)+'"></option>').join('')
  $('#origin12').textContent=rows.size||cols.size?'Type in either field for suggestions from PDF text or earlier lookups. Confirm against the page.':'For scans, copy the printed labels. Suggestions become available after a row read.'
 }
 for(const x of d.q.filter(x=>x.page===pg)){
  rows.add(x.r);cols.add(x.c)
  const lines=(x.ev||'').split('\n').filter(l=>l.includes('|')&&!/^\s*\|?[-: |]+$/.test(l)).map(l=>l.replace(/^\s*\||\|\s*$/g,'').split('|').map(s=>s.trim()))
  if(lines.length>1){lines[0].slice(1).filter(Boolean).forEach(y=>cols.add(y));lines.slice(1).forEach(l=>{if(l[0])rows.add(l[0])})}
 }
 show()
 if(d.pdf&&backend){
  const f=new FormData();f.append('file',d.file);f.append('page',pg)
  fetch('/api/labels',{method:'POST',body:f}).then(a=>a.ok?a.json():{}).then(a=>{(a.rows||[]).forEach(x=>rows.add(x));(a.columns||[]).forEach(x=>cols.add(x));show()}).catch(()=>{})
 }
}
function proof12(split='all'){
 nav('proof')
 const pages=live12.filter(x=>split==='all'||x[0][0]===split)
 const stats=j=>{const s=pages.map(x=>x[j]).join(''),n=s.length,[c,e,r,a]=[...'CERA'].map(x=>s.split(x).length-1)
 return [c,e,pct(c/n),pct(c/(c+e)),pct((c+e)/n),r,a]}
 const p95=j=>{let a=pages.map(x=>+x[j]).sort((a,b)=>a-b),i=(a.length-1)*.95,k=Math.floor(i);return (a[k]+(i-k)*(a[k+1]-a[k])).toFixed(2)}
 const fields=pages.flatMap(([id,b,t,w,p,v])=>[...v].map((s,i)=>({id,i,s,base:p[i],page:page10(id)})))
 const issues=fields.filter(x=>x.s==='E')
 main.innerHTML=`<div class="eyebrow blue">Recorded ZeroGPU run · 26 December 2026</div><h1>Live test results</h1><p class="sub12">Fresh predictions on previously tested TableVQA-Bench pages. The run stopped at the free quota limit. The 320 synthetic stress questions are reported separately in Reliability.</p>
 <div class="bar12">${[['all','All 416'],['h','Holdout · 256'],['d','Development · 160']].map(([k,l])=>button('proof:'+k,l,k===split?'primary':'outline')).join(' ')}</div>
 <div class="panel box12"><h2>${pages.length} tables · ${fields.length} lookups</h2><div class="scroll"><table><thead><tr><th>Method</th><th>Correct</th><th>Silent errors</th><th>Accuracy</th><th>Precision</th><th>Coverage</th><th>Review</th><th>Abstain</th></tr></thead><tbody>${[4,5].map(j=>'<tr><th>'+(j===4?'Direct Patram':'Pramaan')+'</th>'+stats(j).map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table></div>
 <p class="sub12">P95 per 16 questions · Direct call ${p95(1)}s · Structured extraction ${p95(2)}s · Full comparison ${p95(3)}s including queue and upload. Successful requests only. Startup and failed attempts excluded.</p></div>
 <div class="split12"><h2>${issues.length} silent errors</h2>${button('audit12:'+split,'Export field audit','outline')}</div>
 <p class="sub12">Inspect the original field and reference. The live audit retained decisions and correctness only. Raw live answer text was not saved.</p>
 <div class="panel scroll"><table><thead><tr><th>Page</th><th>Row</th><th>Column</th><th>Reference</th><th>Direct read</th><th>Evidence</th></tr></thead><tbody>${issues.map(({page,id,i,base})=>'<tr><td>'+id+'</td><td>'+esc(page.rows[i].r)+'</td><td>'+esc(page.rows[i].c)+'</td><td>'+esc(page.gold[i])+'</td><td>'+(base==='C'?'Correct → wrong':'Both wrong')+'</td><td>'+button('fail12:'+id+':'+i,'Inspect','outline')+'</td></tr>').join('')}</tbody></table></div>
 <div class="bar12">${button('risk','Compare saved Kaggle policies','outline')}<a href="https://pramaan-patram-92.lenskart-vis-3085.chatgpt.site/Pramaan12_evaluation.zip">Reproduce results ↓</a></div>`
 main.querySelector('[data-a^="audit12"]').onclick=()=>download('live-audit',fields.map(({id,i,s,base,page})=>({id,row:page.rows[i].r,column:page.rows[i].c,reference:page.gold[i],direct:base,pramaan:s,legend:'C correct, E silent error, R review, A abstain'})))
 scrollTo(0,0)
}
document.addEventListener('click',e=>{
 const [key,id,i]=(e.target.closest('[data-a]')?.dataset.a||'').split(':')
 if(key==='proof')proof12(id)
 if(key==='fail12'){
 const p=page10(id),x=p.rows[i]
 dialog('Incorrect release · '+id,`<p>${esc(x.r)} · ${esc(x.c)}</p><strong>Reference · ${esc(p.gold[i])}</strong><p>Check the exact text, row alignment and neighbouring columns. The cause of this live mismatch is unconfirmed.</p><img style="width:100%" alt="Source for the selected field" src="assets/${id.replace(/^d/,'')}.webp">`)
 }
})

function benchmarkPanel(split){
 const all=split==='all', pages=live12.filter(r=>all||r[0][0]==='h')
 const calc=j=>{
  const s=pages.map(r=>r[j]).join(''), n=s.length, c=s.split('C').length-1,e=s.split('E').length-1
  return {n,c,e,a:pct(c/n),p:pct(c/(c+e)),v:pct((c+e)/n),held:n-c-e}
 }
 const d=calc(4),v=calc(5)
 return `<div class="benchHead"><div class="eyebrow blue">Track 03 &nbsp; / &nbsp; <a href="https://huggingface.co/datasets/terryoo/TableVQA-Bench" target="_blank" rel="noopener">TableVQA-Bench ↗</a> · Adapted subset</div>
 <div class="benchSwitch" role="group" aria-label="Evaluation split"><button data-set="all" aria-pressed="${all}">All 416</button><button data-set="h" aria-pressed="${!all}">Holdout 256</button></div></div>
 <div class="benchGrid"><div><h1>${((1-v.e/d.e)*100).toFixed(1)}% fewer<br><span class="blue">silent errors</span></h1>
 <p>A silent error is a wrong answer released without review. Both methods use Patram 1.5-7B.</p></div>
 <div class="benchChart" aria-live="polite"><div class="benchLabels"><span>Method</span><span>Silent errors ↓</span><span>Correct</span><span>Precision</span><span>Coverage</span></div>
 ${[d,v].map((m,i)=>`<div class="benchLine"><strong>${i?'Pramaan':'Direct Patram'}</strong><span class="benchBar"><i style="width:${m.e/d.e*100}%"></i><b>${m.e}</b></span><span>${m.c}</span><span>${m.p}</span><span>${m.v}</span></div>`).join('')}
 <div class="benchNote">${v.n} lookups on ${pages.length} previously tested tables · ${all?'256 holdout + 160 development':'Original holdout only'}<br>Pramaan sent ${v.held} to review. Direct Patram abstained ${all?'once':'zero times'}.</div></div></div>
 <div class="bar12 benchLinks">${button('proof:'+split,'Inspect '+v.e+' failures '+I('right'),'primary')}<a href="https://pramaan-patram-92.lenskart-vis-3085.chatgpt.site/demo.html" target="_blank" rel="noopener">Watch demo · 2:15 ↗</a><a href="https://github.com/Joshuathomas18/Pramaan" target="_blank" rel="noopener">GitHub ↗</a><a href="https://pramaan-patram-92.lenskart-vis-3085.chatgpt.site/Pramaan12_evaluation.zip">Evaluation kit ↓</a></div>`
}
document.addEventListener('click',e=>{
 const b=e.target.closest('#benchPanel [data-set]')
 if(!b)return
 const section=b.closest('section'),key=b.dataset.set
 section.innerHTML=benchmarkPanel(key)
 section.querySelector('[data-set="'+key+'"]').focus({preventScroll:true})
})
