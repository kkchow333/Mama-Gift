// Variations of the pink café chair. Origin = bottom middle, about 110-150 wide and 190-235 tall.
// chM mirrors right-hand points (top centre first) into a closed, smooth, symmetrical shape.
const chM=(pts,k=.52)=>C([...pts,...pts.filter(q=>q[0]).map(([x,y])=>[-x,y]).reverse()],true,k);
const chArc=(pts,k=.52)=>C([...pts.filter(q=>q[0]).map(([x,y])=>[-x,y]).reverse(),...pts],false,k);
// four chunky legs: the back pair is shorter and darker, the front pair ends at y=0
const chLeg=(s,x,top,b,w)=>`M${s*(x-w)} ${top}L${s*(x-w*.55+4)} ${b-6}Q${s*(x+5)} ${b+5} ${s*(x+w*.55+6)} ${b-6}L${s*(x+w)} ${top}Z`;
const chLegs=(p,w,x=44,top=-72)=>{p.f(chLeg(-1,x-13,top,-11,7)+chLeg(1,x-13,top,-11,7),mix(w,'#4a2b2a',.3),{sh:2});p.f(chLeg(-1,x,top,2,10)+chLeg(1,x,top,2,10),w,{sh:5})};
// a plump seat pad with a lighter top and a piped front edge
const chSeat=(p,col,w=62,y=-84,h=28,x,ln)=>{p.f(C([[-w+4,y+1],[-w*.5,y-10],[0,y-13],[w*.5,y-10],[w-4,y+1],[w,y+h*.55],[w-9,y+h-3],[0,y+h+4],[-w+9,y+h-3],[-w,y+h*.55]],true,.8),col,{sh:9,x:x||[[E(0,y+1,w*.86,10),mix(col,'#fff0d8',.3),5,.8]]});p.d(`M${-w+9} ${y+h*.5}Q0 ${y+h*.5+13} ${w-9} ${y+h*.5}`,2.6,ln||col)};
const chRail=(p,w,x=54,y=-62)=>p.f(C([[-x,y-8],[0,y-4],[x,y-8],[x-2,y+6],[0,y+12],[-x+2,y+6]],true,.6),w,{sh:4});
const chPink=c=>mix(c.cush,c.pink,.45);

