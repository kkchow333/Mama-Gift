// v22: three alleys for the arched window. Side walls run back to a vanishing point at (830,330).
// A wall is a function (t,v): t 0 near .. 1 far, v 0 top .. 1 ground.
const alWall=s=>(t,v)=>{const x=830+s*(230-176*t),a=20+237*t,b=500-130*t;return[x,a+(b-a)*v]};
const alK=t=>1-.765*t,alQ=(w,a,b,u,v)=>P(w(a,u),w(b,u),w(b,v),w(a,v));
const alLine=(...q)=>'M'+q.map(a=>f1(a[0])+' '+f1(a[1])).join('L');
function alWin(p,w,t,v,o){const a=t-o.w/2,b=t+o.w/2,h=o.h,k=alK(t),m=o.w*.13;if(o.shut)for(const[q,r]of[[a-o.w*.5,a-m*.6],[b+m*.6,b+o.w*.5]]){p.f(alQ(w,q,r,v,v+h),o.shut,{sh:0});p.d(alLine(w(q+.006,v+h*.35),w(r-.006,v+h*.35))+alLine(w(q+.006,v+h*.65),w(r-.006,v+h*.65)),1.6*k,o.shut)}
  p.f(alQ(w,a-m,b+m,v-h*.07,v+h*1.07),o.f,{sh:0});p.f(alQ(w,a,b,v,v+h),o.g,{sh:0});p.l(alLine(w(t,v),w(t,v+h))+alLine(w(a,v+h*.48),w(b,v+h*.48)),o.f,2.8*k);
  if(o.box){const n=4;let d='';for(let i=0;i<n;i++){const[x,y]=w(a+(b-a)*(i+.5)/n,v+h*1.03);d+=E(x,y,6.5*k,6*k)}p.f(d,o.box,{sh:0});p.f(alQ(w,a-m,b+m,v+h*1.07,v+h*1.24),o.wood,{sh:0})}}
function alHouse(p,w,s,o){const{a,b,u,col,roof}=o;p.f(alQ(w,a,b,u,1),col,{sh:6});const q=(t,v,dx,dy)=>{const[x,y]=w(t,v),k=alK(t);return[x-s*dx*k,y+dy*k]};
  p.f(P(q(a-.02,u,-9,7),q(b+.03,u,-9,7),q(b+.03,u,17,-11),q(a-.02,u,17,-11)),roof,{sh:3});p.d(alLine(q(a+(b-a)*.25,u,8,-5),q(a+(b-a)*.4,u,8,-5))+alLine(q(a+(b-a)*.62,u,2,-1),q(a+(b-a)*.78,u,2,-1)),2.2*alK(a),roof);
  for(const[t,v,x]of o.wins||[])alWin(p,w,t,v,{w:(b-a)*(o.shut?.26:.32),h:.12,f:o.f,g:o.g,shut:o.shut,box:x,wood:o.wood});
  if(o.shop){const[c,d,g]=o.shop;p.f(alQ(w,c-.012,d+.012,.7,.955),o.wood,{sh:0});p.f(alQ(w,c,d,.715,.93),o.lit||o.g,{sh:0});if(g)g(q,(c+d)/2);const n=5;for(let i=0;i<n;i++){const e=c-.02+(d-c+.04)*i/n,f=c-.02+(d-c+.04)*(i+1)/n;p.f(P(q(e,.655,0,0),q(f,.655,0,0),q(f,.655,24,30),q((e+f)/2,.655,24,37),q(e,.655,24,30)),i%2?o.f:o.awn,{sh:0})}}
  if(o.door){const[c,d]=o.door,m=(c+d)/2;p.f(P(w(c,1),w(c,.79),w(c+(d-c)*.2,.745),w(m,.73),w(d-(d-c)*.2,.745),w(d,.79),w(d,1)),o.doorC,{sh:2});p.f(alQ(w,c+(d-c)*.24,d-(d-c)*.24,.8,.88),o.lit||o.g,{sh:0});if(o.noren)for(let i=0;i<3;i++){const e=c+(d-c)*i/3,f=c+(d-c)*(i+1)/3;p.f(P(q(e,.72,3,0),q(f,.72,3,0),q(f-.003,.86,3,0),q(e+.003,.86,3,0)),i===1?mix(o.noren,o.f,.25):o.noren,{sh:0})}}}
