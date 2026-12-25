// Third set of bodies: no necks, one flowing outline, plain little faces, heavy arms and stubby feet.
FUR.tiger=['#e79a41','#fff3dc','#4e2a1b'];SPEC.tiger={ear:'round',er:23,nose:'tiny',puff:1,tail:'tiger'};
THING.togo=(p,o)=>{p.f(P([-19,-50],[19,-50],[14,0],[-14,0]),o.thing||HC.red,{sh:5});p.f(E(-1,-25,9.5,9.5),HC.cream,{sh:0});p.f(P([-22,-50],[-16,-61],[16,-61],[22,-50]),'#fffaf0',{sh:3});if(!o.front)props.steam(p,0,-68,26)};
const creamy=c=>mix(c,'#fff6e0',.46);
// sweater with sagging stripes, clipped to the body it is painted on
function sweater(o,top,bot,w,sag=16,n=5){if(!o.top)return[];const h=(bot-top)/n,b=(a,z)=>C([[-w,a-sag*.5],[0,a+sag],[w,a-sag*.5],[w,z-sag*.5],[0,z+sag],[-w,z-sag*.5]],true,.85);const x=[[b(top,bot),o.top,1.2]];for(let i=1;i<n;i+=2)x.push([b(top+h*i,top+h*(i+1)),creamy(o.top),1.2]);return x}
function satchel(p,o,x1,y1,x2,y2){if(!o.bag)return;p.l(`M${x1} ${y1}Q${(x1+x2)/2-8} ${(y1+y2)/2+12} ${x2} ${y2}`,o.bag,8);p.at(x2,y2-4,1,()=>{p.f(R(-22,0,44,36,8),o.bag,{sh:5});p.d('M-18 13H18M0 13v7',2.8,o.bag)},-8)}
const quill=(cx,cy,rx,ry,a,b,n)=>{const r=[];for(let i=0;i<=n;i++){const t=Math.PI*(a+(b-a)*i/n),q=i%2?1.18:1;r.push([cx+Math.cos(t)*rx*q,cy-Math.sin(t)*ry*q])}return r};
function ears2(p,kind,o,Z,A){if(p.cur.slice(0,3)!=='ear')return earParts(p,o,A,(o,a)=>ears2(p,kind,o,Z,a));const[F0,L,D]=furOf(kind,o),s=SPEC[kind];if(s.ear!=='round'||kind==='mouse')return ears(p,kind,o,Z,A);A.forEach(([x,y,r,k=1])=>p.at(x,y,Z.ear*k,()=>{const R0=s.er*1.02;p.f(E(0,-R0*.45,R0,R0*.96),kind==='badger'?'#6b5d58':F0,{sh:5});p.f(E(0,-R0*.42,4.6,7.6),kind==='bear'?mix(D,PEN,.4):kind==='tiger'?PEN:L,{sh:0,edge:.8})},r))}
function tail2(p,kind,o,x,y,k){if(p.cur!=='tail')return p.part('tail',()=>tail2(p,kind,o,x,y,k),x,y);if(kind==='tiger'){p.at(x,y,[k,1],()=>{p.l('M8 0C-28 8 -56 -8 -52 -48',FUR.tiger[0],23);p.l('M-20 -7l-3 17M-39 -15l-13 12M-43 -33l-17 2',PEN,6,{nl:1})});return}if(kind==='bear'||kind==='badger'){p.f(E(x-k*4,y,18,16),mix(furOf(kind,o)[0],PEN,.12),{sh:4});return}tail(p,kind,o,x,y,k)}
// a plain little face: g = eye spacing, m = muzzle size
function plain(p,kind,o,Z,x,y,g,m,mood='flat'){if(p.cur!=='face')return p.part('face',()=>plain(p,kind,o,Z,x,y,g,m,mood));const[F0,L,D]=furOf(kind,o),q=p.soft,b=kind==='bear',ink=penFor(kind,o),beak=kind==='owl';p.at(x,y+Z.face,1,()=>{g*=Z.gap;const look=o.look||0; // 1 is turned to the right
  const cx=g+26*m;if(o.freck){p.soft=0;for(const s of[-1,1])p.f(E(s*cx-8,19,3)+E(s*cx+5,17,3)+E(s*cx-1,26,3),mix(F0,PEN,.45),{sh:0,edge:.7})}else{blush(p,-cx+15*look,20,Z,17);blush(p,cx+3*look,20,Z,17-6*look)}p.soft=q;const front=p.M;p.M=p.M.translate(20*look,0);
  if(beak){p.f(E(-g,0,23*m,24*m)+E(g,0,23*m,24*m),L,{sh:0,nr:1});p.f(C([[-9,6],[0,1],[9,6],[4,19],[0,23],[-4,19]]),'#e3a240',{sh:3})}
  else{const w=(b?29:kind==='badger'?24:22)*m,h=(b?24:17)*m;p.f(mood==='long'?C([[-w*.72,2],[0,-10],[w*.72,2],[w*.86,h*1.3],[0,h*2.1],[-w*.86,h*1.3]]):C([[-w,h*.62],[-w*.6,-h*.18],[0,-h*.4],[w*.6,-h*.18],[w,h*.62],[w*.6,h*1.42],[0,h*1.66],[-w*.6,h*1.42]]),b?L:kind==='mouse'?'#efe3da':'#fffaf0',{sh:4});p.soft=0;
   const nx=(b?12.5:kind==='hedgehog'||kind==='badger'||kind==='fox'?9.5:7.5)*m,ny=(b?7.6:6)*m,nose=b||['hedgehog','badger','fox','tiger'].includes(kind)?ink:'#d8685c';p.f(E(0,0,nx,ny),nose,{sh:0,edge:.7});
   const v=f1(ny),t=o.eyes==='happy'||mood==='smile';if(mood==='long')p.l(`M0 ${v}V${f1(h*1.3)}M-9 ${f1(h*.95)}Q-6 ${f1(h*1.45)} 0 ${f1(h*1.4)}T9 ${f1(h*.95)}`,ink,4.4);
   else if(t)p.l(`M0 ${v}v6M-10 ${f1(ny+4)}q4 8 10 2q6 6 10 -2`,ink,4.4);else p.l(`M0 ${v}v${f1(9*m)}M-8 ${f1(ny+9*m)}h16`,ink,4.4)}
  p.M=front;p.soft=q;const arc=o.eyes==='happy'||o.eyes==='sleep',e=arc&&!beak?Math.max(g,(b?13:9)*m+13):g;eyesAt(p,o,{...Z,eye:Z.eye*(beak?1:arc?.84:1.04)},[[-e+16*look,arc?-6:-3],[e+11*look,arc?-6:-3]],ink);if(mood==='long'){p.soft=0;p.l(`M${-g-9} -17q8 -8 15 -5M${g+9} -17q-8 -8 -15 -5`,ink,5);p.soft=q}})}
