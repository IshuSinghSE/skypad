{
const info=$('#info'), tour=$('#tour'), spot=$('#spot'), tip=$('#tip');
$('#infoBtn').onclick=()=>{$('#set').close();info.showModal()};
$('#infoDone').onclick=()=>{info.close();$('#set').showModal()};
info.addEventListener('click',e=>{const r=info.getBoundingClientRect();
  if(e.target===info&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) info.close()});

const STEPS=[
  ['#status','Connect your computer','Tap here and choose it from the list. Skypad remembers it.'],
  ['#sL','Move and click','Drag a stick to move. Tap it, then touch again quickly, to click it.'],
  ['[data-b=A]','Action buttons','A jumps and B attacks in Genshin. The Button Guide names them all.'],
  ['[data-b=View]','Chat and menus','Chat, Settings and the game menu live here.'],
  ['#gear','Make it yours','Haptics, layout, Auto-Dim and more. About is in here too.']];
let step=0;
const draw=()=>{ const [sel,title,text]=STEPS[step], r=$(sel).getBoundingClientRect(), m=8;
  Object.assign(spot.style,{left:r.left-m+'px',top:r.top-m+'px',width:r.width+2*m+'px',height:r.height+2*m+'px'});
  tip.querySelector('h3').textContent=title; tip.querySelector('p').textContent=text;
  tip.querySelector('span').textContent=`${step+1} of ${STEPS.length}`;
  $('#next').textContent=step===STEPS.length-1?'Start Playing':'Next';
  const low=r.top+r.height/2<innerHeight/2; tip.style.top=low?'':'6%'; tip.style.bottom=low?'6%':'' };
const startTour=()=>{step=0;tour.hidden=false;draw()};
const endTour=()=>{tour.hidden=true;localStorage.toured='1'};
$('#next').onclick=()=>{ if(++step<STEPS.length) draw(); else endTour() };
$('#skip').onclick=endTour;
$('#tourBtn').onclick=()=>{info.close();startTour()};

const splash=$('#splash');
let left=false;
const leave=()=>{ if(left) return; left=true; splash.classList.add('out');
  setTimeout(()=>{splash.remove(); if(!localStorage.toured) startTour()},500) };
splash.addEventListener('pointerdown',leave);
setTimeout(leave,2300);

// Export and import: the three layouts, button size and D-pad style, as a file the person picks.
const SLOTS=['layout','layout2','layout3'];
window.layoutBackup=()=>JSON.stringify({app:'skypad',version:1,slot:localStorage.slot||'1',size:+$('#size').value,
  dpad:localStorage.dpadStyle||'round',layouts:SLOTS.map(k=>{try{return JSON.parse(localStorage[k]||'{}')}catch{return {}}})},null,2);
window.restoreLayout=text=>{
  let data; try{data=JSON.parse(text)}catch{}
  if(!data||data.app!=='skypad'||!Array.isArray(data.layouts)) return false;
  // only known controls and sane numbers, so a damaged file cannot push a button off the screen
  const names=movable.map(key), within=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  SLOTS.forEach((slot,i)=>{ const clean={};
    for(const [name,v] of Object.entries(data.layouts[i]||{}))
      if(names.includes(name)&&v&&[v.x,v.y,v.s].every(Number.isFinite)) clean[name]={x:within(v.x,3,97),y:within(v.y,3,97),s:within(v.s,.6,1.6)};
    localStorage[slot]=JSON.stringify(clean) });
  const pick=(list,value)=>(list.find(t=>t.value===value)||list[0]);
  const slot=pick(slots,data.slot), style=pick(styles,data.dpad);
  slot.checked=true; slot.dispatchEvent(new Event('change'));
  style.checked=true; style.dispatchEvent(new Event('change'));
  if(Number.isFinite(data.size)){ $('#size').value=data.size; $('#size').dispatchEvent(new Event('input')) }
  return true };
if(window.Pad&&Pad.exportFile){
  $('#exportBtn').hidden=$('#importBtn').hidden=false;
  $('#exportBtn').onclick=()=>Pad.exportFile(layoutBackup());
  $('#importBtn').onclick=()=>Pad.importFile();
}

// Chat opens the phone keyboard; what is sent is typed on the computer.
if(window.Pad&&Pad.type){
  const box=$('#type'), msg=$('#msg'), toggle=$('#kbd');
  $('#kbdRow').hidden=$('#infoChat').hidden=false;
  toggle.checked=localStorage.kbd!=='0';
  toggle.onchange=()=>localStorage.kbd=toggle.checked?'1':'0';
  const close=()=>{box.hidden=true;msg.blur();Pad.keyboard(false)};
  const submit=()=>{ if(msg.value) Pad.type(msg.value); msg.value='' };
  $('[data-b=View]').addEventListener('pointerup',()=>{ if(!toggle.checked||document.body.classList.contains('editing')) return;
    setTimeout(()=>{box.hidden=false;msg.focus();Pad.keyboard(true)},250) });
  $('#sendMsg').onclick=()=>{submit();msg.focus()};
  $('#closeType').onclick=close;
  document.querySelectorAll('#quick button').forEach(b=>b.onclick=()=>Pad.type(b.textContent));
  msg.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submit()}});
}
}
