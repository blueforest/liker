const $=s=>document.getElementById(s), get=id=>motors.find(m=>m.id===id)
const title=m=>m.id+' · '+m.kv+' KV',kg=g=>(g/1000).toFixed(3)+' kgf'
const arr='<svg width="19" height="19" aria-hidden="true"><use href="#arrow"/></svg>'
$('menu').onclick=()=>$('menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('nav').onclick=()=>{$('nav').classList.remove('open');$('menu').setAttribute('aria-expanded',false)}
let slide=0, slides=['5315','2807','6215']
function rotate(dir){
 slide=(slide+dir+3)%3
 const m=get(slides[slide])
 $('heroPic').src='assets/'+(slide?m.id:'hero')+'.webp'
 $('heroPic').alt=m.id+' brushless motor'
 $('modelTitle').textContent=m.id+' Series'
 $('modelInfo').textContent=m.kv+' KV · '+m.battery+' LiPo'
}
$('prev').onclick=()=>rotate(-1)
$('next').onclick=()=>rotate(1)
$('heroSpec').onclick=()=>show(slides[slide])
const options=motors.map(m=>'<option value="'+m.id+'">'+title(m)+'</option>').join('')
$('selectMotor').innerHTML=options
let battery='All', expanded=false
function render(){
 const list=motors.filter(m=>(battery==='All'||m.battery===battery)&&m.peak>=+$('minimum').value)
 $('count').textContent=list.length+' matching '+(list.length===1?'model':'models')
 $('cards').innerHTML=list.slice(0,expanded?11:6).map(m=>`<article class="pt-5 px-6 pb-6 rounded-2xl border border-[#e5e5e5] motion-safe:transition-all motion-safe:duration-300 hover:shadow-[0_12px_30px_#0001] motion-safe:hover:-translate-y-1 product">
 ${m.id==='4715'?'<img src="assets/4715-430KV.webp" alt="4715 motor" loading="lazy" class="h-[215px] w-full object-contain mb-5">':'<img src="assets/'+m.id+'.webp" alt="'+m.id+' motor" loading="lazy" class="h-[215px] w-full object-contain mb-5">'}
 <h3 class="text-[22px] md:text-2xl lg:text-[28px] font-bold leading-tight tracking-tight">${title(m)}</h3><p class="text-[#545454] leading-relaxed my-3">${m.battery} LiPo · ${m.prop} propeller</p>
 <div class="flex justify-between border-t border-black/10 py-4 text-sm">Peak thrust <strong>${kg(m.peak)}</strong></div>
 <button class="cursor-pointer motion-safe:transition-colors motion-safe:duration-200 flex items-center text-brand text-sm font-bold gap-2" onclick="show('${m.id}')">View specifications ${arr}</button></article>`).join('')||'<button class="cursor-pointer motion-safe:transition-colors motion-safe:duration-200 flex items-center justify-center rounded-full font-semibold w-fit gap-2 md:gap-3 text-[13px] md:text-sm px-4 min-h-12 md:px-6 border hover:bg-[#191919] hover:text-white btn outlineBtn" onclick="filterBy(\'All\',true)">No matches · Reset filters</button>'
 $('more').hidden=list.length<=6
 $('more').textContent=expanded?'Show fewer models':'Show all '+list.length+' motors'
}
function filterBy(b,reset){
 battery=b; expanded=false
 if(reset)$('minimum').value='0'
 document.querySelectorAll('.filter').forEach(el=>el.setAttribute('aria-pressed',el.dataset.b===b))
 render()
}
document.querySelectorAll('[data-b]').forEach(el=>el.onclick=()=>filterBy(el.dataset.b,el.classList.contains('scene')))
$('minimum').onchange=()=>{expanded=false;render()}
$('more').onclick=()=>{expanded=!expanded;render();if(!expanded)$('motors').scrollIntoView()}
render()
function chart(id){
 const m=get(id), top=Math.ceil(m.peak/4000)*4, x=i=>48+i*64,y=r=>230-r[4]/1000/top*200
 const pts=m.data.map((r,i)=>x(i)+','+y(r)).join(' ')
 $('selectMotor').value=id
 $('plot').innerHTML=`<svg viewBox="0 0 535 282" class="w-full my-4" role="img" aria-label="${m.id} thrust versus throttle. Peak ${kg(m.peak)}. Full values available in the test table." font-size="15" fill="#545454" text-anchor="middle">
 <defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#4368df" stop-opacity=".21"/><stop offset="1" stop-color="#4368df" stop-opacity="0"/></linearGradient></defs>
 ${[0,1,2,3,4].map(i=>'<path stroke="#e5e5e5" d="M48 '+(230-i*50)+'h448"/><text x="21" y="'+(235-i*50)+'">'+top*i/4+'</text>').join('')}
 <polygon fill="url(#area)" points="48,230 ${pts} 496,230"/><polyline fill="none" stroke="#4368df" stroke-width="3" points="${pts}"/>
 ${m.data.map((r,i)=>`<circle cx="${x(i)}" cy="${y(r)}" r="5" fill="${r[4]===m.peak?'#e4002b':'#4368df'}"><title>${kg(r[4])}</title></circle><text x="${x(i)}" y="258">${r[0]}%</text>`).join('')}</svg>`
 $('config').textContent='Throttle · '+m.battery+' / '+m.prop+' · Peak '+kg(m.peak)
}
$('selectMotor').onchange=e=>chart(e.target.value)
chart('6215')
$('full').onclick=()=>show($('selectMotor').value)
const cols=['Throttle (%)','V','A','RPM','Thrust (g)','W','g/W']
function show(id){
 const m=get(id)
 $('specBody').innerHTML=`<h3 class="text-[22px] md:text-2xl lg:text-[28px] font-bold leading-tight tracking-tight pt-2">${title(m)}</h3><p class="text-[#545454] leading-relaxed my-4">${m.battery} LiPo · ${m.prop} propeller · ${m.esc} ESC · ${m.weight} with wires</p>
 <div class="overflow-auto" tabindex="0"><table class="w-full"><thead><tr class="odd:bg-[#f7f7f6]">${cols.map(c=>'<th class="py-[9px] px-2.5 text-right whitespace-nowrap text-sm">'+c+'</th>').join('')}</tr></thead><tbody>${m.data.map(r=>'<tr class="odd:bg-[#f7f7f6]">'+r.map(v=>'<td class="py-[9px] px-2.5 text-right whitespace-nowrap text-sm">'+v+'</td>').join('')+'</tr>').join('')}</tbody></table></div>
 <p class="text-[#545454] leading-relaxed text-sm my-5">Peak tested thrust: ${kg(m.peak)} at ${m.data.find(r=>r[4]===m.peak)[0]}% throttle. Bench results vary with test conditions.</p>
 <div class="flex gap-3 flex-wrap"><a href="#quote" class="motion-safe:transition-colors motion-safe:duration-200 flex items-center justify-center rounded-full font-semibold w-fit gap-2 md:gap-3 text-[13px] md:text-sm px-4 min-h-12 md:px-6 bg-brand text-white hover:bg-[#c50025] btn primary" id="pick">Request a quote</a><button id="csv" class="cursor-pointer motion-safe:transition-colors motion-safe:duration-200 flex items-center justify-center rounded-full font-semibold w-fit gap-2 md:gap-3 text-[13px] md:text-sm px-4 min-h-12 md:px-6 border hover:bg-[#191919] hover:text-white btn outlineBtn">Download CSV</button><a href="#performance" id="see" class="motion-safe:transition-colors motion-safe:duration-200 flex items-center justify-center rounded-full font-semibold w-fit gap-2 md:gap-3 text-[13px] md:text-sm px-4 min-h-12 md:px-6 btn">View curve</a></div>`
 $('pick').onclick=()=>{
  const details=$('inquiryDetails')
  const model='Motor: '+title(m)
  if(!details.value.split('\n').includes(model)) details.value=model+'\n'+details.value
  $('spec').close()
 }
 $('see').onclick=()=>{chart(id);$('spec').close()}
 $('csv').onclick=()=>download(id+'-test.csv',[['Model','KV','Battery','Propeller',...cols],...m.data.map(r=>[id,m.kv,m.battery,m.prop,...r])].map(r=>r.join(',')).join('\r\n'),'text/csv')
 $('spec').showModal()
}
function download(name,body,type='text/plain'){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
$('request').onsubmit=async e=>{
 e.preventDefault()
 const data=new FormData(e.target)
 const txt='LIKOR MOTIX | Quote request\n'+[...data].map(([k,v])=>k+': '+v).join('\n')
 try {
  await navigator.clipboard.writeText(txt)
  $('status').textContent='Inquiry copied. Paste it into an email to lijincai@liqimotor.com.'
 } catch {
  $('status').textContent='Please copy the text below and email it to lijincai@liqimotor.com.'
  const box=document.createElement('textarea')
  box.readOnly=true
  box.value=txt
  box.className='mt-2 block w-full rounded-lg bg-white p-3 text-black'
  box.rows=7
  box.setAttribute('aria-label','Inquiry text')
  $('status').append(box)
  box.select()
 }
}
