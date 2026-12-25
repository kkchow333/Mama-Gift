// Second-generation characters: lumpy one-shape silhouettes, tiny close-set faces, noodle limbs.
// Four builds share the same ears, noses, tails and outfits. Origin = between the feet, about 250 tall.
const PEN='#4e2a1b';const penFor=(k,o)=>k==='bear'&&o.fur==='cocoa'?'#24110c':PEN;
const SPEC={bear:{ear:'round',er:25,nose:'big'},mouse:{ear:'round',er:42,nose:'point',tail:'thin',puff:1},bunny:{ear:'long',nose:'tiny',puff:1,tail:'pom'},cat:{ear:'tri',nose:'tiny',puff:1,tail:'long',whisk:1},fox:{ear:'tri',nose:'point',tail:'brush',puff:1,mask:1},squirrel:{ear:'tri',nose:'tiny',puff:1,tail:'curl'},owl:{ear:'tuft',nose:'beak'},badger:{ear:'round',er:19,nose:'point',puff:1},hedgehog:{ear:'none',nose:'point'}};
const furOf=(kind,o)=>kind==='bear'?FUR[o.fur||'bear']:FUR[kind];
// ---- things to hold, bottom-middle at the origin
const THING={hold:(p,o)=>{props.mug(p,o.thing||HC.red,{mark:HC.cream});if(!o.front)props.steam(p,0,-44,28)},book:(p,o)=>{if(o.turn!=null)p.part('page',()=>{const a=Math.PI*o.turn,x=31*Math.cos(a),u=27*Math.sin(a);p.f(P([0,-44],[x,-47-u],[x,-6-u*.5],[0,2]),mix(HC.cream,'#fffaf0',.5),{sh:3})});props.book(p,o.thing||HC.red,70,52)},cake:p=>props.cake(p,{ice:HC.pink}),
 tray:p=>{p.f(R(-62,-8,124,12,5),HC.wood,{sh:3});p.d('M-50 -2H50',2,HC.wood);p.at(-26,-8,1,()=>{props.mug(p,HC.cream);props.steam(p,0,-44,28)});p.at(28,-8,.95,()=>props.cake(p,{ice:HC.pink}))},
 // a coffee held up in one paw
 coffee:p=>{props.mug(p,HC.cream,{plain:1});props.steam(p,0,-44,28)},
 big:p=>{p.f(E(0,-3,92,13),HC.a,{sh:5});p.f(R(-70,-74,140,70,14),'#fbeed3',{sh:8,x:[[R(-70,-44,140,13,2),HC.red,1.2]]});p.f(C([[-74,-70],[-56,-88],[0,-94],[56,-88],[74,-70],[66,-54],[46,-60],[26,-48],[2,-60],[-22,-48],[-44,-60],[-66,-52]],true,.8),HC.pink,{sh:7});p.d('M-46 -78q46 -12 88 -2',2.8,HC.pink);p.d('M-54 -16H54',2.4,'#fbeed3');for(const x of[-38,0,38])p.f(E(x,-98,10),HC.red,{sh:4})}};
// ---- ears. Drawn before the head so they grow out of it.
const earParts=(p,o,A,fn)=>A.forEach((a,i)=>p.part('ear'+i,()=>fn({...o,ei:i},[a]),a[0],a[1]));
function ears(p,kind,o,Z,A){if(p.cur.slice(0,3)!=='ear')return earParts(p,o,A,(o,a)=>ears(p,kind,o,Z,a));const[F0,L,D]=furOf(kind,o),s=SPEC[kind],pk='#f0aa9c'; // A: [[x,y,tilt]...]
 A.forEach(([x,y,r,k=1],i)=>p.at(x,y,Z.ear*k,()=>{i=o.ei;const c=kind==='cat'&&i===1?D:F0;
  if(s.ear==='round'){const R0=s.er;p.f(E(0,-R0*.45,R0,R0*.96),c,{sh:6});p.f(E(1,-R0*.42,R0*.58,R0*.56),kind==='mouse'?pk:mix(D,pk,.5),{sh:0,nl:1})}
  if(s.ear==='tri')p.f(C([[-30,14],[-24,-26],[-10,-44],[8,-34],[30,12]],true,.8),c,{sh:6,x:[[C([[-13,2],[-11,-18],[-5,-28],[4,-20],[12,2]],true,.7),kind==='fox'?'#5b3128':pk,2]]});
  if(s.ear==='tuft')p.f(C([[-22,14],[-22,-22],[-14,-36],[4,-18],[24,12]],true,.6),D,{sh:5});
  if(s.ear==='long'){const d=o.flop&&i===1?C([[-14,10],[-10,-52],[16,-86],[52,-76],[62,-34],[44,-22],[30,-46],[18,-42],[16,12]],true,.8):C([[-16,12],[-22,-50],[-12,-104],[6,-108],[18,-56],[16,12]],true,.8);p.f(d,c,{sh:7,x:o.flop&&i===1?[]:[[C([[-6,0],[-11,-50],[-5,-86],[3,-88],[8,-50],[6,0]],true,.8),pk,2.4]]})}},r))}
