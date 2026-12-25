// v24: the outside of the café. Five street scenes built from the same characters, props and colors as the inside.
// ---------- helpers
// paints fn on its own layer and keeps only what falls inside the path d (used for everything seen through glass)
function stClip(p,d,fn){const r=p.region(d,3);if(r.w<=0||r.h<=0)return;const mk=()=>{const v=new Painter((r.w+.01)/p.S,(r.h+.01)/p.S,p.S,p.st);v.M=new DOMMatrix().translate(-r.x,-r.y).multiply(p.M);return v},v=mk(),m=mk();
  fn(v);m.f(d,'#ffffff',{sh:0});v.g.globalCompositeOperation='destination-in';v.g.drawImage(m.cv,0,0);p.g.drawImage(v.cv,r.x,r.y)}
// domed canopy: stripes meet at the crown, the hem is scalloped. m = middle, hw = half width, y = hem line, H = height of the dome
function stDome(p,c,m,hw,y,H,n,a,b){const s=hw*2/n,N=16,pt=(xb,t)=>[m+(xb-m)*Math.cos(t),y-H*Math.sin(t)],mer=(xb,rev)=>{const L=[];for(let i=0;i<=N;i++)L.push(pt(xb,(rev?N-i:i)/N*1.5708));return L.map(q=>q.map(f1).join(' ')).join('L')};
  const d=s*.46;p.f(`M${m-hw} ${y}L${mer(m-hw)}L${mer(m+hw,1)}Z`,'#7a4030',{sh:0,a:.16,edge:3,nr:1,tooth:0});p.f(R(m-hw+6,y-6,hw*2-12,d+24,8),'#7a4030',{sh:0,a:.2,edge:2.4,nr:1,tooth:0});
  const S=['',''];let seam='';for(let i=0;i<n;i++){const l=m-hw+i*s,e=l+s;S[i%2]+=`M${mer(l)}L${mer(e+.5,1)}L${f1(e+.5)} ${f1(y+16)}q${f1(-s/2)} ${f1(d*2)} ${f1(-s-.5)} 0Z`;if(i)seam+='M'+mer(l)}
  const side=[[E(m-hw-10,y-H*.3,60,H*.8)+E(m+hw+10,y-H*.3,60,H*.8),mix(c.wood,'#4a2b2a',.4),26,.3],[E(m-hw*.28,y-H*.66,hw*.34,H*.16),'#fff8ea',24,.4]];
  S.forEach((q,i)=>p.f(q,i?b:a,{sh:i?2:4,x:side}));p.l(seam,mix(a,'#4a2b2a',.25),2,{a:.35});p.l(`M${m-hw+5} ${y+4}H${m+hw-5}`,'#fffaf0',2.6,{a:.7});p.f(E(m,y-H-2,17,8),c.wood,{sh:3})}