const alEdge=y=>(500-y)/.739; // how far the wall foot has moved in at height y
const alPet=(p,seed,x,y,w,h,n,cols,g,r=4)=>{const q=mulberry(seed);let d='';for(let i=0;i<n;i++)d+=E(x+(q()-.5)*w,y+(q()-.5)*h,r*1.5);p.f(d,g,{sh:2});for(const c of cols){let e='';for(let i=0;i<n*.7;i++)e+=E(x+(q()-.5)*w,y+(q()-.5)*h,r*(.7+q()*.5));p.f(e,c,{sh:0,edge:.5})}};
const alPot=(p,x,y,s,n)=>p.at(x,y,s,()=>props[n](p));
const alSign=(p,c,x,y,s,k,bg,fn)=>p.at(x,y,s,()=>{p.l(`M${-k*26} -26H16`,'#4d4a4a',3.6);p.l('M-9 -26v9M9 -26v9','#4d4a4a',2.4);p.f(E(0,3,22),c.wood,{sh:2});p.f(E(0,3,18),bg,{sh:0});fn()});

function alSteps(p,c){const L=alWall(-1),R0=alWall(1),g=c.green,gl=mix(c.a,'#e9f3ee',.5),B={f:mix(c.cream,WH,.3),g:gl,wood:c.wood,doorC:c.wood};
  vSky(p,'#cfe5e6','#fdeacb');vCloud(p,812,150,.9);vCloud(p,892,196,.5);vHill(p,[[740,322],[800,300],[850,292],[920,318]],mix(g,'#cfe0d8',.4));
  // the house at the top of the steps
  p.f(R(794,286,72,92,2),c.cream,{sh:5});p.f(P([784,290],[830,248],[876,290]),c.red,{sh:4});p.f('M816 378v-34q14 -20 28 0v34Z',c.a,{sh:2});vWin(p,830,322,13,15,{g:gl,box:c.pink});p.f(E(806,366,9)+E(856,366,9),g,{sh:2});p.f(E(803,362,3)+E(809,368,3)+E(858,362,3)+E(853,369,3),c.pink,{sh:0});
  alHouse(p,L,-1,{...B,a:.7,b:.99,u:.1,col:mix(c.a,c.cream,.42),roof:c.wood,shut:c.a,wins:[[.84,.28,c.pink],[.84,.52,c.red]],door:[.79,.9]});
  alHouse(p,L,-1,{...B,a:.38,b:.72,u:-.08,col:mix(c.must,c.cream,.32),roof:c.red,shut:mix(c.a,c.cream,.12),wins:[[.55,.2,c.red],[.55,.45,c.pink]],door:[.49,.61],doorC:c.a});
  alHouse(p,L,-1,{...B,a:-.05,b:.4,u:.12,col:mix(c.pink,c.cream,.25),roof:c.wood,shut:mix(c.cream,WH,.2),wins:[[.2,.28,c.red],[.2,.52,c.must]],door:[.13,.29]});
  alHouse(p,R0,1,{...B,a:.72,b:.99,u:.02,col:mix(c.pink,c.cream,.2),roof:c.red,shut:c.cream,wins:[[.86,.24,c.must],[.86,.5,c.red]],door:[.8,.91],doorC:c.a});
  alHouse(p,R0,1,{...B,a:.4,b:.74,u:.12,col:mix(c.cream,WH,.2),roof:c.a,shut:c.pink,wins:[[.57,.3,c.pink],[.57,.53,c.red]],door:[.5,.63],doorC:c.red});
  alHouse(p,R0,1,{...B,a:-.05,b:.42,u:.02,col:mix(c.a,c.cream,.5),roof:c.wood,shut:c.must,wins:[[.2,.24,c.pink],[.2,.5,c.red]],door:[.12,.3],doorC:mix(c.must,c.wood,.25)});
  // steps, wider and taller toward the window
  const Y=[374,381,389,399,411,425,442,462,486,516];p.f(P([830-54,370],[884,370],[1078,512],[582,512]),mix(c.woodL,c.cream,.4),{sh:0});for(let i=0;i<Y.length-1;i++){const y=Y[i],n=Y[i+1],e=230-alEdge(y),r=(n-y)*.42,e2=230-alEdge(y+r);p.f(P([830-e,y],[830+e,y],[830+e2,y+r],[830-e2,y+r]),mix(c.wood,c.cream,.52),{sh:0});let d='';for(let j=0;j<5;j++)d+=`M${f1(830-e+e*2*(j+.3+(i%2)*.35)/5)} ${f1(y+r+(n-y)*.3)}h${f1(e*.12)}`;p.l(d,mix(c.woodL,c.wood,.3),1.4+i*.14,{a:.6})}
  // washing lines
  const line=(x1,x2,y,sag,items,s)=>{p.l(`M${x1} ${y}Q830 ${y+sag*2} ${x2} ${y}`,mix(c.wood,c.cream,.2),2);items.forEach(([t,k,z])=>{const x=x1+(x2-x1)*t,yy=y+4*sag*t*(1-t);p.at(x,yy,s,()=>{if(k==='shirt')p.f('M-14 0h28l8 13l-9 6l-3 -4v24h-20v-24l-3 4l-9 -6Z',z,{sh:2});else if(k==='sock')p.f('M-4 0h9v16q0 3 5 4q5 6 -3 8h-8q-4 -1 -3 -8Z',z,{sh:1});else p.f(R(-13,0,26,34,2),z,{sh:2,x:[[check(-14,0,28,36,7),c.cream,.6,.75]]});p.l('M-6 -4v8M6 -4v8',c.wood,2.4)})})};
  line(728,938,196,9,[[.16,'shirt',c.red],[.36,'towel',c.pink],[.56,'shirt',WH],[.74,'sock',c.must],[.83,'sock',c.must]],.94);line(752,906,262,6,[[.2,'sock',c.a],[.29,'sock',c.a],[.5,'towel',c.must],[.76,'shirt',c.pink]],.68);
  // roses climbing by the doors, and pots on the steps
  alPet(p,4,742,318,24,120,16,[c.pink,c.red],g,4.4);alPet(p,9,930,300,22,110,15,[c.red,WH],G(.1),4.2);
  [[790,396,.2,'daisies'],[870,396,.2,'roses'],[772,412,.26,'tulips'],[890,414,.26,'cyclamen'],[746,436,.34,'marigold'],[916,438,.34,'daffodils'],[716,462,.42,'roses'],[948,466,.42,'daisies'],[668,490,.54,'cyclamen'],[1000,492,.54,'tulips']].forEach(q=>alPot(p,...q));
  p.at(848,458,.25,()=>critter(p,'cat',{build:'dome',arms:'rest',eyes:'happy',shape:{},bow:c.red}));p.at(806,418,.15,()=>critter(p,'mouse',{build:'dome',arms:'wave',eyes:'dot',shape:{},top:c.must,knit:1}))}