function tail(p,kind,o,x,y,k=1){if(p.cur!=='tail')return p.part('tail',()=>tail(p,kind,o,x,y,k),x,y);const[F0,L,D]=furOf(kind,o),t=SPEC[kind].tail,tk=o.tailK||1;p.at(x,y,[k*tk,Math.abs(k)*tk],()=>{
 if(t==='thin'){p.l('M10 -6C-40 -10 -62 18 -34 26S-6 48 -40 52','#eaa79b',11);p.l('M-14 -7l-2 9M-42 10l9 4M-20 27l-3 9','#d98a7e',3.4,{nl:1})}
 if(t==='pom')p.f(E(-8,-6,20,18),L,{sh:5});
 if(t==='long')p.l('M8 0C-34 6 -58 -18 -46 -66',D,19);
 if(t==='brush')p.f(C([[14,4],[-34,20],[-76,-4],[-92,-54],[-74,-92],[-50,-60],[-8,-34]],true,.9),F0,{sh:10,x:[[E(-84,-78,34,34),L,3]]});
 if(t==='curl')p.f(C([[14,8],[-38,8],[-74,-40],[-70,-112],[-32,-146],[6,-126],[2,-96],[-20,-100],[-22,-66],[10,-34]],true,.9),D,{sh:12,x:[[C([[0,-4],[-34,-8],[-54,-48],[-50,-104],[-28,-124],[-38,-60]],true,.8),F0,5]]})})}
// ---- faces
function eyesAt(p,o,Z,pts,PEN=penFor('bear',o)){const q=p.soft;p.soft=0;pts.forEach(([x,y])=>p.at(x,y,Z.eye,()=>{const e=o.eyes||'dot';if(e==='dot')p.f(E(0,0,5.8,6.4),PEN,{sh:0,edge:.7,amp:.5});else if(e==='big'){p.f(E(0,0,8.5,9.6),PEN,{sh:0,edge:.7,amp:.5});p.f(E(2.6,-3.6,2.8),'#fffaf0',{sh:0,edge:.4,tooth:0,amp:.3})}else p.l(e==='happy'?'M-9 5Q-8 -8 0 -8T9 5':'M-9 -4Q-8 7 0 7T9 -4',PEN,6)}));p.soft=q}
const blush=(p,x,y,Z,r=21)=>p.f(E(x,y,r*Z.cheek,r*.88*Z.cheek),'#ec8a74',{sh:0,a:.5,edge:7,nr:1,tooth:0});
function frontFace(p,kind,o,Z,x,y){const[F0,L,D]=furOf(kind,o),s=SPEC[kind],g=20*Z.gap+(s.nose==='big'?3:0),q=p.soft;p.at(x,y+Z.face,1,()=>{blush(p,-54*Math.sqrt(Z.gap),12,Z);blush(p,54*Math.sqrt(Z.gap),12,Z);
  if(kind==='owl')p.f(E(-22,-2,29,31)+E(22,-2,29,31),L,{sh:0,nr:1});
  if(s.nose==='big'){p.f(C([[-30,14],[-20,0],[0,-4],[20,0],[30,14],[20,29],[0,33],[-20,29]]),L,{sh:5});p.soft=0;p.f(C([[-11,4],[0,0],[11,4],[6,13],[0,15],[-6,13]]),PEN,{sh:0,edge:.7});p.l('M0 15v5M-9 20q4 7 9 1q5 6 9 -1',PEN,4.4)}
  else if(s.puff){p.soft=0;if(o.open||o.eyes==='happy'){p.f(C([[-8,17],[8,17],[7,32],[0,37],[-7,32]]),'#c4564a',{sh:0,edge:.7});p.f(E(0,35,8,5.5),L,{sh:0,edge:.7})}p.soft=q;p.f(E(-13,12,15.5,12.5)+E(13,12,15.5,12.5),kind==='mouse'?'#efe3da':'#fffaf0',{sh:4});p.soft=0;p.f(E(0,3,s.nose==='point'?7.5:6,s.nose==='point'?6:4.6),s.nose==='point'&&kind!=='mouse'?PEN:'#d8685c',{sh:0,edge:.7})}
  else if(s.nose==='beak'){p.f(C([[-9,6],[0,0],[9,6],[4,19],[0,23],[-4,19]]),'#e3a240',{sh:3})}
  else{p.soft=0;p.f(E(0,6,9,7.5),PEN,{sh:0,edge:.7});p.l('M-9 19q9 9 18 0',PEN,4.4)}
  p.soft=q;eyesAt(p,o,Z,[[-g,-12],[g,-12]])})}
