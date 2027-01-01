// Theme engine. Two independent layers that only set CSS variables:
//   a gamepad theme  ([data-bg])  = the environment: scene, surfaces, text, shadows, stick rims
//   a button theme   ([data-btn]) = the controls: face buttons, sticks, D-pad, shoulders, utility buttons
// The controller (#pad) and every preview (.mc) are painted by the same rules, so a preview cannot lie.
// Nothing here touches input. To add a theme, add one row to SCENES or STYLES.
{
const svg=(w,h,body)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'>${body}</svg>`)}")`;
const at=(img,size='100% 100%',pos='center')=>`${img} ${pos}/${size} no-repeat`;
const glow=(pos,size,color)=>`radial-gradient(${size} at ${pos},${color},transparent 70%)`;
const o=(n,rgb='255 255 255')=>`rgb(${rgb}/calc(${n}*var(--o,1)))`;
const fade=c=>`color-mix(in srgb,${c} calc(var(--o,1)*100%),transparent)`;
const mix=(c,n,other='transparent')=>`color-mix(in srgb,${c} ${n}%,${other})`;
const blur=n=>`<filter id='b${n}' x='-30%' y='-60%' width='160%' height='220%'><feGaussianBlur stdDeviation='${n}'/></filter>`;

// ---- scenery, drawn in code on a 930x360 canvas (the shape of the pictures' cards)
const art=body=>svg(930,360,body);
const frost=art(`${blur(26)}${blur(9)}<linearGradient id='s' x1='0' y1='1' x2='1' y2='0'><stop offset='0' stop-color='#fff' stop-opacity='.16'/><stop offset='1' stop-color='#fff' stop-opacity='0'/></linearGradient><g filter='url(#b9)' fill='url(#s)'><path d='M-20 330C110 300 190 190 210 70C240 190 190 310 60 380H-20Z'/><path d='M300 380C420 300 470 190 610 150S840 130 950 40V170C850 220 690 190 600 240S500 340 450 380Z' opacity='.55'/></g><g filter='url(#b26)'><path d='M-40 300C90 270 190 370 330 390H-40Z' fill='#9d93cc' opacity='.55'/><path d='M640 400C760 320 870 300 970 250V400Z' fill='#8d81bd' opacity='.5'/><path d='M120 390C330 330 620 345 830 390Z' fill='#776e9f' opacity='.4'/></g>`);
const aurora=art(`<linearGradient id='g'><stop offset='0' stop-color='#0e7c8c'/><stop offset='.45' stop-color='#35e0d0'/><stop offset='.72' stop-color='#6a6cff'/><stop offset='1' stop-color='#d03ce0'/></linearGradient>${blur(22)}${blur(6)}<path d='M-20 150C150 170 280 330 500 320S800 290 950 180' stroke='url(#g)' stroke-width='80' fill='none' filter='url(#b22)' opacity='.8'/><path d='M-20 185C160 200 300 335 500 325S780 300 950 215' stroke='url(#g)' stroke-width='14' fill='none' filter='url(#b6)' opacity='.8'/><path d='M40 80C190 150 300 270 520 285' stroke='#1fb9b0' stroke-width='40' fill='none' filter='url(#b22)' opacity='.4'/>`);
const nebula=art(`<filter id='n' x='-40%' y='-60%' width='180%' height='220%'><feTurbulence type='fractalNoise' baseFrequency='.012' numOctaves='4' seed='7'/><feDisplacementMap in='SourceGraphic' scale='110' xChannelSelector='R' yChannelSelector='G'/><feGaussianBlur stdDeviation='20'/></filter><g filter='url(#n)' opacity='.82'><ellipse cx='110' cy='250' rx='210' ry='42' transform='rotate(-32 110 250)' fill='#c23a8c' opacity='.62'/><ellipse cx='190' cy='170' rx='150' ry='38' transform='rotate(-30 190 170)' fill='#5b34c4' opacity='.66'/><ellipse cx='520' cy='285' rx='190' ry='40' transform='rotate(-30 520 285)' fill='#b23aa8' opacity='.55'/><ellipse cx='620' cy='225' rx='150' ry='46' transform='rotate(-34 620 225)' fill='#3b37ad' opacity='.62'/></g>${
  Array.from({length:90},(_,i)=>`<circle cx='${(i*337)%930}' cy='${(i*149+i*i*11)%360}' r='${i%11?.8:1.7}' fill='#fff' opacity='${.2+(i%6)/10}'/>`).join('')}`);
const grid=svg(930,100,`${blur(3)}<g stroke='#a94bff' stroke-width='1' fill='none' opacity='.8'>${
  [8,19,33,51,74,99].map(y=>`<path d='M0 ${y}H930'/>`).join('')}${
  Array.from({length:25},(_,i)=>`<path d='M${465+(i-12)*26} 2L${465+(i-12)*104} 100'/>`).join('')}</g><path d='M0 2H930' stroke='#ff4fd8' stroke-width='5' filter='url(#b3)'/><path d='M0 2H930' stroke='#ff9df0' stroke-width='1.2'/>`);
const streaks=art(`<linearGradient id='r' x1='0' y1='1' x2='1' y2='0'><stop offset='0' stop-color='#7d0a1c'/><stop offset='.55' stop-color='#e8213f'/><stop offset='1' stop-color='#7d0a1c' stop-opacity='0'/></linearGradient>${blur(8)}${blur(2)}<g filter='url(#b8)' stroke='url(#r)' fill='none'><path d='M-30 330L250 140' stroke-width='22' opacity='.55'/><path d='M640 390L960 170' stroke-width='60' opacity='.55'/></g><g filter='url(#b2)' stroke='url(#r)' fill='none' opacity='.75'><path d='M-20 372L230 205' stroke-width='3'/><path d='M700 380L950 208' stroke-width='4'/><path d='M760 385L950 255' stroke-width='2'/></g>`);
const ocean=art(`<linearGradient id='w'><stop offset='0' stop-color='#0b6f80'/><stop offset='.35' stop-color='#39d0d4'/><stop offset='1' stop-color='#0a5366'/></linearGradient>${blur(10)}<path d='M0 270C130 210 220 340 390 300S640 220 930 290V360H0Z' fill='url(#w)' opacity='.38'/><path d='M0 320C160 260 260 370 450 330S720 280 930 330V360H0Z' fill='url(#w)' opacity='.45'/><path d='M0 270C130 210 220 340 390 300S640 220 930 290' stroke='url(#w)' stroke-width='18' fill='none' filter='url(#b10)'/><g stroke='url(#w)' fill='none'><path d='M0 270C130 210 220 340 390 300S640 220 930 290' stroke-width='2.5'/><path d='M0 288C140 225 240 350 410 312S660 245 930 305' stroke-width='1' opacity='.8'/><path d='M0 252C120 205 230 320 380 290S650 205 930 268' stroke-width='.8' opacity='.6'/></g>`);
const pines=(base,tall,step,fill)=>{ let d=`M0 360V${base}`;
  for(let x=-step/2,i=0;x<930;x+=step,i++){ const edge=Math.abs(x/930-.5)*2, h=tall*(.55+((i*37)%11)/24+edge*.45), m=x+step/2, b=base-edge*26;
    d+=`L${x} ${b}L${x+step*.3} ${b-h*.3}L${x+step*.22} ${b-h*.3}L${x+step*.4} ${b-h*.62}L${x+step*.33} ${b-h*.62}L${m} ${b-h}L${x+step*.67} ${b-h*.62}L${x+step*.6} ${b-h*.62}L${x+step*.78} ${b-h*.3}L${x+step*.7} ${b-h*.3}L${x+step} ${b}`; }
  return `<path d='${d}V360Z' fill='${fill}'/>`; };
const forest=art(`<linearGradient id='m' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#6fae8e' stop-opacity='0'/><stop offset='1' stop-color='#6fae8e' stop-opacity='.2'/></linearGradient>${pines(230,110,38,'#1b4533')}<rect y='150' width='930' height='130' fill='url(#m)'/>${pines(295,115,46,'#0f3023')}${pines(362,100,58,'#081d15')}`);
const hills=art(`<path d='M0 245L90 200L160 225L270 170L350 232L430 262L520 250L600 205L690 232L780 185L860 222L930 205V360H0Z' fill='#8a3f66' opacity='.8'/><path d='M0 285L130 238L230 292L330 270L430 300L560 262L660 300L790 252L930 290V360H0Z' fill='#4a2459'/><path d='M0 330L170 295L300 338L480 310L640 345L800 305L930 325V360H0Z' fill='#261340'/>`);

// ---- the twelve gamepad themes: name, line under it, scene, tokens that differ from the dark default
const rim=(c,soft=55)=>`inset 0 0 0 1.5px ${c},0 0 8px ${mix(c,soft)},0 8px 22px #0006`;
const SCENES=[
 ['default','Default Dark','Calm black with blue and violet',`${glow('6% 100%','62% 92%','#0d477d80')},${glow('96% 96%','62% 92%','#452a7480')},#050507`],
 ['frost','Frost Glass','Clear glass on deep slate',`${at(frost)},linear-gradient(180deg,#252b40 0%,#2e3450 45%,#3f3c5c 78%,#5b5480 100%)`,{
   surface:`linear-gradient(168deg,${o(.2)},${o(.07)} 48%,${o(.11)})`,face:`linear-gradient(168deg,${o(.14)},${o(.03,'20 24 48')} 55%,${o(.09)})`,
   edge:`inset 0 0 0 1px ${o(.22)},inset 0 1px 1px ${o(.42)},inset 0 -1px 1px ${o(.16)},0 6px 18px ${o(.3,'8 10 30')}`,
   'stick-bg':`radial-gradient(circle at 50% 50%,${o(.02)} 52%,${o(.13)}),linear-gradient(168deg,${o(.14)},${o(.04)})`,
   'stick-edge':`inset 0 0 0 1.5px ${o(.34)},inset 0 2px 3px ${o(.34)},inset 0 -2px 6px ${o(.14)},0 10px 26px ${o(.34,'8 10 30')}`,
   knob:'radial-gradient(circle at 42% 30%,#ffffff,#eef0f8 50%,#c6cadb)','knob-edge':'0 8px 18px #0b0d2066,inset 0 -2px 5px #5a5f8a33',
   'dp-bg':`linear-gradient(168deg,${o(.17)},${o(.05)} 55%,${o(.1)})`,'dp-hole':'#10132855'}],
 ['aurora','Aurora','Northern lights over midnight',`${at(aurora)},linear-gradient(#060a1b,#0a1131)`,{'stick-edge':rim('#9fd9e866')}],
 ['nebula','Nebula','Drifting clouds and stars',`${at(nebula)},#0c0a1f`,{'stick-edge':rim('#ffffff40'),'stick-r-edge':rim('#d263d899')}],
 ['neon','Neon Grid','Synthwave horizon',`${at(grid,'100% 19%','bottom')},${glow('50% 84%','22% 30%','#ff3fd8aa')},${glow('50% 82%','75% 16%','#b52cff88')},linear-gradient(#08091f,#150f38 80%,#0c0724)`,{'stick-edge':rim('#8d6bff'),'stick-r-edge':rim('#c96bff')}],
 ['carbon','Carbon','Woven carbon fibre',`linear-gradient(160deg,#ffffff08,#0000 40%,#000b),repeating-linear-gradient(45deg,#1f1f22 0 2px,#111113 2px 6px)`,{'stick-edge':rim('#ffffff30',10)}],
 ['light','Light','Bright and airy',`${glow('50% 0%','95% 85%','#ffffff')},linear-gradient(#eef0f7,#dadde9)`,{ink:'#20222c',sub:'#666a7a',surface:o(.82),edge:`inset 0 0 0 1px ${o(.14,'40 50 90')},0 6px 16px ${o(.2,'50 60 100')}`,'stick-bg':o(.8),'stick-edge':`inset 0 0 0 1px ${o(.12,'40 50 90')},0 8px 22px ${o(.24,'50 60 100')}`,knob:'linear-gradient(#fff,#e4e7f1)','knob-edge':'0 0 0 calc(var(--ku)*1.9) #7a85a8,0 6px 14px #3345','dp-bg':o(.8),'dp-hole':'#0000000f','press-bg':'#c3c9dc'}],
 ['minimal','Minimal','Pure black, fine lines','#000',{surface:o(.09),'stick-edge':`inset 0 0 0 1.5px #ffffffe0`,'dp-edge':`inset 0 0 0 1px #ffffffc0`}],
 ['red','Gaming Red','Black with crimson streaks',`${at(streaks)},${glow('100% 104%','55% 75%','#86081f66')},#0b0608`,{'stick-edge':rim('#ff453a')}],
 ['ocean','Ocean','Deep water, turquoise tide',`${at(ocean)},linear-gradient(#030c13,#052231)`,{'stick-edge':rim('#86e8ea99')}],
 ['forest','Forest','Pines in evening mist',`${at(forest,'100% 82%','bottom')},linear-gradient(#0a1d17,#21503d 68%,#0f2a1f)`,{surface:o(.11),'stick-edge':rim('#9fe8c080',35)}],
 ['sunset','Sunset','Orange sun behind the ridge',`${at(hills)},radial-gradient(circle at 53% 60%,#ffc36a 0,#ff8a4c 11.5%,#ff7a4d55 12.2%,#ff7a4d00 30%),linear-gradient(#1c1a48,#47286a 36%,#a4506f 66%,#d0705f)`,{surface:o(.12),face:o(.45,'40 20 56'),'stick-edge':rim('#eab0e488',35)}],
];

// ---- the twelve button themes. Each face is {bg, edge, ink, c}: c is the press glow and ripple colour.
const FACE={A:'#30d158',B:'#ff5f57',X:'#3fa9ff',Y:'#ffd60a'};
const graphite=(top,bottom,ring='#ffffff1c')=>({bg:`linear-gradient(${fade(top)},${fade(bottom)})`,edge:`inset 0 1px 0 #ffffff26,inset 0 0 0 1px ${ring},0 5px 12px #0008`});
const solid=(c,ink='#fff')=>({bg:fade(c),edge:'inset 0 1.5px 1px #ffffff66,inset 0 -3px 5px #00000030,0 5px 12px #0007',ink,c});
const gloss=c=>({bg:`radial-gradient(60% 40% at 45% 20%,#ffffffd0,#ffffff20 70%,#0000 72%),radial-gradient(circle at 50% 40%,${fade(c)} 45%,${fade(mix(c,62,'#000'))})`,edge:`inset 0 -4px 8px #0007,inset 0 1px 1px #fff8,0 0 0 2px ${mix(c,45,'#000')},0 7px 0 -1px #0008,0 10px 18px #000a`,ink:'#fff',c});
const line=(c,glowing)=>({bg:glowing?o(.45,'6 8 18'):'transparent',edge:`inset 0 0 0 ${glowing?2:1.5}px ${c}${glowing?`,0 0 11px ${mix(c,75)},inset 0 0 9px ${mix(c,55)}`:''}`,ink:c,c});
const cap=(a,b)=>`radial-gradient(circle at 50% 30%,${a},${b} 78%)`;
const DARK=cap('#565965','#1a1b21'), SILVER=cap('#ffffff','#b6bac7'), KNOB='inset 0 1px 1px #ffffff55,0 7px 14px #000a';
const faces=fn=>Object.fromEntries([...'ABXY'].map(k=>[k,fn(k)]));
const pick=map=>k=>map[k];
// every control that is not a face button: shoulders, utility row, D-pad, stick
const body=(bg,edge,ink,stick,knob=DARK)=>({'ub-bg':bg,'ub-edge':edge,'ub-ink':ink,'s-bg':bg,'s-edge':stick,knob,'knob-edge':KNOB,'dp-bg':bg,'dp-edge':edge,'dp-ink':ink});
const well=(c,soft=60)=>`inset 0 0 0 calc(var(--ku)*1.2) #0007,inset 0 0 0 calc(var(--ku)*1.2 + 2px) ${c},0 0 12px ${mix(c,soft)},0 8px 20px #0009`;
const G=graphite('#2b2e37','#14161c'), black=graphite('#24262b','#050607');
const glass={bg:`linear-gradient(155deg,${o(.34)},${o(.07)} 55%,${o(.16)})`,edge:'inset 0 1px 1px #ffffffc0,inset 0 0 0 1px #ffffff55,inset 0 -6px 12px #ffffff14,0 7px 16px #0005'};
const STYLES=[
 {id:'classic',name:'Classic',line:'Clean and modern',face:k=>({bg:`var(--face,var(--surface))`,edge:`inset 0 0 0 1px ${mix(FACE[k],42)},inset 0 1px 0 #ffffff24,0 8px 22px #0006`,ink:FACE[k],c:FACE[k]}),press:'fill'},
 {id:'xbox',name:'Xbox',line:'Bold and familiar',face:k=>({...black,ink:{A:'#4be04b',B:'#ff5a47',X:'#2f9dff',Y:'#ffe034'}[k]}),parts:body(black.bg,black.edge,'#f5f5f7',well('#4fd13f',45))},
 {id:'playstation',name:'PlayStation',line:'Iconic and minimal',symbols:true,face:k=>{const c={A:'#74aaff',B:'#ff6b6b',X:'#f590e0',Y:'#2fe0b5'}[k];return {...graphite('#2a2d37','#12131a',mix(c,32)),ink:c}},parts:body(G.bg,G.edge,'#f5f5f7',well('#2f7bff'))},
 {id:'nintendo',name:'Nintendo',line:'Vibrant and playful',face:k=>solid({A:'#2ecc4a',B:'#ee3b3b',X:'#1d8cf0',Y:'#f7cc1b'}[k]),parts:body(G.bg,G.edge,'#fff',well('#ff4f72'))},
 {id:'retro',name:'Retro',line:'Classic console vibes',cross:true,face:k=>{const f=solid({A:'#94c4a5',B:'#da455f',X:'#aab0e2',Y:'#aab0e2'}[k],{A:'#14532d',B:'#fff',X:'#252a78',Y:'#252a78'}[k]);f.edge='inset 0 0 0 2px #ffffff30,inset 0 -3px 4px #00000028,0 0 0 2px #00000040,0 6px 12px #0007';return f},
   parts:body(fade('#4a4b60'),'inset 0 0 0 2px #ffffff24,0 5px 12px #0007','#ecebf7',well('#8d8fa8',20),cap('#c3c5d6','#64667a'))},
 {id:'arcade',name:'Arcade',line:'Bright and arcade-ready',face:k=>gloss({A:'#1fb535',B:'#e0174f',X:'#1c58dc',Y:'#f4b60a'}[k]),parts:body(G.bg,'inset 0 1px 0 #fff4,0 5px 0 -1px #000a,0 8px 16px #000a','#fff',well('#d66bff'))},
 {id:'ghost',name:'Ghost',line:'Glass and translucent',face:()=>({...glass,ink:'#f4f6fb',c:'#dfe6f5'}),parts:body(glass.bg,glass.edge,'#f4f6fb',well('#e6ecf8a0',20),SILVER)},
 {id:'neon',name:'Neon',line:'Glowing and futuristic',face:k=>line({A:'#6dff7c',B:'#ff5c9d',X:'#35e4ff',Y:'#ffd23f'}[k],true),
   parts:{...body(o(.45,'6 8 18'),'inset 0 0 0 1.5px #5b8dffcc,0 0 9px #4f7dff66','#e8f0ff',well('#4f8dff'))}},
 {id:'outline',name:'Outline',line:'Minimal and modern',face:k=>line({A:'#7ddc4f',B:'#ff5f66',X:'#3f9bff',Y:'#ffc93c'}[k]),
   parts:{...body('transparent','inset 0 0 0 1.5px color-mix(in srgb,var(--ink) 45%,transparent)','var(--ink)','inset 0 0 0 1.5px color-mix(in srgb,var(--ink) 40%,transparent)','transparent'),'knob-edge':'inset 0 0 0 1.5px color-mix(in srgb,var(--ink) 75%,transparent)'}},
 {id:'glyph',name:'Glyph',line:'Minimal icon style',symbols:true,face:()=>({...graphite('#2c2f38','#15171d'),ink:'#f5f6fa',c:'#e8eaf2'}),parts:body(G.bg,G.edge,'#f5f6fa',well('#ffffff45',0))},
 {id:'mono',name:'Mono',line:'Elegant and minimal',face:()=>({...solid('#eceef3','#16171c'),c:'#e8eaf2'}),parts:body(G.bg,G.edge,'#f5f6fa',well('#ffffff50',0),SILVER)},
 {id:'custom',name:'Custom',line:'Your colors, your style'},
];

// ---- custom themes: a list of presets in localStorage, one of them active
const NEW={name:'My Theme',colors:{A:'#3fd0ff',B:'#c65cff',X:'#4f7dff',Y:'#ff5fc4'},blend:'#3fd0ff',text:'#ffffff',border:'#ffffff',width:0,glow:20,opacity:100,shape:'circle',fill:'filled',symbols:'letters'};
const copy=x=>JSON.parse(JSON.stringify(x));
let presets; try{presets=JSON.parse(localStorage.customs)}catch{}
if(!Array.isArray(presets)||!presets.length) presets=[{...copy(NEW),id:'c1'}];
presets=presets.map(p=>({...copy(NEW),...p,colors:{...NEW.colors,...p.colors}}));
let active=presets.find(p=>p.id===localStorage.customId)||presets[0];
const RADII={circle:'50%',rounded:'32%',square:'16%'};
const customLook=p=>({symbols:p.symbols==='shapes',
  face:k=>{ const c=p.colors[k], end=p.blend==='none'?mix(c,78,'#000'):p.blend, a=p.opacity;
    const light=p.glow?`,0 0 ${4+p.glow/5}px ${mix(c,Math.min(90,p.glow+20))}`:'', border=p.width?`,inset 0 0 0 ${p.width}px ${p.border}`:'';
    const bg=p.fill==='filled'?`linear-gradient(150deg,${fade(mix(c,a))},${fade(mix(end,a))})`:p.fill==='glass'?`linear-gradient(155deg,${mix(c,a*.45)},${mix(c,a*.14)})`:'transparent';
    const edge=p.fill==='outline'?`inset 0 0 0 ${Math.max(1.5,p.width)}px ${p.width?p.border:c}${light}`:`inset 0 1.5px 1px #ffffff66,0 6px 14px #0007${border}${light}`;
    return {bg,edge,ink:p.text,c} },
  parts:body(G.bg,G.edge,'#f5f6fa',well(p.colors.Y))});

// ---- turn the data into CSS variables
const vars=map=>Object.entries(map).map(([k,v])=>`--${k}:${v}`).join(';');
const faceVars=look=>vars(Object.fromEntries([...'ABXY'].flatMap(k=>{const f=look.face(k);return [['bg'+k,f.bg],['ed'+k,f.edge],['ink'+k,f.ink],['c'+k,f.c||f.ink]]})));
const F=k=>[`#pad .k[data-b=${k}]`,`.mc [data-f=${k}]`];
const SHAPE=d=>svg(24,24,`<g fill='none' stroke='#000' stroke-width='2.3' stroke-linecap='round' stroke-linejoin='round'>${d}</g>`);
const SHAPES={A:SHAPE("<path d='M5.5 5.5l13 13M18.500 5.500l-13 13'/>"),B:SHAPE("<circle cx='12' cy='12' r='8'/>"),X:SHAPE("<rect x='5' y='5' width='14' height='14' rx='1'/>"),Y:SHAPE("<path d='M12 3.500l9 15.500H3z'/>")};
const extras=(id,look)=>{ let out='';
  if(look.symbols) for(const k of 'ABXY'){ const sel=`body[data-btn=${id}] #pad .k[data-b=${k}] b,.mc[data-btn=${id}] [data-f=${k}] b`;
    out+=`${sel}{font-size:0!important}${sel.replace(/ b(,|$)/g,' b::after$1')}{content:"";display:block;width:52cqmin;height:52cqmin;background:currentColor;-webkit-mask:${SHAPES[k]} center/contain no-repeat;mask:${SHAPES[k]} center/contain no-repeat}`; }
  if(look.cross){ const d=`body[data-btn=${id}] #pad .dpad:not(.split),.mc[data-btn=${id}] .t-dpad`;
    out+=`${d}{background:none!important;box-shadow:none!important;-webkit-backdrop-filter:none;backdrop-filter:none}
${d.replace(/(,|$)/g,'::before$1')}{content:"";position:absolute;inset:2%;border-radius:8%;background:var(--dp-bg);box-shadow:inset 0 0 0 2px #ffffff2e;clip-path:polygon(32% 0,68% 0,68% 32%,100% 32%,100% 68%,68% 68%,68% 100%,32% 100%,32% 68%,0 68%,0 32%,32% 32%)}`; }
  return out };

const FACES=[...'ABXY'];
let css=`/* environment defaults (dark) */
[data-bg]{--ink:#f5f5f7;--sub:#a4a4ad;--surface:${o(.085)};--edge:inset 0 0 0 .5px ${o(.14)},inset 0 1px 0 ${o(.13)},0 8px 22px ${o(.4,'0 0 0')};--stick-bg:var(--surface);--stick-edge:var(--edge);--stick-r-edge:var(--stick-edge);--dp-scene-bg:var(--surface);--dp-scene-edge:var(--edge);--knob-scene:linear-gradient(#fdfdff,#c9c9d1);--knob-scene-edge:0 8px 20px #0009,inset 0 -1px 2px #0003;--hole:#0006;--press:#ffffffe6}
`;
for(const [id,,,scene,t={}] of SCENES){
  const map={scene,...t}, rename={'dp-bg':'dp-scene-bg','dp-edge':'dp-scene-edge','dp-hole':'hole',knob:'knob-scene','knob-edge':'knob-scene-edge','press-bg':'press'};
  css+=`[data-bg=${id}]{${vars(Object.fromEntries(Object.entries(map).map(([k,v])=>[rename[k]||k,v])))}}\n`;
}
// a button theme starts from nothing, so the environment shows through wherever it says nothing
css+=`[data-btn]{${['ub-bg','ub-edge','ub-ink','s-bg','s-edge','knob','knob-edge','dp-bg','dp-edge','dp-ink'].map(n=>`--${n}:initial`).join(';')}}\n`;
for(const s of STYLES) if(s.id!=='custom') css+=`[data-btn=${s.id}]{${faceVars(s)};${vars(s.parts||{})}}\n${extras(s.id,s)}\n`;

/* the components */
const PILLS='#pad>.k[data-b$=T],#pad>.k[data-b=LB],#pad>.k[data-b=RB],#pad header .k,#pad #status,.mc .t-pill';
css+=`
body[data-bg]{background:var(--scene)}
body #pad{--text:var(--ink);--dim:var(--sub);--glass:var(--surface);color:var(--ink)}
${PILLS}{background:var(--ub-bg,var(--surface));box-shadow:var(--ub-edge,var(--edge));color:var(--ub-ink,var(--ink));--c:var(--ub-ink,var(--ink))}
#pad .k small,#pad .k em{color:color-mix(in srgb,currentColor 62%,transparent)}
#pad .k[data-b] small{color:var(--sub)}
#pad .stick,.mc .t-stick{background:var(--s-bg,var(--stick-bg));box-shadow:var(--s-edge,var(--stick-edge))}
#pad #sR,.mc .t-stick.r{box-shadow:var(--s-edge,var(--stick-r-edge))}
#pad .nub,.mc .t-stick i{background:var(--knob,var(--knob-scene));box-shadow:var(--knob-edge,var(--knob-scene-edge))}
/* on body, where a button theme declares its stick ring: var() inside it resolves there, not on #pad */
body{--ku:var(--u)}
#pad .dpad:not(.split),.mc .t-dpad{background:var(--dp-bg,var(--dp-scene-bg));box-shadow:var(--dp-edge,var(--dp-scene-edge))}
#pad .dpad.split .k{background:var(--dp-bg,var(--dp-scene-bg));box-shadow:var(--dp-edge,var(--dp-scene-edge))}
#pad .dpad .k{color:var(--dp-ink,var(--ink));--c:var(--dp-ink,var(--ink))}
#pad .dpad::after,.mc .t-dpad::after{background:var(--hole)}
#pad>.k.on:not([data-b=A]):not([data-b=B]):not([data-b=X]):not([data-b=Y]),#pad header .k.on,#pad .dpad .k.on{background:var(--press);color:#1d1d1f;filter:none}
#pad .k.on b,#pad .k.on small,#pad .k.on em{color:#1d1d1f}#pad .k.on svg{stroke:#1d1d1f}
@media (hover:hover){#pad .k:hover{filter:brightness(1.12)}}
`;
for(const k of FACES){ const sel=F(k).join(), on=`#pad .k.on[data-b=${k}]`;
  css+=`${sel}{--c:var(--c${k});background:var(--bg${k});box-shadow:var(--ed${k})}
#pad .k[data-b=${k}] b,.mc [data-f=${k}] b{color:var(--ink${k})}
#pad .k[data-b=${k}]{container-type:size}
${on}{background:var(--bg${k});box-shadow:var(--ed${k}),0 0 calc(var(--u)*7) var(--c),inset 0 3px 10px #0006;filter:brightness(1.35)}
${on} b,${on} small{color:var(--ink${k})}
body[data-btn=classic] ${on}{background:var(--c);filter:none}body[data-btn=classic] ${on} b,body[data-btn=classic] ${on} small{color:#1d1d1f}\n`; }
// white-on-glass and thin lines need darker ink on the bright theme
css+=`[data-bg=light][data-btn=ghost]{${FACES.map(k=>`--ink${k}:#2c3044;--ed${k}:inset 0 0 0 1px #8b93b0,0 6px 14px #3343`).join(';')};--ub-ink:#2c3044;--dp-ink:#2c3044}
[data-bg=light][data-btn=neon]{${FACES.map(k=>`--bg${k}:#141728e6`).join(';')};--ub-bg:#141728e6;--dp-bg:#141728e6;--s-bg:#14172866}
`;

css+=`[data-bg=light][data-btn=outline]{--inkA:#3f8f1f;--inkB:#d32f3d;--inkX:#1668d0;--inkY:#a87400;--edA:inset 0 0 0 1.5px #3f8f1f;--edB:inset 0 0 0 1.5px #d32f3d;--edX:inset 0 0 0 1.5px #1668d0;--edY:inset 0 0 0 1.5px #a87400}
`;
// Frost Glass: clear panes with a bright coloured rim, inside a glass frame
css+=`[data-bg=frost][data-btn=classic]{${[...'ABXY'].map(k=>`--ed${k}:inset 0 0 0 1.5px ${mix(FACE[k],62)},inset 0 1.5px 1px ${o(.45)},inset 0 -1px 2px ${o(.18)},0 6px 18px ${o(.34,'8 10 30')}`).join(';')}}
body[data-bg=frost] #pad .k:not(.dpad .k),body[data-bg=frost] #pad .stick,body[data-bg=frost] #pad .dpad:not(.split){-webkit-backdrop-filter:blur(18px) saturate(105%) brightness(1.08);backdrop-filter:blur(18px) saturate(105%) brightness(1.08)}
body[data-bg=frost] #pad{margin:4px;border-radius:30px;box-shadow:inset 0 0 0 1px #ffffff2e,inset 0 1px 1px #ffffff66}
`;
/* the picker and the previews */
css+=`
.mc{--o:1;--ku:.32cqw;position:relative;display:block;container-type:inline-size;aspect-ratio:465/180;border-radius:13px;overflow:hidden;background:var(--scene);color:var(--ink);box-shadow:inset 0 0 0 1px #ffffff22;text-align:center}
.mc>*{position:absolute;translate:-50% -50%}
.mc .t-pill{display:grid;place-content:center;height:13%;border-radius:99px;font-size:2.7cqw;font-weight:600;white-space:nowrap}
.mc .t-util{height:auto;aspect-ratio:1}
.mc .t-util svg{position:absolute;inset:21%;width:58%;height:58%;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}
.mc .t-status{font-size:2.3cqw;font-weight:600;white-space:nowrap;left:50%;top:8.5%}
.mc .t-status::before{content:"";display:inline-block;width:1.3cqw;height:1.3cqw;margin-right:.8cqw;border-radius:50%;background:#30d158}
.mc .t-stick{width:14%;aspect-ratio:1;border-radius:50%}
.mc .t-stick i{position:absolute;inset:23%;border-radius:50%}
.mc .t-dpad{width:13%;aspect-ratio:1;border-radius:50%}
.mc .t-dpad::after{content:"";position:absolute;inset:40%;border-radius:50%}
.mc .t-dpad b{position:absolute;inset:0;z-index:1;color:var(--dp-ink,var(--ink));background:currentColor;clip-path:polygon(50% 8%,57% 18%,43% 18%,50% 8%,50% 50%,92% 50%,82% 57%,82% 43%,92% 50%,50% 50%,50% 92%,43% 82%,57% 82%,50% 92%,50% 50%,8% 50%,18% 43%,18% 57%,8% 50%,50% 50%)}
.mc [data-f]{width:6.8%;aspect-ratio:1;border-radius:50%;container-type:size;display:grid;place-content:center}
.mc [data-f] b{font-size:52cqmin;font-weight:700;line-height:1}
.mc.pad{aspect-ratio:360/170}
.mc.pad .t-stick{width:27%;left:22%;top:50%}.mc.pad .t-dpad{width:15%;left:45%;top:72%}.mc.pad [data-f]{width:15%}
.tools{position:sticky;top:0;z-index:2;display:grid;grid-template-columns:190px 1fr;gap:12px;align-items:center;margin:0 -16px 8px;padding:2px 16px 10px;background:#1e1e20}
.tools .seg span{min-width:84px;text-align:center}
.tools .seg{width:max-content}
.tools p{margin:7px 2px;font-size:12px;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.acts button{padding:6px 16px;border-radius:99px;background:#48484a;font-size:13px;font-weight:600}
.bar #applyTheme{background:var(--blue)}
.bar #applyTheme[hidden]{display:none}
.bar #applyTheme:disabled{opacity:.4}
.bar #applyTheme:not([hidden]):not(:disabled)~#done{background:#48484a}
.themes[hidden]{display:none}
.themes{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
.th{display:flex;flex-direction:column;gap:7px;min-width:0;padding:6px 6px 9px;border-radius:19px;background:#2a2a2d;text-align:left;touch-action:pan-y}
.th[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--blue);background:#0a84ff26}
.th .name{display:flex;align-items:center;justify-content:center;gap:8px;font-size:13px;font-weight:600}
.th.b .name{justify-content:flex-start;padding:0 6px}
.th .name small{display:block;font-size:11px;font-weight:400;color:var(--dim)}
.th .name svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.th[data-id=red] .name svg{color:#ff5a47;fill:currentColor}
.editor{margin-top:6px}
.editor .opt{white-space:nowrap}
.swatches{display:flex;gap:8px;overflow-x:auto;padding:5px}
.swatches button{width:24px;height:24px;flex:none;border-radius:50%;touch-action:pan-x pan-y;box-shadow:inset 0 0 0 1px #ffffff40}
.swatches button[aria-pressed=true]{box-shadow:0 0 0 2px #2c2c2e,0 0 0 4px #fff}
.swatches .none{background:linear-gradient(135deg,#48484a 45%,#ff453a 45% 55%,#48484a 55%)}
.acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.editor input[type=text]{width:190px;padding:6px 10px;border:0;border-radius:9px;background:#48484a;color:inherit;font:inherit;text-align:right;-webkit-user-select:text;user-select:text}
`;
const style=document.createElement('style'), mine=document.createElement('style');
style.textContent=css; document.head.append(style,mine);
const paintCustom=()=>{ const look=customLook(active), r=RADII[active.shape];
  mine.textContent=`[data-btn=custom]{${faceVars(look)};${vars(look.parts)}}
body[data-btn=custom] #pad .k[data-b=A],body[data-btn=custom] #pad .k[data-b=B],body[data-btn=custom] #pad .k[data-b=X],body[data-btn=custom] #pad .k[data-b=Y],.mc[data-btn=custom] [data-f]{border-radius:${r}}
${extras('custom',look)}` };
paintCustom();

// ---- previews: a small controller painted by the same rules as the real one
const el=(tag,cls,text)=>{const e=document.createElement(tag); if(cls) e.className=cls; if(text!==undefined) e.textContent=text; return e};
const put=(box,cls,x,y,w,text)=>{const e=el('span',cls,text); e.style.cssText+=`left:${x}%;top:${y}%${w?`;width:${w}%`:''}`; box.append(e); return e};
const face=(box,k,x,y)=>{ const e=put(box,'',x,y); e.dataset.f=k; e.append(el('b','',k)) };
const controller=(bg,btn,buttonsOnly)=>{ const p=el('span','mc'+(buttonsOnly?' pad':'')); p.dataset.bg=bg; p.dataset.btn=btn;
  const stick=(x,y,cls)=>put(p,'t-stick '+cls,x,y).append(el('i'));
  if(buttonsOnly){ stick(22,50,''); put(p,'t-dpad',45,72).append(el('b'));
    face(p,'Y',73,24); face(p,'X',61,49); face(p,'B',85,49); face(p,'A',73,75); return p }
  put(p,'t-pill',9.5,12.5,12,'LT'); put(p,'t-pill',23,26,12,'LB'); put(p,'t-pill',90,12.5,12,'RT'); put(p,'t-pill',77,26,12,'RB');
  put(p,'t-status',50,8.5,0,'Connected'); ['<rect x="4" y="9" width="11" height="11" rx="2"/><path d="M9 9V6a2 2 0 012-2h7a2 2 0 012 2v7a2 2 0 01-2 2h-3"/>','<path d="M4 8h16M4 16h16"/><circle cx="15" cy="8" r="2.5"/><circle cx="9" cy="16" r="2.5"/>','<path d="M5 7h14M5 12h14M5 17h14"/>']
    .forEach((d,i)=>{ const b=put(p,'t-pill t-util',43.3+i*6.8,24,5.2); b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>` });
  stick(14.6,69,''); put(p,'t-dpad',34.4,68).append(el('b')); stick(64.6,72,'r');
  face(p,'Y',85.2,45); face(p,'X',79,60.5); face(p,'B',91.4,60.5); face(p,'A',85.2,77); return p };

// small line icons beside each name (plain shapes: no console makers' logos)
const PAD='<path d="M7 7h10a5 5 0 015 5c0 6-3 7-5 3l-1-1H8l-1 1c-2 4-5 3-5-3a5 5 0 015-5zM8 9v4M6 11h4"/><path d="M16 10h.01M18 12h.01"/>';
const LAYERS='<path d="M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>', CIRCLE='<circle cx="12" cy="12" r="8"/>';
const ICONS={default:'<path d="M20 14A8.5 8.5 0 0110 4a8.5 8.5 0 1010 10z"/>',frost:LAYERS,aurora:'<path d="M3 15c3-9 6-9 9-3s6 6 9-3"/>',
  nebula:'<path d="M10 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM18 3v4M16 5h4"/>','bg-neon':'<path d="M9 3L7 21M17 3l-2 18M4 9h17M3 15h17"/>',carbon:LAYERS,
  light:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',minimal:CIRCLE,
  red:'<path d="M12 3c1 5 6 6 6 11a6 6 0 01-12 0c0-3 2-4 3-6 1 2 2 2 3 2 1-2 0-4 0-7z"/>',ocean:'<path d="M3 17c3-3 6 3 9 0s6 3 9 0M4 13c0-6 7-9 12-6-4 0-5 4-2 6"/>',
  forest:'<path d="M12 3l6 8h-3l4 6H5l4-6H6zM12 17v4"/>',sunset:'<path d="M3 17h18M7 21h10M6 17a6 6 0 0112 0M12 5v3M4 10l2 2M20 10l-2 2"/>',
  classic:PAD,xbox:CIRCLE+'<path d="M7 7l10 10M17 7L7 17"/>',playstation:'<path d="M8 3l5 9H3zM15 14h6v6h-6z"/><circle cx="7" cy="17" r="3.5"/>',
  nintendo:'<rect x="4" y="3" width="16" height="18" rx="6"/><path d="M12 3v18M8 8h.01M16 15h.01"/>',retro:'<rect x="2" y="7" width="20" height="10" rx="5"/><path d="M7 10v4M5 12h4M15 12h.01M18 12h.01"/>',
  arcade:'<circle cx="12" cy="6" r="3"/><path d="M12 9v7M5 20h14v-4H5z"/>',ghost:LAYERS,neon:'<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',
  outline:'<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',glyph:'<circle cx="7" cy="7" r="3"/><circle cx="17" cy="7" r="3"/><circle cx="7" cy="17" r="3"/><circle cx="17" cy="17" r="3"/>',
  mono:CIRCLE+'<path d="M12 4a8 8 0 010 16z" fill="currentColor"/>',custom:'<path d="M20 4L10 14M10 14c-4 0-3 5-7 6 5 2 10 0 10-3z"/>'};
const icon=id=>{const i=el('span'); i.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[id]}</svg>`; return i.firstChild};

// ---- the Themes section: a preview with Apply on top, then one list at a time
const rows=$('#set .rows[data-tab=themes]');
const has=(list,id,first)=>list.includes(id)?id:first;
const saved={bg:has(SCENES.map(s=>s[0]),localStorage.bg,'default'),btn:has(STYLES.map(s=>s.id),localStorage.btn,'classic')};
let draft={...saved}, kind='bg';
const tools=el('div','tools'), stage=el('div'), side=el('div'), seg=el('div','seg'), label=el('p');
const applyBtn=el('button','go','Apply');
for(const [value,text] of [['bg','Gamepad'],['btn','Buttons']]){ const l=el('label'), i=el('input'); i.type='radio'; i.name='kind'; i.value=value; i.checked=value===kind;
  i.onchange=()=>{kind=value; show(); $('.pane').scrollTop=0}; l.append(i,el('span','',text)); seg.append(l) }
// Apply sits beside Done in the Settings header, and only on the Themes tab
const headEnd=el('div'); $('#done').before(headEnd); headEnd.append(applyBtn,$('#done')); applyBtn.id='applyTheme'; applyBtn.hidden=true;
document.querySelectorAll('[name=tab]').forEach(t=>t.addEventListener('change',()=>applyBtn.hidden=t.value!=='themes')); side.append(seg,label); tools.append(stage,side);
const scenes=el('div','themes'), buttons=el('div'), grid2=el('div','themes'), editor=el('div','editor'); scenes.id='scenes'; grid2.id='styles';
buttons.append(grid2,editor); rows.append(tools,scenes,buttons);
const show=()=>{
  stage.replaceChildren(controller(draft.bg,draft.btn));
  label.textContent=SCENES.find(s=>s[0]===draft.bg)[1]+' + '+STYLES.find(s=>s.id===draft.btn).name;
  applyBtn.disabled=draft.bg===saved.bg&&draft.btn===saved.btn;
  scenes.hidden=kind!=='bg'; buttons.hidden=kind!=='btn'; editor.hidden=draft.btn!=='custom';
  rows.querySelectorAll('.th').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===draft[b.dataset.kind])) };
const apply=()=>{ Object.assign(saved,draft); for(const key of ['bg','btn']){document.body.dataset[key]=saved[key]; localStorage[key]=saved[key]} show() };
applyBtn.onclick=apply;
const card=(key,id,name,line,preview)=>{ const b=el('button','th'+(key==='btn'?' b':'')); b.dataset.id=id; b.dataset.kind=key;
  const title=el('span','name'), words=el('span','',name); words.append(el('small','',line)); title.append(icon(key==='bg'&&id==='neon'?'bg-neon':id),words);
  b.append(preview,title); b.onclick=()=>{draft[key]=id; show()}; return b };
// cards are rebuilt only when the other layer changes, so each shows the pair you would get
for(const [id,name,line] of SCENES) scenes.append(card('bg',id,name,line,controller(id,'classic')));
for(const s of STYLES) grid2.append(card('btn',s.id,s.name,s.line,controller('default',s.id,true)));

// ---- custom theme editor. Changes are saved into the chosen preset as you make them.
const SWATCH=['#ff5f57','#ff8a3d','#ffd60a','#30d158','#3fd0ff','#4f7dff','#c65cff','#ff5fc4','#ffffff','#16171c'];
const keep=()=>{localStorage.customs=JSON.stringify(presets); localStorage.customId=active.id};
const change=fn=>{fn(); keep(); paintCustom(); if(saved.btn!=='custom') draft.btn='custom'; show()};
const option=(card,name,control)=>{const r=el('div','opt',name); r.append(control); card.append(r)};
const choices=(values,get,set)=>{const box=el('div','seg'); for(const [v,text] of values){const b=el('label'), i=el('input'); i.type='radio'; i.name='x'+values[0][0]+values.length; i.checked=get()===v;
  i.onchange=()=>change(()=>set(v)); b.append(i,el('span','',text)); box.append(b)} return box};
const colors=(get,set,extra)=>{const box=el('div','swatches'); for(const c of extra?['none',...SWATCH]:SWATCH){const b=el('button',c==='none'?'none':''); if(c!=='none') b.style.background=c;
  b.setAttribute('aria-label',c); b.setAttribute('aria-pressed',get()===c); b.onclick=()=>{change(()=>set(c)); [...box.children].forEach(x=>x.setAttribute('aria-pressed',x===b))}; box.append(b)} return box};
const slider=(card,name,key,min,max,unit)=>{const r=el('label','',name), val=el('span','val'), i=el('input'); i.type='range'; i.min=min; i.max=max; i.value=active[key];
  const fill=()=>{i.style.setProperty('--f',(i.value-min)/(max-min)); val.textContent=i.value+unit};
  // Reset Settings nudges every slider; saved themes must not change with it
  i.addEventListener('input',()=>{ if($('#sure').open) return; fill(); change(()=>active[key]=+i.value) }); fill(); r.append(val,i); card.append(r)};
const group=title=>{const c=el('div','card'); editor.append(el('h3','',title),c); return c};
const drawEditor=()=>{ editor.textContent='';
  const mineCard=group('My Themes');
  option(mineCard,'Theme',choices(presets.map(p=>[p.id,p.name]),()=>active.id,id=>{active=presets.find(p=>p.id===id); setTimeout(drawEditor)}));
  mineCard.lastChild.querySelector('.seg').style.cssText='overflow-x:auto;max-width:300px';
  const nameRow=el('label','','Name'), name=el('input'); name.type='text'; name.value=active.name; name.maxLength=16;
  name.onchange=()=>{change(()=>active.name=name.value.trim()||'My Theme'); drawEditor()}; nameRow.append(name); mineCard.append(nameRow);
  const acts=el('div','acts');
  const add=(text,from)=>{const b=el('button','',text); b.disabled=presets.length>=6; b.onclick=()=>{ change(()=>{ active={...copy(from()),id:'c'+Date.now()}; presets.push(active) }); drawEditor() }; acts.append(b)};
  add('New',()=>NEW); add('Duplicate',()=>({...active,name:(active.name+' 2').slice(0,16)}));
  const del=el('button','danger','Delete'); del.disabled=presets.length<2;
  let armed; del.onclick=()=>{ if(!armed){armed=true; del.textContent='Tap again to delete'; return}
    change(()=>{presets=presets.filter(p=>p!==active); active=presets[0]}); drawEditor() };
  acts.append(del); editor.append(acts);
  const look=group('Style');
  option(look,'Fill',choices([['filled','Filled'],['outline','Outline'],['glass','Glass']],()=>active.fill,v=>active.fill=v));
  option(look,'Shape',choices([['circle','Circle'],['rounded','Rounded'],['square','Square']],()=>active.shape,v=>active.shape=v));
  option(look,'Symbols',choices([['letters','A B X Y'],['shapes','Shapes']],()=>active.symbols,v=>active.symbols=v));
  slider(look,'Surface Opacity','opacity',20,100,'%'); slider(look,'Glow','glow',0,100,'%'); slider(look,'Border Thickness','width',0,4,' px');
  const paint=group('Colors');
  for(const k of FACES) option(paint,k+' Button',colors(()=>active.colors[k],c=>active.colors[k]=c));
  option(paint,'Blend Into',colors(()=>active.blend,c=>active.blend=c,true));
  option(paint,'Lettering',colors(()=>active.text,c=>active.text=c));
  option(paint,'Border',colors(()=>active.border,c=>active.border=c));
};
drawEditor(); apply();
// leaving Settings drops a preview that was never applied
$('#set').addEventListener('close',()=>{draft={...saved};show()});
$('#doReset').addEventListener('click',()=>{draft={bg:'default',btn:'classic'}; apply(); localStorage.removeItem('bg'); localStorage.removeItem('btn')});
}