function alLantern(p,c){const L=alWall(-1),R0=alWall(1),N='#4a3f6b',D=(k,t=.4)=>mix(k,N,t),lit='#ffd98a',B={f:mix(c.cream,'#caa9b0',.25),g:'#ffdf9a',lit:'#ffe2a2',wood:D(c.wood,.3),doorC:D(c.wood,.2)};
  p.f(R(580,50,500,450,0),'#54508a',{sh:0,x:[[R(560,180,540,200,0),'#c98a9c',58,.9],[R(560,270,540,140,0),'#f6b984',34,.9]]});{const q=mulberry(8);let s='';for(let i=0;i<22;i++)s+=E(690+q()*280,74+q()*90,1.3+q()*1.5);p.f(s,'#fdf1cf',{sh:0,edge:.4,tooth:0})}p.f('M868 112a19 19 0 1 0 17 27a16 16 0 0 1 -17 -27Z','#ffeab5',{sh:0});
  // rooftops and a little tower at the far end
  p.f(R(770,322,120,60,0),D(c.pink,.5),{sh:0});p.f(P([764,326],[796,302],[828,326])+P([836,326],[866,304],[896,326]),D(c.wood,.45),{sh:0});p.f(R(816,276,30,100,1),D(c.cream,.42),{sh:3});p.f(P([809,280],[831,240],[853,280]),D(c.a,.45),{sh:2});p.f(E(831,296,7.5),'#ffe8b0',{sh:0});p.f('M822 376v-20q9 -12 18 0v20Z',lit,{sh:0});p.f(R(790,340,10,13,1)+R(864,340,10,13,1),lit,{sh:0});
  const mug=()=>p.at(-3,13,.62,()=>props.mug(p,c.red,{plain:1})),cak=()=>p.at(0,15,.2,()=>props.shortcake(p,{bare:1,plain:1})),bn=()=>p.at(0,12,.55,()=>props.croissant(p));
  alHouse(p,L,-1,{...B,a:.7,b:.99,u:.12,col:D(c.a,.3),roof:D(c.wood),wins:[[.78,.32],[.91,.32]],shop:[.75,.94],awn:D(c.must,.2)});
  alHouse(p,L,-1,{...B,a:.38,b:.72,u:-.02,col:D(c.pink,.34),roof:D(c.red),wins:[[.47,.24,c.red],[.63,.24,c.red],[.55,.44]],door:[.59,.69],noren:c.red,shop:[.42,.55,()=>{p.at(682,415,.17,()=>props.shortcake(p,{bare:1,plain:1}));p.at(696,407,.28,()=>props.mug(p,c.a,{plain:1}))}],awn:D(c.a,.15)});
  alHouse(p,L,-1,{...B,a:-.05,b:.4,u:.1,col:D(c.must,.36),roof:D(c.wood),wins:[[.1,.32,c.pink],[.28,.32,c.pink]],door:[.29,.385],noren:c.a,shop:[.03,.25,()=>{p.at(624,452,.26,()=>props.teaKettle(p,c.a));p.at(638,443,.34,()=>props.mug(p,c.red,{plain:1}))}],awn:D(c.red,.12)});
  alHouse(p,R0,1,{...B,a:.72,b:.99,u:.02,col:D(c.must,.34),roof:D(c.red),wins:[[.79,.28],[.92,.28]],shop:[.76,.95],awn:D(c.pink,.15)});
  alHouse(p,R0,1,{...B,a:.4,b:.74,u:.12,col:D(c.cream,.42),roof:D(c.wood),wins:[[.49,.33,c.pink],[.65,.33,c.pink]],door:[.6,.71],noren:c.must,shop:[.44,.57,()=>{p.at(977,415,.16,()=>props.pudding(p));p.at(966,408,.17,()=>props.daisies(p))}],awn:D(c.red,.12)});
  alHouse(p,R0,1,{...B,a:-.05,b:.42,u:0,col:D(c.a,.34),roof:D(c.wood),wins:[[.1,.26,c.red],[.28,.26,c.red],[.19,.47]],door:[.3,.4],noren:c.pink,shop:[.04,.26,()=>{p.at(1040,453,.2,()=>props.shortcake(p,{bare:1,plain:1}));p.at(1021,441,.18,()=>props.shortcake(p,{bare:1,plain:1}))}],awn:D(c.must,.12)});
  // cobbles with pools of warm light
  p.f(P([776,370],[884,370],[1078,512],[582,512]),D(mix(c.woodL,c.wood,.35),.42),{sh:0});for(const[x,y,a,b]of[[830,392,46,15],[700,474,64,17],[960,474,64,17],[830,470,58,12]])for(const k of[1,.62])p.f(E(x,y,a*k,b*k),'#f6b978',{sh:0,a:.26,edge:3,tooth:0});let co='';for(let r=0;r<9;r++){const y=378+r*r*1.35+r*3.4,h=230-alEdge(y),m=5+r%2;for(let i=0;i<m;i++)co+=`M${f1(830-h+h*2*(i+.35+(r%2)*.2)/m)} ${f1(y)}q${f1(3+r*.9)} -4 ${f1(6+r*1.8)} 0`}p.l(co,D(c.woodL,.15),2.3,{a:.55});
  // hanging signs and lanterns zigzagging back
  alSign(p,c,732,272,.86,1,c.cream,mug);alSign(p,c,934,286,.8,-1,c.cream,cak);alSign(p,c,782,304,.5,1,c.cream,bn);
  const lan=(x,y,s,k)=>{p.f(E(x,y+17*s,23*s),'#ffd27a',{sh:0,a:.28,edge:2,tooth:0});p.at(x,y,s,()=>{p.l('M0 -4v7','#4d3a3a',2);p.f(E(0,17,14,14.5),k,{sh:0,x:[[E(0,18,8,9),'#fff1b8',5,.85]]});p.l('M-11 9q11 5 22 0M-13 17q13 6 26 0M-11 25q11 5 22 0',mix(k,c.red,.35),1.5,{a:.7});p.f(R(-6,1,12,4,1.5)+R(-6,30,12,4,1.5),'#4d3a3a',{sh:0});p.l('M0 34v7',c.must,2.4)})};
  for(const[x1,y1,x2,y2,g,n,s]of[[690,166,982,190,20,5,.98],[944,226,742,238,13,4,.7],[764,268,908,274,8,4,.46]]){p.l(`M${x1} ${y1}Q${(x1+x2)/2} ${(y1+y2)/2+g*2} ${x2} ${y2}`,'#4d3a3a',2);for(let i=0;i<n;i++){const t=(i+.5)/n;lan(x1+(x2-x1)*t,y1+(y2-y1)*t+4*g*t*(1-t),s,[c.red,'#f3a552',c.pink,'#f7c868'][i%4])}}
  // stools, a chalkboard, pots and two friends out for a snack
  p.at(716,470,.62,()=>{p.f(P([-20,0],[-14,-52],[14,-52],[20,0]),c.wood,{sh:2});p.f(P([-14,-6],[-10,-46],[10,-46],[14,-6]),'#3f5a50',{sh:0});p.f(heart(0,-32,.5),c.pink,{sh:0});p.l('M-7 -18h14M-6 -11h11',c.cream,2)});for(const[x,y]of[[942,464],[974,480]])p.at(x,y,.6,()=>{p.l('M-10 -24L-14 0M10 -24L14 0',B.wood,5);p.f(E(0,-26,17,7),c.red,{sh:2})});alPot(p,664,488,.44,'marigold');alPot(p,1016,490,.46,'cyclamen');
  p.at(806,442,.21,()=>critter(p,'fox',{build:'dome',arms:'rest',eyes:'happy',shape:{},scarf:c.a}));p.at(856,446,.21,()=>critter(p,'owl',{build:'dome',arms:'wave',eyes:'dot',shape:{},scarf:c.must}))}