function sideFace(p,kind,o,Z,x,y){if(p.cur!=='face')return p.part('face',()=>sideFace(p,kind,o,Z,x,y));const[F0,L,D]=furOf(kind,o),s=SPEC[kind],q=p.soft;p.at(x,y+Z.face,1,()=>{blush(p,-46,18,Z,22);const g=11*Z.gap;
  if(kind==='owl'){p.f(E(-12,2,25,27)+E(18,0,20,25),L,{sh:0,nr:1});p.f(C([[26,8],[52,16],[48,24],[26,26]],true,.6),'#e3a240',{sh:3})}
  else if(s.nose==='big'){p.f(C([[0,14],[10,2],[32,2],[46,14],[42,30],[20,36],[4,30]]),L,{sh:5});p.soft=0;p.f(E(40,8,10,8),PEN,{sh:0,edge:.7});p.l('M14 24q10 8 22 -1',PEN,4.6)}
  else if(s.nose==='point'){p.f(C([[-2,-6],[24,-3],[50,5],[62,13],[52,24],[26,32],[-2,34]],true,.9),kind==='fox'||kind==='badger'?L:F0,{sh:2});p.soft=0;p.f(E(61,11,9.5,9),kind==='mouse'?HC.red:PEN,{sh:0,edge:.7});p.l('M19 20q8 9 20 3',PEN,4.6)}
  else{p.f(E(18,18,16,12.5)+E(36,15,13,11),'#fffaf0',{sh:4});p.soft=0;p.f(E(30,7,6.5,5),'#d8685c',{sh:0,edge:.7});p.l('M19 31q6 6 14 0',PEN,4.4)}
  p.soft=q;const lid=o.eyes==='happy'||o.eyes==='sleep';lid?eyesAt(p,o,{...Z,eye:Z.eye*.86},[[4-g*1.15,-8],[4+g*1.15,-12]]):eyesAt(p,o,Z,[[4-g,-8],[4+g,-12]])})}
const tufts=(p,x,y,F0,r=0)=>p.at(x,y,1,()=>p.d('M-15 7l-5 13M1 3l-1 15M16 6l5 13',5.6,F0,{a:.8}),r);
// colour patches that belong to the head (cat patch, fox mask, badger stripes)
function patches(kind,o,cx,cy,w,h,side){const[F0,L,D]=furOf(kind,o);if(kind==='cat')return[[C([[cx+w*.12,cy-h*1.1],[cx+w*1.1,cy-h*1.1],[cx+w*1.1,cy-h*.1],[cx+w*.5,cy-h*.25]]),D,2.4]];
 if(kind==='fox')return[[side?C([[cx-w*.5,cy+h*.45],[cx+w*.1,cy+h*.2],[cx+w*1.2,cy-h*.05],[cx+w*1.2,cy+h*1.2],[cx-w*.5,cy+h*1.1]]):C([[cx-w*1.2,cy+h*.1],[cx-w*.5,cy+h*.02],[cx,cy+h*.3],[cx+w*.5,cy+h*.02],[cx+w*1.2,cy+h*.1],[cx+w,cy+h*1.3],[cx-w,cy+h*1.3]]),L,2.4]];
 if(kind==='badger')return side?[[C([[cx-w*.6,cy-h*.8],[cx+w*.1,cy-h*.62],[cx+w*.95,cy-h*.05],[cx+w*.6,cy+h*.2],[cx-w*.3,cy+h*.0]]),'#85736d',2.4]]:[[C([[cx-w*.62,cy-h*1.1],[cx-w*.18,cy-h*1.1],[cx-w*.12,cy+h*.1],[cx-w*.4,cy+h*.35]])+C([[cx+w*.62,cy-h*1.1],[cx+w*.18,cy-h*1.1],[cx+w*.12,cy+h*.1],[cx+w*.4,cy+h*.35]]),'#85736d',2.4]];
 if(kind==='squirrel')return[[E(cx,cy+h*.75,w*.7,h*.55),L,3]];return[]}
const headCol=(kind,o)=>kind==='badger'?furOf(kind,o)[1]:furOf(kind,o)[0];
function hat(p,o,x,y,r=0){if(o.chef)p.at(x,y,1,()=>{p.f(C([[-30,6],[-32,-24],[-52,-36],[-46,-62],[-20,-64],[0,-80],[22,-66],[48,-62],[52,-36],[32,-24],[30,6],[0,12]],true,.85),'#fffaf0',{sh:8});p.d('M-14 -16v-18M2 -14v-20M18 -16v-18M-28 -2q28 8 56 0',3.4,'#fffaf0')},r);
 if(o.hat)p.at(x,y,1,()=>{p.f(C([[-44,4],[-42,-28],[-14,-46],[20,-44],[44,-24],[44,4],[0,10]],true,.85),o.hat,{sh:8});p.f(E(2,-46,10),o.hat,{sh:3});p.d('M-36 -8q36 9 74 0M-26 -26v9M-8 -30v10M10 -30v10M27 -27v9',3.6,o.hat)},r)}
