// Android bridge: forwards the on-screen state to the Bluetooth gamepad.
if(window.Pad){
  const BIT={A:0,B:1,X:3,Y:4,LB:6,RB:7,LT:8,RT:9,View:10,Menu:11,L3:13,R3:14};
  let last='';
  const push=()=>{
    let b=0; for(const n of held) if(n in BIT) b|=1<<BIT[n];
    const u=held.has('Up'),d=held.has('Down'),l=held.has('Left'),r=held.has('Right');
    const hat=u&&r?1:u&&l?7:d&&r?3:d&&l?5:u?0:r?2:d?4:l?6:15;
    const a=[b,hat,...axis.L,...axis.R,held.has('LT')?1:0,held.has('RT')?1:0].join();
    if(a!==last){last=a;Pad.send(a)}
  };
  ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'].forEach(t=>addEventListener(t,push));
  navigator.vibrate=ms=>(Pad.vibrate(ms),true);
  const st=document.getElementById('status');
  st.style.cursor='pointer';
  st.addEventListener('click',()=>Pad.connect());
  const power=document.createElement('small'); power.id='battery';
  let warned=false;
  window.setBattery=(level,charging)=>{ power.textContent=(charging?'⚡':'')+level+'%';
    const low=level<=20&&!charging; power.classList.toggle('low',low);
    if(low&&!warned) Pad.toast('Phone Battery Low · '+level+'%'); warned=low };
  // Gyro aiming runs while chosen, never while a menu or the layout editor is open.
  const aim=()=>{ const mode=localStorage.gyro||'off', busy=document.querySelector('dialog[open]')||document.body.classList.contains('editing');
    Pad.gyro(!busy&&(mode==='on'||(mode==='lt'&&held.has('LT'))),document.getElementById('gyroSpeed').value/100) };
  ['pointerdown','pointerup','pointercancel','click','change'].forEach(t=>addEventListener(t,()=>setTimeout(aim)));
  document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',aim));
  addEventListener('focus',aim);
  setTimeout(aim);
  // Connected: a computer icon, its name and a green light. Otherwise an amber light and what to do.
  const laptop='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="6" width="14" height="10" rx="2"/><path d="M2.5 19h19"/></svg>';
  window.setStatus=(text,ok)=>{ const name=document.createElement('span');
    name.textContent=ok?text.replace(/^Connected to /,''):text;
    st.innerHTML=ok?laptop:''; st.append(name,power,document.createElement('i'));
    st.classList.toggle('ok',ok); st.setAttribute('aria-label',text) };
  document.getElementById('full').style.display='none';
  // Dim after 10 s without a touch; any touch brightens again. A finger held still counts as in use.
  const dim=document.getElementById('dim'), fingers=new Set();
  let dimTimer;
  const wake=()=>{clearTimeout(dimTimer); Pad.dim(false); document.body.classList.remove('dim');
    if(dim.checked&&!fingers.size) dimTimer=setTimeout(()=>{Pad.dim(true); document.body.classList.add('dim')},10000)};
  addEventListener('pointerdown',e=>{fingers.add(e.pointerId);wake()},true);
  ['pointerup','pointercancel'].forEach(t=>addEventListener(t,e=>{fingers.delete(e.pointerId);wake()},true));
  document.getElementById('dimRow').hidden=false;
  dim.checked=localStorage.dim!=='0';
  dim.onchange=()=>{localStorage.dim=dim.checked?'1':'0';wake()};
  wake();
  const lock=document.getElementById('lock');
  document.getElementById('lockRow').hidden=false;
  lock.onchange=()=>Pad.lock(lock.checked);
  document.getElementById('gear').addEventListener('click',()=>lock.checked=Pad.locked());
  const hosts=document.getElementById('hosts'), list=document.getElementById('hostList');
  const row=(text,which,note)=>{const b=document.createElement('button'), label=document.createElement('span');label.textContent=text;b.append(label);
    if(note){const s=document.createElement('small');s.textContent=note;b.append(s);b.className='cur'}
    b.onclick=()=>{hosts.close();Pad.pick(which)};list.append(b)};
  window.showHosts=(names,current,live)=>{list.textContent='';names.forEach((n,i)=>row(n||'Unnamed Device',i,i===current?(live?'✓ Connected':'Last Used'):''));
    row('Pair New Computer…',-1);if(!hosts.open)hosts.showModal()};
  document.getElementById('hostsDone').onclick=()=>hosts.close();
  setStatus('Starting…',false);
}
