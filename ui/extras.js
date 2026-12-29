{
const info=$('#info'), tour=$('#tour'), spot=$('#spot'), tip=$('#tip');
$('#infoBtn').onclick=()=>{$('#set').close();info.showModal()};
$('#infoDone').onclick=()=>info.close();
info.addEventListener('click',e=>{const r=info.getBoundingClientRect();
  if(e.target===info&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) info.close()});

const STEPS=[
  ['#status','Connect your computer','Tap here and choose it from the list. Skypad remembers it.'],
  ['#sL','Move and click','Drag a stick to move. Tap it, then touch again quickly, to click it.'],
  ['[data-b=A]','Action buttons','A jumps and B attacks in Genshin. The Button Guide names them all.'],
  ['[data-b=View]','Chat and menus','Chat, Settings and the game menu live here.'],
  ['#gear','Make it yours','Haptics, layout, Auto-Dim and more. Info is in here too.']];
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