// paints a flat street front and folds it back along a street toward the vanishing point
function stWarp(p,fw,fh,fn,o){const Q=o.q||1.3,v=new Painter(fw,fh,p.S*Q,p.st);v.at(0,fh-(o.low||0),1,()=>fn(v));const S=p.S,g=p.g,{xa,xb,vx,vy,xr,yr,sr}=o,da=1/Math.abs(xa-vx),db=1/Math.abs(xb-vx),dr=Math.abs(xr-vx),x0=Math.round(Math.min(xa,xb)*S),x1=Math.round(Math.max(xa,xb)*S),cw=v.cv.width,ch=v.cv.height,u=x=>cw*(1/Math.abs(x/S-vx)-da)/(db-da);
  g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';for(let x=Math.max(0,x0);x<Math.min(x1,p.cv.width);x++){const k=Math.abs((x+.5)/S-vx)/dr,a=u(x),b=u(x+1),s=Math.max(0,Math.min(a,b)),w=Math.min(cw,Math.max(a,b))-s,s1=sr*k,B=vy+(yr-vy)*k+(o.low||0)*s1;if(w>0)g.drawImage(v.cv,s,0,Math.max(w,.6),ch,x,(B-fh*s1)*S,1.6,fh*s1*S)}g.restore()}
const stGlow=(p,x,y,rx,ry,col,k)=>{const q=p.M.transformPoint({x,y}),s=p.k/p.S;p.glow(q.x/p.S,q.y/p.S,rx*s,ry*s,col,k)};
const stGl=c=>mix(c.a,'#e9f3ee',.5);
const stShade=(p,d,a=.2)=>p.f(d,'#7a4030',{sh:0,a,edge:2.4,nr:1,tooth:0});
const stIron='#5a4640';
// arched opening, origin bottom middle: w wide, h tall, r = how much of h is the arch
const stArchD=(w,h,r)=>m=>`M${f1(-w/2-m)} ${m}V${f1(-h+r)}C${f1(-w/2-m)} ${f1(-h+r-(r+m)*1.333)} ${f1(w/2+m)} ${f1(-h+r-(r+m)*1.333)} ${f1(w/2+m)} ${f1(-h+r)}V${m}Z`;
const stKind={hedgehog:{build:'onepiece',shape:{bh:.93}},mouse:{build:'onepiece',shape:{bh:.92,bw:.97}},squirrel:{build:'sitter'},owl:{build:'dome',shape:{bh:.93}}};
// one animal with its shadow; s = scale, o.flip mirrors
const stWho=(p,c,x,y,s,kind,o={})=>p.at(x,y,o.flip?[-s,s]:s,()=>{if(!o.ns)p.part('shadow',()=>stSh(p,c,0,3,88,15));critter(p,kind,{build:'dome',arms:'rest',eyes:'dot',shape:{},...stKind[kind],...(o.top?{knit:1}:{}),...o})});
// things only needed outdoors
THING.stBag=(p,o)=>{for(const[x,a]of[[-9,-9],[4,7]])p.at(x,-44,1,()=>{p.f(R(-7,-50,14,60,7),'#d9994f',{sh:4});p.l('M-4 -36l8 -5M-4 -22l8 -5',mix('#d9994f',WH,.6),3)},a);p.f(E(17,-54,9,12)+E(24,-46,8,10),HC.green,{sh:3});p.f(P([-24,-50],[24,-50],[20,0],[-20,0]),o.thing||'#e3bd87',{sh:6});p.f(heart(0,-22,.8),HC.cream,{sh:0})};
THING.stPosy=(p,o)=>{p.f(E(-14,-54,13)+E(13,-55,13)+E(0,-66,15),HC.green,{sh:3});stFlo(p,5,0,-60,50,30,9,7,[HC.pink,HC.must,HC.red]);p.f(P([-24,-46],[24,-46],[5,2],[-5,2]),HC.cream,{sh:5,x:[[check(-26,-50,52,56,8),HC.pink,.8,.6]]});p.f(E(0,-8,7,5),HC.red,{sh:2})};
THING.stBalloon=(p,o)=>{const K=[[-34,-176,HC.red],[30,-190,HC.must],[-4,-226,HC.a],[4,-160,HC.pink]];for(const[x,y]of K)p.l(`M0 -8Q${x*.2} ${y*.4} ${x} ${y+30}`,'#a27a5e',2.4);for(const[x,y,k]of K){p.f(C([[x,y-36],[x+29,y-10],[x+18,y+22],[x,y+34],[x-18,y+22],[x-29,y-10]],true,.95),k,{sh:8});p.l(`M${x-15} ${y-16}q3 -9 10 -11`,mix(k,WH,.6),4)}};
THING.stTune=p=>{p.f(R(-46,-48,22,50,6)+R(24,-48,22,50,6),HC.red,{sh:4});p.f(P([-25,-46],[-16,-41],[-8,-46],[0,-41],[8,-46],[16,-41],[25,-46],[25,0],[16,-4],[8,0],[0,-4],[-8,0],[-16,-4],[-25,0]),HC.cream,{sh:3});p.l('M-16 -40V-6M0 -40V-6M16 -40V-6',mix(HC.wood,HC.cream,.3),2.6);p.d('M-35 -40v34M35 -40v34',3,HC.red)};
// little blossoms, one colour per path so they stay quick to paint
function stFlo(p,seed,x,y,w,h,n,r,cols){const q=mulberry(seed),mid=[];cols.forEach(k=>{let d='',m='';for(let i=0;i<Math.ceil(n/cols.length);i++){const a=q()*6.283,u=Math.sqrt(q()),X=x+Math.cos(a)*u*w/2,Y=y+Math.sin(a)*u*h/2,z=r*(.8+q()*.4),t=q()*2;for(let j=0;j<5;j++)d+=E(X+Math.cos(t+j*1.257)*z*.56,Y+Math.sin(t+j*1.257)*z*.56,z*.5);m+=E(X,Y,z*.27)}mid.push([m,k]);p.f(d,k,{sh:1.6,edge:.8})});for(const[m,k]of mid)p.f(m,k===HC.must?HC.red:HC.must,{sh:0,edge:.5})}
function stBush(p,seed,x,y,w,h,g,cols,n=12,r=8){const q=mulberry(seed),mk=(k,z)=>{let d='';for(let i=0;i<9;i++){const a=i/9*6.283;d+=E(x+Math.cos(a)*w*.36*k,y+Math.sin(a)*h*.3*k,w*.17*z,h*.3*z)}return d+E(x,y,w*.4*k,h*.4*k)};p.f(mk(1,1),mix(g,'#42562c',.22),{sh:4});p.f(mk(.62,.9),g,{sh:4});let l='';for(let i=0;i<n;i++){const a=x+(q()-.5)*w*.8,b=y+(q()-.5)*h*.7;l+=`M${f1(a)} ${f1(b)}q3 -5 8 -5`}p.l(l,mix(g,'#e6e39a',.5),2.4,{a:.8});if(cols)stFlo(p,seed+3,x,y-h*.08,w*.9,h*.72,n,r,cols)}
// a row of separate daisies on their own stems over low leaves, same flower as the potted daisies. y 0 = top of the box
function stDaisies(p,c,w,n,z,seed){const q=mulberry(seed),F=[];let st='';for(let i=0;i<n;i++){const x=-w/2+w*(i+.5)/n+(q()-.5)*z*.3,y=-z*(i%2?4.1:2.65)-q()*z*.2;F.push([x,y]);st+=`M${f1(x*.985)} 0Q${f1(x-z*.2)} ${f1(y*.5)} ${f1(x)} ${f1(y)}`}
  p.l(st,mix(c.green,'#42562c',.15),z*.2);const m=Math.round(w/(z*.95));for(const pass of[0,1])for(let i=0;i<m;i++){if(i%2!==pass)continue;const x=-w/2+w*(i+.5)/m;leaf(p,x,2,z*(1.7+q()*.4),z*.62,(i%4<2?-1:1)*(16+q()*26),mix(c.green,pass?'#e6dc8c':'#42562c',pass?.16:.16),1)}
  F.forEach(([x,y])=>daisy(p,x,y,z,9))}
// window box
const stBox=(p,c,w,seed,cols,s=1)=>{if(cols==='daisy')stDaisies(p,c,w*.94,Math.max(3,Math.round(w/19)),9.5*s,seed);else stBush(p,seed,0,-10*s,w*1.04,36*s,c.green,cols,Math.round(w/8),8*s);p.f(R(-w/2,-2,w,19*s,4),c.wood,{sh:4});p.d(`M${-w/2+7} ${8*s}H${w/2-7}`,2.2,c.wood)};
const stIvy=(p,c,pts,seed,s=1)=>{const q=mulberry(seed);p.l(C(pts,false,.6),mix(c.green,c.wood,.5),3.4*s);for(let i=0;i<pts.length-1;i++)for(let j=0;j<3;j++){const t=(j+q()*.5)/3,x=pts[i][0]+(pts[i+1][0]-pts[i][0])*t,y=pts[i][1]+(pts[i+1][1]-pts[i][1])*t,e=(i*3+j)%2?1:-1;leaf(p,x,y,(20+q()*8)*s,(9+q()*3)*s,e*(55+q()*50),mix(c.green,q()<.4?'#e6dc8c':'#4c5b30',.22),1)}};
// ---------- lettering: chunky brush strokes, cream with a darker drop
const stABC={C:[70,'M66 24C54 0 8 4 8 50S54 100 66 76'],A:[78,'M7 95L39 7L71 95M20 66H58'],F:[60,'M10 95V7H56M10 50H46'],E:[62,'M56 7H10V95H57M10 50H47'],'É':[62,'M56 7H10V95H57M10 50H47M26 -20L45 -36'],B:[66,'M10 7V95H34C66 95 66 50 34 50H10M10 7H30C58 7 58 50 32 50'],K:[66,'M10 7V95M56 7L13 56M29 41L60 95'],R:[66,'M10 95V7H32C62 7 62 52 32 52H12M32 52L60 95'],Y:[68,'M6 7L34 50L62 7M34 50V95'],O:[84,'M42 6C-4 6 -4 96 42 96S88 6 42 6Z'],S:[64,'M56 20C46 0 10 2 10 27C10 53 56 46 56 74C56 100 18 102 7 81'],L:[58,'M10 7V95H53'],W:[96,'M6 7L26 95L48 32L70 95L90 7'],T:[66,'M6 7H60M33 7V95'],U:[70,'M10 7V64C10 106 60 106 60 64V7'],I:[24,'M12 7V95'],' ':[34,'']};
function stWord(p,txt,x,y,h,o={}){const s=h/100,gap=(o.gap??18)*s,L=[...txt].map(k=>stABC[k]),W0=L.reduce((a,l)=>a+l[0]*s+gap,-gap),col=o.col||HC.cream,dk=o.dk||mix(HC.wood,HC.dark,.6),lw=o.lw||20;let X=x-W0/2;L.forEach((l,i)=>{const t=(X+l[0]*s/2-x)/(W0/2||1),dy=-(o.arc||0)*(1-t*t);if(l[1])for(const k of[0,1])p.at(X+l[0]*s/2+(k?0:5.8*s),y+dy+(k?0:6.4*s),s,()=>p.l(l[1],k?col:dk,k?lw:lw+3,{sh:0,edge:.8}),(o.arc?t*o.arc*.35:[-2,1.5,-1,2][i%4]*(o.jit??1)));X+=l[0]*s+gap});return W0}
// letters are drawn in a 100-high box: shift so that x is the middle and y the baseline
{const old=stABC;for(const k in old){const[w,d]=old[k];old[k]=[w,d&&d.replace(/([MLCSQHVZ])([^MLCSQHVZ]*)/g,(m,k2,a)=>{const n=a.trim()?a.trim().split(/[\s,]+/).map(Number):[];if(k2==='H')return'H'+(n[0]-w/2);if(k2==='V')return'V'+(n[0]-100);return k2+n.map((v,i)=>i%2?v-100:v-w/2).join(' ')})]}}
const stPaw=(x,y,s=1)=>E(x,y+6*s,11*s,9*s)+E(x-14*s,y-5*s,5*s,6.5*s)+E(x+14*s,y-5*s,5*s,6.5*s)+E(x-5*s,y-13*s,5*s,6.5*s)+E(x+6*s,y-13*s,5*s,6.5*s);
// sign board with a painted word, origin middle
function stBoard(p,c,w,h,word,o={}){const k=o.col||c.a;p.f(R(-w/2-7,-h/2-7,w+14,h+14,o.r??12),o.trim||c.wood,{sh:5});p.f(R(-w/2,-h/2,w,h,o.r??8),k,{sh:6});p.d(R(-w/2+7,-h/2+7,w-14,h-14,6),2.6,k);stWord(p,word,o.dx||0,h*(o.base??.3),h*(o.size??.56),{col:o.ink||c.cream,dk:mix(k,c.dark||'#5b3222',.55),...o.w});if(o.side)for(const s of[-1,1])p.at(s*o.sx,h*(o.sy??.22),1,()=>o.side(s))}
// ---------- the café
const stAwn=(p,c,x,y,w,h,n,a,b,o={})=>{const m=x+w/2,s=w/n,k=o.k??.94,d=s*.46;stShade(p,R(x+4,y+h*.7,w-8,h*.3+d+13,8),.2);for(let i=0;i<n;i++){const l=x+i*s,r=l+s,t=v=>m+(v-m)*k;p.f(`M${f1(t(l))} ${f1(y)}H${f1(t(r)+.6)}L${f1(r+.6)} ${f1(y+h)}q${f1(-s/2)} ${f1(d*2)} ${f1(-s)} 0Z`,i%2?b:a,{sh:4})}p.f(R(x+w*(1-k)/2-6,y-9,w*k+12,14,6),o.rail||c.wood,{sh:3});p.l(`M${x+4} ${y+h-2}H${x+w-4}`,'#fffaf0',2.4,{a:.55})};
const stPanel=(p,c,x,y,w,h,n)=>{const k=c.panel;p.f(R(x,y,w,h,2),k,{sh:0,nr:1});const s=w/n;let d='';for(let i=0;i<n;i++)d+=R(x+i*s+s*.12,y+h*.26,s*.76,h*.5,3);p.d(d,2.6,k);p.f(R(x-3,y-6,w+6,14,5),mix(k,c.cream,.25),{sh:3});p.f(R(x-3,y+h-12,w+6,14,3),mix(k,c.dark||'#5b3222',.35),{sh:2})};
// scattered bricks peeking through the plaster; no = areas to stay clear of
const stBricks=(p,c,x,y,w,h,n,seed,no=[],base)=>{const q=mulberry(seed),W0=base||c.wall,A=['',''],bw=44,bh=20;for(let i=0;i<n;i++){const X=x+q()*(w-90),Y=y+Math.floor(q()*(h-30)/(bh+4))*(bh+4),m=1+(q()*3|0);for(let j=0;j<m;j++){const a=X+(j===1?bw+5:j===2?bw*.5:0),b=Y+(j===2?bh+4:0);if(a+bw>x+w||b+bh>y+h||no.some(r=>a+bw>r[0]&&a<r[2]&&b+bh>r[1]&&b<r[3]))continue;A[q()<.62?0:1]+=R(f1(a),f1(b),bw,bh,5)}}p.f(A[0]||'M0 0Z',mix(W0,c.wood,.2),{sh:2});p.f(A[1]||'M0 0Z',mix(W0,c.cream,.32),{sh:2})};
// what you see through the café windows. Origin bottom middle, w x h, k = size of things
function stInside(p,c,w,h,o={}){const L=o.lit,k=o.k||.6,bg=o.bg||(L?mix(c.wall,'#ffd98a',.55):mix(c.wall,c.wood,.4));p.f(R(-w/2-20,-h-20,w+40,h+40,0),bg,{sh:0,nr:1,x:[[stripes(-w/2-20,-h-20,w+40,h+40,34*k),mix(bg,c.cream,.13),1.2,.7]]});
  const sh=o.sh||[];for(const[x,y,ln,kind]of sh)p.at(x,y,k,()=>{p.f(R(0,0,ln/k,13,6),c.woodL,{sh:4});const N=Math.floor(ln/k/52),cs=[c.cream,c.pink,c.must,c.a,c.red];for(let i=0;i<N;i++){const X=30+i*(ln/k-60)/Math.max(1,N-1);if(kind==='jars')p.at(X,0,.95,()=>i%3===1?props.mug(p,cs[i%5],{plain:1}):props.jar(p,[ '#7a4529',c.pink,c.green][i%3],{lid:cs[(i+2)%5]}));else if(kind==='hang'){p.l(`M${X} 10v10`,c.wood,5);p.at(X,56,1,()=>props.mug(p,cs[(i+1)%5],{mark:i%5===3||i%5===0?c.cream:c.red}))}else p.at(X,0,1,()=>props.mug(p,cs[i%5],{plain:i%2}))}});
  if(o.back)o.back(p);if(o.bar!==0){const bh=o.bar||h*.2;p.at(o.bx||0,-bh+4+(o.by||0),o.bs||.62,()=>critter(p,'bear',{build:'dome',fur:'cream',apron:c.pink,mark:c.cream,arms:o.arms||'wave',eyes:o.eyes||'dot',wv:o.wv||0,shape:{}}));p.f(R(-w/2-20,-bh,w+40,bh+20,0),c.a,{sh:0,x:[[check(-w/2-20,-bh+18,w+40,bh,bh*.3),mix(c.a,c.cream,.75),1,.0]]});let d='';const t=bh*.34;for(let x=-w/2+6;x<w/2;x+=t*1.25)d+=R(x,-bh+bh*.32,t,t,3);p.f(d,c.cream,{sh:2});p.f(R(-w/2-20,-bh-4,w+40,bh*.2+4,4),c.woodL,{sh:4})}
  if(o.on)o.on(p);for(const[x,l,s]of o.lamps||[]){p.at(x,-h-4,s||k,()=>props.pendant(p,l/(s||k),c.a,{tulip:1}));stGlow(p,x,-h+l+34*(s||k),110*(s||k),90*(s||k),'#ffd98a',L?.5:.3)}
  if(o.front)o.front(p)}
// cream arched window with three columns and a bar, like the one inside
function stArch(p,c,w,h,r,o={}){const D=stArchD(w,h,r),b=o.b||14;stShade(p,stArchD(w+b*2+8,h+b+6,r+4)(0),.16);p.f(D(b),c.frame,{sh:7});stClip(p,D(0),v=>o.inside(v));const lw=o.lw||8;let d='';for(let i=1;i<3;i++)d+=`M${f1(-w/2+w*i/3)} ${f1(-h+(o.full?r*.1:r*.09))}V0`;if(o.cols!==0)p.l(d,c.frame,lw);p.l(`M${-w/2} ${f1(-h*(o.bar||.6))}H${w/2}`,c.frame,lw);if(o.glint!==0){const g=o.gx??-w*.42,y=-h*(o.gy||.36);p.l(`M${g} ${y+40}l30 -36M${g} ${y+62}l46 -56`,WH,5,{a:.5})}
  p.f(R(-w/2-b-12,4,w+b*2+24,o.sill||18,7),c.woodL,{sh:5})}
// things from the real café, seen through the street window: mugs on pegs, then what stands on the counter
function stWinWall(p,c){p.f(R(-236,-172,152,9,3),c.wood,{sh:2});[[-206,c.must],[-162,c.a],[-118,c.red]].forEach(([x,k])=>{p.l(`M${x} -167v6`,c.woodL,4);p.at(x-3,-137,.52,()=>props.mug(p,k,{mark:k===c.red?c.cream:c.red}))});
}
function stWinTop(p,c){p.at(201,-105,.78,()=>props.dome(p))}
// a little folded menu standing on a table. Origin bottom middle
// a stiff folded cover standing half open: the fold is at the back, both wings come toward us and rest on the table
function stTableMenu(p,c){const d=mix(c.wood,c.dark||'#4a2b2a',.62),LT=[-36,-76],LB=[-34,-6],HT=[9,-85],HB=[8,-19],RT=[34,-71],RB=[31,5],
  at=(A,B,C2,D)=>(u,v)=>{const x=(a,b,k)=>a+(b-a)*k;return[0,1].map(i=>f1(x(x(A[i],B[i],u),x(D[i],C2[i],u),v)))},L=at(LT,HT,HB,LB),Q=at(HT,RT,RB,HB);
  // shade on the cloth, inside the fold and along both feet
  p.f(P([-35,-8],[8,-20],[31,3],[35,7],[20,8],[2,-4],[-24,1]),mix(c.pink,c.wood,.6),{sh:0,a:.42,edge:2.2,nr:1,nl:1,tooth:0});
  const card=(q,cu,cv,u0,u1)=>P(q(u0+cu,.09),q(u1-cu,.09),q(u1,.09+cv),q(u1,.91-cv),q(u1-cu,.91),q(u0+cu,.91),q(u0,.91-cv),q(u0,.09+cv)),rows=(q,a,b,L)=>L.map(([v,k,m])=>`M${q(a+(b-a)*(k||0),v).join(' ')}L${q(a+(b-a)*(m||1),v).join(' ')}`).join('');
  p.f(P(LT,HT,HB,LB),mix(d,c.cream,.06),{sh:3});p.f(P([-38.6,-74.6],LT,LB,[-36.4,-4.8]),mix(d,c.cream,.3),{sh:0});p.f(card(L,.11,.07,.1,.88),c.cream,{sh:2});
  p.f(P(HT,RT,RB,HB),mix(d,'#2a1512',.3),{sh:3});p.f(P(RT,[37,-72.4],[33.8,3.2],RB),mix(d,c.cream,.3),{sh:0});p.f(card(Q,.13,.07,.12,.86),mix(c.cream,c.wood,.16),{sh:2});
  p.l(`M${HT.join(' ')}L${HB.join(' ')}`,mix(d,'#2a1512',.5),1.6);
  p.l(rows(L,.3,.68,[[.22]]),c.wood,2.8);p.l(rows(L,.2,.78,[[.37],[.47,0,.7],[.61],[.71,0,.62],[.82,.25,.75]]),mix(c.wood,c.cream,.25),1.7);
  p.l(rows(Q,.3,.7,[[.22]]),c.wood,2.4);p.l(rows(Q,.22,.76,[[.37],[.47,0,.75],[.61],[.71,0,.7]]),mix(c.wood,c.cream,.2),1.5)}
// the café door: arched wood, gingham curtain, paw and hearts. Origin bottom middle
function stDoor(p,c,w,h,o={}){const r=w*.44,D=stArchD(w,h,r),W0=mix(c.wood,c.woodL,.1),L=o.lit,dk0=mix(c.wood,c.dark||'#5b3222',.55),in0=L?mix('#ffd98a',c.wall,.2):mix(c.wall,c.wood,.62),u=w/200,y1=-h+r+4*u;stShade(p,D(22*u),.16);p.f(D(16*u),mix(c.wood,c.dark||'#5b3222',.35),{sh:6});p.f(D(0),W0,{sh:9});p.d(D(8*u),2.4,c.wood);
  // fan light
  const F=`M${-w/2+16*u} ${y1-12*u}C${-w/2+18*u} ${y1-r*1.02} ${w/2-18*u} ${y1-r*1.02} ${w/2-16*u} ${y1-12*u}Z`;p.f(F,L?in0:dk0,{sh:0});p.f(stPaw(0,y1-r*.36,u*1.0),L?c.wood:c.cream,{sh:0});if(!o.plainfan)p.f(heart(-46*u,y1-r*.27,u*.85)+heart(46*u,y1-r*.27,u*.85),L?c.red:c.pink,{sh:0});p.f(R(-w/2,y1-6*u,w,12*u,3),mix(c.wood,c.dark||'#5b3222',.35),{sh:2});
  // glass and curtain
  const gw=w*.68,gt=y1+26*u,gh=h*.4,G=R(-gw/2,gt,gw,gh,7*u);p.f(R(-gw/2-8*u,gt-8*u,gw+16*u,gh+16*u,10*u),c.frame,{sh:4});stClip(p,G,v=>{v.f(R(-gw,gt-10,gw*2,gh+20,0),in0,{sh:0,nr:1});if(o.peek)o.peek(v,gw,gt,gh);const k=c.pink,q=[[check(-gw,gt-10,gw*2,gh+20,11*u),c.cream,.8,.8]];
    v.f(`M${-gw*.56} ${gt-6}H${gw*.18}Q${gw*.14} ${gt+gh*.42} ${-gw*.27} ${gt+gh*.6}Q${-gw*.12} ${gt+gh*.84} ${-gw*.16} ${gt+gh+8}H${-gw*.56}Z`,k,{sh:9,x:q});v.l(`M${-gw*.6} ${gt+5*u}H${gw*.6}`,c.woodL,6*u);v.l(`M${-gw*.55} ${gt+gh*.61}Q${-gw*.4} ${gt+gh*.66} ${-gw*.25} ${gt+gh*.6}`,c.red,8*u);v.f(C([[-gw*.27,gt+gh*.6],[-gw*.14,gt+gh*.52],[-gw*.12,gt+gh*.68]],true,.5)+C([[-gw*.27,gt+gh*.6],[-gw*.38,gt+gh*.5],[-gw*.4,gt+gh*.64]],true,.5),c.red,{sh:2})});
  p.l(`M${gw*.2} ${gt+gh*.9}l${gw*.2} ${-gh*.2}`,WH,5*u,{a:.4});
  // hanging heart plaque
  if(!o.nosign)p.at(gw*.2,gt+gh*.5,u,()=>{p.l('M-22 -14L0 -40L22 -14',c.cream,2.6);p.f(E(0,-41,4.6),c.must,{sh:0});p.f(R(-34,-16,68,36,9),c.cream,{sh:4});p.f(heart(0,3,1),c.red,{sh:0})});
  // lower panel, handle, step
  const pt=gt+gh+24*u,ph=-20*u-pt;const pk=o.woodp?mix(c.wood,c.woodL,.42):c.a;p.f(R(-gw/2-4*u,pt,gw+8*u,ph,7*u),pk,{sh:5});const fy=pt+ph/2;
  if(o.woodp){const g1=mix(c.wood,c.dark||'#5b3222',.12);for(const[a,b,e]of[[.2,-.4,.3],[.36,-.42,-.22],[.36,.24,.42],[.52,-.42,-.27],[.54,.28,.41],[.68,-.4,-.2],[.68,.22,.42],[.83,-.3,.4]]){const y=pt+ph*a;p.l(`M${f1(gw*b)} ${f1(y)}Q${f1(gw*(b+e)/2)} ${f1(y+(a<.5?-3:3)*u)} ${f1(gw*e)} ${f1(y)}`,g1,2.2*u,{a:.55})}}
  p.d(R(-gw/2+4*u,pt+8*u,gw-8*u,ph-16*u,5*u),2.4,pk);p.f(E(-28*u,fy+6*u,14*u,7*u)+E(28*u,fy+6*u,14*u,7*u),mix(c.green,c.cream,.25),{sh:2});petals(p,0,fy,20*u,5,c.pink,c.must);
  p.f(E(w*.415,-h*.36,8.5*u),c.must,{sh:3});p.f(R(-w/2-26*u,-8*u,w+52*u,20*u,6*u),mix(c.woodL,'#cdbda6',.45),{sh:4})}
const stMat=(p,c,x,y,w,h,plain)=>{p.at(x,y,1,()=>{stShade(p,P([-w*.5,h*.1],[w*.5,h*.1],[w*.57,h+6],[-w*.57,h+6]),.18);p.f(P([-w*.46,0],[w*.46,0],[w*.55,h],[-w*.55,h]),mix(c.wood,c.panel,.4),{sh:4});p.d(P([-w*.42,h*.14],[w*.42,h*.14],[w*.49,h*.86],[-w*.49,h*.86]),2.4,c.wood);if(plain)return;p.at(-w*.16,h*.5,[h/54,h/80],()=>p.f(stPaw(0,0,1),c.cream,{sh:0}));p.at(w*.16,h*.5,[h/54,h/80],()=>p.f(stPaw(0,0,1),c.cream,{sh:0}))})};
// teal tulip lamp on a wall bracket, light at y+40
const stSconce=(p,c,x,y,s,d=1,on=.25)=>p.at(x,y,s,()=>{p.l(`M${-d*26} 6C${-d*26} -26 0 -26 0 -2`,stIron,6);p.f(E(-d*26,10,7,12),stIron,{sh:2});p.at(0,2,.72,()=>props.pendant(p,0,c.a,{tulip:1}));if(on)stGlow(p,0,38,90,80,'#ffd98a',on)});
// upstairs window with shutters and a flower box. Origin bottom middle
function stWin(p,c,w,h,o={}){const f=o.f||c.frame,g=o.lit?mix('#ffd98a',c.wall,.12):o.g||stGl(c);if(o.shut)for(const s of[-1,1]){const x=s<0?-w/2-8-w*.42:w/2+8;p.f(R(x,-h-3,w*.42,h+6,3),o.shut,{sh:4});let d='';for(let i=1;i<7;i++)d+=`M${f1(x+w*.08)} ${f1(-h+h*i/7)}h${f1(w*.26)}`;p.d(d,2.2,o.shut)}
  const D=o.arch?stArchD(w,h,w*.4):m=>R(-w/2-m,-h-m,w+2*m,h+2*m,m?5:2);p.f(D(6),f,{sh:4});p.f(D(0),g,{sh:0,x:o.cur?[[`M${-w/2} ${-h}H${-w*.1}Q${-w*.16} ${-h*.45} ${-w*.3} 0H${-w/2}ZM${w/2} ${-h}H${w*.1}Q${w*.16} ${-h*.45} ${w*.3} 0H${w/2}Z`,o.cur,1.2,.95]]:[[P([w*.05,-h],[w*.32,-h],[-w*.2,0],[-w*.47,0]),mix(g,WH,.6),2,.4]]});p.l(`M0 ${-h+(o.arch?2:0)}V0M${-w/2} ${-h*.5}H${w/2}`,f,w>50?4.6:3.2);p.f(R(-w/2-11,3,w+22,9,3),c.woodL,{sh:3});if(o.box)p.at(0,10,1,()=>stBox(p,c,w+18,o.seed||4,o.box,o.bs||1))}
const stRoof=(p,x,y,w,h,k,o={})=>{const i=o.in??w*.04;p.f(P([x-14,y+6],[x+i,y-h],[x+w-i,y-h],[x+w+14,y+6]),k,{sh:7});let d='';for(let r=0;r<h/24-.6;r++){const Y=y-h+18+r*24,n=Math.floor(w/46);for(let j=0;j<n;j++)if((j*7+r*5)%3)d+=`M${f1(x+20+(j+(r%2)*.5)*(w-30)/n)} ${f1(Y)}q9 9 18 0`}p.d(d,2.4,k);p.f(R(x-17,y,w+34,13,4),o.eave||mix(k,'#5b3222',.35),{sh:3})};
// a neighbour's shop, flat. Origin bottom left. gh = ground floor, uh = upstairs
function stShop(p,c,o){const w=o.w,gh=o.gh||320,uh=o.uh||0,L=o.lit,col=o.col,trim=o.trim||c.wood,cr=c.frame;p.f(R(0,-gh-uh,w,gh+uh,2),col,{sh:0,nr:1,x:o.str?[[stripes(0,-gh-uh,w,uh,14),mix(col,c.cream,.3),1.2,.5]]:[]});if(o.brick)stBricks(p,c,6,-gh-uh+10,w-12,uh-20,o.brick,o.seed||3,[],col);
  if(uh){const n=o.n||2,ww=o.ww||62,wh=o.wh||88;if(o.holes)for(let i=0;i<n;i++)if((o.dark||[]).indexOf(i)<0)o.holes.push(R(o.ox+w*(i+.5)/n-ww/2,-gh-(o.wy||uh*.28)-wh,ww,wh,3));for(let i=0;i<n;i++)p.at(w*(i+.5)/n,-gh-(o.wy||uh*.28),1,()=>stWin(p,c,ww,wh,{shut:o.shut,box:o.box,seed:i*7+(o.seed||3),cur:o.cur,arch:o.archw,lit:L&&(o.dark||[]).indexOf(i)<0}));if(o.roof)stRoof(p,0,-gh-uh,w,o.rh||70,o.roof,{});else p.f(R(-6,-gh-uh-10,w+12,18,4),mix(col,c.cream,.45),{sh:4})}
  // shop window
  const dw=o.dw??98,door=o.door===undefined?'r':o.door,gx0=door==='l'?dw+34:18,gx1=door==='r'?w-dw-34:w-18,gw=gx1-gx0,G=R(gx0,-222,gw,150,5);if(o.holes){o.holes.push(R(o.ox+gx0-4,-208,gw+8,136,5));if(door)o.holes.push(R(o.ox+(door==='l'?dw/2+16:w-dw/2-16)-dw/2+23,-184,dw-46,78,16))}stPanel(p,{...c,panel:o.base||trim},0,-58,w,58,Math.max(2,Math.round(w/90)));p.f(R(gx0-9,-231,gw+18,168,8),o.frame||cr,{sh:5});stClip(p,G,v=>{v.f(R(gx0-10,-240,gw+20,180,0),L?mix('#ffdf9a',c.cream,.25):o.in||mix(c.wood,col,.45),{sh:0,nr:1});v.at((gx0+gx1)/2,-72,1,()=>o.goods&&o.goods(v,gw,150));});p.l(`M${gx0+10} -96l22 -28M${gx0+10} -116l12 -15`,WH,4,{a:.5});if(gw>210)p.l(`M${(gx0+gx1)/2} -222V-72`,o.frame||cr,5);p.f(R(gx0-15,-66,gw+30,12,5),c.woodL,{sh:3});
  if(door){const dx=door==='l'?dw/2+16:w-dw/2-16,k=o.doorC||c.wood;p.at(dx,0,1,()=>{const D=stArchD(dw-14,212,26);p.f(D(8),o.frame||cr,{sh:4});p.f(D(0),k,{sh:6});const q=stArchD(dw-46,82,16);p.at(0,-106,1,()=>{p.f(q(0),L?'#ffdf9a':stGl(c),{sh:0});p.l(q(0),mix(k,c.cream,.3),4);if(o.tag)o.tag()});p.d(R(-dw/2+22,-88,dw-44,62,4),2.4,k);p.f(E(dw/2-16,-98,4.6),c.must,{sh:2});p.f(R(-dw/2,-6,dw,12,4),mix(c.woodL,'#cdbda6',.45),{sh:3})})}
  // awning and sign band
  const A=o.awn||[c.red,c.cream];stAwn(p,c,-4,-gh+54,w+8,48,o.k||Math.round(w/38)|1,A[0],A[1]);if(!o.bare){p.f(R(-5,-gh-6,w+10,62,5),o.band||trim,{sh:5});p.d(R(4,-gh+2,w-8,46,4),2.4,o.band||trim)}if(o.word)stWord(p,o.word,w/2,-gh+41,32,{col:o.ink||c.cream,dk:mix(o.band||trim,'#4a2b2a',.5),lw:19});if(o.sign)p.at(w/2,-gh+26,1,o.sign)}
// ---------- goods for the neighbours
const stTier=(p,c,w,y)=>p.f(R(-w/2-10,y,w+20,8,2),c.woodL,{sh:2});
const stGoods={
 bakery:(o={})=>(p,w)=>{const c=HC;stTier(p,c,w,-74);const n=Math.max(2,Math.floor(w/54));for(let i=0;i<n;i++)p.at(-w/2+w*(i+.5)/n,-74,.62,()=>[()=>props.shortcake(p),()=>props.croissant(p),()=>props.creamBun(p)][i%3]());p.f(R(-w/2-9,-7,w+18,12,0),c.woodL,{sh:0});if(o.keeper)p.at(o.kx||0,0,.6,()=>critter(p,'bear',{build:'dome',fur:'bear',apron:c.a,chef:1,arms:'rest',eyes:'happy',shape:{bw:1.05}}));for(let i=0;i<n+1;i++)p.at(-w/2+w*(i+.5)/(n+1),-6,.74,()=>[()=>props.bun(p),()=>props.croissant(p,'#d68c44'),()=>props.shortcake(p,{plain:1,ice:c.pink})][i%3]())},
 books:(o={})=>(p,w)=>{const c=HC,K=[c.red,c.a,c.must,c.pink,c.cream,c.green,'#8f7fb0'];p.at(-w/2+4,-76,.82,()=>props.books(p,w/.82-8,o.s||5,K,58));stTier(p,c,w,-76);if(o.keeper)p.at(o.kx||0,6,.58,()=>critter(p,'owl',{build:'dome',arms:'book',eyes:'dot',scarf:c.must,thing:c.a,shape:{bh:.93}}));const g=o.keeper?.55:1;p.at(-w/2+4,0,.8,()=>props.books(p,w*.36/.8,9,K,56));p.at(w/2-w*.36,0,.8,()=>props.books(p,w*.34/.8,12,K,56))},
 flowers:(o={})=>(p,w)=>{const c=HC,L=['roses','daffodils','cyclamen','violet','tulips','daisies'];stTier(p,c,w,-70);const n=Math.max(2,Math.floor(w/48));for(let i=0;i<n;i++)p.at(-w/2+w*(i+.5)/n,-70,.46,()=>props[L[(i+2)%6]](p));for(let i=0;i<n;i++)p.at(-w/2+w*(i+.5)/n,0,.5,()=>props[L[i%6]](p))},
 tea:(o={})=>(p,w)=>{const c=HC;stTier(p,c,w,-74);const n=Math.max(2,Math.floor(w/52));for(let i=0;i<n;i++)p.at(-w/2+w*(i+.5)/n,-74,.52,()=>i%2?props.teaCup(p):props.teaKettle(p,[c.a,c.red,c.must][i%3]));for(let i=0;i<n;i++)p.at(-w/2+w*(i+.5)/n,0,.56,()=>i%2?props.teaKettle(p,[c.pink,c.a][i%2]):props.jar(p,c.green,{lid:c.must}))},
 toys:(o={})=>(p,w)=>{const c=HC;stTier(p,c,w,-74);p.at(-w*.24,-74,.25,()=>critter(p,'bear',{build:'sitter',arms:'rest',eyes:'dot',shape:{},fur:'honey',bow:c.red}));p.at(w*.22,-74,.25,()=>critter(p,'bunny',{build:'sitter',arms:'rest',eyes:'dot',shape:{},bow:c.a}));for(let i=0;i<4;i++)p.f(E(-w*.36+i*w*.24,-15,15),[c.red,c.must,c.a,c.pink][i],{sh:3,x:[[R(-w*.36+i*w*.24-20,-20,40,8,0),c.cream,1]]})}
};
// ---------- street furniture
const stStone=c=>mix(c.floor,'#e9dcc4',.5);
// pavement slabs from y0 (at the wall) to y1. o.to lets the same slabs run on further than that
function stPave(p,c,y0,y1,col,o={}){const end=o.to||y1,k=col||mix(c.floor,c.cream,.52);p.f(R(-20,y0,1640,end-y0+4,0),k,{sh:0,nr:1});const vx=o.vx??800,vy=o.vy??y0-420;let y=y0,h=o.h||26,r=0,d='',T='',U='';while(y<end){const Y=Math.min(end,y+h),sw=(o.w||150),f=(Y0,i)=>vx+(i*sw+(r%2)*sw/2-1400)*(Y0-vy)/(y1-vy);for(let i=-3;i<24;i++){const a=f(y,i),b=f(Y,i);if(b<-60||a>1660)continue;d+=`M${f1(a)} ${f1(y)}L${f1(b)} ${f1(Y)}`;const z=(i*13+r*7)%9;if(z===0||z===4){const q=P([f1(a),f1(y)],[f1(f(y,i+1)),f1(y)],[f1(f(Y,i+1)),f1(Y)],[f1(b),f1(Y)]);z?T+=q:U+=q}}d+=`M-20 ${f1(Y)}H1620`;y=Y;h*=1.3;r++}
  p.f(T||'M0 0Z',mix(k,c.cream,.4),{sh:0,a:.8});p.f(U||'M0 0Z',mix(k,c.wood,.09),{sh:0,a:.9});p.l(d,mix(k,c.wood,.26),2.4,{a:.6})}
// rounded cobbles; rows grow toward the viewer. D(y) = [left,right] limits
function stCobble(p,c,y0,y1,o={}){const k=o.col||mix(c.woodL,'#c3a98c',.5),q=mulberry(o.seed||5),lim=o.lim||(()=>[-20,1620]);p.f(o.path||R(-20,y0,1640,y1-y0+20,0),mix(k,c.wood,.2),{sh:0,nr:1});let A=['','',''],y=y0,h=o.h||9,g=o.g||1.13,r=0;while(y<y1){const w=h*2.2,[a,b]=lim(y+h/2);let x=a-(r%2)*w*.5-q()*w*.3;while(x<b){const ww=w*(.8+q()*.45);const l=Math.max(a,x),e=Math.min(b,x+ww-h*.16);if(e-l>h*.5)A[q()<.62?0:q()<.55?1:2]+=R(f1(l),f1(y+h*.07),f1(e-l),f1(h*.84),f1(h*.36));x+=ww}y+=h;h*=g;r++}
  p.f(A[0],k,{sh:o.sh??2});p.f(A[1]||'M0 0Z',mix(k,c.cream,.32),{sh:o.sh??2});p.f(A[2]||'M0 0Z',mix(k,c.wood,.1),{sh:o.sh??2})}
const stPetals=(p,seed,x,y,w,h,n,k,r=6)=>{const q=mulberry(seed);let d='';for(let i=0;i<n;i++){const a=q()*6.28,X=x+q()*w,Y=y+q()*h,z=r*(.7+q()*.6),e=(u,v)=>`${f1(X+Math.cos(a)*u-Math.sin(a)*v)} ${f1(Y+(Math.sin(a)*u+Math.cos(a)*v)*.75)}`;d+=`M${e(-z,0)}Q${e(0,-z*.95)} ${e(z,0)}Q${e(0,z*.95)} ${e(-z,0)}Z`}p.f(d,k,{sh:0,nr:1,edge:.5})};
// blossom crown: blobs = [x,y,r]
function stCrown(p,c,blobs,seed,o={}){const q=mulberry(seed),K=o.k||[mix(c.pink,c.red,.16),mix(c.pink,WH,.3),mix(c.pink,WH,.58)];K.forEach((k,j)=>{let d='';for(const[x,y,r]of blobs){const n=j?6:8,z=j?r*(1-j*.2):r;for(let i=0;i<n;i++){const a=q()*6.28,u=Math.sqrt(q())*z*(j?.75:.62);d+=E(x-j*r*.09+Math.cos(a)*u,y-j*r*.16+Math.sin(a)*u*.8,r*(j===2?.27:.4)*(.8+q()*.4),r*(j===2?.21:.33)*(.8+q()*.4))}}p.f(d,k,{sh:6})});if(o.fl!==0)for(const[x,y,r]of blobs)for(let i=0;i<(o.fl||2);i++){const a=q()*6.28,u=r*.55*Math.sqrt(q());petals(p,x+Math.cos(a)*u,y+Math.sin(a)*u,o.fr||15,5,'#fff3e6',c.red,{m:.2,rot:q()*70})}}
const stPost=(p,c,x,y,s,o={})=>p.at(x,y,s,()=>{stSh(p,c,4,1,34,7);p.f(P([-17,0],[17,0],[10,-26],[-10,-26]),stIron,{sh:3});p.l('M0 -20V-300',stIron,11);p.f(R(-12,-70,24,9,4)+R(-11,-262,22,8,4),stIron,{sh:2});p.f(P([-17,-304],[17,-304],[26,-362],[-26,-362]),o.on?'#ffe08e':'#fff0c4',{sh:0});p.l('M-17 -304L-26 -362M17 -304L26 -362M0 -304V-362',stIron,5);p.f(P([-34,-360],[34,-360],[14,-386],[-14,-386]),c.a,{sh:4});p.f(E(0,-392,6),stIron,{sh:1});p.f(R(-20,-308,40,8,3),stIron,{sh:1});if(o.basket)for(const e of o.basket===1?[1]:[-1,1]){p.l(`M0 -250Q${e*34} -262 ${e*46} -236`,stIron,5);p.l(`M${e*46} -238v18`,stIron,3);p.at(e*46,-196,1,()=>{stBush(p,7+e,0,-12,62,40,c.green,[c.pink,c.red,c.cream],12,7);p.f('M-25 -6H25Q20 20 0 20T-25 -6Z',c.wood,{sh:3})})}if(o.on)stGlow(p,0,-332,150,140,'#ffca70',.55)});
const stPipe=(p,x,y0,y1,k)=>{p.l(`M${x} ${y0}V${y1-16}q0 14 16 14`,k,15);p.l(`M${x-3} ${y0}V${y1-22}`,mix(k,WH,.4),3,{a:.7});let d='';for(let y=y0+80;y<y1-40;y+=190)d+=R(x-12,y,24,9,3);p.f(d,mix(k,'#4a2b2a',.25),{sh:2})};
const stBird=(p,x,y,s,k,o={})=>p.at(x,y,o.flip?[-s,s]:s,()=>{p.l('M-3 -4v5M5 -4v5','#d98a3c',2.6);p.f(C([[-24,-20],[-14,-14],[-4,-26],[10,-32],[19,-24],[18,-10],[6,-2],[-8,-4]],true,.9),k,{sh:4});p.f(C([[-10,-12],[0,-18],[8,-12],[0,-6]],true,.8),mix(k,'#7a4030',.2),{sh:0});p.f(P([18,-25],[28,-21],[18,-18]),'#e08a38',{sh:0});p.f(E(12,-24,2.4),PEN,{sh:0,edge:.4})});
const stTable=(p,c,x,y,s,w,h,on,o={})=>p.at(x,y,s,()=>{stSh(p,c,0,3,w*.45,14);props.table(p,w,h,T(c),o.cloth?{cloth:o.cloth,check:o.check}:{});p.at(0,-h,1,on||(()=>{}))});
const stChair=(p,c,x,y,s,i=3,flip)=>p.at(x,y,flip?[-s,s]:s,()=>{stSh(p,c,0,1,58,10);CHAIRS[i][1](p,c)});
// someone sitting on a café chair: chair back behind, animal on the seat
const stSeat=(p,c,x,y,s,kind,o={},i=3)=>{stChair(p,c,x,y,s*1.06,i);p.at(x,y-62*s,s*.9,()=>critter(p,kind,{build:'dome',sit:1,arms:'hold',eyes:'dot',shape:{},...stKind[kind],...(o.top?{knit:1}:{}),...o}))};
const stBench=(p,c,x,y,s,w=230)=>p.at(x,y,s,()=>{stSh(p,c,0,4,w*.56,15);p.f(R(-w/2+10,-60,13,62,4)+R(w/2-23,-60,13,62,4),stIron,{sh:3});for(const[yy,h]of[[-150,20],[-122,20]])p.f(R(-w/2,yy,w,h,6),c.a,{sh:4});p.f(R(-w/2+14,-152,10,96,4)+R(w/2-24,-152,10,96,4),stIron,{sh:2});p.f(R(-w/2-6,-74,w+12,18,7),mix(c.a,c.cream,.15),{sh:4});p.d(`M${-w/2+14} -112H${w/2-14}M${-w/2+14} -140H${w/2-14}`,2.2,c.a)});
const stBike=(p,c,x,y,s,flip)=>p.at(x,y,flip?[-s,s]:s,()=>{stSh(p,c,0,3,96,9);p.l(E(-54,-38,36)+E(58,-38,36),stIron,6);p.l(E(-54,-38,28)+E(58,-38,28),'#f3e4c8',2,{a:.8});let d='';for(const a of[-54,58])for(let i=0;i<4;i++){const t=i*.785;d+=`M${f1(a-Math.cos(t)*28)} ${f1(-38-Math.sin(t)*28)}L${f1(a+Math.cos(t)*28)} ${f1(-38+Math.sin(t)*28)}`}p.l(d,'#cbb79a',1.8);const k=c.a;p.l('M-54 -38L-20 -92H36L58 -38M-54 -38H4L36 -92M4 -38L-24 -102M36 -92l-7 -26h22',k,8);p.f(C([[-46,-106],[-24,-112],[-6,-105],[-24,-98]],true,.8),c.wood,{sh:2});p.f(E(4,-38,8),stIron,{sh:0});p.at(66,-88,1,()=>{stBush(p,4,0,-34,54,34,c.green,[c.pink,c.red,c.must],10,7);p.f('M-26 -28H26L20 4H-20Z',BIS,{sh:4});p.l('M-24 -18H24M-22 -7H22',mix(BIS,WH,.5),2.4)})});
const stBunting=(p,c,x1,y1,x2,y2,sag,n,s=1)=>{const q=t=>[x1+(x2-x1)*t,y1+(y2-y1)*t+4*sag*t*(1-t)];p.l(`M${x1} ${y1}Q${(x1+x2)/2} ${(y1+y2)/2+sag*2} ${x2} ${y2}`,c.wood,2.8*s);const K=[c.red,c.cream,c.a,c.must,c.pink],D=['','','','',''];for(let i=0;i<n;i++){const[a,b]=q((i+.5)/n);D[i%5]+=P([f1(a-14*s),f1(b)],[f1(a+14*s),f1(b)],[f1(a),f1(b+28*s)])}D.forEach((d,i)=>d&&p.f(d,K[i],{sh:3}))};
const stSky=(p,top,low,h=620)=>p.f(R(-20,-20,1640,h+40,0),top,{sh:0,nr:1,x:[[R(-60,h*.45,1720,h,0),low,70,.9]]});

// flat café side wall with the same heights as the corner. Origin bottom left; L = lit
function stCafeWall(p,c,w,o={}){const gh=340,uh=o.uh||186;p.f(R(0,-gh-uh,w,gh+uh,2),c.wall,{sh:0,nr:1});stBricks(p,c,8,-gh-uh+10,w-16,uh-16,o.br||16,o.seed||4,(o.up||[]).map(x=>[x-90,-600,x+90,-300]));for(const x of o.up||[])p.at(x,-gh-50,1,()=>stWin(p,c,70,100,{arch:1,cur:mix(c.pink,c.cream,.2),shut:c.a,box:[c.pink,c.red,c.cream],seed:x}));stPanel(p,c,0,-64,w,64,Math.round(w/64));(o.win||[]).forEach(([x,ww,fn])=>p.at(x,-70,1,()=>stArch(p,c,ww,196,54,{b:11,lw:6,sill:14,bar:.72,full:1,inside:q=>stInside(q,c,ww,196,fn)})));
  p.f(R(-8,-gh-8,w+16,80,4),c.a,{sh:6});p.d(R(6,-gh+2,w-12,60,4),2.8,c.a);for(const[x,k]of o.sign||[])k==='mug'?p.at(x-4,-gh+52,.94,()=>props.mug(p,c.pink,{mark:c.cream})):k==='heart'?p.f(heart(x,-gh+33,1),c.pink,{sh:2}):k==='paw'?p.f(stPaw(x,-gh+33,.8),c.cream,{sh:0}):stWord(p,k,x,-gh+53,40,{dk:mix(c.a,'#4a2b2a',.55),gap:24});stAwn(p,c,-6,-gh+72,w+12,46,Math.round(w/40)|1,c.a,c.cream,{k:1});const rk=mix(c.a,c.dark||'#5b3222',.12),rh=o.rh||74,Y=-gh-uh,A=o.hip<0?92:0,B=o.hip>0?92:0;p.f(P([-14,Y+6],[A,Y-rh],[w-B,Y-rh],[w+14,Y+6]),rk,{sh:7});let d='';for(let r=0;r<3;r++)for(let j=0;j<w/50;j++)if((j*7+r*5)%3){const X=24+(j+(r%2)*.5)*50;if(X>A*(1-r*.36)+10&&X<w-B*(1-r*.36)-30)d+=`M${X} ${Y-rh+16+r*23}q9 9 18 0`}p.d(d,2.4,rk);p.f(R(-17,Y,w+34,13,4),mix(rk,'#5b3222',.35),{sh:3})}
// the café as a whole little house. Origin bottom middle, 620 wide, about 690 tall
function stHouse(p,c,o={}){const L=o.lit,W2=310,rk=mix(c.a,c.dark||'#5b3222',.12);
  p.f(R(170,-690,54,110,4),mix(c.wood,c.panel,.5),{sh:5});p.f(R(162,-698,70,18,4),c.woodL,{sh:3});stRoof(p,-W2,-530,620,126,rk,{in:34});
  p.f(R(-W2,-520,620,520,3),c.wall,{sh:0,nr:1});stBricks(p,c,-W2+8,-512,604,120,16,o.seed||9,[[-270,-600,-80,-380],[-95,-600,95,-380],[80,-600,270,-380]]);p.f(R(-W2-14,-532,648,16,5),c.woodL,{sh:4});
  for(const x of[-190,190])p.at(x,-412,1,()=>stWin(p,c,74,84,{arch:1,lit:L,cur:mix(c.pink,c.cream,.2),shut:c.a,box:[c.pink,c.red,c.cream],seed:x+400}));
  // dormer with a balcony of flowers
  p.f(P([-88,-392],[-88,-560],[0,-640],[88,-560],[88,-392]),mix(c.wall,c.cream,.18),{sh:5});p.l('M-108 -548L0 -648L108 -548',mix(rk,c.dark||'#5b3222',.25),24);p.d('M-92 -556L0 -640L92 -556',2.4,rk);p.f(heart(0,-590,1.1),c.red,{sh:2});p.at(0,-412,1,()=>stWin(p,c,92,130,{arch:1,lit:L,cur:c.pink}));{let d='';for(let x=-84;x<=84;x+=18)d+=`M${x} -444V-398`;p.l(d,stIron,4.4);p.l('M-94 -446H94',stIron,6);p.f(R(-98,-402,196,13,4),c.wood,{sh:3});p.at(0,-404,1,()=>stBush(p,8,0,-14,190,46,c.green,[c.red,c.pink,c.cream],24,9))}
  stPanel(p,c,-W2,-66,620,66,10);for(const s of[-1,1])p.at(s*190,-72,1,()=>stArch(p,c,196,196,54,{b:12,lw:6,sill:15,bar:.72,full:1,gy:.3,gx:-84,glint:s<0?1:0,inside:q=>stInside(q,c,196,196,s<0?{lit:L,k:.52,bar:40,bs:.54,bx:2,eyes:o.eyes,sh:[[-92,-124,62,'jars'],[34,-124,62,'mugs']],lamps:[[-62,50,.46],[62,50,.46]],on:v=>{v.at(-66,-38,.4,()=>props.dome(v));v.at(70,-38,.44,()=>props.pudding(v))}}:{lit:L,k:.52,bar:0,sh:[[-94,-120,188,'hang']],lamps:[[0,46,.46]],front:o.guests||(v=>{v.at(-64,24,.54,()=>critter(v,'cat',{build:'dome',sit:1,bow:c.red,arms:'rest',eyes:'happy',shape:{}}));v.at(64,24,.54,()=>critter(v,'badger',{build:'dome',sit:1,top:c.red,knit:1,arms:'hold',eyes:'dot',thing:c.a,shape:{}}));v.at(0,34,.54,()=>{props.table(v,170,82,T(c),{cloth:c.cream,check:c.pink});v.at(0,-78,.62,()=>props.shortcake(v))})})})}));
  p.at(0,-1,1,()=>stDoor(p,c,122,262,{lit:L}));
  p.f(R(-W2-8,-382,636,78,5),c.a,{sh:6});p.d(R(-W2+4,-372,612,58,5),2.8,c.a);stWord(p,'CAFÉ',0,-319,46,{lw:21,gap:32,dk:mix(c.a,'#4a2b2a',.55)});for(const s of[-1,1]){p.at(s*176-4,-322,.96,()=>props.mug(p,s<0?c.pink:c.must,{mark:s<0?c.cream:c.red}));p.f(heart(s*232,-342,1),c.pink,{sh:2});p.f(stPaw(s*276,-342,.72),c.cream,{sh:0})}
  for(const s of[-1,1])stAwn(p,c,s*197-117,-304,234,46,7,c.a,c.cream,{k:.96});for(const s of[-1,1])stSconce(p,c,s*80-0,-232,.5,s,L?.6:.2)}
const stUmb=(p,c,x,y,s,h,w,a,b)=>p.at(x,y,s,()=>{p.l(`M0 0V${-h}`,c.wood,9);const n=6;for(let i=0;i<n;i++){const l=-w/2+w*i/n,r=l+w/n;p.f(`M0 ${-h-w*.3}Q${l*.86} ${-h-w*.24} ${f1(l)} ${-h}q${w/n/2} ${w*.07} ${f1(w/n)} 0Q${r*.86} ${-h-w*.24} 0 ${-h-w*.3}Z`,i%2?b:a,{sh:4})}p.f(E(0,-h-w*.3-4,6),c.wood,{sh:1})});
const stCrate=(p,c,x,y,s,k,k2)=>p.at(x,y,s,()=>{for(const[n,b,z]of[[4,-46,.14],[5,-36,0]]){let d='',e='',h='';for(let i=0;i<n;i++){const a=(i-(n-1)/2)*20;d+=E(a,b,12.5,12);e+=`M${a} ${b-9}q1 -5 5 -7`;h+=E(a-4,b-4,2.6,2)}p.f(d,mix(k,c.wood,z),{sh:3});p.f(h,mix(k,WH,.6),{sh:0,edge:.5});p.l(e,k2||c.green,3)}p.f(P([-58,-32],[58,-32],[52,0],[-52,0]),mix(c.woodL,c.wood,.28),{sh:4});p.d('M-54 -21H54M-52 -10H52',2.2,c.wood)});
const stWheel=(p,c,x,y,r)=>{p.l(E(x,y,r),c.wood,8);let d='';for(let i=0;i<4;i++){const t=i*.785+.3;d+=`M${f1(x-Math.cos(t)*r)} ${f1(y-Math.sin(t)*r)}L${f1(x+Math.cos(t)*r)} ${f1(y+Math.sin(t)*r)}`}p.l(d,c.wood,5);p.f(E(x,y,r*.24),c.must,{sh:2})};
// layer in evening light: fn paints, amb is the shade color, lights(L) adds light, holes stay fully bright
function stNight(p,fn,amb,lights,holes=[]){const mk=()=>{const v=new Painter(p.cv.width/p.S+.001,p.cv.height/p.S+.001,p.S,p.st);v.M=p.M;return v},v=mk(),L=mk();fn(v);L.M=new DOMMatrix().scale(p.S);const w=p.cv.width/p.S,h=p.cv.height/p.S;L.f(R(-20,-20,w+40,h+40,0),amb,{sh:0,nr:1,tooth:0});L.M=p.M;if(lights)lights(L);if(holes.length)L.f(holes.join(''),'#ffffff',{sh:0,tooth:0,nr:1});L.g.globalCompositeOperation='destination-in';L.g.drawImage(v.cv,0,0);v.g.globalCompositeOperation='multiply';v.g.drawImage(L.cv,0,0);p.g.drawImage(v.cv,0,0)}
const stLan=(p,x,y,s,k)=>{p.at(x,y,s,()=>{p.l('M0 -6v10',stIron,2.6);p.f(E(0,30,27,26),k,{sh:0,x:[[E(0,32,16,17),'#fff1b8',7,.9]]});p.l('M-22 17q22 9 44 0M-26 30q26 10 52 0M-22 43q22 9 44 0',mix(k,HC.red,.35),2,{a:.7});p.f(R(-11,1,22,7,2.5)+R(-11,53,22,7,2.5),stIron,{sh:0});p.l('M0 60v14',HC.must,4)});stGlow(p,x,y+30*s,86*s,84*s,'#ffbe62',.62)};
const stString=(p,x1,y1,x2,y2,sag,n,s,ph=0)=>{const K=[HC.red,'#f3a552',HC.pink,'#f7c868'];p.l(`M${x1} ${y1}Q${(x1+x2)/2} ${(y1+y2)/2+sag*2} ${x2} ${y2}`,stIron,2.6);for(let i=0;i<n;i++){const t=(i+.5)/n;stLan(p,x1+(x2-x1)*t,y1+(y2-y1)*t+4*sag*t*(1-t)+4,s,K[(i+ph)%4])}};

let stDim=0;function stSh(p,c,x,y,rx,ry){stDim?p.f(E(x,y,rx,ry),'#4d3a5c',{sh:0,a:.34,edge:2,nr:1,tooth:0}):shadow4(p,c,x,y,rx,ry)}
// loose petals lying flat, thick at the middle and sparse at the rim. t = the tree's leaf shape
const stPetalD=(x,y,z,a)=>{const u=a*Math.PI/180,cs=Math.cos(u),sn=Math.sin(u),e=(X,Y)=>`${f1(x+(X*cs-Y*sn)*z)} ${f1(y+(X*sn+Y*cs)*z*.66)}`;return`M${e(0,1)}C${e(-.6,.62)} ${e(-1,-.1)} ${e(-.72,-.62)}C${e(-.6,-.92)} ${e(-.3,-1)} ${e(-.2,-.9)}L${e(0,-.6)}L${e(.2,-.9)}C${e(.3,-1)} ${e(.6,-.92)} ${e(.72,-.62)}C${e(1,-.1)} ${e(.6,.62)} ${e(0,1)}Z`};
// every loose petal is the same flat pink
const stPetalK=c=>mix(c.pink,c.red,.08);
function stDrift(p,c,t,x,y,w,h,seed,n){const q=mulberry(seed),on=[];let d=''; // spread out so no two petals touch
  for(let i=0;i<n*3&&on.length<n*.62;i++){const a=q()*6.283,u=Math.pow(q(),.62),X=x+Math.cos(a)*u*w,Y=y+Math.sin(a)*u*h,z=(t==='w'?10:8.6)*(.8+q()*.4),g=q()*360;if(on.some(([A,B,r])=>Math.hypot(X-A,(Y-B)*1.4)<(z+r)*.92))continue;on.push([X,Y,z]);d+=t&&t!=='o'?stLeafD(t,X,Y,z*.95,g):stPetalD(X,Y,z,g)}
  p.f(d,stPetalK(c),{sh:0,nr:1,edge:.5})}
// the menu board: a plain arched wooden frame with white chalk writing. Origin bottom middle
function stMenu(p,c){const w=c.wood,dk=mix(w,c.dark||'#5b3222',.35),A=(W,T,B,k)=>`M${-W} ${B}V${T+k}Q${-W} ${T+k*.45} ${-W*.62} ${T+k*.42}Q${-W*.4} ${T} 0 ${T}Q${W*.4} ${T} ${W*.62} ${T+k*.42}Q${W} ${T+k*.45} ${W} ${T+k}V${B}Z`;
  stSh(p,c,4,4,88,13);p.l('M52 -30L62 2M-52 -30L-62 2',dk,12);p.l('M-58 -14H58',dk,7);
  p.f(A(76,-208,-22,40),w,{sh:9});p.d(A(69,-200,-29,38),2.4,w);p.f(A(62,-190,-36,36),'#3d4a41',{sh:0,nl:1,x:[[E(-20,-120,50,26),'#56645a',20,.5]]});
  // white chalk only: a title, a line under it, and three rows with a price mark
  const ch='#f6f1e6';stWord(p,'COFFEE',0,-141,21,{lw:12,gap:19,col:ch,dk:'#3d4a41'});p.l('M-45 -127Q-10 -123 45 -128',ch,2.2,{a:.85});
  for(const[y,l]of[[-103,50],[-78,40],[-53,47]])p.l(`M-46 ${y}q${l/2} -1.6 ${l} 0M-46 ${y+9}q${l*.3} 1.2 ${l*.62} 0M30 ${y+4}q7 -1 15 0`,ch,2.7,{a:.88})}
// ---------- blossom trees: one trunk, four treetops. TREE picks which one stands in Blossom corner
let TREE=0;
// one leaf outline: h = heart, w = slim willow leaf, o = round petal. a = degrees, tip points down at 0
const stLeafD=(t,x,y,z,a)=>{const u=a*Math.PI/180,cs=Math.cos(u),sn=Math.sin(u),e=(X,Y)=>`${f1(x+(X*cs-Y*sn)*z)} ${f1(y+(X*sn+Y*cs)*z)}`;
  return t==='h'?`M${e(0,-.5)}C${e(-.3,-1.12)} ${e(-1.12,-.95)} ${e(-1,-.2)}C${e(-.92,.36)} ${e(-.3,.62)} ${e(0,1)}C${e(.3,.62)} ${e(.92,.36)} ${e(1,-.2)}C${e(1.12,-.95)} ${e(.3,-1.12)} ${e(0,-.5)}Z`
    :t==='w'?`M${e(0,-1)}C${e(.5,-.45)} ${e(.42,.4)} ${e(0,1)}C${e(-.42,.4)} ${e(-.5,-.45)} ${e(0,-1)}Z`:E(x,y,z*.8,z*.62)};
const stPink=c=>[mix(c.pink,c.red,.2),mix(c.pink,c.red,.04),mix(c.pink,WH,.28),mix(c.pink,WH,.56)];
// fallen leaves in the same shape as the ones on the tree
const stFall=(p,t,seed,x,y,w,h,n,k,z)=>{const q=mulberry(seed);let d='';for(let i=0;i<n;i++){const a=[x+q()*w,y+q()*h,z*(.75+q()*.5),q()*360];d+=t==='o'?stPetalD(a[0],a[1],a[2]*1.1,a[3]):stLeafD(t,...a)};p.f(d,k,{sh:0,nr:1,edge:.5})};
function stTrunk(p,c,more){const k=mix(c.wood,c.cream,.12);p.at(-58,14,1,()=>{
  for(const[d,w]of more||[])p.l(d,k,w);
  p.f(C([[196,764],[208,730],[204,600],[186,440],[162,320],[140,250],[176,236],[212,300],[240,390],[300,270],[330,200],[366,214],[320,330],[274,470],[268,620],[270,730],[284,764],[240,770]],true,.6),k,{sh:12});p.d('M222 730q8 -60 2 -120M246 640q6 -60 0 -110M232 480q-4 -40 -18 -74M250 440q14 -40 30 -66',3,c.wood)})}
// heart leaves, laid like roof tiles over one big round treetop
function stHeartTop(p,c){const K=stPink(c),q=mulberry(12),B=[[196,120,262,190],[60,220,150,130],[340,190,150,112]],inn=(x,y,m)=>B.some(([a,b,w,h])=>((x-a)/(w-m))**2+((y-b)/(h-m))**2<1);
  p.f(B.map(([a,b,w,h])=>E(a,b,w-32,h-26)).join(''),mix(c.pink,c.red,.4),{sh:8});
  for(let y=348,i=0;y>-60;y-=41,i++){const D=['','','',''],V=['','','',''];for(let x=-70+(i%2)*27;x<500;x+=54){const X=x+(q()-.5)*9,Y=y+(q()-.5)*9;if(!inn(X,Y,8))continue;const t=q()+(300-y)/900,j=t<.3?0:t<.66?1:t<1?2:3,a=(X-196)*-.07+(q()-.5)*30,z=26+q()*4,u=a*Math.PI/180;D[j]+=stLeafD('h',X,Y,z,a);V[j]+=`M${f1(X+Math.sin(u)*z*.2)} ${f1(Y-Math.cos(u)*z*.2)}L${f1(X-Math.sin(u)*z*.5)} ${f1(Y+Math.cos(u)*z*.5)}`}
    D.forEach((d,j)=>{if(d){p.f(d,K[j],{sh:4});p.l(V[j],mix(K[j],j>1?c.red:WH,j>1?.28:.5),2.2,{a:.75})}})}
  for(const[x,y]of[[70,92],[168,204],[262,66],[340,176],[40,270],[402,92]])petals(p,x,y,16,5,'#fff3e6',c.red,{m:.2,rot:x})}
// weeping: long hanging strands with slim leaves and small blossoms
function stWeepTop(p,c){const K=stPink(c),q=mulberry(31),S=[];
  for(let i=0;i<19;i++){const u=i/18,x=-30+u*486,arch=70+Math.pow(Math.abs(u-.5)*2,2)*70,mid=Math.abs(x-180)<92,end=x>356?226+(i%2)*26:mid?236+(i%2)*46+q()*16:x<92?410+(i%2)*90+q()*30:400+(i%2)*80+q()*30;S.push([x,arch,Math.max(arch+90,end),(u-.5)*26])}
  for(const pass of[0,1]){const D=['','','',''],T=[];let L='';S.forEach(([x,a,b,lean],i)=>{if(i%2!==pass)return;const at=t=>[x+lean*Math.sin(t*1.5)+5*Math.sin(t*5+i),a+(b-a)*t];let l='';for(let t=0;t<=1.001;t+=.125){const[X,Y]=at(t);l+=(t?'L':'M')+f1(X)+' '+f1(Y)}L+=l;const n=Math.round((b-a)/21);for(let k=1;k<=n;k++){const[X,Y]=at(k/n),e=k%2?1:-1,z=20*(1-.3*k/n)+q()*3,g=k===n?0:e*(-34-q()*16);D[Math.min(3,Math.floor(q()*2+pass*1.4+.2))]+=stLeafD('w',X+(k===n?0:e*9),Y+7,z,g)}if(i%2)T.push([...at(.42+q()*.3),12+q()*3])});
    p.l(L,mix(c.wood,c.pink,.45),2.6);D.forEach((d,j)=>d&&p.f(d,K[j],{sh:3}));for(const[X,Y,z]of T)petals(p,X,Y,z,5,'#fff3e6',c.red,{m:.2,rot:q()*70})}
  // the cap the strands hang from, in the same slim leaves
  const cap=[[196,40,262,86],[70,96,130,62],[342,92,128,58]];p.f(cap.map(([a,b,w,h])=>E(a,b,w,h)).join(''),K[0],{sh:8});
  for(let y=150,i=0;y>-40;y-=21,i++){const D=['','','',''];for(let x=-60+(i%2)*13;x<480;x+=26){const X=x+(q()-.5)*10,Y=y+(q()-.5)*8;if(!cap.some(([a,b,w,h])=>((X-a)/w)**2+((Y-b)/h)**2<1))continue;const j=Math.min(3,Math.floor(q()*2.2+(150-y)/90));D[j]+=stLeafD('w',X,Y,21+q()*5,(X-196)*-.17+(q()-.5)*24)}D.forEach((d,j)=>d&&p.f(d,K[j],{sh:3}))}
  for(const[x,y]of[[40,104],[118,40],[206,84],[286,30],[336,100],[420,96]])petals(p,x,y,15,5,'#fff3e6',c.red,{m:.2,rot:x})}
// soft clouds: a few flat-bottomed scalloped puffs, each on its own branch
function stCloudTop(p,c){const K=stPink(c),H=[[-.36,-.17,.14],[-.2,-.31,.17],[.02,-.38,.19],[.22,-.28,.165],[.37,-.15,.13],[0,-.2,.22]];
  const puff=(x,y,w,seed,fl)=>{const q=mulberry(seed),m=seed%2?1:-1,hump=(z,dx,dy)=>H.slice(0,z<1?5:6).map(([a,b,r])=>E(x+(a*m+dx)*w,y+(b+dy)*w,r*w*z,r*w*z*.94)).join('');
    p.f(hump(1,0,0)+[-.36,-.18,0,.18,.36].map(a=>E(x+a*w,y-w*.09,w*.15,w*.1)).join(''),K[0],{sh:8});p.f(hump(.84,-.008,-.03)+E(x,y-w*.2,w*.36,w*.09),K[1],{sh:0,edge:1.4});p.f(hump(.62,-.016,-.055)+E(x-w*.02,y-w*.3,w*.22,w*.09),K[2],{sh:0,edge:1.6});p.f(hump(.3,-.05,-.1),K[3],{sh:0,edge:1.8,a:.85});
    let D='';for(let i=0;i<w/24;i++)D+=E(x+(q()-.5)*w*.78,y-w*(.05+q()*.36),4.2,3.6);p.f(D,'#fff3e6',{sh:0,edge:.7});for(const[a,b]of fl)petals(p,x+a*w,y+b*w,15,5,'#fff3e6',c.red,{m:.2,rot:a*200})};
  puff(204,104,400,4,[[-.2,-.16],[.06,-.1],[.27,-.14]]);puff(60,296,270,3,[[-.2,-.13],[.16,-.16]]);puff(352,232,250,5,[[-.18,-.14],[.2,-.12]]);puff(312,392,92,7,[[.02,-.2]])}
// tall tiers: stacked leafy masses, wide at the bottom and small at the top, light on top and deep underneath,
// with darker leaves and branches showing through on the right. Shape after the reference picture.
let stTQ={x:184,y:540,sx:.535,sy:.585,w:1};const stTX=X=>stTQ.x+(X-525)*stTQ.sx,stTY=Y=>stTQ.y-(960-Y)*stTQ.sy;
function stMass(p,seed,L,k,x,o={}){const q=mulberry(seed),z=stTQ.sy,zx=stTQ.sx,W=stTQ.w,B=L.map(([a,b,w,h])=>[stTX(a),stTY(b),w*zx,h*z]);let d=B.map(b=>E(...b)).join('');
  B.forEach(([a,b,w,h],i)=>{const n=Math.round((w+h)*3.14/(o.gap||11)/W);for(let j=0;j<n;j++){const t=(j+q()*.6)/n*6.283,X=a+Math.cos(t)*w,Y=b+Math.sin(t)*h;if(B.some(([e,f,g,m],u)=>u!==i&&((X-e)/(g-3))**2+((Y-f)/(m-3))**2<1))continue;const r=(4.5+q()*4.5)*W;d+=E(X+Math.cos(t)*(q()*4-1),Y+Math.sin(t)*(q()*4-1),r,r*.86)}});
  p.f(d,k,{sh:o.sh??6,x:x.map(([a,b,w,h,c,soft,al])=>[E(stTX(a),stTY(b),w*zx,h*z),c,soft*W,al])})}
function stTierTrunk(p,c){const W=stTQ.w,k=mix(c.wood,c.cream,.06),T=(x,y)=>`${f1(stTX(x))} ${f1(stTY(y))}`;
  p.f(C([[138,790],[152,768],[158,700],[156,610],[150,540],[172,430],[214,430],[212,540],[208,620],[210,700],[216,768],[230,790],[184,796]].map(([a,b])=>[stTQ.x+(a-184)*W,b]),true,.6),k,{sh:12});
  p.l(`M${T(520,1010)}Q${T(470,960)} ${T(446,905)}`,k,17*W);p.l(`M${T(560,1000)}Q${T(610,900)} ${T(650,800)}`,k,20*W);
  p.d('M166 760q8 -50 3 -104M192 742q5 -46 0 -92M178 640q-3 -34 -2 -62',3,c.wood)}
function stTierTop(p,c){const dk=mix(mix(c.pink,c.red,.62),c.wood,.24),deep=mix(c.pink,c.red,.42),mid=mix(c.pink,c.red,.1),lt=mix(c.pink,WH,.42),hi=mix(mix(c.pink,WH,.72),c.cream,.35),k=mix(c.wood,c.dark||'#4a2b2a',.25);
  // leaves at the back
  const back=(s,L)=>stMass(p,s,L,dk,[[L[0][0]+20,L[0][1]+50,90,50,mix(dk,c.wood,.35),14,.6]],{sh:4});
  back(1,[[640,180,42,62]]);back(2,[[700,410,86,120],[640,500,70,90]]);back(3,[[752,585,86,80]]);back(4,[[690,860,140,74],[620,900,90,60]]);back(5,[[352,384,38,34]]);back(6,[[380,930,70,36]]);
  // branches in the gaps
  const l=(w,...P)=>p.l('M'+P.map(([x,y])=>f1(stTX(x))+' '+f1(stTY(y))).join('L'),k,w*stTQ.w);
  l(13,[610,700],[668,560],[704,492],[724,400]);l(8,[704,492],[740,484],[766,436]);l(7,[704,470],[690,430],[680,396]);l(9,[588,540],[600,456]);l(6,[634,520],[634,452]);l(6,[736,600],[748,566],[744,546]);l(5,[748,566],[764,544]);l(10,[606,240],[634,206],[654,166]);l(5,[634,206],[666,190]);l(5,[618,222],[610,196]);
  // the big masses, from the top of the tree down
  stMass(p,11,[[524,140,116,88],[470,184,62,46],[580,160,60,60]],mid,[[520,214,130,40,deep,14,.6],[508,110,96,60,lt,12,.9],[540,92,56,34,hi,9,.9],[450,150,30,26,lt,9,.7]]);
  stMass(p,12,[[540,310,216,76],[390,290,84,56],[700,320,84,82],[560,404,150,66],[440,400,90,50]],mid,[[550,440,190,56,deep,18,.85],[480,276,170,56,lt,14,.95],[410,268,70,34,hi,10,.85],[580,262,90,34,hi,10,.8],[706,296,54,44,lt,12,.75]]);
  stMass(p,13,[[400,640,250,150],[300,480,86,82],[470,520,130,96],[230,640,86,96],[590,560,64,54],[520,730,210,90]],mid,[[480,760,260,80,deep,22,.95],[620,590,60,50,deep,16,.4],[280,540,150,130,lt,18,.95],[296,462,62,52,hi,11,.9],[480,494,90,52,hi,12,.9],[340,600,120,60,hi,18,.55],[196,620,40,50,lt,12,.6]]);
  stMass(p,14,[[330,850,140,86],[250,800,64,78],[250,890,68,58],[420,860,70,60]],mid,[[340,930,170,40,deep,16,.8],[270,800,70,54,lt,12,.9],[360,830,90,40,hi,11,.85],[270,880,48,32,lt,10,.8]]);
  stMass(p,15,[[690,700,172,104],[590,650,92,72],[700,640,120,70],[800,740,68,80]],mid,[[690,790,180,42,deep,18,.8],[640,650,130,58,lt,14,.95],[590,626,60,34,hi,10,.9],[720,640,80,34,hi,11,.85],[810,710,40,40,lt,11,.7]]);
  // loose leaves painted on the masses, and a few open blossoms
  const q=mulberry(77);for(const[k2,n]of[[hi,34],[deep,30]]){let d='';for(let i=0;i<n;i++){const[a,b,w,h]=[[520,140,90,60],[540,320,190,70],[380,620,220,150],[330,850,130,70],[690,700,150,90]][i%5],t=q()*6.28,u=Math.sqrt(q());d+=stLeafD('o',stTX(a+Math.cos(t)*u*w),stTY(b+Math.sin(t)*u*h),(4.6+q()*1.6)*stTQ.w,q()*90)}p.f(d,k2,{sh:0,edge:.7,a:.75})}
  for(const[a,b]of[[560,150],[420,330],[640,350],[300,560],[500,610],[250,700],[400,740],[340,880],[640,730],[780,690]])petals(p,stTX(a),stTY(b),11*(1+(stTQ.w-1)*.8),5,'#fff3e6',c.red,{m:.2,rot:a})}
const TREES=[
 ['Blossom puffs','The tree from before, with round, piled-up blossoms.'],
 ['Heart leaves','One big round treetop made of heart-shaped leaves, laid over each other like roof tiles.','h',stHeartTop],
 ['Weeping branches','Slim, pointed leaves on long strands that hang down around the trunk.','w',stWeepTop],
 ['Soft clouds','Separate cloud-shaped puffs with scalloped tops, each on its own branch.','o',stCloudTop,[['M196 300Q236 200 262 60',22],['M320 260Q300 180 268 80',18],['M262 470Q330 450 368 366',15]]],
 ['Tall tiers','Stacked, billowy layers like your picture, wide at the bottom and small at the top, with branches peeking through.','o',stTierTop,0,stTierTrunk],
 ['Big tall tiers','The same layered tree, much bigger, so it runs off the top and side of the picture.','o',(p,c)=>stBig(()=>{stMass(p,8,[[320,330,120,110]],mix(mix(c.pink,c.red,.62),c.wood,.24),[],{sh:4});stTierTop(p,c);stBough(p,c);stPeek(p,c)}),0,(p,c)=>stBig(()=>stTierTrunk(p,c)),1.26]];
// the long bough over the café window, in the same leaves as the big tree. Numbers are picture coordinates
function stBough(p,c){const Q=stTQ,u=L=>L.map(([x,y,w,h,...z])=>[525+(x-Q.x)/Q.sx,960-(Q.y-y)/Q.sy,w/Q.sx,h/Q.sy,...z]),dk=mix(mix(c.pink,c.red,.62),c.wood,.24),deep=mix(c.pink,c.red,.42),mid=mix(c.pink,c.red,.1),lt=mix(c.pink,WH,.42),hi=mix(mix(c.pink,WH,.72),c.cream,.35);
  p.l('M318 150Q380 96 470 92T640 96',mix(c.wood,c.dark||'#4a2b2a',.25),15);
  stMass(p,51,u([[620,128,96,54],[700,92,82,50],[520,160,70,42]]),dk,u([[620,170,90,24,mix(dk,c.wood,.35),14,.5]]),{sh:4});
  stMass(p,52,u([[590,16,140,72],[708,28,78,54],[470,20,80,70]]),mid,u([[600,84,150,22,deep,16,.8],[540,24,90,34,lt,14,.9],[520,14,54,20,hi,10,.85],[690,20,50,28,lt,12,.85],[700,10,30,14,hi,9,.8]]));
  stMass(p,53,u([[446,112,72,56],[530,120,62,44],[402,84,46,44]]),mid,u([[470,158,100,18,deep,15,.8],[436,92,56,28,lt,12,.95],[424,82,34,16,hi,9,.9],[532,106,40,20,lt,11,.85]]));
  for(const[x,y]of[[480,58],[612,48],[724,40],[430,128],[546,132]])petals(p,x,y,14,5,'#fff3e6',c.red,{m:.2,rot:x})}
// a second tree leaning in from the top right corner
function stPeek(p,c){const Q=stTQ,u=L=>L.map(([x,y,w,h,...z])=>[525+(x-Q.x)/Q.sx,960-(Q.y-y)/Q.sy,w/Q.sx,h/Q.sy,...z]),dk=mix(mix(c.pink,c.red,.62),c.wood,.24),deep=mix(c.pink,c.red,.42),mid=mix(c.pink,c.red,.1),lt=mix(c.pink,WH,.42),hi=mix(mix(c.pink,WH,.72),c.cream,.35);
  stMass(p,71,u([[1236,92,68,42],[1312,196,54,58],[1368,246,56,66],[1330,130,90,70]]),dk,u([[1330,236,90,24,mix(dk,c.wood,.35),14,.5]]),{sh:4});
  p.l('M1420 190Q1350 150 1318 118T1250 84',mix(c.wood,c.dark||'#4a2b2a',.25),12);
  stMass(p,72,u([[1240,42,76,52],[1322,58,92,62],[1396,110,60,66]]),mid,u([[1300,112,130,20,deep,16,.8],[1262,44,60,28,lt,13,.92],[1246,32,32,15,hi,9,.85],[1346,58,52,30,lt,12,.88],[1354,44,30,15,hi,9,.8]]));
  stMass(p,73,u([[1382,196,58,56],[1336,176,44,38]]),mid,u([[1370,240,90,16,deep,14,.8],[1366,180,44,26,lt,12,.92],[1358,168,24,13,hi,8,.85]]));
  for(const[x,y]of[[1218,58],[1300,78],[1372,88],[1330,186],[1384,214]])petals(p,x,y,13,5,'#fff3e6',c.red,{m:.2,rot:x})}
function stBig(fn){const o=stTQ;stTQ={x:166,y:520,sx:.76,sy:.79,w:1.36};fn();stTQ=o}
// ---------- the five scenes
const stEnd=p=>p.finish({vig:.04,vc:'#c58f62',paper:.03*(window.GRAIN??.55)});
// Blossom corner is framed close: the picture shows 1400 x 787.5 of the scene, starting UP units down
const STVIEW={k:1600/1400,up:38};
function stBlossom(p,c){const g=736,dy=40;p.at(0,-STVIEW.up*STVIEW.k,STVIEW.k,()=>{
  // sky, the flower shop on the left
  stSky(p,'#cfe5e6','#fdeacb',900);vCloud(p,60,120,1.7);
  p.at(-372,g,1.7,()=>stShop(p,c,{w:304,gh:320,uh:0,col:mix(c.a,c.cream,.45),trim:mix(c.green,c.wood,.2),band:mix(c.green,c.wood,.12),base:mix(c.green,c.wood,.2),awn:[c.pink,c.cream],door:'l',goods:stGoods.flowers()}));p.f(R(-20,g-545,168,8,0),c.woodL,{sh:3});
  stRoof(p,-380,g-548,528,110,mix(c.wood,c.panel,.5));
  // café wall
  p.f(R(138,-20,1482,g+20,3),c.wall,{sh:0,nr:1});
  p.f(R(138,-20,22,g+10,0),mix(c.wall,c.wood,.16),{sh:0,a:.8});stPanel(p,c,138,650,1475,g-650,16);
  // ground
  stPave(p,c,g,900);p.f(R(-20,g-3,1640,9,0),mix(c.floor,c.wood,.3),{sh:0,a:.55,edge:3});
  // balcony over the door
  const bx=1130;p.at(bx,96+dy,1,()=>stWin(p,c,150,190,{cur:c.pink,shut:c.a}));
  // arched window with the regulars at their table
  p.at(650,622,1,()=>stArch(p,c,500,496,186,{b:17,lw:10,bar:.69,sill:22,gx:-226,gy:.3,inside:q=>stInside(q,c,500,496,{k:.8,bar:104,bx:4,by:44,bs:.64,arms:'rest',...window.WINPOSE,
    sh:[[-240,-186,160,'jars']],lamps:[],
    back:v=>stWinWall(v,c),on:v=>stWinTop(v,c),
    front:v=>{v.at(10,70,1,()=>{props.table(v,236,96,T(c),{cloth:c.pink,check:c.cream});v.at(0,-80,.94,()=>stTableMenu(v,c))})}})}));
  stDome(p,c,650,282,326,232,11,c.a,c.cream);
  // sign, door, lamps
  p.at(bx,204+dy,1,()=>stBoard(p,c,308,88,'CAFÉ',{size:.6,base:.33,dx:0,sx:122,sy:.3,side:()=>p.f(heart(0,-22,1.1),c.pink,{sh:2})}));
  p.at(bx,g,1,()=>stDoor(p,c,204,404,{nosign:1,woodp:1,plainfan:1}));p.l(`M1010 ${112+dy}v50M1250 ${112+dy}v50`,stIron,6);
  p.at(0,dy,1,()=>{let d='';p.f(R(bx-196,96,392,22,6),c.wood,{sh:5});stShade(p,R(bx-186,116,372,14,5),.18);for(let x=-178;x<=178;x+=23.7)d+=`M${f1(bx+x)} 14V96`;p.l(d,stIron,6);p.l(`M${bx-190} 12H${bx+190}M${bx-186} 80H${bx+186}`,stIron,8);for(const s of[-1,1])p.l(`M${bx+s*190} 12q${s*20} 0 ${s*18} 16q${-s*10} 10 ${-s*14} -2`,stIron,7);p.at(bx,86,1,()=>{p.at(0,11,1,()=>stDaisies(p,c,356,9,16,21))});stIvy(p,c,[[bx-172,84],[bx-182,122],[bx-174,150]],3);stIvy(p,c,[[bx+172,88],[bx+182,122],[bx+175,146]],5)});
  // pots, chalkboard, mat
  for(const[x,y,s,k]of[[538,770,.92,'roses'],[618,776,.88,'daffodils'],[699,772,.9,'cyclamen'],[773,776,.86,'daisies']]){stSh(p,c,x+4,y,46*s,9);p.at(x,y,s,()=>props[k](p))}
  p.at(913,806,1.2,()=>stMenu(p,c));stMat(p,c,bx,762,236,52,1);
  // the waiter by the door
  if(!window.NOBEAR)stWho(p,c,1293,804,.84,'bear',{fur:'honey',apron:c.cream,mark:c.red,arms:'wave',eyes:'happy',flip:1});
  // blossom tree
  // fallen petals around the trunk: some behind it, some in front, thinning out toward the pavement
  const big=TREES[TREE][6]||1,bx0=big>1?168:180;stDrift(p,c,TREES[TREE][2],bx0,782,150*big,24,61,90);
  (TREES[TREE][5]||stTrunk)(p,c,TREES[TREE][4]);stDrift(p,c,TREES[TREE][2],bx0,795,124*big,17,62,64);
  if(TREE)TREES[TREE][3](p,c);else stCrown(p,c,[[40,120,150],[190,60,150],[330,96,130],[70,268,110],[430,30,110],[270,206,92],[-10,330,80],[126,176,74]],4,{fl:3,fr:18});
  stBench(p,c,374,804,1,220);if(!window.NOBEAR)p.at(388,756,.82,()=>critter(p,'squirrel',{build:'sitter',arms:'book',eyes:'dot',top:c.red,thing:c.must,tailK:1.5,shape:{}}));
  {const t=TREES[TREE][2],k=stPetalK(c),f=t?(seed,x,y,w,h,n,k,z)=>stFall(p,t,seed,x,y,w,h,Math.round(n*.6),k,z*1.15):(...a)=>stPetals(p,...a);f(3,-10,770,560,124,34,k,8);f(5,540,800,260,90,7,k,7);f(9,312,TREE===2?300:260,46,320,4,k,8)}
  });p.glow(743,482,480,343,'#ffe9b8',.1);stEnd(p)}
function stRow(p,c){const g=716;
  stSky(p,'#cfe5e6','#fdeacb',900);vCloud(p,120,60,1.5);vCloud(p,1470,48,1.6);
  p.at(-14,g,1,()=>stShop(p,c,{w:470,gh:356,uh:236,col:mix(c.pink,c.cream,.28),trim:c.wood,band:c.wood,awn:[c.pink,c.cream],door:'l',dw:112,doorC:c.red,word:'BAKERY',goods:stGoods.bakery({keeper:1,kx:40}),n:3,shut:mix(c.cream,WH,.2),box:[c.red,c.must],roof:mix(c.red,c.wood,.25),rh:70,seed:3}));
  p.at(1144,g,1,()=>stShop(p,c,{w:480,gh:356,uh:214,col:mix(c.cream,c.woodL,.2),trim:mix(c.a,c.wood,.35),band:mix(c.a,c.wood,.35),base:mix(c.a,c.wood,.35),awn:[c.red,c.cream],door:'r',dw:112,doorC:mix(c.a,c.wood,.2),word:'BOOKS',goods:stGoods.books({keeper:1,kx:-10}),n:3,shut:c.red,box:[c.pink,c.cream],roof:mix(c.wood,c.panel,.4),rh:70,seed:5}));
  // café front, 690 wide
  const L=455,wd=690,m=800;p.f(R(L,-20,wd,g+20,2),c.wall,{sh:0,nr:1});stBricks(p,c,L+8,0,wd-16,300,34,6,[[560,60,730,310],[720,60,880,310],[880,60,1050,310]]);p.f(R(L-10,26,wd+20,20,5),c.woodL,{sh:5});
  for(const x of[632,800,968])p.at(x,236,1,()=>stWin(p,c,92,132,{arch:1,cur:mix(c.pink,c.cream,.2),box:[c.pink,c.red,c.cream],seed:x,shut:x===800?0:c.a}));
  p.f(R(L-8,296,wd+16,96,6),c.a,{sh:7});p.d(R(L+4,307,wd-8,74,6),3,c.a);stWord(p,'CAFÉ',m,374,58,{lw:21,gap:34,dk:mix(c.a,'#4a2b2a',.55)});for(const s of[-1,1]){p.at(m+s*206-4,366,1.18,()=>props.mug(p,s<0?c.pink:c.must,{mark:s<0?c.cream:c.red}));p.f(heart(m+s*268,346,1.1),c.pink,{sh:2});p.f(stPaw(m+s*314,346,.86),c.cream,{sh:0})}
  stPanel(p,c,L,650,wd,g-650,10);
  for(const s of[-1,1])p.at(m+s*206,646,1,()=>stArch(p,c,212,206,58,{b:12,lw:6.4,sill:15,bar:.7,gx:-92,gy:.34,full:1,glint:s<0?1:0,inside:q=>stInside(q,c,212,206,s<0?{k:.56,bar:42,bs:.56,bx:4,sh:[[-100,-128,72,'jars'],[34,-128,72,'mugs']],lamps:[[-62,58,.5],[66,58,.5]],on:v=>{v.at(-72,-40,.42,()=>props.dome(v));v.at(74,-40,.48,()=>props.pudding(v))}}:{k:.56,bar:0,sh:[[-100,-128,200,'hang']],lamps:[[0,50,.5]],front:v=>{v.at(-70,26,.6,()=>critter(v,'badger',{build:'dome',sit:1,top:c.red,knit:1,arms:'hold',eyes:'dot',thing:c.a,shape:{}}));v.at(6,34,.6,()=>{props.table(v,190,82,T(c),{cloth:c.cream,check:c.pink});v.at(34,-78,.62,()=>props.shortcake(v))})}})}));
  // recessed door
  p.f(P([m-84,430],[m+84,430],[m+84,g],[m-84,g]),mix(c.wall,c.wood,.3),{sh:0});p.f(P([m-84,430],[m-72,440],[m-72,g-6],[m-84,g])+P([m+84,430],[m+72,440],[m+72,g-6],[m+84,g]),mix(c.wood,c.panel,.5),{sh:0});p.at(m,g-2,1,()=>stDoor(p,c,122,252));
  stAwn(p,c,L-12,392,wd+24,52,17,c.a,c.cream,{k:.97});
  // pavement, kerb, road
  stPave(p,c,g,824);p.f(R(-20,822,1640,16,2),mix(c.floor,c.cream,.75),{sh:4});stCobble(p,c,838,910,{h:15,g:1.14});p.f(R(-20,836,1640,7,0),mix(c.wood,c.woodL,.35),{sh:0,a:.5});
  stMat(p,c,m,728,140,30);
  // tables outside
  stPost(p,c,424,764,1,{basket:1});stPost(p,c,1176,764,1,{basket:1});
  stSeat(p,c,528,792,.74,'tiger',{scarf:c.red,thing:c.cream});stSeat(p,c,1082,792,.74,'bunny',{flop:1,top:c.pink,arms:'cake',eyes:'happy'});stChair(p,c,672,786,.76,0,1);stChair(p,c,938,786,.76,0);
  stTable(p,c,602,806,.76,172,112,()=>{p.at(-30,4,.66,()=>props.coffeeCup(p));p.at(36,4,.56,()=>props.pudding(p))},{cloth:c.pink,check:c.cream});stTable(p,c,1008,806,.76,172,112,()=>{p.at(-34,4,.62,()=>props.bottle(p));p.at(32,4,.6,()=>props.fruitSando(p))},{cloth:c.cream,check:c.pink});
  // street life
  for(const[x,y,s,k]of[[704,738,.62,'tulips'],[896,738,.62,'daisies']]){stSh(p,c,x+2,y,40*s,7);p.at(x,y,s,()=>props[k](p))}
  stWho(p,c,290,802,.74,'fox',{top:c.a,arms:'stBag',flip:1});stBike(p,c,1530,822,.8,1);stWho(p,c,1326,802,.72,'hedgehog',{arms:'book'});stWho(p,c,98,812,.72,'mouse',{top:c.must,arms:'rest',eyes:'happy'});
  stBird(p,792,806,.9,c.must);stBird(p,846,814,.8,mix(c.a,c.cream,.3),{flip:1});
  p.glow(800,540,420,260,'#ffe9b8',.1);stEnd(p)}
function stCorner(p,c){const g=742,ey=452,K=1.1,VL=250,VR=3000,cx=850,xa=700,xb=1000;
  stSky(p,'#cbe4e8','#fdeacb',420);p.f(R(-20,420,1640,300,0),mix(c.green,'#cfe0d8',.4),{sh:0});vCloud(p,330,96,1.7);vCloud(p,498,190,1);vCloud(p,1360,44,1.5);
  // far end of the street: hills, houses, clock tower
  vHill(p,[[60,470],[180,410],[300,396],[420,420],[560,470]],mix(c.green,'#cfe0d8',.4));
  const far=(x,w,h,k,r)=>{p.f(R(x,540-h,w,h,1),k,{sh:3});p.f(P([x-7,544-h],[x+w/2,540-h-w*.45],[x+w+7,544-h]),r,{sh:3});for(const t of[.28,.72])vWin(p,x+w*t,540-h*.5,w*.2,h*.2,{g:stGl(c)})};far(150,78,120,mix(c.pink,c.cream,.4),mix(c.wood,c.cream,.12));far(320,84,132,mix(c.must,c.cream,.4),mix(c.red,c.cream,.12));
  p.f(R(240,250,74,300,2),mix(c.cream,WH,.2),{sh:7});p.f(P([228,256],[277,150],[326,256]),mix(c.a,c.cream,.1),{sh:6});p.l('M277 152v-26',c.wood,4);p.f(P([279,126],[304,134],[279,144]),c.red,{sh:1});p.f(E(277,302,26),c.wood,{sh:3});p.f(E(277,302,20),WH,{sh:0});p.l('M277 302v-13M277 302l9 6',DKB,3.6);p.f(R(236,344,82,9,3),c.woodL,{sh:2});p.f('M262 470v-44q15 -24 30 0v44Z',stGl(c),{sh:0});p.f('M256 545v-34q21 -28 42 0v34Z',c.wood,{sh:3});
  // ground
  stCobble(p,c,528,905,{h:5,g:1.088,path:P([140,528],[430,528],[700,560],[1700,560],[1700,920],[-20,920],[-20,780])});
  // houses across the side street
  stWarp(p,660,720,q=>{q.at(360,0,1,()=>stShop(q,c,{w:300,uh:230,col:mix(c.must,c.cream,.3),band:c.wood,awn:[c.red,c.cream],door:'l',goods:stGoods.toys(),box:[c.red,c.pink],shut:mix(c.a,c.cream,.1),roof:c.wood,seed:4}));q.at(0,0,1,()=>stShop(q,c,{w:360,uh:270,col:mix(c.pink,c.cream,.2),trim:mix(c.green,c.wood,.25),awn:[c.must,c.cream],door:'r',goods:stGoods.flowers(),box:[c.cream,c.red],shut:mix(c.cream,WH,.2),roof:c.red,seed:8,word:'FLOWERS'}))},{xa:-24,xb:176,vx:VL,vy:ey,xr:0,yr:850,sr:1.51});
  // the café's long side and the shops behind it
  stWarp(p,900,720,q=>{q.at(0,0,1,()=>stShop(q,c,{w:300,uh:200,col:mix(c.a,c.cream,.5),awn:[c.pink,c.cream],goods:stGoods.tea(),box:[c.red,c.pink],roof:c.wood,seed:6}));q.at(300,0,1,()=>stShop(q,c,{w:290,uh:236,col:mix(c.cream,c.woodL,.2),band:c.red,awn:[c.red,c.cream],goods:stGoods.books(),box:[c.pink,c.must],shut:c.must,roof:c.red,seed:2,doorC:c.a}));q.at(590,0,1,()=>stCafeWall(q,c,310,{win:[[155,210,{k:.56,bar:0,sh:[[-100,-120,200,'hang']],lamps:[[0,48,.5]],front:v=>{v.at(-10,24,.6,()=>critter(v,'cat',{build:'dome',sit:1,bow:c.red,arms:'hold',eyes:'happy',shape:{}}))}}]],up:[84,226],sign:[[70,'mug'],[155,'heart'],[240,'mug']],seed:3,hip:1}))},{xa:384,xb:xa,vx:VL,vy:ey,xr:xa,yr:g,sr:K});
  // the front side, with a tea shop next door
  stWarp(p,880,720,q=>{q.at(560,0,1,()=>stShop(q,c,{w:340,gh:326,uh:170,col:mix(c.pink,c.cream,.25),band:c.wood,awn:[c.must,c.cream],goods:stGoods.tea(),word:'TEA',box:[c.red,c.cream],shut:mix(c.cream,WH,.2),roof:mix(c.wood,c.panel,.5),seed:12,door:'r',doorC:c.red}));q.at(0,0,1,()=>stCafeWall(q,c,560,{win:[[150,216,{k:.56,bar:36,bs:.44,bx:0,sh:[[-102,-110,66,'jars'],[38,-110,66,'mugs']],lamps:[[-70,54,.42],[70,54,.42]],on:v=>{v.at(-74,-34,.36,()=>props.dome(v));v.at(72,-34,.36,()=>props.pudding(v))}}],[410,216,{k:.56,bar:0,sh:[[-100,-124,200,'hang']],lamps:[[0,48,.5]],front:v=>{v.at(-72,20,.5,()=>critter(v,'badger',{build:'dome',sit:1,top:c.red,knit:1,arms:'hold',thing:c.a,eyes:'dot',shape:{}}));v.at(0,2,.5,()=>props.daisies(v))}}]],up:[100,280,460],sign:[[90,'mug'],[180,'heart'],[280,'paw'],[380,'heart'],[470,'mug']],seed:7,hip:-1}))},{xa:xb,xb:1624,vx:VR,vy:ey,xr:xb,yr:g,sr:K});
  // pavement around the corner
  const by=x=>ey+(g-ey)*(VR-x)/(VR-xb);{const k=mix(c.floor,c.cream,.52),A=[[384,538],[xa,g],[xb,g],[1640,by(1640)]],B=[[1640,by(1640)+66],[1046,822],[650,822],[352,549]];p.f(P(...A,...B),k,{sh:0,nr:1});let d='';for(let i=1;i<6;i++){const t=i/6;d+=`M${xa+300*t} ${g}L${650+396*t} 822`}for(let i=1;i<9;i++){const t=i/9;d+=`M${f1(1000+640*t)} ${f1(by(1000+640*t))}L${f1(1046+660*t)} ${f1(822-(822-by(1640)-66)*t*1.1)}`}for(const t of[.3,.52,.7,.85])d+=`M${f1(700-316*t)} ${f1(g-204*t)}L${f1(650-298*t)} ${f1(822-273*t)}`;d+=`M368 543L675 780H1022L1640 ${f1(by(1640)+32)}`;p.l(d,mix(k,c.wood,.24),2.4,{a:.6});p.l(P(...B).slice(0,-1),mix(c.floor,c.wood,.28),9);p.l(`M1640 ${f1(by(1640)+60)}L1046 815H650L352 545`,mix(c.cream,WH,.2),5)}
  // the corner itself, door facing us
  p.at(cx,g,K,()=>{const w=274,gh=340,uh=186;p.f(R(-w/2,-gh-uh,w,gh+uh,2),mix(c.wall,c.cream,.12),{sh:0,nr:1});stBricks(p,c,-w/2+6,-500,w-12,150,9,5,[[-84,-600,84,-300]]);stPanel(p,c,-w/2,-64,w,64,4);p.at(0,-1,1,()=>stDoor(p,c,128,254));for(const s of[-1,1])stSconce(p,c,s*106,-206,.62,s,.3);
    p.at(0,-gh-48,1,()=>stWin(p,c,92,118,{arch:1,cur:c.pink}));{let d='';for(let x=-100;x<=100;x+=20)d+=`M${x} ${-gh-86}V${-gh-22}`;p.l(d,stIron,4.6);p.l(`M-112 ${-gh-88}H112`,stIron,6.4);p.f(R(-116,-gh-26,232,16,5),c.wood,{sh:3});p.at(0,-gh-26,1,()=>{stBush(p,8,-54,-14,112,46,c.green,[c.red,c.pink,c.cream],16,9);stBush(p,9,54,-14,112,46,c.green,[c.pink,c.must,c.cream],16,9)})}
    p.f(R(-w/2-9,-gh-10,w+18,86,6),c.a,{sh:7});p.d(R(-w/2+3,-gh+2,w-6,62,5),2.8,c.a);stWord(p,'CAFÉ',0,-gh+56,48,{gap:30,lw:21,dk:mix(c.a,'#4a2b2a',.55)});stAwn(p,c,-w/2-12,-gh+74,w+24,46,7,c.a,c.cream,{k:.96});
    // little tower roof
    p.f(P([-w/2-20,-gh-uh+8],[-40,-gh-uh-150],[0,-gh-uh-176],[40,-gh-uh-150],[w/2+20,-gh-uh+8]),mix(c.a,c.dark||'#5b3222',.12),{sh:9});let d='';for(let r=0;r<5;r++){const y=-gh-uh-128+r*29,hw=34+r*24;for(let j=0;j<r+2;j++)d+=`M${f1(-hw+(j+.3)*hw*2/(r+2))} ${y}q9 9 18 0`}p.d(d,2.6,c.a);p.f(R(-w/2-22,-gh-uh,w+44,16,5),c.woodL,{sh:4});p.l(`M0 ${-gh-uh-172}v-18`,c.wood,5);p.f(heart(0,-gh-uh-196,1.1),c.red,{sh:3})});
  // in front
  stMat(p,c,cx,754,170,36);for(const[x,y,s,k]of[[728,764,.86,'roses'],[974,764,.86,'daffodils']]){stSh(p,c,x+3,y,44*s,8);p.at(x,y,s,()=>props[k](p))}p.at(1050,784,.94,()=>{stSh(p,c,0,3,60,10);props.board(p,c.wood)});
  stSeat(p,c,1200,808,.84,'tiger',{scarf:c.red,thing:c.cream,eyes:'happy'});stSeat(p,c,1432,796,.84,'bunny',{bow:c.pink,arms:'cake'});stTable(p,c,1316,826,.92,176,112,()=>{p.at(-40,4,.68,()=>props.coffeeCup(p));p.at(36,4,.46,()=>props.fruitParfait(p))},{cloth:c.pink,check:c.cream});stPost(p,c,1546,790,1.02,{basket:2});
  // neighbors in the street, small to large
  stWho(p,c,330,590,.28,'cat',{bow:c.red});stWho(p,c,252,612,.34,'badger',{top:c.red,arms:'wave',eyes:'happy'});stPost(p,c,200,640,.55);stPost(p,c,470,640,.52);stWho(p,c,382,694,.52,'owl',{scarf:c.must,arms:'wave'});
  stWho(p,c,122,780,.74,'fox',{top:c.a,arms:'stBag'});stBike(p,c,396,858,.86);stWho(p,c,588,874,.8,'mouse',{top:c.must,arms:'stPosy',eyes:'happy'});stBird(p,900,850,1,c.must);stBird(p,956,866,.9,mix(c.a,c.cream,.3),{flip:1});
  p.glow(850,560,420,300,'#ffe9b8',.1);stEnd(p)}
function stMarket(p,c){const g=548,z=.74;
  stSky(p,'#cbe4e8','#fdeacb',420);p.f(R(-20,420,1640,300,0),mix(c.green,'#cfe0d8',.4),{sh:0});vCloud(p,250,70,1.6);vCloud(p,1310,60,1.8);vCloud(p,560,110,1);
  const S1=(x,o)=>p.at(x,g,z,()=>stShop(p,c,{gh:320,...o}));
  S1(-10,{w:380,uh:190,col:mix(c.must,c.cream,.28),band:c.wood,awn:[c.red,c.cream],word:'TOYS',goods:stGoods.toys(),door:'l',doorC:c.a,box:[c.red,c.pink],shut:mix(c.a,c.cream,.1),roof:mix(c.wood,c.panel,.4),n:3,seed:2});
  S1(271,{w:380,uh:236,col:mix(c.a,c.cream,.5),trim:mix(c.a,c.wood,.35),awn:[c.pink,c.cream],word:'TEA',goods:stGoods.tea(),door:'r',doorC:c.wood,box:[c.cream,c.red],shut:c.cream,roof:c.red,n:3,seed:5});
  S1(1049,{w:374,uh:226,col:mix(c.pink,c.cream,.25),band:c.red,awn:[c.must,c.cream],word:'BAKERY',goods:stGoods.bakery({keeper:1}),door:'l',doorC:c.wood,box:[c.red,c.cream],shut:mix(c.cream,WH,.2),roof:mix(c.wood,c.panel,.4),n:3,seed:7});
  S1(1326,{w:390,uh:180,col:mix(c.cream,c.woodL,.2),trim:mix(c.a,c.wood,.35),awn:[c.red,c.cream],word:'BOOKS',goods:stGoods.books(),door:'r',doorC:c.a,box:[c.pink,c.must],shut:c.red,roof:c.red,n:3,seed:9});
  p.at(800,g,z,()=>stHouse(p,c));
  // square, with a light path to the door
  stCobble(p,c,g,905,{h:8,g:1.075});p.f(R(-20,g-2,1640,9,0),c.wood,{sh:0,a:.28,edge:3});{const k=mix(c.floor,c.cream,.6);p.f(P([738,g+2],[862,g+2],[1010,905],[590,905]),k,{sh:0,nr:1});let d='';for(const y of[572,602,640,688,748,822])d+=`M${f1(738-(y-g)*.414)} ${y}L${f1(862+(y-g)*.414)} ${y}`;const f=(t,y)=>f1(738-(y-g)*.414+t*(124+(y-g)*.828));[[550,572,.5],[572,602,.33],[572,602,.68],[602,640,.5],[640,688,.3],[640,688,.7],[688,748,.5],[748,822,.28],[748,822,.7],[822,905,.5]].forEach(([a,b,t])=>d+=`M${f(t,a)} ${a}L${f(t,b)} ${b}`);p.l(d,mix(k,c.wood,.26),2.6,{a:.65})}
  stMat(p,c,800,g+8,110,22);for(const[x,s,k]of[[706,.6,'roses'],[892,.6,'daffodils'],[606,.56,'cyclamen'],[996,.56,'tulips']]){stSh(p,c,x+2,g+12,40*s,6);p.at(x,g+12,s,()=>props[k](p))}
  // bunting over the square
  stBunting(p,c,-10,150,590,206,46,13,1);stBunting(p,c,1010,206,1610,140,46,13,1);
  // small stories in the middle
  p.at(520,636,.62,()=>{stSh(p,c,0,4,80,12);p.f(R(-44,-52,88,54,5),mix(c.wood,c.woodL,.35),{sh:5});p.d(R(-34,-42,68,34,3),2.4,c.wood);p.at(0,-44,.92,()=>critter(p,'fox',{build:'dome',sit:1,arms:'stTune',eyes:'happy',top:c.a,knit:1,shape:{}}))});p.l('M566 486v-24l18 -5v24M604 462v-20',c.wood,3.4);p.f(E(561,487,6,4.6)+E(579,482,6,4.6)+E(599,463,6,4.6),c.wood,{sh:0});
  stWho(p,c,614,640,.5,'mouse',{top:c.must,arms:'wave',eyes:'happy'});
  stWho(p,c,1080,654,.6,'tiger',{scarf:c.red,arms:'stBalloon',eyes:'happy'});stWho(p,c,1184,634,.5,'squirrel',{top:c.red,arms:'wave',eyes:'happy'});stWho(p,c,934,706,.62,'bear',{fur:'bear',apron:c.a,arms:'lift',eyes:'happy',shape:{bw:1.05}});
  // flower cart
  p.at(222,836,1,()=>{stSh(p,c,0,6,200,22);p.l('M-140 -90V-318M140 -90V-318',c.wood,10);p.at(-6,-70,.8,()=>critter(p,'bunny',{build:'dome',arms:'wave',eyes:'dot',bow:c.red,apron:c.pink,mark:c.cream,shape:{}}));for(const[x,s,k]of[[-112,.68,'roses'],[104,.68,'tulips'],[62,.62,'daffodils'],[-66,.62,'violet']])p.at(x,-112,s,()=>props[k](p));p.f(R(-166,-116,332,64,9),c.a,{sh:8});p.d(R(-154,-106,308,44,5),2.8,c.a);for(const x of[-110,0,110])p.f(heart(x,-83,1),c.cream,{sh:1});p.l('M164 -96q36 0 44 22',c.wood,9);stWheel(p,c,-96,-32,34);stWheel(p,c,96,-32,34);stAwn(p,c,-176,-352,352,56,11,c.pink,c.cream);
    for(const[x,y,s,k]of[[-176,24,.86,'marigold'],[-34,34,.82,'daisies'],[30,40,.86,'cyclamen']]){stSh(p,c,x+3,y,44*s,8);p.at(x,y,s,()=>props[k](p))}});
  // fruit stall under an umbrella
  p.at(1400,832,1,()=>{stSh(p,c,0,6,196,22);stUmb(p,c,0,0,1,286,356,c.red,c.cream);p.at(-64,-66,.82,()=>critter(p,'badger',{build:'dome',arms:'rest',eyes:'happy',apron:c.must,mark:c.red,shape:{}}));p.f(R(-180,-96,360,20,7),c.woodL,{sh:5});p.f(R(-168,-78,336,80,5),c.wood,{sh:6});p.d(R(-156,-66,312,56,4),2.6,c.wood);stCrate(p,c,-118,-90,.94,c.red);stCrate(p,c,4,-90,.94,'#ec9f34');stCrate(p,c,122,-90,.94,mix(c.green,c.must,.45));p.f(R(-150,-54,300,34,4),c.cream,{sh:2});stWord(p,'FRUIT',0,-27,20,{col:c.red,dk:mix(c.cream,c.wood,.3),lw:18});stCrate(p,c,-126,34,1,c.pink)});
  stWho(p,c,1092,858,.86,'hedgehog',{arms:'stBag'});stWho(p,c,500,850,.84,'cat',{bow:c.red,arms:'stPosy',eyes:'happy'});
  stBird(p,760,770,.95,c.must);stBird(p,816,786,.85,mix(c.a,c.cream,.3),{flip:1});stBird(p,850,768,.8,c.pink);
  p.glow(800,400,380,280,'#ffe9b8',.1);stEnd(p)}
function stEvening(p,c){const g=690,VX=800,VY=500,z=.82,zh=.865,amb='#9d8dbd';
  // sky
  p.f(R(-20,-20,1640,700,0),'#5a558f',{sh:0,nr:1,x:[[R(-60,180,1720,420,0),'#c78aa0',90,.95],[R(-60,360,1720,300,0),'#f6b984',60,.95]]});{const q=mulberry(8);let s='';for(let i=0;i<46;i++)s+=E(180+q()*1240,14+q()*250,1.6+q()*2.2);p.f(s,'#fdf1cf',{sh:0,edge:.5,tooth:0})}p.at(527,82,.56,()=>p.f('M18 -42a44 44 0 1 0 40 62a37 37 0 0 1 -40 -62Z','#ffeab5',{sh:3}));stGlow(p,536,84,90,90,'#ffdf9a',.35);
  stNight(p,v=>{vHill(v,[[300,520],[480,440],[800,400],[1120,440],[1300,520]],mix(c.green,'#8a86b0',.35));
    stCobble(v,c,640,905,{h:9,g:1.085});
    v.at(800,g,zh,()=>stHouse(v,c,{lit:1,eyes:'happy'}))},amb,L=>{stGlow(L,800,520,560,460,'#ffe2b0',1);stGlow(L,800,480,330,330,'#fff0d0',.9);for(const[x,y,a,b]of[[800,740,420,130],[640,716,200,80],[960,716,200,80],[270,860,330,130],[1330,860,330,130]])stGlow(L,x,y,a,b,'#ffd9a0',.9)},(()=>{const T0=(x,y)=>[800+x*zh,g+y*zh],b=(x,y,w,h)=>{const[a,d]=T0(x,y);return R(a,d,w*zh,h*zh,6)};return[b(-288,-256,196,184),b(92,-256,196,184),b(-41,-190,82,100),b(-227,-484,74,72),b(153,-484,74,72),b(-46,-530,92,96)]})());
  // the two side rows, folded back toward the café
  const F0=(A)=>q=>{const H=[];stNight(q,v=>{for(const[x,o]of A)v.at(x,0,1,()=>stShop(v,c,{lit:1,holes:H,ox:x,...o}))},amb,L=>{for(const[x,o]of A){stGlow(L,x+o.w/2,-110,o.w*.62,190,'#ffdcaa',.85);stGlow(L,x+o.w/2,-430,o.w*.5,110,'#ffdcaa',.35)}},H)};
  const G={vx:VX,vy:VY,yr:g,sr:z,low:16,q:1.3};
  stWarp(p,806,640,F0([[0,{w:410,uh:190,col:mix(c.pink,c.cream,.15),band:c.wood,awn:[c.pink,c.cream],word:'BAKERY',goods:stGoods.bakery({keeper:1,kx:20}),door:'l',doorC:c.red,box:[c.red,c.cream],shut:mix(c.cream,WH,.2),roof:c.wood,seed:3,rh:60}],[410,{w:396,uh:150,col:mix(c.must,c.cream,.2),trim:mix(c.a,c.wood,.4),awn:[c.red,c.cream],word:'TEA',goods:stGoods.tea(),door:'r',box:[c.pink,c.must],shut:c.a,roof:c.red,seed:6,rh:60,dark:[1]}]]),{...G,xa:-10,xb:530,xr:530});
  stWarp(p,806,640,F0([[0,{w:396,uh:160,col:mix(c.a,c.cream,.4),band:mix(c.green,c.wood,.35),awn:[c.must,c.cream],word:'FLOWERS',goods:stGoods.flowers(),door:'l',doorC:c.wood,box:[c.red,c.pink],shut:c.cream,roof:c.wood,seed:4,rh:60,dark:[0]}],[396,{w:410,uh:196,col:mix(c.cream,c.woodL,.3),trim:mix(c.a,c.wood,.4),awn:[c.red,c.cream],word:'BOOKS',goods:stGoods.books({keeper:1,kx:-10}),door:'r',doorC:c.a,box:[c.pink,c.cream],shut:c.red,roof:c.red,seed:9,rh:60}]]),{...G,xa:1070,xb:1610,xr:1070});
  // everyone and everything standing in the lane
  stDim=1;stNight(p,v=>{for(const[x,y,s,k]of[[1042,716,.7,'daffodils']]){stSh(v,c,x+2,y,44*s,7);v.at(x,y,s,()=>props[k](v))}stMat(v,c,800,700,126,28);
    stWho(v,c,672,744,.52,'mouse',{top:c.must,arms:'stPosy',eyes:'happy'});stWho(v,c,960,760,.6,'cat',{bow:c.red,arms:'wave',eyes:'happy'});
    v.at(1120,800,.9,()=>{stSh(v,c,0,3,60,10);props.board(v,c.wood)});
    stWho(v,c,366,846,.86,'fox',{scarf:c.a,arms:'rest',eyes:'happy'});stWho(v,c,546,866,.88,'owl',{scarf:c.must,arms:'wave'});stWho(v,c,1230,866,.94,'bunny',{top:c.pink,flop:1,arms:'togo'});
    for(const[x,y,s,k]of[[96,884,1.1,'marigold'],[1510,886,1.1,'cyclamen']]){stSh(v,c,x+2,y,48*s,9);v.at(x,y,s,()=>props[k](v))}},'#cdb9cd',L=>{stGlow(L,800,700,520,240,'#ffe9c4',.9);for(const x of[366,546,1230,1120])stGlow(L,x,760,190,200,'#ffe6be',.75)});stDim=0;
  stString(p,60,-34,1540,-34,62,9,1.2);stString(p,360,150,1240,150,34,8,.76,1);
  p.glow(800,470,520,380,'#ffc774',.3);for(const x of[640,960])p.glow(x,610,170,120,'#ffd58a',.3);p.glow(800,770,430,90,'#ffbf6e',.28);stEnd(p)}
const STREETS=[
 ['Blossom corner','Your pick, tidied up. The café window, its blue-green awning and front door beside a big blossom tree.',stBlossom],
 ['Main street','The café in the middle of a row of shops, with a bakery, a bookshop and tables outside.',stRow],
 ['Corner café','The café sits where two streets meet, with a clock tower and little shops down the lane.',stCorner],
 ['Market day','A small market in the square, with a clear path leading up to the café door.',stMarket],
 ['Lantern evening','The lane at dusk, lit by paper lanterns, with the café glowing at the end.',stEvening]];
