// Context help is independent of the scoring pipeline and never reads reference values.
const guides={
 proof:[['Compare releases|Switch between all completed pages and each split.','Inspect failures|Open a reference field and examine the source page.','Download|Use the audit to check every scored outcome.'],['Accuracy|Correct releases divided by all questions.','Precision|Correct releases divided by released answers.','P95|95th percentile of successful 16-question page comparisons.']],

 home:[
 ['Inspect example|Compare the 2009 Health Care Index with the highlighted row.','Invoice check|Follow the same purchase across three documents and check the total.','Try your own table|Use the live workspace to upload a permitted document.'],
 ['Patram|The model reads the page directly.','Pramaan|The same model reads selected cells or rows. Rules decide what to release.','Benchmark replay|These results were recorded on Kaggle. Use the live workspace for new predictions.']],
 doc:[
 ['Choose a lookup|Pick a row and column, or select a question in the table below.','Check the source|Zoom in or open the row transcript when available. Restore brings back the side panel after Expand.','Review answer|Confirm, correct or reject the value. Export saves this document’s results and review history.'],
 ['Structured read|This is a candidate. Only Accept releases it automatically.','Review or abstain|Review flags weak or conflicting evidence. Abstain means no supported value was found.','Reference answer|The benchmark label lets you check a release. A highlighted cell shows a location, not proof of accuracy.']],
 preview:[
 ['Check your page|Use the viewer to inspect the document. This preview cannot generate answers.','Run the notebook|Enter the labels and page here. Download the notebook, then follow the Kaggle instructions.','Bring results back|Choose the exported Pramaan_run.json in Workspace to inspect predictions.'],
 ['Kaggle setup|No model has read your upload yet.','Imported run|A JSON bundle includes the rendered page and saved predictions. Treat it like the original document.','GPU ready|The local GPU service can process new questions directly.']],
 live:[
 ['Select a page|Choose the page containing the table.','Enter up to 16 lookups|Use one line per field, for example Net income | 2012. Copy labels exactly.','Run on ZeroGPU|Inspect each candidate against the source before exporting.'],
 ['Patram|The direct answer comes from the whole page.','Structured read|Pramaan uses the same model with row or cell evidence. A held candidate is never released automatically.','Unlabelled|There is no answer key. Review any uncertain result against the source.']],
 imported:[
 ['Choose a lookup|Select a question to see both saved reads.','Inspect evidence|Compare the source with the candidate. Zoom or inspect the transcript when available.','Review and export|Save any corrections before closing the tab.'],
 ['Imported run|This is a saved prediction from a file. No new model call was made.','Returned|A candidate exists. Without a reference, its accuracy is unknown.','Decision|Accept releases a value. Review and abstain withhold it. Human edits stay separate.']],
 review:[
 ['Open a field|Select an unresolved row and compare the value with the original page.','Review answer|Confirm the candidate, enter a correction or reject an unsupported value.','Export history|Download the decision log before closing the tab, especially for uploaded files.'],
 ['Queue size|Unresolved workspace fields include reviews and abstentions. This count changes as you work.','Review|Evidence conflicts or needs checking. Abstain means there is no supported answer.','History|A human decision changes the queue. Benchmark scores stay fixed.']],
 lab:[
 ['Choose a condition|Try Kaveri · Duplicate heading to see why a readable number can still be ambiguous.','Choose a field|Both panels follow the same row and column. Select either image to enlarge it.','Next condition|Keep the lookup fixed and change only the document condition.'],
 ['Clean source|The left page is for comparison. The right page was read independently.','Held|Review or abstention prevented a release. An unsupported release counts as a silent error.','Score cards|Each condition covers 32 lookups across two synthetic ledgers. The selected example is just one of them.']],
 case:[
 ['Inspect the invoice|Select a document image to enlarge it. Find the payable amount.','Check the arithmetic|Multiply quantity by unit price, then add GST. Compare the receipt quantity and both totals.','Export audit|Download the decision, document reads and supporting fields as JSON.'],
 ['Three-way check|The order sets the price, the receipt confirms quantity and the invoice asks for payment.','Difference|The invoice exceeds the supported total by ₹27,000 even though all 11 fields were read correctly.','Hold invoice|The discrepancy needs human review. These are pre-linked synthetic records and no payment occurs.']],
 risk:[
 ['Choose a dataset|Start with the prior holdout. Switch to synthetic stress to test damaged or ambiguous pages.','Try strict mode|Set support to 0.80 and require direct agreement. Watch errors and unresolved requests together.','Inspect or export|Expand wrong releases and select Inspect. Export decisions saves the current simulation. Reset restores standard rules.'],
 ['Precision and coverage|Precision is the share of releases that are correct. Coverage is the share of requests released, including mistakes.','Silent errors and holds|A silent error is a wrong release. Review and abstention both leave a request unresolved.','Crop support|Visual similarity applies only to cell crops. It is not a probability. Agreement compares both reads.','Frozen policies|The table stays fixed. P95 is the time within which roughly 95% of pages finished. Strict includes both reads.']],
 eval:[
 ['Select a split|Development compares direct Patram with 9.2. Holdout compares versions 8.6 and 9.2.','Read the arrows|Each card shows the first method followed by the second. Scroll down for the remaining mistakes.','Export results|Download this historical split. Open Reliability for the latest comparisons.'],
 ['Accuracy|Correct releases divided by all requests. Precision counts only released answers in its denominator.','Coverage|The fraction answered. A wrong release still counts toward coverage.','Page time|Median is the midpoint. P95 describes slower pages. Each page contains 16 lookups.']]
}
function showGuide(v){
 const key=v==='doc'&&doc?.user?(doc.imported?'imported':gpu?'live':'preview'):v
 const host=document.getElementById('guide')
 if(host.dataset.key===key)return
 host.dataset.key=key
 host.innerHTML='<div class="guideBar"><button aria-controls="tips" aria-expanded="false">'+I('help')+' How to use</button><button aria-controls="tips" aria-expanded="false">What it means</button></div><div id="tips" hidden></div>'
 const buttons=[...host.querySelectorAll('button')],tips=host.querySelector('#tips')
 function select(i){
  const active=buttons[i].getAttribute('aria-expanded')==='true'
  buttons.forEach((b,j)=>b.setAttribute('aria-expanded',String(!active&&i===j)))
  tips.hidden=active
  if(active)return
  tips.innerHTML=guides[key][i].map(s=>{
   const n=s.indexOf('|')
   return '<div><strong>'+esc(s.slice(0,n))+'</strong>'+esc(s.slice(n+1))+'</div>'
  }).join('')+'<button aria-label="Close guide">'+I('close')+'</button>'
  tips.querySelector('button').onclick=()=>{select(i);buttons[i].focus()}
 }
 buttons.forEach((b,i)=>b.onclick=()=>select(i))
 host.onkeydown=e=>{if(e.key==='Escape'&&!tips.hidden)tips.querySelector('button').click()}
}