const hand=(p,x,y,c,r=14)=>p.f(E(x,y,r,r*.92),c,{sh:4});
const paw=(kind,o)=>['cat','fox','squirrel'].includes(kind)?furOf(kind,o)[1]:kind==='badger'?'#6b5d58':headCol(kind,o);
// An arm and its paw are one tapered shape: soft shoulder, slimmer wrist, then a rounded mitten that follows the bend.
function limb(p,kind,o,[x0,y0],[cx,cy],[x1,y1],k={}){const[w0,w1,w2]=k.w||[15,12.5,15.5],m=paw(kind,o),bare=!o.top,col=k.col||(o.top||furOf(kind,o)[0]),N=18,L=[],Rr=[],S=[];
 const q=t=>[(1-t)*(1-t)*x0+2*t*(1-t)*cx+t*t*x1,(1-t)*(1-t)*y0+2*t*(1-t)*cy+t*t*y1],d=t=>{const a=2*(1-t)*(cx-x0)+2*t*(x1-cx),b=2*(1-t)*(cy-y0)+2*t*(y1-cy),n=Math.hypot(a,b)||1;return[a/n,b/n]},sm=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
 const turn=Math.sign((cx-x0)*(y1-cy)-(cy-y0)*(x1-cx))||1;
 for(let i=0;i<=N;i++){const t=i/N,[x,y]=q(t),[a,b]=d(t),w=w0+(w1-w0)*sm(t/.62)+(w2-w1)*sm((t-.6)/.4),bump=1+.12*sm((t-.7)/.3);L.push([x+b*w*(turn>0?bump:1),y-a*w*(turn>0?bump:1)]);Rr.push([x-b*w*(turn<0?bump:1),y+a*w*(turn<0?bump:1)])}
 const[a,b]=d(1),tip=(u,v)=>[x1+a*w2*u+b*w2*v,y1+b*w2*u-a*w2*v],s=turn>0?1:-1,end=[tip(.62,.86*(s>0?1.06:1)),tip(.98,.36),tip(1.02,-.2),tip(.7,-.82*(s<0?1.06:1))];
 const[a0,b0]=d(0),cap=[[x0-a0*w0*.62-b0*w0*.6,y0-b0*w0*.62+a0*w0*.6],[x0-a0*w0*.62+b0*w0*.6,y0-b0*w0*.62-a0*w0*.6]];const pts=[...cap,...L.filter((_,i)=>i%3===0),...end,...Rr.filter((_,i)=>i%3===0).reverse()],out=C(pts,true,1);
 const band=(t0,t1)=>{const A=[],B=[];for(let i=0;i<=8;i++){const t=t0+(t1-t0)*i/8,[x,y]=q(Math.min(1,t)),[e,f]=d(Math.min(1,t)),z=30,over=Math.max(0,t-1)*60;A.push([x+f*z+e*over,y-e*z+f*over]);B.push([x-f*z+e*over,y+e*z+f*over])}return P(...A,...B.reverse())};
 const x=[];if(!bare){x.push([band(-.4,k.cuff??.74),col,1.3]);if(k.stripes)x.push([band(.12,.3),creamy(col),1.2],[band(.48,.63),creamy(col),1.2])}else if(asKey(m)!==asKey(col))x.push([band(.66,1.6),m,4]);
 p.f(out,bare?col:m,{sh:k.sh??6,x});
 const tick=v=>{const[e,f]=tip(.42,v),[g,h]=tip(.8,v*.92);return`M${f1(e)} ${f1(f)}L${f1(g)} ${f1(h)}`};if(k.ticks!==0)p.d(tick(.3)+tick(-.3),3,bare&&m===col?col:m,{a:.75})}
const asKey=c=>typeof c==='string'?c:c.map(Math.round).join(),mirror=(s,q)=>[q[0]*s,q[1]];
const boots=o=>o.boots||HC.red;
// a leg with a boot whose toe points right
const leg=(p,x1,y1,x2,F0,b,t=20)=>{p.l(`M${x1} ${y1}L${x2} -14`,F0,t);p.f(C([[x2-11,-26],[x2+11,-26],[x2+13,-15],[x2+30,-11],[x2+29,1],[x2-9,2],[x2-13,-8]],true,.8),b,{sh:4});p.d(`M${x2-8} -20h16`,2.4,b)};
const spikes=(pts)=>P(...pts);
function clothes(kind,o,top,w,bottom){ // drawn as colour blocks clipped to the body
 const x=[];if(o.top)x.push([C([[-w,top],[0,top+9],[w,top],[w,bottom+20],[-w,bottom+20]],true,.5),o.top,1.6]);return x}
function apron(p,o,cx,top,mid,bot,w){if(!o.apron)return;p.f(C([[cx-w*.52,top],[cx+w*.52,top],[cx+w*.6,mid-8],[cx+w,mid+6],[cx+w*.88,bot],[cx,bot+8],[cx-w*.88,bot],[cx-w,mid+6],[cx-w*.6,mid-8]],true,.7),o.apron,{sh:8});p.d(`M${cx-w*.42} ${top+7}H${cx+w*.42}M${cx-w*.76} ${bot-7}q${w*.76} 11 ${w*1.52} 0`,2.6,o.apron);p.f(heart(cx,(mid+bot)/2+4,.85),o.mark||HC.red,{sh:0,nr:1,tooth:.3})}
const knit=(p,o,y1,y2,w,n=3)=>{if(!o.top)return;let d='';for(let i=0;i<n;i++){const y=y1+(y2-y1)*(i+.5)/n;d+=`M${-w} ${f1(y)}q${w} 12 ${2*w} 0`}p.d(d,2.8,o.top)};
function scarfs(p,o,x,y,w){if(o.scarf){p.f(C([[x-w,y-8],[x,y+4],[x+w,y-8],[x+w+3,y+9],[x,y+21],[x-w-3,y+9]],true,.7),o.scarf,{sh:5});p.f(C([[x+w*.3,y+6],[x+w*.3+24,y+4],[x+w*.3+27,y+44],[x+w*.3+4,y+46]],true,.5),o.scarf,{sh:5});p.d(`M${x-w*.6} ${y+2}l-3 10M${x-w*.1} ${y+7}l-1 10M${f1(x+w*.3+6)} ${y+34}h18`,3,o.scarf)}
 if(o.bow){p.f(C([[x,y+4],[x-27,y-12],[x-30,y+18]],true,.6)+C([[x,y+4],[x+27,y-12],[x+30,y+18]],true,.6),o.bow,{sh:5}).f(E(x,y+4,7.5),mix(o.bow,'#5a2a2a',.22),{sh:0})}}
