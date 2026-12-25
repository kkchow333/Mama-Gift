// Everyone who works at or visits the café. Origin = middle of the feet, about 250 units tall.
const INK='#3b2420';
const FUR={bear:['#9a5f38','#e9c08d','#7c4629'],honey:['#d79a52','#f6dcae','#b97a38'],cream:['#f1dcb8','#fff4de','#dcbb8c'],cocoa:['#6d4230','#d9a77c','#54301f'],
  bunny:['#f7ead6','#fffaf0','#e8c9b4'],fox:['#d9713a','#fff0dc','#a94c28'],squirrel:['#a9785a','#f4dcc0','#855640'],owl:['#a87f5c','#f7e6c8','#7d5a40'],hedgehog:['#f3d9b5','#fff0d8','#7a5240'],cat:['#f6ead8','#fffaf0','#e0a765'],badger:['#746863','#fbf1e2','#4c423f'],mouse:['#c9b6ab','#f7e8de','#a08a80']};
const SHAPE={head:1,wide:1,bw:1,bh:1,ear:1,eye:1,gap:1,face:0,cheek:1};
function face(p,o,y=0){const q=p.soft;p.soft=0;const Z={...SHAPE,...(o.shape||{})},e=o.eyes||'dot',w=(o.ew||34)*Z.gap,ex=Z.eye/Z.wide;
  for(const s of[-1,1])p.at(s*(w+19),y+17,[Z.cheek/Z.wide,Z.cheek],()=>p.f(E(0,0,14,9),o.blush||'#ec8f7c',{sh:0,a:.75,edge:3,nl:1}));
  for(const s of[-1,1])p.at(s*w,y,[ex,Z.eye],()=>{if(e==='dot')p.f(E(0,0,5.6,6.6),INK,{sh:0,edge:.6,nl:1,amp:.4});else if(e==='big'){p.f(E(0,0,8,9.4),INK,{sh:0,edge:.6,nl:1,amp:.4});p.f(E(2.6,-3.4,2.7),'#fffaf0',{sh:0,edge:.4,nl:1,tooth:0,amp:.3})}
    else p.l(e==='happy'?'M-9 3q9 -11 18 0':'M-9 -2q9 10 18 0',INK,4.4)});p.soft=q}