function alCanal(p,c){const L=alWall(-1),R0=alWall(1),g=c.green,gl=mix(c.a,'#e9f3ee',.5),B={f:mix(c.cream,WH,.3),g:gl,wood:c.wood,doorC:c.wood},W1='#86bfc8';
  vSky(p,'#d3e8ea','#fdeccf');p.f(E(868,150,22),'#f9d777',{sh:0});vCloud(p,806,176,.9);
  p.f(R(772,318,116,60,0),mix(c.pink,c.cream,.45),{sh:0});p.f(P([766,322],[800,292],[834,322]),mix(c.red,c.cream,.2),{sh:2});p.f(R(834,304,54,74,0),mix(c.must,c.cream,.4),{sh:0});p.f(P([828,308],[861,276],[894,308]),mix(c.a,c.cream,.2),{sh:2});for(const[x,y]of[[790,346],[812,346],[850,332],[872,332]])vWin(p,x,y,9,12,{g:gl});
  alHouse(p,L,-1,{...B,a:.7,b:.99,u:.04,col:mix(c.must,c.cream,.25),roof:c.red,shut:c.a,wins:[[.84,.26,c.pink],[.84,.5,c.red]],door:[.79,.9]});
  alHouse(p,L,-1,{...B,a:.38,b:.72,u:.12,col:mix(c.cream,WH,.2),roof:c.a,shut:c.pink,wins:[[.55,.3,c.red],[.55,.52,c.pink]],door:[.49,.62],doorC:c.red});
  alHouse(p,L,-1,{...B,a:-.05,b:.4,u:0,col:mix(c.a,c.cream,.42),roof:c.wood,wins:[[.1,.26,c.pink],[.28,.26,c.pink],[.19,.45,c.red]],shop:[.02,.23,()=>{alPot(p,626,466,.26,'roses');alPot(p,643,454,.2,'daisies')}],door:[.27,.38],awn:c.pink});
  alHouse(p,R0,1,{...B,a:.72,b:.99,u:.12,col:mix(c.a,c.cream,.45),roof:c.wood,shut:c.cream,wins:[[.86,.3,c.red],[.86,.52,c.pink]],door:[.8,.91]});
  alHouse(p,R0,1,{...B,a:.4,b:.74,u:-.02,col:mix(c.pink,c.cream,.18),roof:c.wood,shut:c.must,wins:[[.57,.22,c.must],[.57,.46,c.red]],door:[.5,.63],doorC:c.a});
  alHouse(p,R0,1,{...B,a:-.05,b:.42,u:.1,col:mix(c.must,c.cream,.3),roof:c.red,wins:[[.1,.32,c.red],[.28,.32,c.red],[.19,.5,c.pink]],shop:[.02,.23,()=>{p.at(1036,462,.36,()=>props.croissant(p));p.at(1028,436,.17,()=>props.shortcake(p,{bare:1,plain:1}))}],door:[.27,.38],awn:c.a});
  // walkways, stone edges and the water between
  const pave=mix(c.woodL,c.cream,.4),st=mix(c.wood,c.cream,.5);p.f(P([776,370],[884,370],[1078,512],[582,512]),pave,{sh:0});p.f(P([798,370],[862,370],[985,512],[675,512]),st,{sh:0});
  p.f(P([803,374],[857,374],[966,512],[694,512]),W1,{sh:0,x:[[R(790,372,42,60,0),mix(W1,c.must,.4),12,.5],[R(836,372,40,70,0),mix(W1,c.pink,.5),12,.5],[R(680,478,300,40,0),'#bfe0df',14,.7]]});p.l('M814 424h20M790 446h26M846 436h18M764 474h30M876 468h24M820 482h28','#e9f6f3',2.6,{a:.85});
  // stone bridge with a bear on it
  p.f('M770 402Q830 346 890 402V428H872Q866 384 830 382Q794 384 788 428H770Z',mix(c.woodL,c.wood,.22),{sh:5});p.l('M786 402l6 6M806 386l4 8M830 378v7M854 386l-4 8M874 402l-6 6',mix(c.wood,c.woodL,.45),2);p.at(830,373,.17,()=>critter(p,'bear',{build:'dome',arms:'wave',eyes:'happy',shape:{},fur:'honey',top:c.red,knit:1}));p.l('M768 396Q830 338 892 396',c.cream,4.4);let r='';for(let i=0;i<9;i++){const t=(i+.5)/9,x=768+124*t,y=396-116*t*(1-t);r+=`M${f1(x)} ${f1(y)}v9`}p.l(r,c.cream,3);
  // a flower boat, posts and pots along the edge
  p.at(842,470,.84,()=>{alPet(p,6,16,-20,56,20,13,[c.red,c.pink,c.must],g,5);p.at(-30,-6,.27,()=>critter(p,'bunny',{build:'dome',arms:'rest',eyes:'dot',shape:{},bow:c.red}));p.f('M-62 -16Q0 -2 62 -18Q54 12 36 14H-34Q-54 12 -62 -16Z',c.a,{sh:4});p.l('M-54 -7Q0 6 54 -9',c.cream,2.6);p.l('M-46 21q46 7 92 0','#e9f6f3',3)});
  for(const s of[-1,1])for(const[t,k]of[[.62,.5],[.3,.8]]){const y=500-130*t,x=830+s*(155-91*t);p.at(x,y+2,k,()=>{p.l('M0 0V-26',c.wood,7);p.f(E(0,-28,5.5),c.cream,{sh:0})})}
  [[762,408,.24,'cyclamen'],[898,408,.24,'marigold'],[728,436,.3,'tulips'],[930,438,.3,'daisies'],[676,482,.42,'daffodils'],[994,484,.42,'roses']].forEach(q=>alPot(p,...q));vLamp(p,748,424,.62);vLamp(p,912,424,.62)}
VIEWS.push(['Flower steps alley',alSteps],['Lantern alley',alLantern],['Canal alley',alCanal]);