const tufts2=(p,kind,o,x,y,c,r)=>kind==='tiger'?furMarks(p,kind,o,x,y):tufts(p,x,y,c,r),tail3=(p,kind,o,...a)=>kind==='tiger'?tail2(p,kind,o,a[0],a[1],Math.sign(a[2]||1)):tail(p,kind,o,...a);
const BUILD={
 // wide lumpy head on a little body
 bean(p,kind,o,Z){const[F0,L,D]=furOf(kind,o),HF=headCol(kind,o),A=o.arms||'rest',by=1*Z.bh;
  tail3(p,kind,o,kind==='squirrel'||kind==='fox'||kind==='cat'?42:46,-22,-1);
  if(kind==='hedgehog')p.at(0,-118,1,()=>{const a=[];for(let i=0;i<=24;i++){const t=Math.PI*(1.2-1.4*i/24),q=i%2?1.16:.98;a.push([Math.cos(t)*q*116,-32-Math.sin(t)*q*88])}p.f(P(...a,[92,36],[96,58],[74,62],[72,84],[50,82],[40,98],[-40,98],[-50,82],[-72,84],[-74,62],[-96,58],[-92,36]),D,{sh:12,x:[[marks(5,-100,-110,190,170,26,24,7,true),'#a37556',1,.8]]})});
  p.at(0,0,[Z.bw,Z.bh],()=>{p.f(E(-25,-7,23,12)+E(26,-7,23,12),F0,{sh:5});p.f(C([[0,-112],[38,-98],[56,-52],[48,-10],[0,-4],[-48,-10],[-57,-52],[-38,-98]]),F0,{sh:10,x:o.top?clothes(kind,o,-112,90,0):[[E(2,-44,30,36),L,3]]});knit(p,o,-64,-12,44);apron(p,o,0,-96,-60,-14,50)});
  const hy=-104*Z.bh-54*Z.head;p.at(0,hy,[Z.head*Z.wide,Z.head],()=>{const w=101,h=61;ears(p,kind,o,Z,SPEC[kind].ear==='round'?[[-70,-40,-14],[70,-42,14]]:SPEC[kind].ear==='long'?[[-36,-46,-12],[38,-48,10]]:[[-62,-38,-22],[64,-40,20]]);
    p.f(C([[-4,-h],[56,-h+5],[92,-26],[w,12],[74,46],[26,h],[-30,h+1],[-78,44],[-w-2,8],[-90,-30],[-54,-h+3]]),HF,{sh:14,x:patches(kind,o,0,0,w,h)});
    if(kind==='hedgehog')p.f(P([-92,-26],[-88,-52],[-66,-52],[-54,-74],[-30,-66],[-8,-82],[14,-68],[38,-76],[56,-54],[80,-54],[88,-26],[58,-30],[34,-42],[12,-30],[-10,-42],[-34,-30],[-60,-34]),D,{sh:6});
    else tufts2(p,kind,o,4,-h+1,HF);frontFace(p,kind,o,Z,0,8);tigerMarks(p,kind,'M-97 -12h20M-101 4h20M-95 20h18M97 -12h-20M101 4h-20M95 20h-18');
    if(SPEC[kind].whisk)p.l('M-94 -2l-26 -10M-96 16l-26 1M94 -2l26 -10M96 16l26 1',PEN,5.4,{nl:1});hat(p,o,4,-h+12,5)},-3);
  scarfs(p,o,0,-104*Z.bh+4,46);
  const X=Z.bw,ac=o.top||F0,m=paw(kind,o),stub=(s,x,y)=>limb(p,kind,o,[s*38*X,-86*by],[s*(x+6),y-26],[s*x,y],{w:[16,14,15.5]});
  if(A==='rest'){stub(-1,60*X,-54*by);stub(1,60*X,-54*by)}else if(A==='wave'){stub(-1,60*X,-54*by);limb(p,kind,o,[42*X,-78*by],[108*X,-70*by],[126*X,-134*by],{w:[15,13,16.5]})}
  else if(A==='tray'){stub(-1,60*X,-54*by);p.at(112*X,-84,.95,()=>THING.tray(p));limb(p,kind,o,[42*X,-76*by],[70*X,-58],[100*X,-75])}
  else if(A==='lift'){p.at(0,hy-72*Z.head,1,()=>THING.big(p));for(const s of[-1,1])limb(p,kind,o,[s*44*X,-76*by],[s*138,-104*by],[s*98,hy-58],{w:[14,12.5,16]})}
  else{p.at(0,-34*by,A==='book'?1.1:1.2,()=>THING[A](p,{...o,front:1}));stub(-1,A==='book'?40:34,-46*by);stub(1,A==='book'?40:37,-46*by)}},
 // the whole animal is one bean, turned to the right
 onepiece(p,kind,o,Z){const[F0,L,D]=furOf(kind,o),HF=headCol(kind,o),A=o.arms||'rest',lt=mix(HF,'#fffaf0',.4),kick=(x,y,c,b)=>{p.l(`M${x-34} ${y-4}L${x+14} ${y}`,c,23);p.at(x+34,y+10,1.05,()=>{p.f(C([[-11,-26],[11,-26],[13,-15],[30,-11],[29,1],[-9,2],[-13,-8]],true,.8),b,{sh:4});p.d('M-8 -20h16',2.4,b)},-78)};
  p.at(0,o.sit?20:0,1,()=>{
  p.at(0,0,[Z.bw,Z.bh],()=>{tail3(p,kind,o,-66,-46);if(o.sit)kick(62,-30,mix(F0,PEN,.1),mix(boots(o),'#fff0d8',.28));else{leg(p,-30,-40,-34,F0,boots(o));leg(p,26,-40,28,F0,mix(boots(o),'#fff0d8',.28))}
   if(kind==='hedgehog'){const a=[];for(let i=0;i<=20;i++){const t=Math.PI*(.42+1.0*i/20),q=i%2?1.2:1.0;a.push([-4+Math.cos(t)*q*92,-122-Math.sin(t)*q*104])}p.f(P([30,-214],...a,[-10,-34]),D,{sh:12,x:[[marks(5,-120,-230,130,180,24,24,7,true),'#a37556',1,.8]]})}
   ears(p,kind,o,Z,SPEC[kind].ear==='round'?(kind==='mouse'?[[-70,-186,-30,1.15],[18,-212,12,.8]]:[[-56,-196,-24],[34,-206,14,.9]]):SPEC[kind].ear==='long'?[[-34,-200,-22],[10,-208,-6]]:[[-48,-196,-22],[30,-206,12,.92]]);
   const PA=[1/Z.bw,1/Z.bh],hy=o.sit?-72:-58;
   if(A==='wave')limb(p,kind,o,[60,-98],[124,-98],[126,-168]);else if(A==='lift'){p.at(4,-240,PA,()=>THING.big(p));limb(p,kind,o,[68,-90],[136,-150],[84,-236]);limb(p,kind,o,[-66,-90],[-132,-150],[-78,-236])}else if(A!=='rest'){A==='tray'?p.at(138,hy-8,PA.map(v=>v*.95),()=>THING.tray(p)):p.at(o.sit?117:112,hy+14,PA.map(v=>v*(A==='book'?1.05:1.15)),()=>THING[A](p,o));limb(p,kind,o,[56,-86],[82,o.sit?-66:-50],[o.sit?99:95,hy+1],{w:[14,12.5,15]})}
   const body=C([[-58,-194],[-6,-216],[48,-204],[80,-158],[86,-92],[68,-38],[18,-21],[-44,-24],[-80,-58],[-88,-128]]);
   p.f(body,kind==='badger'?F0:HF,{sh:17,x:[...(kind==='badger'?[[C([[-100,-240],[110,-240],[110,-104],[0,-96],[-100,-120]]),L,2.4]]:[]),...patches(kind,o,6,-150,84,62,1),...(o.top?clothes(kind,o,-96,120,0)  :o.apron?[]:[[E(46,-52,40,42),L,4]])]});
   if(kind==='hedgehog')p.f(P([44,-206],[20,-190],[6,-196],[-6,-172],[-24,-172],[-26,-146],[-44,-140],[-36,-116],[-54,-104],[-42,-84],[-58,-66],[-86,-50],[-99,-128],[-70,-200],[-6,-228]),D,{sh:6});
   if(o.top)knit(p,o,-84,-30,66);
   apron(p,o,22,-100,-72,-32,54);if(kind!=='hedgehog'){tufts2(p,kind,o,16,-213,HF,8);if(!o.top)p.l('M-84 -104l-13 -5M-83 -84l-14 2',HF,8);p.d('M-76 -150q-5 22 -2 42',5,HF,{a:.55})}
   tigerMarks(p,kind,'M-78 -166h20M-84 -148h20M-86 -130h20M-86 -72h18M-80 -56h18');p.at(38,-146,Z.head,()=>sideFace(p,kind,o,Z,0,0));hat(p,o,4,-206,-3);scarfs(p,o,o.bow?34:0,-104,o.bow?30:68)});
  const X=Z.bw,Y=Z.bh,ac=o.top||HF,dk=mix(o.top||(o.apron&&0)||HF,PEN,.38);
  if(A!=='lift')p.part('front',()=>{const u=o.reach||0,q=(a,b)=>a+(b-a)*u,hx=q(-2,56)*X,hy=q(-50,-108)*Y;if(o.fork)p.at(hx,hy,1,()=>{p.l('M-4 8L18 -14',HC.wood,5);if(o.fork>1){p.f(E(22,-19,11,9),HC.cream,{sh:3});p.f(E(24,-26,6.5),HC.red,{sh:2})}});limb(p,kind,o,[-20*X,-90*Y],[q(-34,4)*X,q(-62,-46)*Y],[hx,hy],{w:[13,12.5,13.5],col:mix(o.top||HF,PEN,.09),cuff:.72})},-20*X,-90*Y)});
  if(o.sit)p.part('foot',()=>kick(44*Z.bw,-13,F0,boots(o)),16*Z.bw,-15)},
 // round head, tapered body, mid-step
 walker(p,kind,o,Z){const[F0,L,D]=furOf(kind,o),HF=headCol(kind,o),A=o.arms||'rest',ac=o.top||F0,m=paw(kind,o),X=Z.bw,Y=Z.bh;
  p.at(0,0,[X,Y],()=>{tail3(p,kind,o,-50,-50);leg(p,-22,-50,-52,F0,boots(o),21);leg(p,14,-50,34,F0,mix(boots(o),'#fff0d8',.28),21);
   if(kind==='hedgehog')p.f(P([-20,-138],[-52,-140],[-54,-118],[-78,-110],[-70,-88],[-88,-70],[-70,-58],[-72,-36],[-30,-36]),D,{sh:8});
   if(A!=='rest'&&A!=='wave')p.l('M22 -104Q54 -84 80 -84',mix(ac,PEN,.16),22);
   p.f(C([[-26,-142],[26,-144],[50,-104],[52,-58],[22,-36],[-24,-36],[-60,-50],[-58,-92]],true,1),F0,{sh:12,x:o.top?clothes(kind,o,-150,90,0):[[E(42,-66,30,40),L,3]]});knit(p,o,-92,-42,50);apron(p,o,16,-124,-92,-42,42)});
  const hx=8*X,hy=-128*Y-46*Z.head;if(A==='lift'){p.at(26,hy-66*Z.head,1,()=>THING.big(p));limb(p,kind,o,[4*X,-112*Y],[132*X,-124],[90*X,hy-56])}p.at(hx,hy,[Z.head*Z.wide,Z.head],()=>{const w=66,h=58;
   if(kind==='hedgehog'){const a=[];for(let i=0;i<=16;i++){const t=Math.PI*(.36+.98*i/16),q=i%2?1.26:1.04;a.push([-4+Math.cos(t)*q*66,-Math.sin(t)*q*60])}p.f(P(...a,[0,30]),D,{sh:8})}
   ears(p,kind,o,Z,SPEC[kind].ear==='round'?[[-42,-36,-34,kind==='mouse'?1.05:.95],[22,-46,14,.82]]:SPEC[kind].ear==='long'?[[-28,-42,-34],[6,-50,-14]]:[[-34,-38,-28,.95],[24,-44,14,.85]]);
   p.f(C([[-2,-h],[40,-h+12],[w,-8],[56,34],[16,h-2],[-32,h-6],[-w+2,20],[-w+2,-20],[-38,-h+9]]),HF,{sh:14,x:patches(kind,o,0,0,w,h,1)});
   if(kind==='hedgehog')p.f(P([24,-54],[4,-42],[-6,-46],[-14,-24],[-32,-22],[-30,2],[-48,8],[-40,30],[-56,30],[-68,-4],[-50,-44],[-8,-62]),D,{sh:5});else tufts2(p,kind,o,8,-h+1,HF,8);
   sideFace(p,kind,o,Z,28,0);tigerMarks(p,kind,'M-62 -14h16M-64 1h17M-60 16h16');hat(p,o,-4,-h+12,-6)},4);
  scarfs(p,o,4*X,-138*Y,40);
  if(A==='rest'){limb(p,kind,o,[-4*X,-112*Y],[-30*X,-84],[-8*X,-58],{w:[14.5,13,14.5],col:mix(ac,PEN,.08)})}
  else if(A==='wave'){limb(p,kind,o,[4*X,-112*Y],[84*X,-84*Y],[110*X,-140*Y])}
  else if(A!=='lift'){const ty=A==='tray'?-84*Y:-76*Y;p.at(A==='tray'?128*X:106*X,A==='tray'?ty-8:ty+16,A==='tray'?1:1.15,()=>THING[A](p,o));limb(p,kind,o,[-2*X,-108*Y],[40*X,-54*Y],[90*X,ty+6],{w:[15,13,15]})}},
 // chunky legs, long arms, head low in the shoulders
 longarm(p,kind,o,Z){const[F0,L,D]=furOf(kind,o),HF=headCol(kind,o),A=o.arms||'rest',ac=o.top||F0,m=paw(kind,o),X=Z.bw,Y=Z.bh;
  tail3(p,kind,o,56*X,-40,-1);
  if(kind==='hedgehog')p.at(0,0,[X,Y],()=>{const a=[];for(let i=0;i<=22;i++){const t=Math.PI*(1.14-1.28*i/22),q=i%2?1.2:1;a.push([Math.cos(t)*q*82,-104-Math.sin(t)*q*84])}p.f(P(...a,[70,-30],[-70,-30]),D,{sh:12,x:[[marks(5,-90,-190,170,150,24,24,7,true),'#a37556',1,.8]]})});
  const up=A==='lift';if(up){p.at(0,-218*Y,1.12,()=>THING.big(p));for(const s of[-1,1])limb(p,kind,o,[s*42*X,-116*Y],[s*122*X,-132*Y],[s*74*X,-212*Y],{w:[17,14.5,18]})}
  p.at(0,0,[X,Y],()=>{for(const s of[-1,1]){p.l(`M${s*30} -66Q${s*38} -40 ${s*46} -18`,F0,42);p.f(C([[s*24,-14],[s*46,-22],[s*70,-12],[s*70,1],[s*26,2]],true,.8),F0,{sh:5});p.d(`M${s*38} -7v8M${s*50} -8v8M${s*61} -6v7`,3,F0)}
   p.f(C([[-34,-140],[34,-140],[60,-104],[56,-60],[30,-40],[-30,-40],[-56,-60],[-60,-104]],true,.9),F0,{sh:12,x:o.top?clothes(kind,o,-150,90,0):[[E(0,-68,32,32),L,3]]});if(kind==='cat'||kind==='fox')p.l('M-62 -30l24 -6M-58 -46l22 -6M62 -30l-24 -6M58 -46l-22 -6',D,7,{nl:1});knit(p,o,-88,-46,50);apron(p,o,0,-116,-84,-40,48)});
  if(['hold','book','cake','togo'].includes(A)){p.at(0,-34*Y,1.15,()=>THING[A](p,{...o,front:1}));for(const s of[-1,1])limb(p,kind,o,[s*46*X,-104*Y],[s*100*X,-56*Y],[s*36,-47*Y],{w:[15,13.5,16]})}
  p.at(0,-134*Y,[Z.head*Z.wide,Z.head],()=>{const w=60,h=46;ears(p,kind,o,Z,SPEC[kind].ear==='round'?[[-42,-30,-18,.85],[43,-32,16,.85]]:SPEC[kind].ear==='long'?[[-22,-36,-14,.85],[24,-37,12,.85]]:[[-36,-28,-16,.85],[38,-29,16,.85]]);
   p.f(C([[-2,-h],[38,-h+7],[w,-4],[50,30],[14,h],[-22,h],[-54,26],[-w,-8],[-36,-h+6]]),HF,{sh:12,x:patches(kind,o,0,0,w,h)});if(kind==='hedgehog')p.f(P([-58,-14],[-56,-36],[-36,-38],[-24,-56],[-6,-48],[10,-58],[26,-44],[46,-42],[56,-14],[34,-20],[16,-30],[0,-20],[-18,-30],[-38,-20]),D,{sh:5});else tufts2(p,kind,o,2,-h,HF);
   p.at(0,5,.86,()=>frontFace(p,kind,o,{...Z,gap:Z.gap*.92},0,0));tigerMarks(p,kind,'M-58 -10h13M-60 2h13M58 -10h-13M60 2h-13');if(SPEC[kind].whisk)p.l('M-54 4l-20 -7M-55 17l-20 1M54 4l20 -7M55 17l20 1',PEN,4.6,{nl:1});hat(p,o,2,-h+10,4)});
  scarfs(p,o,0,-134*Y+44*Z.head,40);
  if(!up){const dn=s=>limb(p,kind,o,[s*46*X,-114*Y],[s*98*X,-94*Y],[s*80*X,-44*Y],{w:[16,14,17]});
   if(A==='rest'){dn(-1);dn(1)}else if(A==='wave'){dn(-1);limb(p,kind,o,[46*X,-114*Y],[112*X,-108*Y],[104*X,-182*Y],{w:[16,14,17]})}
   else if(A==='tray'){dn(-1);p.at(118*X,-126*Y,1,()=>THING.tray(p));limb(p,kind,o,[46*X,-114*Y],[84*X,-62*Y],[108*X,-114*Y],{w:[16,14,16]})}}}
};
const classic=animal;
const who=(p,k,o)=>critter(p,k,o);
function critter(p,kind,o={}){const b=BUILD[o.build];if(!b&&kind==='tiger'){classic(p,'bear',{...o,fur:'tiger',arms:['cake','lift','togo'].includes(o.arms)?'hold':o.arms});p.soft=.6;p.l('M-14 -228l-4 13M0 -231v15M14 -228l4 13M-62 -180h14M-63 -166h14M62 -180h-14M63 -166h-14',PEN,6,{nl:1});p.soft=1;return}if(!b)return classic(p,kind,{...o,arms:['cake','lift','togo'].includes(o.arms)?'hold':o.arms});p.soft=.6;b(p,kind,o,{...SHAPE,...(o.shape||{})});p.soft=1}