const tigerMarks=(p,k,...d)=>k==='tiger'&&p.l(d.join(''),PEN,6.6,{nl:1});
function furMarks(p,kind,o,x,y){const[F0]=furOf(kind,o);if(kind==='tiger')p.l(`M${x-15} ${y+4}l-5 13M${x} ${y+1}v16M${x+15} ${y+4}l5 13`,PEN,6.6,{nl:1});else if(kind!=='hedgehog'&&kind!=='badger')tufts(p,x,y,F0)}
const bow2=(p,o,x,y)=>scarfs(p,{bow:o.bow},x,y,30);
function kerchief(p,o,y,w){if(!o.scarf)return;p.f(C([[-w,y-9],[0,y+5],[w,y-9],[w+2,y+4],[22,y+18],[2,y+40],[-20,y+18],[-w-2,y+4]],true,.55),o.scarf,{sh:6});p.f(C([[w-4,y-6],[w+22,y-20],[w+24,y-2]],true,.6),o.scarf,{sh:3});p.d(`M${-w+10} ${y+2}Q0 ${y+17} ${w-10} ${y+2}`,2.6,o.scarf)}
Object.assign(BUILD,{
 // head and body are one dome, like a loaf on two stubs
 dome(p,kind,o,Z){const[F0,L,D]=furOf(kind,o),HF=headCol(kind,o),A=o.arms||'rest',ac=o.top||F0,m=paw(kind,o),X=Z.bw,Y=Z.bh,near=(o.sit&&A!=='tray'&&A!=='wave'&&A!=='lift'&&A!=='rest')||A==='book'||A==='pad'||A==='serve'||A==='polish'||A==='hands';
  p.at(0,o.sit?15:0,1,()=>{
  p.at(0,0,[X,Y],()=>{tail2(p,kind,o,kind==='bear'||kind==='badger'?-86:-70,-58,1);
   if(kind==='hedgehog')p.f(P(...quill(0,-116,92,116,1.3,-.3,30)),D,{sh:12});
   if(!o.sit){p.part('legL',()=>p.f(C([[-50,-44],[-10,-40],[-12,-8],[-30,2],[-48,-6]],true,.8),mix(F0,PEN,.1),{sh:5}),-30,-42);p.part('legR',()=>p.f(C([[8,-40],[52,-44],[46,-6],[28,3],[10,-6]],true,.8),F0,{sh:5}),30,-42)}
   const PA=[1/X,1/Y];if(A==='wave')p.part('wave',()=>limb(p,kind,o,[64,-94],[99+(o.wv||0)*.3,-90],[103+(o.wv||0)*.8,-129+Math.abs(o.wv||0)*.18],{w:[19,16.5,16.5]}),64,-94);else if(A==='lift'){p.at(0,-240,PA,()=>THING.big(p));for(const s of[-1,1])limb(p,kind,o,[s*66,-98],[s*134,-158],[s*80,-236],{w:[17,13.5,17]})}
   else if(A==='coffee')p.part('thing',()=>{limb(p,kind,o,[64,-94],[92,-58],[126,-72],{w:[19,16.5,16.5]});p.at(132,-92,PA,()=>{p.f(R(-60,-3,120,13,6.5),HC.wood,{sh:3});p.d('M-48 3H48',2.2,HC.wood);p.at(-2,-2,1.2,()=>THING.coffee(p))})},64,-94);
   else if(A!=='rest'&&!near)p.part('thing',()=>{p.at(A==='tray'?138:118,A==='tray'?-84:-62,PA.map(v=>v*(A==='tray'?1:1.13)),()=>THING[A](p,o));limb(p,kind,o,[58,-92],[82,-62],[103,-73],{w:[16,13.5,16]})},58,-92);
   ears2(p,kind,o,Z,SPEC[kind].ear==='long'?[[-30,-214,-10],[30,-215,9]]:SPEC[kind].ear==='round'?[[-46,-212,-14],[46,-212,14]]:[[-45,-206,-18],[45,-207,18]]);
   p.f(C([[0,-226],[48,-214],[76,-172],[82,-116],[90,-66],[62,-30],[0,-20],[-62,-30],[-90,-66],[-82,-116],[-76,-172],[-48,-214]],true,1),kind==='badger'?F0:HF,{sh:17,x:[...(kind==='badger'?[[C([[-110,-250],[110,-250],[110,-112],[0,-98],[-110,-112]]),L,2]]:[]),...patches(kind,o,0,-166,82,60),...(o.top?sweater(o,-116,-42,110):o.apron?[]:[[E(0,-54,44,38),L,3]])]});
   if(kind==='hedgehog')p.f(P([-80,-150],[-70,-164],[-60,-190],[-40,-186],[-26,-206],[-6,-196],[10,-208],[26,-192],[46,-196],[56,-172],[72,-164],[80,-150],[78,-182],[48,-220],[0,-234],[-48,-220],[-78,-182]),D,{sh:5});
   furMarks(p,kind,o,0,-222);tigerMarks(p,kind,'M-74 -168h17M-78 -152h17M-78 -136h15M74 -168h-17M78 -152h-17M78 -136h-15');if(!o.top)tigerMarks(p,kind,'M-86 -82h18M-88 -66h18M86 -82h-18M88 -66h-18');
   apron(p,o,0,-112,-82,-32,58);satchel(p,o,-78,-120,40,-58);
   p.at(0,-158,Z.head,()=>plain(p,kind,o,Z,0,0,34,1.06));if(o.scarf)kerchief(p,o,-110,80);if(o.bow)bow2(p,o,0,-112);hat(p,o,o.chef?0:4,-212,3)});
  // the near arm hangs over the body
  if(near&&DOMEX[A])p.part('front',()=>DOMEX[A](p,kind,o,X,Y));
  else if(near)p.part('front',()=>{const u=o.up||0;p.at(0,((o.sit?-52:-40)-46*u)*Y,A==='book'?1.12:1.14,()=>THING[A](p,{...o,front:1}),-8*u);for(const s of[-1,1])limb(p,kind,o,[s*74*X,-100*Y],[s*(106+6*u)*X,((o.sit?-60:-50)-14*u)*Y],[s*(A==='book'?43:A==='cake'?40:36)*X,((o.sit?-63:-53)-46*u)*Y],{w:[17,14.5,16],stripes:1,cuff:.8})});
  else if(A!=='lift')for(const s of A==='rest'?[-1,1]:[-1])p.part(s<0?'armL':'armR',()=>limb(p,kind,o,[s*68*X,-100*Y],[s*96*X,-78*Y],[s*80*X,-47*Y],{w:[19,16.5,16],stripes:1}),s*68*X,-100*Y)});
  if(o.sit)for(const s of[-1,1]){p.f(C([[s*14*X,-24],[s*40*X,-34],[s*64*X,-22],[s*64*X,1],[s*38*X,7],[s*16*X,2]],true,.95),F0,{sh:6});p.d(`M${f1(s*38*X-5)} -5v8M${f1(s*38*X+5)} -5v8`,3.6,F0)}},
 // no neck, feet planted wide, one arm in the air
 party(p,kind,o,Z){const[F0,L,D]=furOf(kind,o),HF=headCol(kind,o),A=o.arms||'rest',ac=o.top||F0,m=paw(kind,o),X=Z.bw,Y=Z.bh,ln=mix(ac,PEN,.3);
  p.at(0,0,[X,Y],()=>{tail2(p,kind,o,62,-58,-1);
   if(kind==='hedgehog')p.f(P(...quill(0,-126,82,104,1.28,-.28,28)),D,{sh:12});
   const PA=[1/X,1/Y],W3={w:[18,15,17]};if(A==='lift'){p.at(0,-228,PA.map(v=>v*1.05),()=>THING.big(p));for(const s of[-1,1])limb(p,kind,o,[s*52,-112],[s*130,-152],[s*84,-224],W3)}
   else{limb(p,kind,o,[-46,-110],[-94,-116],[-92,-68],W3);if(A==='rest')limb(p,kind,o,[46,-110],[94,-116],[92,-68],W3);else if(A==='wave')limb(p,kind,o,[52,-112],[98,-146],[99,-220],W3);else{p.at(A==='tray'?134:114,A==='tray'?-110:-90,PA.map(v=>v*(A==='tray'?1:1.15)),()=>THING[A](p,o));limb(p,kind,o,[46,-104],[84,-60],[101,-101],{w:[17,14.5,16.5]})}}
   ears2(p,kind,o,Z,SPEC[kind].ear==='long'?[[-30,-206,-12],[28,-208,8]]:SPEC[kind].ear==='round'?[[-42,-202,-16],[38,-206,12]]:[[-40,-198,-20],[36,-200,16]]);
   p.f(C([[-6,-218],[42,-212],[64,-180],[62,-142],[62,-102],[72,-58],[90,-20],[84,0],[54,2],[42,-16],[24,-36],[0,-42],[-24,-36],[-42,-16],[-54,2],[-84,0],[-90,-20],[-72,-58],[-62,-102],[-66,-142],[-68,-180],[-50,-210]],true,.95),kind==='badger'?F0:HF,{sh:15,x:[...(kind==='badger'?[[C([[-110,-250],[110,-250],[110,-126],[0,-116],[-110,-126]]),L,2]]:[]),...patches(kind,o,0,-172,68,48),...(o.top?sweater(o,-122,-46,100,12):o.apron?[]:[[E(0,-76,34,36),L,3]])]});
   for(const s of[-1,1])p.d(`M${s*66} -11v8M${s*77} -11v8`,3.6,F0);
   if(kind==='hedgehog')p.f(P([-66,-164],[-58,-186],[-38,-180],[-24,-198],[-6,-188],[10,-200],[26,-184],[46,-186],[62,-160],[70,-184],[44,-216],[-6,-228],[-52,-214],[-72,-184]),D,{sh:5});
   furMarks(p,kind,o,-2,-215);tigerMarks(p,kind,'M-62 -176h15M-63 -161h15M58 -176h-15M59 -161h-15');if(!o.top)tigerMarks(p,kind,'M-76 -56l17 -5M-83 -40l17 -4M76 -56l-17 -5M83 -40l-17 -4');
   apron(p,o,0,-124,-92,-46,48);satchel(p,o,-60,-126,38,-68);p.at(-2,-172,Z.head*.92,()=>plain(p,kind,o,Z,0,0,25,.86,'smile'));if(o.scarf)kerchief(p,o,-124,62);if(o.bow)bow2(p,o,-2,-124);hat(p,o,-2,-206,4)});
  },
 // plump and sitting, with a big peanut head
 sitter(p,kind,o,Z){const[F0,L,D]=furOf(kind,o),HF=headCol(kind,o),A=o.arms||'rest',ac=o.top||F0,m=paw(kind,o),X=Z.bw,Y=Z.bh;
  p.at(0,0,[X,Y],()=>{tail2(p,kind,o,-56,-30,1);if(kind==='hedgehog')p.f(P(...quill(0,-70,78,72,1.35,-.35,26)),D,{sh:10});
   p.f(C([[-34,-116],[34,-116],[64,-66],[66,-22],[40,-2],[-40,-2],[-66,-22],[-64,-66]],true,1),F0,{sh:13,x:o.top?sweater(o,-112,-26,90,10):[[E(0,-46,38,38),L,3]]});apron(p,o,0,-100,-68,-18,50);satchel(p,o,-48,-104,46,-46);
   if(!o.top)tigerMarks(p,kind,'M-60 -62h16M-63 -46h16M60 -62h-16M63 -46h-16');
   for(const s of[-1,1]){p.f(C([[s*18,-28],[s*46,-34],[s*68,-20],[s*66,2],[s*40,8],[s*20,2]],true,.9),F0,{sh:6});p.d(`M${s*38} -6v8M${s*48} -6v8`,3.6,F0)}});
  const hy=-104*Y-52*Z.head;p.part('head',()=>p.at(4,hy,[Z.head*Z.wide,Z.head],()=>{
   if(kind==='hedgehog')p.f(P(...quill(0,8,100,72,1.12,-.12,24)),D,{sh:9});
   ears2(p,kind,o,Z,SPEC[kind].ear==='long'?[[-34,-52,-12],[34,-54,10]]:SPEC[kind].ear==='round'?[[-46,-50,-14,1.15],[42,-53,12,1.15]]:[[-52,-44,-22],[50,-47,18]]);
   p.f('M-4 -63C42 -66 74 -50 82 -14C86 2 97 14 95 32C92 56 50 63 0 63S-94 58 -97 33C-99 14 -88 2 -85 -14C-78 -48 -46 -62 -4 -63Z',HF,{sh:14,x:patches(kind,o,0,0,92,60)});
   if(kind==='hedgehog')p.f(P([-88,-10],[-80,-32],[-60,-30],[-44,-50],[-22,-40],[0,-54],[20,-40],[42,-50],[58,-30],[78,-32],[88,-10],[82,-44],[46,-70],[-2,-72],[-46,-68],[-80,-44]),D,{sh:5});
   furMarks(p,kind,o,-6,-60);tigerMarks(p,kind,'M-88 -4l19 -3M-92 14h20M-88 32l18 -5M84 -4l-19 -3M89 14h-20M85 32l-18 -5');
   plain(p,kind,o,Z,-8,4,22,.86,'smile');if(SPEC[kind].whisk)p.l('M-90 6l-24 -7M-90 22l-24 3M90 6l24 -7M90 22l24 3',PEN,5,{nl:1});hat(p,o,0,-54,4)},-3),0,hy+48);
  if(o.scarf)kerchief(p,o,-104*Y+6,58);if(o.bow)bow2(p,o,0,-100*Y);
  const W3={w:[16,13.5,16]},dn=s=>limb(p,kind,o,[s*44*X,-88*Y],[s*82*X,-74*Y],[s*62*X,-42*Y],W3);
  if(A==='rest'){dn(-1);dn(1)}else if(A==='wave'){dn(-1);limb(p,kind,o,[46*X,-88*Y],[112*X,-82*Y],[121*X,-146*Y],W3)}
  else if(A==='tray'){dn(-1);p.at(130*X,-84*Y,1,()=>THING.tray(p));limb(p,kind,o,[44*X,-86*Y],[76*X,-54*Y],[103*X,-74*Y],W3)}
  else if(A==='lift'){p.at(0,hy-66*Z.head,1,()=>THING.big(p));for(const s of[-1,1])limb(p,kind,o,[s*46*X,-88*Y],[s*150,-112*Y],[s*88,hy-61],{w:[16,13.5,17]})}
  else p.part('front',()=>{p.at(0,-30*Y,A==='book'?1.1:1.12,()=>THING[A](p,{...o,front:1}));for(const s of[-1,1])limb(p,kind,o,[s*46*X,-88*Y],[s*88*X,-52*Y],[s*40*X,-43*Y],{w:[15,13.5,15.5]})})},
 // big soft jowls, heavy arms, tiny legs
 jowls(p,kind,o,Z){const[F0,L,D]=furOf(kind,o),HF=headCol(kind,o),A=o.arms||'rest',ac=o.top||F0,m=paw(kind,o),X=Z.bw,Y=Z.bh;
  p.at(0,0,[X,Y],()=>{tail2(p,kind,o,48,-50,-1);if(kind==='hedgehog')p.f(P(...quill(0,-90,82,70,1.2,-.2,24)),D,{sh:10});
   for(const s of[-1,1]){p.l(`M${s*24} -44V-10`,mix(F0,PEN,.1),19);p.f(C([[s*12,-13],[s*30,-16],[s*50,-9],[s*50,2],[s*14,3]],true,.85),F0,{sh:4});p.d(`M${s*34} -8v7M${s*42} -7v6`,3,F0)}
   p.f(C([[-46,-132],[46,-132],[62,-96],[60,-52],[40,-34],[-40,-34],[-60,-52],[-62,-96]],true,.85),F0,{sh:12,x:o.top?sweater(o,-122,-44,90,8):o.apron?[]:[[E(0,-70,32,34),L,3]]});if(!o.top)tigerMarks(p,kind,'M-60 -88h16M-60 -70h16M60 -88h-16M60 -70h-16');apron(p,o,0,-116,-84,-38,48);satchel(p,o,-50,-118,44,-62)});
  const hy=-116*Y-48*Z.head,up=A==='lift';if(up){p.at(0,hy-66*Z.head,1.05,()=>THING.big(p));for(const s of[-1,1])limb(p,kind,o,[s*50*X,-110*Y],[s*146,-122*Y],[s*88,hy-61],{w:[17,15,18]})}
  p.at(0,hy,[Z.head*Z.wide,Z.head],()=>{if(kind==='hedgehog')p.f(P(...quill(0,4,94,68,1.14,-.14,24)),D,{sh:9});
   ears2(p,kind,o,Z,SPEC[kind].ear==='long'?[[-34,-52,-10,.95],[34,-53,9,.95]]:SPEC[kind].ear==='round'?[[-38,-54,-10,.82],[36,-55,9,.82]]:[[-46,-44,-16,.9],[44,-46,14,.9]]);
   p.f('M0 -58C50 -59 76 -40 83 -4C93 38 66 60 0 60S-93 38 -84 -4C-76 -40 -50 -59 0 -58Z',HF,{sh:14,x:patches(kind,o,0,0,86,58)});
   if(kind==='hedgehog')p.f(P([-86,-8],[-76,-30],[-56,-28],[-42,-46],[-22,-36],[0,-50],[20,-36],[42,-46],[56,-28],[76,-30],[86,-8],[78,-44],[46,-66],[0,-68],[-46,-66],[-78,-44]),D,{sh:5});
   furMarks(p,kind,o,0,-57);tigerMarks(p,kind,'M-84 -2l19 -2M-87 14h19M-82 30l17 -4M82 -2l-19 -2M85 14h-19M81 30l-17 -4');
   plain(p,kind,o,Z,0,-8,27,1.02,kind==='bear'?'long':'smile');if(SPEC[kind].whisk)p.l('M-84 8l-22 -6M-84 22l-22 3M84 8l22 -6M84 22l22 3',PEN,5,{nl:1});hat(p,o,0,-50,3)},2);
  if(o.scarf)kerchief(p,o,-112*Y+8,56);if(o.bow)bow2(p,o,0,-106*Y);
  if(!up){const W3={w:[18,16,18]},dn=s=>limb(p,kind,o,[s*52*X,-104*Y],[s*90*X,-86*Y],[s*74*X,-38*Y],W3);
   if(A==='rest'){dn(-1);dn(1)}else if(A==='wave'){dn(-1);limb(p,kind,o,[50*X,-100*Y],[112*X,-84*Y],[119*X,-147*Y],W3)}
   else if(A==='book'){p.at(0,-46*Y,1.12,()=>THING.book(p,o));for(const s of[-1,1])limb(p,kind,o,[s*52*X,-100*Y],[s*100*X,-64*Y],[s*45,-56*Y],{w:[16,14.5,16.5]})}
   else{dn(-1);p.at((A==='tray'?130:112)*X,(A==='tray'?-92:-72)*Y,A==='tray'?1:1.15,()=>THING[A](p,o));limb(p,kind,o,[50*X,-100*Y],[76*X,-48*Y],[99*X,-81*Y],{w:[17,15,17]})}}}
});