function mouth(p,y,big){const q=p.soft;p.soft=0;p.l(`M-10 ${y}q5 8 10 0q5 8 10 0`,INK,3.6);if(big)p.f(`M-6 ${y+4}q6 14 12 0Z`,'#b5483f',{sh:0,edge:.6,nl:1});p.soft=q}
function animal(p,kind,o={}){
  p.soft=.6;const base=kind==='bear'?FUR[o.fur||'bear']:FUR[kind],[F,L,D]=base,hy=-172,cl=o.top;
  // shape settings: 1 = as first drawn (face moves in units, + is lower)
  const Z={...SHAPE,...(o.shape||{})},NK=-120,tl=(120*Z.bh+115*Z.head)/235;
  const body=fn=>p.at(0,0,[Z.bw,Z.bh],fn),head=fn=>p.at(0,NK*Z.bh,[Z.head*Z.wide,Z.head],()=>p.at(0,-NK,1,fn)),tall=fn=>p.at(0,0,[Math.max(Z.bw,Z.head*Z.wide),tl],fn),
    neck=fn=>p.at(0,NK*(Z.bh-1),[(1+Z.bw)/2,1],fn),earAt=(x,y,fn)=>p.at(x,y,Z.ear,()=>p.at(-x,-y,1,fn));
  // tails and backs sit behind the body
  tall(()=>{if(kind==='squirrel')p.f(C([[40,-14],[96,-20],[128,-80],[112,-150],[134,-206],[92,-236],[52,-206],[60,-150],[40,-90]]),D,{sh:14,hi:1,x:[[C([[66,-40],[98,-60],[90,-140],[104,-200],[80,-206],[76,-140]]),F,7]]});});
  body(()=>{if(kind==='fox')p.f(C([[36,-20],[92,-10],[134,-50],[142,-112],[112,-142],[96,-96],[60,-66]]),F,{sh:12,x:[[E(128,-122,36,34),L,4]]});});
  body(()=>{if(kind==='cat')p.l('M46 -24C110 -20 118 -70 100 -112',D,20);});
  tall(()=>{if(kind==='hedgehog'){const a=[];for(let i=0;i<=22;i++){const t=Math.PI*(1.12-1.24*i/22),q=i%2?132:112;a.push([Math.cos(t)*q*.98,-128-Math.sin(t)*q*1.02])}p.f(P(...a,[92,-16],[-92,-16]),D,{sh:12,x:[[marks(5,-90,-220,170,160,26,24,7,true),'#a37556',1,.8]]})}});
  // feet, body
  body(()=>{if(!o.bust){p.f(E(-30,-7,27,15),D==='#e8c9b4'?F:F,{sh:6}).f(E(30,-7,27,15),F,{sh:6});p.d('M-36 -6v7M-27 -6v7M26 -6v7M35 -6v7',2.4,F)}});
  const bw=kind==='owl'?74:62;
  body(()=>{p.f(C([[0,-138],[44,-122],[bw,-62],[52,-10],[0,-2],[-52,-10],[-bw,-62],[-44,-122]]),cl||F,{sh:12,x:cl?(o.knit?[[marks(9,-60,-120,110,110,22,12,4,true),mix(cl,'#ffffff',.22),1,.5]]:[]):[[E(0,-52,34,46),L,6]]});});
  body(()=>{if(!o.apron&&!cl)p.d('M-12 -58l3 7M2 -66l3 7M14 -54l3 7M-4 -42l3 7M10 -36l3 7',2.6,L);});
  body(()=>{if(cl)p.d(o.knit?'M-44 -28q44 14 88 0M-48 -44q48 14 96 0M-50 -60q50 14 100 0M-48 -76q48 14 96 0':'M-46 -26q46 14 92 0',2.4,cl);});
  body(()=>{if(o.apron){p.f(C([[-30,-112],[30,-112],[36,-76],[54,-60],[48,-12],[0,-4],[-48,-12],[-54,-60],[-36,-76]],true,.7),o.apron,{sh:9});
    p.f(R(-22,-60,44,26,9),mix(o.apron,'#c9803f',.16),{sh:3});p.d('M-44 -18q44 12 88 0M-26 -106h52M-22 -60h44',2.4,o.apron);const h=o.mark||'#c9594a';p.f('M0 -38C-16 -50 -8 -60 0 -53C8 -60 16 -50 0 -38Z',h,{sh:0,edge:.8,nl:1})}});
  // head
  const ear=(x,y,r)=>earAt(x,y+r*.6,()=>p.f(E(x,y,r),F,{sh:7,x:[[E(x,y+3,r*.55),kind==='mouse'?'#efb3a3':mix(D,'#f0a58f',.45),2]]}));
  head(()=>{if(kind==='bear'){ear(-58,-224,25);ear(58,-224,25)}
  if(kind==='mouse'){ear(-62,-222,36);ear(62,-222,36)}
  if(kind==='badger'){ear(-56,-222,19);ear(56,-222,19)}
  if(kind==='bunny'){earAt(-30,-215,()=>p.f(C([[-46,-206],[-58,-270],[-44,-318],[-22,-300],[-14,-220]]),F,{sh:8,x:[[C([[-40,-222],[-46,-272],[-38,-300],[-28,-286],[-24,-226]]),'#f0b5a4',3]]}));
    earAt(30,-215,()=>p.f(o.flop?C([[14,-222],[30,-282],[70,-300],[96,-262],[84,-232],[66,-256],[46,-214]]):C([[46,-206],[58,-270],[44,-318],[22,-300],[14,-220]]),F,{sh:8,x:o.flop?[]:[[C([[40,-222],[46,-272],[38,-300],[28,-286],[24,-226]]),'#f0b5a4',3]]}))}
  if(['fox','cat','squirrel'].includes(kind))for(const s of[-1,1]){const T=kind==='squirrel'?14:0;earAt(s*52,-212,()=>p.f(C([[s*76,-196],[s*70,-256+T],[s*60,-266+T],[s*22,-226]],true,.55),kind==='cat'&&s>0?D:F,{sh:7,x:[[C([[s*66,-206],[s*62,-240+T],[s*36,-222]],true,.5),kind==='fox'?'#5b3128':'#efb3a3',3]]}))}
  if(kind==='owl')for(const s of[-1,1])earAt(s*60,-212,()=>p.f(C([[s*78,-190],[s*78,-250],[s*30,-228]],true,.45),D,{sh:6}));
  const hw=o.hw||80,hh=o.hh||63;
  const headD=C([[0,hy-hh],[hw*.66,hy-hh*.8],[hw,hy+4],[hw*.72,hy+hh*.82],[0,hy+hh],[-hw*.72,hy+hh*.82],[-hw,hy+4],[-hw*.66,hy-hh*.8]]),X=[];
  if(kind==='fox')X.push([C([[-90,hy+6],[-52,hy-4],[-14,hy+16],[0,hy+2],[14,hy+16],[52,hy-4],[90,hy+6],[70,hy+80],[-70,hy+80]],true,.6),L,3]);
  if(kind==='squirrel')X.push([E(-30,hy+30,36,28)+E(30,hy+30,36,28),L,4]);
  if(kind==='cat')X.push([C([[14,hy-70],[84,hy-66],[86,hy-8],[42,hy-20]]),D,3]);
  if(kind==='badger')X.push([C([[-62,hy-54],[-28,hy-50],[-20,hy+30],[-44,hy+36]])+C([[62,hy-54],[28,hy-50],[20,hy+30],[44,hy+36]]),'#8d7a74',3],[E(0,hy+34,46,24),L,3]);
  if(kind==='owl')X.push([E(-31,hy+4,36,38)+E(31,hy+4,36,38),L,3]);
  p.f(headD,kind==='badger'?L:F,{sh:13,x:X});
  if(kind==='hedgehog'){const a=[];for(let i=0;i<=12;i++){const t=Math.PI*(1-i/12);a.push([Math.cos(t)*(i%2?74:84),hy-10-Math.sin(t)*(i%2?62:72)])}p.f(P(...a,[52,hy-26],[20,hy-34],[0,hy-24],[-20,hy-34],[-52,hy-26]),D,{sh:7,x:[[marks(8,-70,hy-76,130,44,12,20,6,true),'#a37556',1,.8]]})}
  p.d(`M-9 ${hy-hh+13}l-3 9M2 ${hy-hh+11}v10M13 ${hy-hh+13}l3 9`,2.6,F);
  p.at(0,Z.face,1,()=>{if(kind==='bear')p.f(E(0,hy+22,33,23),L,{sh:6});
  if(['bunny','mouse'].includes(kind))p.f(E(0,hy+24,24,15),L,{sh:0,a:.8,nl:1});
  const ey=kind==='owl'?hy+4:hy-2;
  face(p,{...o,ew:o.ew||(kind==='owl'?30:36),blush:kind==='badger'?'#eda08e':o.blush},ey);
  if(kind==='owl')p.f('M-9 '+(hy+10)+'q9 -8 18 0q-3 16 -9 19q-6 -3 -9 -19Z','#e3a240',{sh:3});
  else{const ny=hy+(kind==='bear'?11:14),big=kind==='bear';p.f(E(0,ny,big?11:7,big?7.5:5),['bunny','cat','mouse'].includes(kind)?'#d9776a':INK,{sh:0,edge:.7,nl:1,tooth:0});mouth(p,ny+(big?10:8),o.open)}
  if(kind==='cat')for(const s of[-1,1])p.l(`M${s*52} ${hy+14}l${s*24} -5M${s*52} ${hy+22}l${s*24} 3`,INK,2.4,{a:.7});})});
  // clothes on top of the body
  neck(()=>{if(o.scarf){p.f(C([[-58,-124],[0,-110],[58,-124],[62,-104],[0,-88],[-62,-104]]),o.scarf,{sh:6,x:[[marks(3,-60,-122,110,30,8,14,7,true),mix(o.scarf,'#fff3da',.6),1]]});p.f(C([[20,-104],[48,-106],[52,-52],[26,-50]],true,.4),o.scarf,{sh:6,x:[[R(18,-70,40,7,2),mix(o.scarf,'#fff3da',.6),1]]})}});
  neck(()=>{if(o.bow){p.f(C([[0,-116],[-30,-130],[-32,-100]],true,.6)+C([[0,-116],[30,-130],[32,-100]],true,.6),o.bow,{sh:5}).f(E(0,-116,7),mix(o.bow,'#5a2a2a',.25),{sh:0})}});
  head(()=>{if(o.hat){p.f(C([[-44,-226],[-40,-258],[0,-272],[40,-258],[44,-226],[0,-218]]),o.hat,{sh:8}).f(C([[-64,-224],[0,-236],[64,-224],[58,-212],[0,-222],[-58,-212]]),mix(o.hat,'#4a2b2a',.2),{sh:4})}});
  // arms
  const arm=(s,d)=>p.f(d,o.sleeve||(cl&&!o.apron?cl:F),{sh:7});const A=o.arms||'rest';
  body(()=>{if(A==='rest')for(const s of[-1,1])arm(s,C([[s*46,-114],[s*72,-88],[s*70,-50],[s*52,-46],[s*42,-80]]));});
  body(()=>{if(A==='hold'||A==='book')for(const s of[-1,1])arm(s,C([[s*50,-112],[s*74,-84],[s*52,-58],[s*18,-64],[s*20,-82],[s*44,-88]]));});
  body(()=>{if(A==='wave'){arm(-1,C([[-46,-114],[-72,-88],[-70,-50],[-52,-46],[-42,-80]]));arm(1,C([[50,-86],[88,-124],[108,-174],[90,-190],[70,-152],[36,-112]]))}});
  body(()=>{if(A==='tray'){arm(-1,C([[-46,-114],[-72,-88],[-70,-50],[-52,-46],[-42,-80]]));arm(1,C([[46,-112],[78,-96],[104,-104],[106,-88],[78,-72],[44,-82]]))}});
  p.soft=1;if(o.held)A==='tray'?p.at(92*(Z.bw-1),-100*(Z.bh-1),1,()=>o.held(p)):p.at(0,-66*(Z.bh-1),1,()=>o.held(p))}