const CHAIRS=[
['Heart chair',(p,c)=>props.chair(p,c.wood,c.cush)],

['Scallop shell chair',(p,c)=>{const k=chPink(c);chLegs(p,c.wood);
  const n=7,A=[...Array(n)].map((_,i)=>(i-(n-1)/2)*.36),tip=(a,r)=>[Math.sin(a)*r*.66,-88-Math.cos(a)*r];
  let d=C([[-36,-76],[-52,-104],[-62,-145],[-42,-184],[0,-202],[42,-184],[62,-145],[52,-104],[36,-76]].reverse(),true,.5);for(const a of A){const[x,y]=tip(a,112-Math.abs(a)*12);d+=E(x,y,17,18)}
  p.f(d,k,{sh:11});let g='';for(let i=0;i<n-1;i++){const a=(A[i]+A[i+1])/2,[x,y]=tip(a,117-Math.abs(a)*12),[u,v]=tip(a*.75,30);g+=`M${f1(x)} ${f1(y)}Q${f1((x+u)/2+a*9)} ${f1((y+v)/2)} ${f1(u)} ${f1(v)}`}p.d(g,2.8,k);
  chRail(p,c.wood);chSeat(p,mix(c.cush,'#fff0d8',.14));}],

['Button-back armchair',(p,c)=>{const k=c.cush,l=mix(k,'#fff0d8',.24);
  p.f(E(-46,-9,9,10)+E(46,-9,9,10),c.wood,{sh:3});
  p.f(chM([[0,-214],[38,-207],[62,-178],[68,-136],[62,-80],[54,-34],[0,-28]]),k,{sh:13});p.d(chArc([[0,-203],[33,-196],[53,-172],[57,-136],[53,-96]]),2.6,k);
  const B=[[-20,-172],[20,-172],[-36,-142],[0,-144],[36,-142],[-20,-116],[20,-116]];p.d('M-20 -172L0 -144L20 -172M-20 -172L-36 -142L-20 -116L0 -144L20 -116L36 -142L20 -172',2,mix(k,c.red,.2),{a:.55});p.f(B.map(([x,y])=>E(x,y,4.4)).join(''),c.cream,{sh:1.5,nr:1});
  p.f(C([[-50,-76],[-30,-94],[0,-97],[30,-94],[50,-76],[48,-54],[0,-48],[-48,-54]],true,.8),l,{sh:8});p.d('M-42 -66Q0 -53 42 -66',2.6,l);
  p.f(R(-52,-54,104,44,14),k,{sh:9});
  for(const s of[-1,1]){p.f(C([[s*46,-98],[s*58,-113],[s*74,-108],[s*78,-92],[s*72,-74],[s*70,-18],[s*60,-10],[s*47,-16],[s*48,-74]],true,.7),k,{sh:9});p.d(C([[s*56,-92],[s*58,-101],[s*67,-101],[s*69,-92],[s*62,-86],[s*56,-92]],false,.8)+`M${s*60} -74V-28`,2.4,k)}}],

['Bentwood bistro chair',(p,c)=>{const w=c.wood,k=chPink(c);
  p.l('M-34 -80Q-36 -40 -40 -14M34 -80Q36 -40 40 -14',mix(w,'#4a2b2a',.3),8);
  p.l('M-46 -78C-62 -150 -58 -222 0 -222C58 -222 62 -150 46 -78',w,12);p.l('M-15 -84Q-20 -104 -16 -126M15 -84Q20 -104 16 -126M0 -200V-216M-34 -162H-50M34 -162H50',w,8);p.f(E(0,-161,38,42),w,{sh:6});p.f(E(0,-161,29,33),k,{sh:8});p.d(E(0,-161,21,25),2.4,k);p.l('M-38 -34Q0 -22 38 -34',w,7);p.l('M-46 -74Q-48 -34 -54 -5M46 -74Q48 -34 54 -5',w,12);
  p.f(E(0,-74,61,19),w,{sh:5});p.f(C([[-55,-86],[-30,-101],[0,-104],[30,-101],[55,-86],[50,-74],[0,-64],[-50,-74]],true,.85),k,{sh:8,x:[[E(0,-90,44,9),mix(k,'#fff0d8',.3),5,.8]]});p.d('M-46 -79Q0 -64 46 -79',2.6,k)}],

['Bear-ear chair',(p,c)=>{const k=c.cush,l=mix(k,c.cream,.5);chLegs(p,c.wood);
  for(const s of[-1,1]){p.f(E(s*45,-199,22,22),k,{sh:7});p.f(E(s*45,-197,12,12),l,{sh:0,nr:1})}
  p.f(chM([[0,-212],[42,-202],[68,-164],[64,-118],[44,-78],[0,-72]]),k,{sh:12});p.d(chArc([[0,-201],[36,-192],[57,-161],[54,-122],[44,-100]]),2.6,k);
  p.f(chM([[0,-151],[14,-146],[24,-127],[14,-115],[0,-118]])+E(-28,-151,8,10)+E(-10.5,-166,8,10.5)+E(10.5,-166,8,10.5)+E(28,-151,8,10),c.cream,{sh:2,nr:1});
  chRail(p,c.wood);chSeat(p,mix(k,'#fff0d8',.14))}],

['Flower chair',(p,c)=>{const k=chPink(c);chLegs(p,c.wood);
  p.f(C([[-26,-140],[26,-140],[34,-74],[-34,-74]],true,.4),c.wood,{sh:5});
  const q=i=>{const a=i*Math.PI*2/6;p.at(Math.sin(a)*37,-155-Math.cos(a)*37,1,()=>{const t=i%2?k:mix(k,c.cush,.8);p.f(C([[0,-32],[19,-24],[27,-4],[17,22],[0,32],[-17,22],[-27,-4],[-19,-24]],true,.52),t,{sh:7});p.d('M0 12V-14M-9 10Q-12 0 -11 -8M9 10Q12 0 11 -8',2.2,t)},i*60)};
  [3,2,4,1,5,0].forEach(q);p.f(E(0,-155,21,20),c.must,{sh:6});p.d(E(-7,-159,1.2)+E(5,-163,1.2)+E(8,-151,1.2)+E(-3,-148,1.2),2.6,c.must);
  chRail(p,c.wood);chSeat(p,mix(c.cush,'#fff0d8',.14))}],

['Gingham cushion chair',(p,c)=>{const w=c.wood,k=c.cush;chLegs(p,w);p.l('M-42 -34Q0 -28 42 -34',w,7);
  p.l('M-28 -80L-32 -192M-10 -80L-11 -194M10 -80L11 -194M28 -80L32 -192',w,8);p.l('M-48 -78L-56 -196M48 -78L56 -196',w,12);
  p.f(chM([[0,-222],[34,-217],[60,-208],[68,-194],[58,-182],[30,-187],[0,-190]]),w,{sh:6});p.f(heart(0,-204,.8),c.pink,{sh:0,nl:1,nr:1});
  p.f(R(-59,-80,118,20,9),w,{sh:4});
  const S=mix(c.cream,c.pink,.25);
  p.f(C([[-40,-160],[0,-164],[40,-160],[44,-128],[41,-97],[0,-93],[-41,-97],[-44,-128]],true,.7),S,{sh:8,x:[[check(-50,-170,100,90,10),k,1,.8],[E(0,-93,56,9),mix(k,c.red,.35),5,.6]]});
  chSeat(p,S,62,-86,24,[[check(-70,-104,140,60,11),k,1,.8]],k);
  for(const s of[-1,1]){p.f(C([[s*41,-160],[s*56,-176],[s*68,-170],[s*66,-154],[s*52,-152]],true,.7)+C([[s*41,-160],[s*32,-174],[s*22,-170],[s*22,-154],[s*32,-150]],true,.7),k,{sh:3});p.f(C([[s*40,-158],[s*48,-140],[s*46,-128],[s*38,-134]],true,.5)+C([[s*42,-158],[s*60,-142],[s*60,-130],[s*50,-136]],true,.5),k,{sh:2});p.f(E(s*42,-160,6,6),mix(k,c.red,.35),{sh:2})}}],

['Big heart chair',(p,c)=>{const k=c.cush;chLegs(p,c.wood);
  const H=(s,y)=>{const m=(x,v)=>`${f1(x*s)} ${f1(y+(v-y)*s)}`;return`M${m(0,-194)}C${m(14,-232)} ${m(74,-228)} ${m(74,-176)}C${m(74,-134)} ${m(40,-108)} ${m(22,-70)}L${m(-22,-70)}C${m(-40,-108)} ${m(-74,-134)} ${m(-74,-176)}C${m(-74,-228)} ${m(-14,-232)} ${m(0,-194)}Z`};
  p.f(C([[-40,-124],[40,-124],[50,-72],[-50,-72]],true,.4),c.wood,{sh:4});
  p.f(H(1,-160),k,{sh:13});p.d(H(.84,-166),2.6,k);
  p.f(heart(0,-160,2.7),mix(k,c.cream,.32),{sh:6});p.d(heart(0,-161,1.95),2.2,k,{a:.85});
  chRail(p,c.wood);chSeat(p,mix(k,'#fff0d8',.14))}]
];
