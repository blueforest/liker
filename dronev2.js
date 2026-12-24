(() => {
'use strict'
const $ = id => document.getElementById(id)
const products = $('products')
const models = [...products.children].map(el=>({
  el, id:el.dataset.id, kv:Number(el.dataset.kv),
  weight:Number(el.dataset.weight),peak:Number(el.dataset.peak),battery:el.dataset.battery,
  img:el.querySelector('img').getAttribute('src'),
  specs:[...el.querySelectorAll('dd')].map(d=>d.textContent), esc:el.dataset.esc
}))
const find = id=>models.find(m=>m.id===id)
const name = m=>m.id+' · '+m.kv+' KV'
const chosen = new Set()
$('sort').onchange=()=>{
 const order=$('sort').value
 const sorted=[...models].sort((a,b)=>order==='model'?a.id.localeCompare(b.id):order==='peak'?b.peak-a.peak:a[order]-b[order])
 for(const m of sorted) products.append(m.el)
}
document.querySelectorAll('[data-view]').forEach(btn=>btn.onclick=()=>{
 for(const item of btn.parentElement.children)item.setAttribute('aria-pressed',item===btn)
 $('results').classList.toggle('rows',btn.dataset.view==='list')
})
function toggle(id,target,force){
 const state=$(target).classList.toggle('open',force===undefined?!$(target).classList.contains('open'):force)
 $(id).setAttribute('aria-expanded',String(state))
}
$('toggle').onclick=()=>toggle('toggle','nav')
$('nav').onclick=()=>toggle('toggle','nav',false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle('toggle','nav',false)})
const featured=['5315','2807','6215']
let slide=0
function rotate(n){
 slide=(slide+n+featured.length)%featured.length
 const m=find(featured[slide])
 $('heroMotor').src=slide?m.img:'assets/hero.webp'
 $('heroMotor').alt=m.id+' brushless motor'
 $('heroKV').textContent=m.kv+' KV'
 $('heroBattery').textContent=m.battery+' LiPo'
 $('number').textContent='0'+(slide+1)+' / 03'
 $('heroDetail').firstChild.textContent=m.id+' Series '
}
$('prev').onclick=()=>rotate(-1)
$('next').onclick=()=>rotate(1)
$('heroDetail').onclick=()=>panel([find(featured[slide])])
function addToMessage(line){
 const el=$('message')
 if(!el.value.split('\n').includes(line))el.value=line+'\n'+el.value
}
document.querySelectorAll('[data-project]').forEach(a=>a.onclick=()=>addToMessage('Application: '+a.dataset.project))
function updateTray(){
 $('tray').hidden=!chosen.size
 $('chosen').replaceChildren()
 for(const id of chosen){
  const btn=document.createElement('button')
  btn.textContent=id+' ×'
  btn.setAttribute('aria-label','Remove '+id)
  btn.onclick=()=>{chosen.delete(id);updateTray()}
  $('chosen').append(btn)
 }
 $('compare').disabled=chosen.size<2
 $('limit').textContent=chosen.size===1?'Choose one more':chosen.size===3?'3 of 3 selected':'2 of 3 selected'
 for(const m of models){
  const box=m.el.querySelector('input')
  box.checked=chosen.has(m.id)
  box.disabled=chosen.size===3&&!box.checked
 }
}
for(const m of models){
 m.el.querySelectorAll('button').forEach(btn=>btn.onclick=()=>panel([m]))
 m.el.querySelector('input').onchange=e=>{
  if(e.target.checked)chosen.add(m.id)
  else chosen.delete(m.id)
  updateTray()
 }
}
$('clear').onclick=()=>{chosen.clear();updateTray()}
$('compare').onclick=()=>panel([...chosen].map(find))
const modal=$('panel')
$('dismiss').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()}
function panel(items){
 const multi=items.length>1
 modal.classList.toggle('multi',multi)
 $('panelType').textContent=multi?'Motor selection':'Product specifications'
 const pic=m=>'<img src="'+m.img+'" alt="'+m.id+' motor">'
 const labels=['KV rating','Battery','Propeller','Weight (incl. wires)','Peak thrust','Recommended ESC']
 const cols=items.map(m=>[m.kv+' KV',...m.specs,m.esc])
 const title=multi?'Compare motors':name(items[0])
 $('panelBody').innerHTML=`<h2 id="panelHeading">${title}</h2>
 ${multi?'':pic(items[0])}
 <div class="overflow-x-auto" tabindex="0" aria-label="Motor specifications"><table>
 ${multi?'<thead><tr><th>Model</th>'+items.map(m=>'<th scope="col">'+pic(m)+m.id+'</th>').join('')+'</tr></thead>':''}
 <tbody>${labels.map((l,i)=>'<tr><th scope="row">'+l+'</th>'+cols.map(c=>'<td>'+c[i]+'</td>').join('')+'</tr>').join('')}</tbody></table></div>
 <p class="footnote">Peak thrust applies to the indicated battery and propeller. Confirm the combination for your aircraft.</p>
 ${items.some(m=>m.id==='4715')?'<p class="footnote">4715 specifications refer to the 350 KV version. Photo shows the 430 KV variant.</p>':''}
 <a class="btn red" id="pick" href="#quote">Request a Quote →</a>`
 $('pick').onclick=()=>{
  addToMessage('Motors: '+items.map(name).join(', '))
  modal.close();chosen.clear();updateTray()
 }
 modal.showModal()
 modal.scrollTop=0
}
const inquiry=$('inquiry')
const body=()=>[...new FormData(inquiry)].map(([key,v])=>key+': '+v.trim()).join('\n')
inquiry.onsubmit=e=>{
 e.preventDefault()
 $('status').textContent='Send the draft in your email app. If it does not open, copy your inquiry and email lijincai@liqimotor.com.'
 window.location.href='mailto:lijincai@liqimotor.com?subject=Drone%20motor%20inquiry&body='+encodeURIComponent(body())
}
$('copy').onclick=async()=>{
 if(!inquiry.reportValidity())return
 try{await navigator.clipboard.writeText(body());$('status').textContent='Copied. Send your inquiry to lijincai@liqimotor.com.'}
 catch{
  const field=document.createElement('textarea')
  field.readOnly=true;field.value=body();field.rows=6
  $('status').textContent='Copy the text below and send it to lijincai@liqimotor.com.'
  $('status').append(field);field.select()
 }
}
updateTray()
})()
