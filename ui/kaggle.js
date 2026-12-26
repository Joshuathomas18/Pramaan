function kaggleForm(){
 return `<form id="ask"><h3>Choose a GPU</h3><p><a href="https://joshzuzuzzu-pramaan-patram.hf.space/" target="_blank" rel="noopener noreferrer">Open live upload ↗</a><br>Select the file again there. No document is transferred by this link.</p><h3>Run on Kaggle</h3><p>Use your available GPU quota. Enter one lookup per line, up to 16. Match the printed labels.</p>
 ${doc.pdf?'<label for="judgepage">PDF page number</label><input type="number" id="judgepage" value="'+page+'" min="1" required>':''}
 <label for="queries">Row | Column</label><textarea id="queries" required rows="3" placeholder="Net income | 2012"></textarea>
 ${doc.file.size<=512*1024?'<label class="attach"><input type="checkbox" id="embed"> Include the entire file in this private notebook</label>':'<p>Attach the original file under Kaggle Input.</p>'}
 <button class="primary" type="submit">Download notebook</button>
 <p id="progress" role="status">The notebook contains your field labels. Keep it private.</p>
 <details id="steps"><summary>How to run your notebook</summary><ol>
 <li>Import the downloaded notebook into a private <a href="https://www.kaggle.com/code" target="_blank" rel="noopener">Kaggle notebook</a> using File → Import Notebook.</li>
 <li>Attach the original under Input unless embedded. Enable Internet, GPU T4 x2 and your own HF_TOKEN in Secrets with <a href="https://huggingface.co/bharatgenai/Patram1.5-7B" target="_blank" rel="noopener">Patram access</a>.</li>
 <li>Run All. Inspect the results and download Pramaan_run.json from Output. Stop the session.</li>
 <li>Import that JSON here to inspect the evidence. Only use files permitted for cloud processing.</li></ol></details>
 ${button('upload','Import results','outline').replace('<button ','<button type="button" ')}</form>`
}
function encodedBytes(bytes){
 let raw=''
 for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192))
 return btoa(raw)
}
async function makeJudgeNotebook(file,queries,page,embed){
 const bytes=new Uint8Array(await file.arrayBuffer())
 const hash=await crypto.subtle.digest('SHA-256',bytes)
 const sha=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
 const options={page,queries,sha,size:bytes.length,suffix:file.name.match(/\.(pdf|png|jpe?g|webp)$/i)[0].toLowerCase(),attachment:embed?encodedBytes(bytes):''}
 const payload=encodedBytes(new TextEncoder().encode(JSON.stringify(options)))
 return JSON.stringify(judgeTemplate).replace('PRAMAAN_CONFIGURATION',payload)
}
async function packageForKaggle(d,q){
 const page=Number($('#judgepage')?.value||1),embed=!!$('#embed')?.checked
 if(!Number.isSafeInteger(page)||page<1)return notice('Enter a valid page.')
 try{
  const code=await makeJudgeNotebook(d.file,q,page,embed)
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([code],{type:'application/x-ipynb+json'}))
  a.download='Pramaan_private.ipynb';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
  if(doc===d&&$('#steps')){
   $('#steps').open=true
   $('#progress').textContent=embed?'Full document included. Do not share the notebook.':'Remember to attach the exact original under Input.'
  }
 }catch(err){notice('Notebook creation failed. Use a modern browser with HTTPS or localhost.')}
}
