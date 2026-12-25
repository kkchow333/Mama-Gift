// Everything the game needs that the two scenes did not have yet, plus the scenes cut into layers.
const GS=1.5,c=HC,darkOf=()=>mix(HC.wood,HC.dark||'#4a2b2a',.62);let DARK=darkOf();const PAPER=.03*.55;
// hand lettering, drawn as pen strokes on a 100-high letter (baseline at 0)
const PEN2={l:[20,'M8 -100V-14Q8 0 18 -2'],o:[56,'M28 -58C-4 -58 -4 0 28 0S60 -58 28 -58Z'],v:[52,'M4 -58L26 -2L48 -58'],e:[56,'M6 -32H50C50 -66 4 -68 4 -29C4 6 40 6 50 -12'],f:[40,'M40 -94C24 -104 16 -92 16 -76V0M2 -56H34'],r:[40,'M8 -58V0M8 -32C12 -52 24 -60 38 -55'],m:[84,'M8 -58V0M8 -34C12 -64 42 -64 42 -34V0M42 -34C46 -64 76 -64 76 -34V0'],k:[50,'M8 -100V0M44 -56L10 -26M21 -34L46 0'],' ':[34,''],
 P:[62,'M10 0V-94H32C64 -94 64 -42 32 -42H10'],L:[56,'M10 -94V0H52'],A:[76,'M6 0L38 -94L70 0M18 -30H58'],Y:[68,'M6 -94L34 -46L62 -94M34 -46V0'],M:[92,'M10 0V-94L46 -36L82 -94V0'],E:[60,'M56 -94H10V0H57M10 -48H46'],N:[76,'M10 0V-94L66 0V-94'],U:[72,'M10 -94V-32C10 11 62 11 62 -32V-94']};
function pen(p,txt,x,y,h,col,lw,o={}){const s=h/100,gap=(o.gap??14),L=[...txt].map(k=>PEN2[k]),w=L.reduce((a,l)=>a+l[0]+gap,-gap)*s;let X=x-w/2;L.forEach((l,i)=>{const j=o.jit||0;if(l[1])p.at(X,y+[0,-3,2,-1,3][i%5]*j,s,()=>{if(o.sh)p.at(5,6,1,()=>p.l(l[1],o.sh,lw/s+1));p.l(l[1],col,lw/s)},[-1.5,1,-.6,2][i%4]*j);X+=(l[0]+gap)*s});return w}

// two new things for a bear's paws: an order pad with a pencil, and a big tray
const DOMEX={
 pad(p,kind,o,X,Y){const pn=o.pen||0;p.at(-4,-52*Y,1,()=>{p.f(R(-33,-50,66,82,7),c.wood,{sh:5});p.f(R(-14,-57,28,14,5),'#8d7a6c',{sh:2});p.f(R(-29,-46,58,6,2),c.cream,{sh:0})},-3);
  p.at(46*X+pn,-88*Y+Math.abs(pn)*.5,1,()=>{p.l('M0 0L-15 -34',c.must,8);p.l('M-15 -34L-17 -39',c.pink,8);},0);
  limb(p,kind,o,[-74*X,-100*Y],[-104*X,-52*Y],[-38*X,-48*Y],{w:[17,14.5,16],cuff:.8});limb(p,kind,o,[74*X,-100*Y],[106*X,-62*Y],[47*X+pn,-76*Y+Math.abs(pn)*.5],{w:[17,14.5,16],cuff:.8})},
 serve(p,kind,o,X,Y){p.f(E(0,-46*Y,112,20),mix(c.wood,DARK,.4),{sh:4});p.f(E(0,-51*Y,112,20),c.wood,{sh:5});p.f(E(0,-52*Y,98,14.5),mix(c.wood,c.woodL,.28),{sh:0});for(const s of[-1,1])limb(p,kind,o,[s*74*X,-100*Y],[s*122*X,-78*Y],[s*104*X,-50*Y],{w:[17,14.5,15.5]})},
 // two paws around something small, which the game draws between the body and the paws
 hands(p,kind,o,X,Y){const u=o.up||0;for(const s of[-1,1])limb(p,kind,o,[s*74*X,-100*Y],[s*(104+6*u)*X,(-58-16*u)*Y],[s*25*X,(-60-44*u)*Y],{w:[17,14.5,15],stripes:1,cuff:.8})},
 // rubbing a mug clean
 polish(p,kind,o,X,Y){const a=o.pen||0,dx=9*Math.cos(a),dy=6*Math.sin(a);limb(p,kind,o,[-74*X,-100*Y],[-112*X,-62*Y],[-34*X,-84*Y],{w:[17,14.5,16],cuff:.8});p.at(-6,-76*Y,1.2,()=>props.mug(p,c.a,{plain:1}),-6);p.at(22+dx,-88*Y+dy,1,()=>p.f(C([[-20,-15],[2,-20],[20,-10],[17,10],[4,20],[-14,14]],true,.9),mix(c.pink,c.cream,.2),{sh:4}));limb(p,kind,o,[74*X,-100*Y],[110*X,-64*Y],[34*X+dx,-86*Y+dy],{w:[17,14.5,16],cuff:.8})}};

const waiter=(o={})=>p=>critter(p,'bear',{build:'dome',fur:'honey',apron:c.cream,mark:c.red,arms:'rest',eyes:'dot',...o});
// a round table seen from the chair: gingham in perspective
function bigTable(p,low=960){const cx=800,cy=1016,rx=1010,ry=376,V=150,rows=[640,668,700,738,783,836,900,976,1066,1172,1300];let d='';
 for(let i=-13;i<=13;i+=2){const a=x=>cx+x*(620-V)/750*1,b=x=>cx+x*(low-V)/750;d+=P([a((i-.5)*82),620],[a((i+.5)*82),620],[b((i+.5)*82),low],[b((i-.5)*82),low])}
 for(let i=0;i<rows.length-1;i+=2)d+=P([-60,rows[i]],[1660,rows[i]],[1660,rows[i+1]],[-60,rows[i+1]]);
 p.f(E(cx,cy+10,rx+10,ry+16),mix(c.pink,c.wood,.4),{sh:0,a:.5,edge:4});p.f(E(cx,cy,rx,ry),c.pink,{sh:16,x:[[d,c.cream,.9,.72]]});p.d(E(cx,cy+6,rx-26,ry-15),3,c.pink)}
const sit=(p,x,y,rx,ry)=>p.f(E(x,y,rx,ry),mix(c.pink,c.wood,.5),{sh:0,a:.42,edge:2.5,nr:1,nl:1,tooth:0});
// drawn at the size they have on the table. [name, scale, shadow width, drawing]
const FOODS={latte:[2,38,p=>props.latteMug(p)],matcha:[1.5,32,p=>props.icedMatcha(p)],soda:[1.42,36,p=>props.creamSoda(p)],
 shortcake:[1.75,78,p=>props.shortcake(p)],rollcake:[1.75,80,p=>props.rollcake(p)],pudding:[1.6,34,p=>props.pudding(p)],pancakes:[1.75,80,p=>props.pancakes(p)],jelly:[1.75,36,p=>props.matchaJelly(p)],
 croissant:[1.8,76,p=>{dish(p,{},()=>plateF(p,76,28,PLATEB,WH));p.at(0,-15,1.45,()=>props.croissant(p))}],omurice:[1.7,86,p=>props.omurice(p)],steak:[1.6,98,p=>props.steak(p)],
 tea:[1.7,50,p=>props.teaCup(p)],coffee:[1.5,32,p=>props.iceCoffee(p)],float:[1.3,34,p=>props.chocoFloat(p)],
 sando:[1.65,84,p=>props.fruitSando(p)],curry:[1.7,88,p=>props.curry(p)],pasta:[1.7,86,p=>props.pasta(p)],toast:[1.85,74,p=>props.toast(p)]};

// ---- the menu: one printed sheet with a double-line frame, an arched title and thin boxes. The game lays the words over it (site/game.js)
// serif capitals for the title, on a 100-high letter with the baseline at 0 (outlines of Old Standard TT Bold, OFL)
const SERIF={' ':[26,''],
 C:[66.0,'M7-35.6Q7-45.7 10.4-54.2Q13.8-62.8 20.1-67.9Q26.5-73 35-73Q38.7-73 41.9-71.8Q45-70.5 48.5-68.1Q50.8-66.6 51.9-66.6Q52.7-66.6 53.2-67Q53.7-67.5 54.1-68.5L55.9-72.2L59.2-72.2L59.2-41.5L56-41.5Q53.7-54.4 48-62.1Q42.4-69.8 35-69.8Q30.3-69.8 27.1-65.2Q24-60.6 24-50.6L24-20.6Q24-10.7 27.6-6Q31.1-1.4 36-1.4Q47.9-1.4 53.7-12.3Q56.6-17.6 57.6-27.5L61.2-27.5Q60.9-23.1 59.9-18.6Q58.8-14.2 57.1-10.9Q54-4.9 48.6-1.6Q43.3 1.8 36 1.8Q26.7 1.8 20.1-3.5Q13.6-8.7 10.3-17.2Q7-25.8 7-35.6Z'],
 A:[75.4,'M4.4-3.2L7.8-3.2Q10.8-3.2 13.1-5.5Q15.4-7.9 16.6-11.3L37.7-73L41.9-73L63.3-8.3Q65-3.2 69.2-3.2L73.2-3.2L73.2 0L38.1 0L38.1-3.2L45.3-3.2Q46.5-3.2 47.2-4.2Q48-5.1 48-6.4Q48-7.5 47.4-9.3L44.2-18.9L23.2-18.9L21.1-12.8Q20-10 20-7.7Q20-5.9 21.4-4.5Q22.9-3.2 25.2-3.2L29.9-3.2L29.9 0L4.4 0ZM24.5-22.6L43-22.6L33.9-50.1Z'],
 F:[67.0,'M6.2-3.2L13.2-3.2Q14.6-3.2 15.1-3.8Q15.6-4.3 15.6-5.6L15.6-65.6Q15.6-67 15.1-67.5Q14.6-68 13.2-68L6.2-68L6.2-71.2L62.6-71.2L63.4-43.8L60.2-43.8Q60.2-44.6 59.2-49.2Q58.2-53.8 56.6-57.1Q54.5-61.6 51-64.8Q47.4-68 43-68L32.8-68Q31.5-68 30.9-67.5Q30.4-67 30.4-65.6L30.4-38L35.5-38Q38.2-38 40.5-40.2Q42.8-42.4 44.1-45.6Q45.5-48.9 45.5-51.8L48.7-51.8L48.7-20.5L45.5-20.5Q45.5-23.5 44.1-26.8Q42.8-30 40.5-32.2Q38.2-34.4 35.5-34.4L30.4-34.4L30.4-5.6Q30.4-4.3 30.9-3.8Q31.5-3.2 32.8-3.2L41.9-3.2L41.9 0L6.2 0Z'],
 É:[69.0,'M34-77.8L42.9-91.6Q44-93.4 45.2-94.1Q46.4-94.8 47.8-94.8Q49.6-94.8 50.8-93.7Q52-92.6 52-90.8Q52-88.1 49.2-86L36-76ZM6.2-3.2L13.2-3.2Q14.6-3.2 15.1-3.8Q15.6-4.3 15.6-5.6L15.6-65.6Q15.6-67 15.1-67.5Q14.6-68 13.2-68L6.2-68L6.2-71.2L62.4-71.2L63-48L59.8-48Q59.8-48.7 58.8-52.5Q57.7-56.3 55.8-59.4Q53.5-63.4 50.5-65.7Q47.5-68 43.8-68L32.8-68Q31.5-68 30.9-67.5Q30.4-67 30.4-65.6L30.4-38L35.5-38Q38.2-38 40.5-40.2Q42.8-42.4 44.1-45.6Q45.5-48.9 45.5-51.8L48.7-51.8L48.7-20.5L45.5-20.5Q45.5-23.5 44.1-26.8Q42.8-30 40.5-32.2Q38.2-34.4 35.5-34.4L30.4-34.4L30.4-5.6Q30.4-4.3 30.9-3.8Q31.5-3.2 32.8-3.2L43.7-3.2Q49.2-3.2 52.9-7.6Q56.6-12 58.5-17.4Q59.3-19.7 59.9-23.1Q60.5-26.5 60.6-27.6L63.8-27.6L63.2 0L6.2 0Z'],
 M:[89.0,'M19.9-53.7L19.2-53.7L19.2-12.2Q19.2-7.7 22.2-5.5Q25.3-3.2 29.6-3.2L29.6 0L4.8 0L4.8-3.2Q9.1-3.2 12.2-5.5Q15.2-7.7 15.2-12.2L15.2-65.6Q15.2-67 14.7-67.5Q14.2-68 12.8-68L4.8-68L4.8-71.2L28.7-71.2L47-22L60.4-71.2L85.8-71.2L85.8-68L78.8-68Q77.5-68 77-67.5Q76.4-67 76.4-65.6L76.4-5.6Q76.4-4.3 77-3.8Q77.5-3.2 78.8-3.2L85.8-3.2L85.8 0L52.2 0L52.2-3.2L59.2-3.2Q60.6-3.2 61.1-3.8Q61.6-4.3 61.6-5.6L61.6-62.5L44.2 1.2L40.3 1.2Z'],
 E:[69.0,'M6.2-3.2L13.2-3.2Q14.6-3.2 15.1-3.8Q15.6-4.3 15.6-5.6L15.6-65.6Q15.6-67 15.1-67.5Q14.6-68 13.2-68L6.2-68L6.2-71.2L62.4-71.2L63-48L59.8-48Q59.8-48.7 58.8-52.5Q57.7-56.3 55.8-59.4Q53.5-63.4 50.5-65.7Q47.5-68 43.8-68L32.8-68Q31.5-68 30.9-67.5Q30.4-67 30.4-65.6L30.4-38L35.5-38Q38.2-38 40.5-40.2Q42.8-42.4 44.1-45.6Q45.5-48.9 45.5-51.8L48.7-51.8L48.7-20.5L45.5-20.5Q45.5-23.5 44.1-26.8Q42.8-30 40.5-32.2Q38.2-34.4 35.5-34.4L30.4-34.4L30.4-5.6Q30.4-4.3 30.9-3.8Q31.5-3.2 32.8-3.2L43.7-3.2Q49.2-3.2 52.9-7.6Q56.6-12 58.5-17.4Q59.3-19.7 59.9-23.1Q60.5-26.5 60.6-27.6L63.8-27.6L63.2 0L6.2 0Z'],
 N:[76.4,'M21.8-51.7L21.4-51.7L21.4-13.6Q21.4-9 24.9-6.1Q28.5-3.2 34-3.2L34 0L4.8 0L4.8-3.2Q10.3-3.2 13.8-6.1Q17.4-9 17.4-13.6L17.4-56.3Q17.4-57.4 17.2-57.9Q17-58.4 16.3-59.4L12.3-65.4Q11.3-66.9 10.1-67.5Q8.9-68 6.6-68L4.8-68L4.8-71.2L27-71.2L59-25.5L59-57.6Q59-62.2 55.5-65.1Q51.9-68 46.4-68L46.4-71.2L75.6-71.2L75.6-68Q70.1-68 66.5-65.1Q63-62.2 63-57.6L63 1.8L59.2 1.8Z'],
 U:[79.4,'M15.6-23.7L15.6-65.6Q15.6-67 15.1-67.5Q14.6-68 13.2-68L6.8-68L6.8-71.2L39.2-71.2L39.2-68L32.8-68Q31.5-68 30.9-67.5Q30.4-67 30.4-65.6L30.4-19.8Q30.4-10.6 33.9-6.4Q37.4-2.2 44.7-2.2Q49.6-2.2 53.5-4.6Q57.4-7 59.6-11Q61.8-15 61.8-19.8L61.8-59Q61.8-63.5 58.8-65.8Q55.7-68 51.4-68L51.4-71.2L76.2-71.2L76.2-68Q71.9-68 68.8-65.8Q65.8-63.5 65.8-59L65.8-20.8Q65.8-14.5 63-9.3Q60.1-4.2 54.6-1.2Q49.2 1.8 41.9 1.8Q32.9 1.8 27-1.8Q21.1-5.3 18.4-11.1Q15.6-16.8 15.6-23.7Z'],
 B:[71.0,'M6.2-3.2L13.2-3.2Q14.6-3.2 15.1-3.8Q15.6-4.3 15.6-5.6L15.6-65.6Q15.6-67 15.1-67.5Q14.6-68 13.2-68L6.2-68L6.2-71.2L41.4-71.2Q47.3-71.2 52.5-69Q57.6-66.8 60.7-63Q63.8-59.1 63.8-54.2Q63.8-47.6 58.9-43.5Q54-39.4 46.9-37.5L46.9-36.9Q51.5-36.2 56-34Q60.4-31.7 63.3-28Q66.2-24.3 66.2-19.4Q66.2-13.3 63-8.9Q59.8-4.5 54.5-2.2Q49.1 0 42.7 0L6.2 0ZM39.6-38.8Q45-38.8 46.9-42.6Q48.8-46.5 48.8-54.2Q48.8-60.7 46.5-64.3Q44.2-68 40.2-68L32.8-68Q31.5-68 30.9-67.5Q30.4-67 30.4-65.6L30.4-38.8ZM39.6-3.2Q44.9-3.2 47.5-6.8Q50.2-10.3 50.2-19.4Q50.2-28.5 47.5-32Q44.9-35.6 39.6-35.6L30.4-35.6L30.4-5.6Q30.4-4.3 30.9-3.8Q31.5-3.2 32.8-3.2Z'],
 R:[73.0,'M45.6-12.6L45.6-25Q45.6-29.8 43.2-33.1Q40.9-36.4 36-36.4L30.4-36.4L30.4-5.6Q30.4-4.3 30.9-3.8Q31.5-3.2 32.8-3.2L41.6-3.2L41.6 0L6.2 0L6.2-3.2L13.2-3.2Q14.6-3.2 15.1-3.8Q15.6-4.3 15.6-5.6L15.6-65.6Q15.6-67 15.1-67.5Q14.6-68 13.2-68L6.2-68L6.2-71.2L38.6-71.2Q49.4-71.2 56-66.5Q62.6-61.7 62.6-53.6Q62.6-46.7 57.5-42.7Q52.5-38.7 44.2-37.7L44.2-37Q52-35.6 56.2-31.4Q60.4-27.3 60.4-18.5L60.4-7.4Q60.4-3.2 63.2-3.2Q65.8-3.2 67-7.5Q68.2-11.8 68.2-18L71.4-18Q71.4-8.3 68.8-3Q66.2 2.4 59.5 2.4Q53.1 2.4 49.4-1.4Q45.6-5.2 45.6-12.6ZM37.1-39.6Q42.4-39.6 44.5-43.5Q46.6-47.4 46.6-54.4Q46.6-61.2 44.5-64.6Q42.4-68 37.1-68L32.8-68Q31.5-68 30.9-67.5Q30.4-67 30.4-65.6L30.4-39.6Z']};
// letters on a gentle arch: x, y is the baseline in the middle, r the radius of the arch
function arched(p,txt,x,y,s,gap,r,col){const L=[...txt].map(k=>SERIF[k]);let X=-(L.reduce((a,l)=>a+l[0]+gap,-gap)*s)/2;for(const[w,d]of L){const a=(X+w*s/2)/r;if(d)p.at(x+Math.sin(a)*r,y+(1-Math.cos(a))*r,s,()=>p.at(-w/2,0,1,()=>p.f(d,col,{sh:0,edge:.35,amp:.45,tooth:.5})),a*180/Math.PI);X+=(w+gap)*s}}
const inkOf=()=>mix(DARK,'#24161a',.5),goldOf=()=>mix(c.must,c.wood,.42),sheetOf=()=>mix(c.cream,'#fffdf7',.62);
// a frame whose corners bend inward around a small square, and whose top rises in the middle
const frameLine=(x,y,w,h,n,up=0,half=330)=>`M${x+n} ${y}`+(up?`H${800-half}Q800 ${y-up*2} ${800+half} ${y}`:'')+`H${x+w-n}A${n} ${n} 0 0 0 ${x+w} ${y+n}V${y+h-n}A${n} ${n} 0 0 0 ${x+w-n} ${y+h}H${x+n}A${n} ${n} 0 0 0 ${x} ${y+h-n}V${y+n}A${n} ${n} 0 0 0 ${x+n} ${y}Z`;
// ---- the food on the menus: the same drawings on their own plates, all about the same size
const DISHES={shortcake:[1.55,82],rollcake:[1.5,86],pudding:[1.32,92],pancakes:[1.5,84],jelly:[1.5,94],sando:[1.5,80],omurice:[1.62,62],curry:[1.6,62],pasta:[1.62,62],toast:[1.75,62],croissant:[1.75,62],steak:[1.48,64]};
// ---- the food and drinks up close, twice as large, for eating (site/game.js cuts the bites and lowers the drink).
// some keeps only the strokes of a finished drawing whose number passes the test
const some=(p,ok,fn)=>{const f=p.f;let i=0;p.f=function(...a){return ok(i++)?f.apply(this,a):this};try{fn()}finally{delete p.f}};
// crumbs, drops and smears on the dish. They lie under the food, so they only show once it is eaten
const bits=(p,col,pts,sh=1)=>p.f(pts.map(([x,y,r])=>C([[x-r,y],[x-r*.2,y-r*.7],[x+r,y-r*.25],[x+r*.7,y+r*.5],[x-r*.4,y+r*.6]],true,.9)).join(''),col,{sh,edge:.8});
const smear=(p,col,pts,a=.6)=>p.f(C(pts,true,.9),col,{sh:0,a,edge:2,dry:.36});
const SAUCE=()=>mix(c.red,'#d9602f',.35),near=(p,n,fn)=>{p.box=[470,190,660,710];p.at(800,800,2,()=>fn(FOODS[n]))};
// what is left on each dish once the food is eaten
const PLATED={shortcake:p=>{smear(p,CREAMY,[[-34,-26],[-6,-34],[26,-26],[2,-18]],.9);bits(p,'#e0bd72',[[-30,-22,2.8],[-8,-32,2],[16,-22,3],[32,-28,2.2]]);bits(p,'#e0604c',[[-16,-18,2]])},
 rollcake:p=>{smear(p,CREAMY,[[-30,-28],[-4,-36],[28,-28],[4,-20]],.9);bits(p,OLIVE,[[-34,-22,2.8],[-10,-34,2.2],[14,-22,3],[34,-30,2.2]])},
 pudding:p=>{smear(p,'#a9602c',[[-34,-62],[-2,-69],[34,-63],[2,-55]],.9);bits(p,'#f5d47e',[[-18,-60,2.8],[10,-66,2.2],[26,-58,2.4]])},
 pancakes:p=>{smear(p,'#a9602c',[[-32,-28],[-4,-38],[32,-28],[2,-18]],.8);bits(p,'#d9974c',[[-26,-22,2.8],[-6,-32,2.2],[18,-22,3],[34,-30,2.2]]);bits(p,'#4f6596',[[8,-26,2]])},
 jelly:p=>bits(p,'#7c9132',[[-22,-38,3],[-4,-34,2.4],[14,-40,3],[28,-36,2.2]]),
 croissant:p=>bits(p,'#d98f45',[[-36,-26,3],[-20,-34,2.2],[-4,-24,3.4],[14,-32,2.6],[30,-25,3],[40,-31,1.8],[-26,-20,1.8]]),
 omurice:p=>{smear(p,'#d9523c',[[-20,-32],[14,-42],[42,-32],[16,-22]],.8);bits(p,'#f4c95c',[[-36,-30,3],[-14,-22,2.4],[36,-20,2.6]]);bits(p,'#8a9f45',[[-50,-34,2.4]])},
 pasta:p=>{smear(p,'#d9523c',[[-34,-34],[0,-46],[40,-34],[10,-22]],.75);p.l('M-36 -28q9 -8 18 -1M20 -22q8 4 14 -3','#dba54e',3)},
 curry:p=>{smear(p,CURRY,[[-6,-30],[22,-46],[52,-32],[22,-18]],.8);p.f(dotsAt([[-46,-32],[-32,-24],[-28,-42],[-14,-28]],2.4),CREAMY,{sh:0});bits(p,CARROT,[[28,-24,2.6]])},
 toast:p=>bits(p,'#b9743a',[[-30,-28,2.6],[-12,-20,2],[4,-32,2.8],[20,-22,2.4],[34,-30,2.2]]),
 sando:p=>{smear(p,CREAMY,[[-38,-26],[-18,-32],[-4,-26],[-20,-18]],.85);bits(p,'#d9a45e',[[-48,-24,2.8],[-6,-20,2.2],[16,-30,2.8],[36,-22,3],[50,-30,2]]);bits(p,'#e0604c',[[26,-20,2]])},
 steak:p=>{smear(p,'#8a5030',[[-34,-42],[0,-50],[36,-42],[2,-33]],.8);bits(p,'#6f8f3e',[[44,-46,2.4]]);bits(p,CARROT,[[-26,-52,2.4]])}};
// each dish as its own pictures: the empty dish, the food, and where there is one the front of the bowl and the second helping
const plated=n=>{const[s,sw,fn]=FOODS[n],piece=(q,part,first,after)=>[n+q,p=>near(p,n,()=>{if(first)first(p);p.at(0,0,s,()=>{p.only=[part];fn(p);p.only=null;if(after)after(p)})})];
 return[piece('Dish','dish',p=>sit(p,0,2,sw*s*1.04,sw*s*.2+5),PLATED[n]),piece('Food','body'),...(['pudding','jelly'].includes(n)?[piece('Front','front')]:[]),...(n==='sando'?[piece('Second','second')]:[])]};
const inGlass=(p,n,fn)=>near(p,n,()=>p.at(0,0,FOODS[n][0],fn)),shade=(p,n)=>{const[s,sw]=FOODS[n];sit(p,0,2,sw*s*1.04,sw*s*.2+5)};
// a glass: its back, its front line, the drink, one ice cube (upright, in the middle of the picture) and what floats on top
const poured=(n,pts,foot,mid,o={})=>{const k=foot?5:2,g=p=>glass(p,pts,foot,()=>{});return[[n+'Cup',p=>{near(p,n,()=>shade(p,n));inGlass(p,n,()=>{some(p,i=>i<k,()=>g(p));if(o.straw)p.l('M2 -22L10 -110L19 -168L2 -190','#eb9a4a',7.5)})}],[n+'Front',p=>inGlass(p,n,()=>some(p,i=>i>=k,()=>g(p)))],[n+'Drink',p=>inGlass(p,n,()=>mid(p,prof(pts)))],
 ...(o.ice?[[n+'Ice',p=>inGlass(p,n,()=>cube(p,0,-80,10,o.ice))]]:[]),...(o.top?[[n+'Top',p=>inGlass(p,n,()=>o.top(p,prof(pts)))]]:[])]};
const HOT=(n,ok,wall,y,rx,inner,drink)=>[[n+'Cup',p=>{near(p,n,()=>shade(p,n));inGlass(p,n,()=>some(p,ok,()=>FOODS[n][2](p)))}],
 // the opening of the cup and the drink in it, seen half from above. The game flattens them
 [n+'Rim',p=>inGlass(p,n,()=>{p.f(E(0,y,rx,rx*.5),wall(),{sh:0});p.f(E(0,y,inner,inner*.5),mix(wall(),DARK,.2),{sh:0,x:[[E(0,y+inner*.16,inner*.86,inner*.36),mix(wall(),DARK,.08),4]]})})],[n+'Drink',p=>inGlass(p,n,()=>drink(p,y,inner))]];
const NEAR=[...Object.keys(PLATED).flatMap(plated),
 ...poured('soda',TULIP,[34,40],(p,w)=>{const k='#79a85a';liquid(p,w,-128,-39,k,{x:[[E(-14,-112,2.4)+E(10,-60,2.6)+E(-8,-52,2)+E(17,-108,2)+E(2,-92,2.2),mix(k,WH,.5),1]]})},{ice:'#79a85a',top:(p,w)=>{p.f(band(w,-138,-122,4),mix('#79a85a',WH,.78),{sh:0});p.at(-2,-138,1,()=>scoop(p,30,'#fbeec4'));cherry(p,4,-176,9,9);cherry(p,17,-170,9,-2)}}),
 ...poured('coffee',TUMB,null,(p,w)=>{const k='#74432b';liquid(p,w,-108,-8,k,{x:[[band(w,-108,-92,5),mix(k,'#3b2018',.45),4]]});p.l('M10 -108L1 -36',mix('#e98d35',k,.45),7)},{ice:'#74432b',straw:1}),
 ...poured('matcha',TUMB,null,(p,w)=>{liquid(p,w,-64,-8,'#fbf0d8',{sh:0});liquid(p,w,-110,-56,'#93a84c',{wb:9,sh:0,x:[[band(w,-66,-52,5,0,9),mix('#93a84c',WH,.45),5,.8]]})},{ice:'#93a84c',top:p=>{p.at(0,-124,1,()=>swirlTop(p,29,34));p.at(12,-150,1,()=>mintLeaf(p,.8),10)}}),
 ...poured('float',TALL,[33,42],(p,w)=>liquid(p,w,-156,-41,'#7a432b',{x:[[`M${-w(-90)+10} -90Q-20 -60 -6 -52`,'#4f2718',2,.9,8]]}),{top:p=>{p.at(-18,-160,1,()=>wafer(p,58),-17);p.at(0,-160,1,()=>swirlTop(p,33,46));cherry(p,16,-192,9.5,6)}}),
 ...HOT('latte',i=>i<3,()=>mix(c.a,WH,.35),-84,31,27,(p,y,r)=>p.f(E(0,y,r,r*.5),'#c98f5a',{sh:0,x:[[E(0,y,r*.6,r*.3),'#f7e4c6',1.4]]})),
 ...HOT('tea',i=>i<4||i>5,()=>mix(TEACUP,c.wood,.1),-60,31,27,(p,y,r)=>p.f(E(0,y,r,r*.5),'#b4672f',{sh:0,x:[[E(-r*.3,y-r*.16,r*.42,r*.12),'#cf8a4d',3]]})),
 ['steam',p=>near(p,'tea',()=>p.at(0,-60,1.7,()=>props.steam(p,0,0,54)))]];

// ---- the animals, cut into pieces that the game can turn and move: tail, ears, face, arms and the rest.
// cut(area, drawing, [name, pieces, pose]…). A piece turns around the point where it is attached
const cut=(box,draw,...L)=>L.map(([n,only,o={}])=>[n,p=>{p.box=box;p.only=only.split(' ');draw(p,o)}]);
const EARS=[['ear0','ear0'],['ear1','ear1']],FACES=[['f0','face',{eyes:'dot'}],['f1','face',{eyes:'sleep'}],['f2','face',{eyes:'happy'}]],SIDE=[['s0','face',{look:1}],['s1','face',{look:1,eyes:'sleep'}]],LEGS=[['shadow','shadow'],['legL','legL'],['legR','legR']],ARMS=[['armL','armL'],['armR','armR'],['wave','wave',{arms:'wave',wv:4}]];
const PAGES5=[.1,.3,.43,.67,.9].map((turn,i)=>['page'+i,'page',{turn}]),STREET=(p,fn)=>p.at(0,-STVIEW.up*STVIEW.k,STVIEW.k,fn);
const ANIMALS={
 greet:cut([1290,600,310,300],(p,o)=>STREET(p,()=>stWho(p,c,1293,804,.84,'bear',{fur:'honey',apron:c.cream,mark:c.red,arms:'rest',flip:1,...o})),['body','body tail shadow legL legR'],...EARS,...FACES,...ARMS),
 squirrel:cut([240,540,340,310],(p,o)=>STREET(p,()=>p.at(388,756,.82,()=>critter(p,'squirrel',{build:'sitter',arms:'book',top:c.red,thing:c.must,tailK:1.5,...o}))),['tail','tail'],['body','body'],['head','head'],...EARS,...FACES,['front','front'],...PAGES5),
 // the bear behind the window. Each is a small piece of the street, window bars and all
 win:[['blink',{eyes:'sleep'}],['happy',{eyes:'happy'}],...[-14,0,14].map((wv,i)=>['wave'+i,{eyes:'happy',arms:'wave',wv}])].map(([n,o])=>[n,p=>{p.box=[646,396,200,150];window.NOBEAR=1;window.WINPOSE=o;try{stBlossom(p,c)}finally{window.WINPOSE=null}}]),
 barista:cut([150,240,320,340],(p,o)=>p.at(306,548,1.06,()=>critter(p,'bear',{build:'dome',fur:'cream',apron:c.pink,arms:'rest',mark:c.cream,...o})),['body','body tail'],...EARS,...FACES,...ARMS,...[0,1,2,3].map(i=>['polish'+i,'front',{arms:'polish',pen:i*Math.PI/2}]),['hands','front',{arms:'hands',up:.75}]),
 mouse:cut([1060,400,320,310],(p,o)=>p.at(1226,652,.96,()=>critter(p,'mouse',{build:'onepiece',sit:1,arms:'rest',top:c.must,shape:{bh:.92,bw:.97},...o})),['body','body foot'],['tail','tail'],...EARS,...FACES,...[0,.35,.7,1].map((reach,i)=>['fork'+i,'front',{reach,fork:2}]),['fork4','front',{reach:.5,fork:1}],['arm','front']),
 bunny:cut([1330,310,270,370],(p,o)=>p.at(1466,652,.96,()=>critter(p,'bunny',{build:'dome',sit:1,arms:'hold',bow:c.pink,...o})),['body','body tail'],...EARS,...FACES,...[0,.3,.65,1].map((up,i)=>['sip'+i,'front',{up}])),
 tiger:cut([350,420,330,300],(p,o)=>{p.part('shadow',()=>shadow4(p,c,512,692,80,13));p.at(512,690,.92,()=>critter(p,'tiger',{build:'dome',scarf:c.red,arms:'rest',...o}))},['body','body'],['tail','tail'],...EARS,...FACES,...SIDE,...LEGS,...ARMS,...[0,.5,1].map((up,i)=>['hands'+i,'front',{arms:'hands',up}])),
 hog:cut([160,570,330,310],(p,o)=>p.at(300,846,1,()=>{p.f('M-46 -60l-8 62h15l9 -60ZM46 -60l8 62h-15l-9 -60Z',c.wood,{sh:4});p.at(0,-46,.92,()=>critter(p,'hedgehog',{build:'onepiece',sit:1,arms:'book',shape:{bh:.93},...o}))}),['body','body front'],['foot','foot'],...FACES,...PAGES5),
 home:cut([560,420,420,330],(p,o)=>p.at(724,716,1,()=>{p.part('shadow',()=>shadow4(p,c,0,4,92,16));waiter({arms:'coffee',...o})(p)}),['body','body tail'],['armL','armL'],['tray','thing'],...EARS,...FACES,...SIDE,...LEGS),
 // two neighbors who walk past outside. They are painted in the middle of the street, the cat already facing left
 fox:cut([580,560,440,340],(p,o)=>STREET(p,()=>stWho(p,c,700,812,.8,'fox',{top:c.a,arms:'stBag',...o})),['body','body'],['tail','tail'],['armL','armL'],['bag','thing'],...EARS,...FACES,...SIDE,...LEGS),
 cat:cut([580,560,440,340],(p,o)=>STREET(p,()=>stWho(p,c,700,812,.76,'cat',{bow:c.red,arms:'stPosy',flip:1,...o})),['body','body'],['tail','tail'],['armL','armL'],['bag','thing'],...EARS,...FACES,...SIDE,...LEGS),
 // up close, at the table. The bear stands at 800,730, twice as big
 big:cut([500,190,620,560],(p,o)=>p.at(800,730,2,()=>waiter(o)(p)),['body','body tail legL legR'],...EARS,...FACES,...ARMS,...[0,-7,6].map((pen,i)=>['pad'+i,'front',{arms:'pad',pen}]),['serve','front',{arms:'serve'}])};

// the printed sheet: paper, a soft band with thin slanting strokes, and a double line around it
const printed=(p,fn)=>{const ink=inkOf(),line=(d,k,w)=>p.l(d,k,w,{amp:.4,tooth:.4}),band=mix(c.cream,DARK,.24);
  p.f(R(126,18,1360,878,5),DARK,{sh:0,a:.32,edge:8});p.f(R(122,8,1356,880,3),sheetOf(),{sh:7,shc:mix(c.cream,c.wood,.3)});
  // the soft band outside the frame, with thin slanting strokes, and the corner squares
  const B=[R(178,24,286,13,1),R(1136,24,286,13,1),R(138,66,13,764,1),R(1449,66,13,764,1),R(178,859,1244,13,1)];let q='';for(let x=182;x<1420;x+=9){if(x<460||x>1138)q+=`M${x} 36l7 -11`;q+=`M${x} 871l7 -11`}for(let y=72;y<828;y+=9)q+=`M139 ${y}l11 -7M1450 ${y}l11 -7`;
  for(const d of B)p.f(d,band,{sh:0,edge:.6});p.l(q,mix(band,sheetOf(),.6),1.4,{amp:.3,tooth:0});for(const x of[139,1441])for(const y of[25,851])p.f(R(x,y,20,20,1),band,{sh:0,edge:.6});
  line(frameLine(156,42,1288,812,26,15),ink,3);line(frameLine(163,49,1274,798,26,15),ink,1.5);
  fn()};

// tall screens see more of the ground: each scene goes on below its picture, from BELOW down, and fades in over the picture's edge
const BELOW=884,under=(p,fn)=>{p.box=[0,0,W,346];p.at(0,-BELOW,1,fn);const S=GS,q=p.g.createLinearGradient(0,0,0,16*S);q.addColorStop(0,'#0000');q.addColorStop(1,'#000');p.g.save();p.g.globalCompositeOperation='destination-in';p.g.fillStyle=q;p.g.fillRect(0,0,p.cv.width,p.cv.height);p.g.restore()};
const MORE=[['street',p=>under(p,()=>p.at(0,-STVIEW.up*STVIEW.k,STVIEW.k,()=>stPave(p,c,736,900,null,{to:1130})))],
 ['floor',p=>under(p,()=>p.f(R(-20,596,1640,660,0),c.floor,{sh:0,nl:1,x:[[marks(21,-20,596,1440,660,60,220,9),c.floorD,2,.4],[tiles(-20,596,1640,324,660),c.tile2||mix(c.floor,c.cream,.75),1.3,.75]]}))],
 ['cloth',p=>under(p,()=>bigTable(p,1260))]];

const LAYERS={...ANIMALS,more:MORE,
 // ---- outside
 out:p=>{window.NOBEAR=1;stBlossom(p,c);const S=GS,[x,y,w,h]=LEAF;p.g.clearRect(x*S,y*S,w*S,h*S)},
 leaf:p=>{p.at(0,-STVIEW.up*STVIEW.k,STVIEW.k,()=>p.at(1130,736,1,()=>stDoor(p,c,204,404,{nosign:1,woodp:1,plainfan:1})));keep(p,LEAF)},
 play:p=>{p.f(R(664,790,272,92,22),mix(c.wood,DARK,.45),{sh:5,a:.35});p.f(R(660,782,272,92,22),c.wood,{sh:8});p.f(R(669,791,254,74,15),c.a,{sh:7});p.d(R(678,800,236,56,10),3,c.a);pen(p,'PLAY',796,849,42,c.cream,8.4,{gap:26,sh:mix(c.a,DARK,.55)})},
 // ---- inside
 back:p=>{const hz=596;wallFloor(p,c,-20,-20,1640,hz,920,{stripe:46,panel:140,tiles:c.tile2||mix(c.floor,c.cream,.75)});{let d='';for(let i=10;i<1600;i+=92)d+=R(i,hz-106,64,78,3);p.d(d,2.6,c.panel)}p.f(P([640,600],[1010,600],[1190,900],[640,900]),c.beam||'#fff6d8',{sh:0,a:.42,edge:12,nl:1,nr:1,tooth:0});
  p.at(...WINAT,()=>{WINDOWS[WALL.win][1](p,c);if(WALL.win)for(const[x,k,s]of[[646,'roses',.76],[738,'daffodils',.74],[926,'cyclamen',.74],[1016,'violet',.78]])p.at(x,488,s,()=>props[k](p))});SHELVES[WALL.shelf][1](p,c);PICS[WALL.pic][1](p,c);
  p.f(R(1130,470,440,150,26),c.a,{sh:14,x:[[stripes(1150,480,400,130,34),mix(c.a,c.cream,.35),1.2,.7]]});p.d(R(1140,480,420,130,20),3,c.a);p.at(1190,590,1,()=>props.cushion(p,c.pink,{heart:c.cream}));p.at(1520,590,1,()=>props.cushion(p,c.must,{check:c.cream}));p.f(R(1112,592,476,52,18),mix(c.a,c.cream,.25),{sh:8}).f(R(1130,640,440,40,6),c.wood,{sh:5});p.d('M1126 630H1574',2.6,c.a);p.d('M1140 668H1560',2.4,c.wood);
  shadow4(p,c,1356,756,120,18);shadow4(p,c,300,852,92,17);shadow4(p,c,140,876,84,14);shadow4(p,c,880,874,230,28);shadow4(p,c,1500,884,120,16);p.at(1420,884,.8,()=>props.wateringCan(p,1));p.at(1530,890,1.3,()=>props.tulips(p));
  for(const x of[230,430])p.at(x,-10,1,()=>props.pendant(p,30,c.a,{tulip:1}));p.at(1330,-10,1.1,()=>props.pendant(p,30,c.a,{tulip:1}));p.glow(830,290,560,430,'#fff3cf',.12)},
 counter:p=>{counter(p,c,70,470,540,152,{kind:'tile',col:c.a});p.d(R(82,508,516,108,6),3,c.a);p.d('M66 486H614',2.4,c.woodL);p.at(150,468,.95,()=>props.machine(p,c.pink,{m:c.cream}));p.at(556,471,.8,()=>props.dome(p))},
 corner:p=>p.at(1356,752,1,()=>{props.table(p,270,122,T(c),{cloth:c.cream,check:c.pink});p.at(-52,-112,.74,()=>props.shortcake(p));p.at(34,-110,.56,()=>props.creamSoda(p))}),
 hogtable:p=>p.at(140,874,1,()=>{props.table(p,180,104,T(c));p.at(0,-98,.78,()=>props.coffeeCup(p))}),
 chair:p=>p.at(1018,860,1.12,()=>CHAIRS[WALL.chair][1](p,c)),
 table:p=>{p.at(850,872,1,()=>props.table(p,300,138,T(c),{cloth:c.pink,check:c.cream}));p.at(784,742,.82,()=>props.bottle(p));p.at(884,756,.74,()=>stTableMenu(p,c))},
 // ---- at the table. The bear stands at 800,730, twice as big
 bigtable:p=>bigTable(p),
 bottle:p=>{sit(p,300,792,52,12);p.at(296,790,1.75,()=>props.bottle(p))},
 menucard:p=>{p.at(1290,800,2.25,()=>stTableMenu(p,c))},
 food:Object.entries(FOODS).map(([n,[s,sw,fn]])=>[n,p=>{sit(p,800,602,sw*s*1.04,sw*s*.2+5);p.at(800,600,s,()=>fn(p))}]),
 eat:NEAR,
 // what the tiger is thinking of ordering
 talk:p=>{const d='M540 416C508 388 508 336 546 308C590 276 668 278 706 312C742 346 734 404 694 428C656 450 604 448 570 434C560 450 546 462 528 470C538 452 542 436 540 416Z';p.at(4,6,1,()=>p.f(d,mix(c.wood,c.wall,.3),{sh:0,a:.35}));p.f(d,c.cream,{sh:6})},
 bubble:p=>{const d=C([[1010,190],[1040,132],[1160,112],[1330,110],[1462,126],[1500,190],[1466,256],[1330,274],[1150,272],[1086,264],[1010,300],[1034,246]],true,.9);p.at(6,8,1,()=>p.f(d,mix(c.wood,c.wall,.3),{sh:0,a:.35}));p.f(d,c.cream,{sh:7})},
 // ---- paper things
 card:p=>printed(p,()=>{const ink=inkOf(),gold=goldOf(),line=(d,k=gold,w=1.8)=>p.l(d,k,w,{amp:.4,tooth:.4});
  arched(p,'BEAR CAFÉ',800,65,.29,28,2300,ink);arched(p,'CAFÉ MENU',800,152,.8,9,2300,ink);

  // the featured box, open where its heading sits, and the strip with its round badge
  line('M390 184H182V442H842V184H634');line(R(182,454,660,40,1));p.f(E(222,474,33),mix(c.must,DARK,.5),{sh:4});
  // the drinks: a header band over three thin boxes
  p.f(R(866,506,552,34,1),mix(mix(c.wood,c.must,.28),c.woodL,.09),{sh:0});for(const y of[545,634,723])line(R(866,y,552,84,1))}),
 // the other menus. Words and pictures come from the game (site/menus.js)
 menu:[['rows',p=>printed(p,()=>{const gold=goldOf(),ink=inkOf();arched(p,'CAFÉ MENU',800,116,.66,12,2300,ink);

   // the band over the drinks
   p.f(R(182,549,1236,32,1),mix(mix(c.wood,c.must,.28),c.woodL,.09),{sh:0});})],
  ['chalk',p=>{const board=mix(mix(c.a,'#2c4a40',.75),DARK,.42),chalk=mix(c.cream,'#ffffff',.25),line=(d,w=3,a=.8)=>p.l(d,chalk,w,{a,amp:.8,tooth:1});
   p.f(R(126,18,1360,878,20),DARK,{sh:0,a:.32,edge:8});p.f(R(122,8,1356,880,20),c.wood,{sh:14});p.d(R(134,20,1332,856,13),3,c.woodL);p.f(R(152,38,1296,820,8),board,{sh:10,x:[[E(420,300,330,120)+E(1180,560,300,140)+E(700,720,360,80),mix(board,chalk,.12),30,.5]]});
   arched(p,'BEAR CAFÉ',800,106,.56,20,2300,chalk);line('M390 84H556M402 94H546M1044 84H1210M1054 94H1198');
   // a cup on the left, a cake on the right, in chalk outline
   p.at(258,96,1.05,()=>line('M-26 -28H22L17 12Q15 20 8 20H-12Q-19 20 -21 12ZM21 -20Q42 -20 36 -4Q32 4 19 3M-12 -38q-6 -8 0 -15M4 -38q-6 -8 0 -15',4));p.at(1318,92,1.05,()=>line('M-36 22H36M-28 20V-6H28V20M-28 6Q-18 14 -9 6T9 6T28 6M0 -8V-24M0 -30q-5 -6 0 -11q5 5 0 11',4));
   line('M200 562H650M950 562H1400',3,.7)}],
  ['book',p=>{const page=sheetOf(),fold=mix(page,c.wood,.3);p.f(R(126,18,1360,878,26),DARK,{sh:0,a:.32,edge:8});p.f(R(122,8,1356,880,26),c.a,{sh:14});p.d(R(134,20,1332,856,18),3,mix(c.a,c.cream,.5));
   for(const s of[-1,1]){const x=q=>800+s*q,leafy=(o,y)=>`M${x(0)} ${46+y}C${x(150)} ${26+y} ${x(420)} ${28+y} ${x(628+o)} ${38+y}V${842+y}C${x(420)} ${832+y} ${x(150)} ${832+y} ${x(0)} ${852+y}Z`;p.f(leafy(10,8),mix(page,c.wood,.22),{sh:0});p.f(leafy(5,4),mix(page,c.wood,.1),{sh:0});p.f(leafy(0,0),page,{sh:s<0?6:0,x:[[P([x(-2),20],[x(46),20],[x(46),880],[x(-2),880]),fold,16,.5]]})}
   p.l('M800 50V848',mix(fold,c.wood,.35),2.4,{a:.7});

   for(const s of[-1,1])p.l(`M${800+s*70} 172H${800+s*586}`,goldOf(),2,{amp:.6})}],
  ['shelf',p=>{const inside=mix(c.wall,c.cream,.45),tag=sheetOf();p.f(R(126,18,1360,878,22),DARK,{sh:0,a:.32,edge:8});p.f(R(122,8,1356,880,22),c.wood,{sh:14});p.d(R(134,20,1332,856,15),3,c.woodL);
   p.f(R(152,112,1296,704,6),inside,{sh:0,x:[[stripes(152,112,1296,704,46),mix(inside,c.wood,.12),1.4,.6]]});
   p.f(R(470,20,660,84,20),c.a,{sh:7});p.d(R(480,30,640,64,13),3,mix(c.a,c.cream,.6));arched(p,'BEAR CAFÉ',800,86,.62,20,6000,c.cream);
   for(const y of[280,514,748]){p.f(R(152,y-8,1296,22,3),mix(c.wood,c.woodL,.5),{sh:3});p.f(R(152,y+10,1296,64,3),c.wood,{sh:6});p.f(R(152,y+74,1296,12,0),mix(inside,DARK,.4),{sh:0,a:.35,edge:5});
    const n=6,w=1296/n;for(let i=0;i<n;i++)p.f(R(152+w*(i+.5)-(n>4?100:140),y+15,n>4?200:280,54,8),tag,{sh:3})}}]],
 dish:Object.entries(DISHES).map(([n,[s,y]])=>[n,p=>{const[,sw,fn]=FOODS[n];p.at(800,500,1,()=>{p.f(E(0,y+3,sw*s*1.03,sw*s*.2+5),mix(c.wood,c.cream,.4),{sh:0,a:.4,edge:4});p.at(0,y,s,()=>fn(p))})}]),
 // yellow brush mark behind a picked item, and its tick
 swash:p=>{const y=mix(c.must,'#ffdf55',.8);p.f(C([[606,312],[700,296],[860,302],[985,294],[1004,330],[996,430],[1006,560],[994,598],[880,606],[720,600],[612,608],[596,570],[604,440],[594,340]],true,.8),y,{sh:0,edge:3,x:[[C([[630,350],[780,338],[974,334],[978,350],[800,358],[634,368]],true,.8)+C([[626,540],[790,528],[980,526],[978,544],[800,552],[630,558]],true,.8),mix(y,'#fff3a8',.5),3,.7]]})},
 tick:p=>p.l('M776 452L794 472L830 424',mix(c.must,DARK,.75),9),
 note:p=>p.at(1060,800,1,()=>{sit(p,6,8,128,13);p.f(P([-122,-128],[108,-140],[126,-2],[-108,10]),c.cream,{sh:7});pen(p,'love from',2,-72,38,DARK,5,{jit:1});pen(p,'kk',-14,-22,38,DARK,5,{jit:1});p.f(heart(40,-38,1.05),c.red,{sh:0,nl:1})},-3),
 bignote:p=>p.at(800,450,1,()=>{p.f(P([-352,-226],[356,-250],[372,218],[-330,242]),DARK,{sh:0,a:.28,edge:6});p.f(P([-362,-240],[346,-264],[362,204],[-340,228]),c.cream,{sh:14});pen(p,'love from',2,-20,104,DARK,12.5,{jit:2});pen(p,'kk',-40,116,104,DARK,12.5,{jit:2});p.f(heart(104,78,2.8),c.red,{sh:0,nl:1})},-1.5),
};
const LEAF=[1174.9,450.4,233.1,338.2];
function keep(p,[x,y,w,h]){const S=GS,d=p.g.getImageData(x*S,y*S,w*S,h*S);p.g.clearRect(0,0,p.cv.width,p.cv.height);p.g.putImageData(d,Math.floor(x*S),Math.floor(y*S))}
function bake(fn,full){const p=new Painter(W,H,GS,HC.st);fn(p);const area=(p.box||[0,0,W,H]).map(v=>Math.round(v*GS));area[2]=Math.min(area[2],p.cv.width-area[0]);area[3]=Math.min(area[3],p.cv.height-area[1]);p.finish({vig:full?.04:0,vc:'#c58f62',paper:PAPER,area});const g=p.g,w=p.cv.width,h=p.cv.height;let x0=0,y0=0,x1=w-1,y1=h-1;
 if(!full){const[ax,ay,aw,ah]=area,d=g.getImageData(ax,ay,aw,ah).data;x0=w;y0=h;x1=y1=0;for(let y=ay;y<ay+ah;y++)for(let x=ax;x<ax+aw;x++)if(d[((y-ay)*aw+x-ax)*4+3]>6){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(p.only){x0=Math.max(0,x0-2);y0=Math.max(0,y0-2);x1=Math.min(w-1,x1+2);y1=Math.min(h-1,y1+2)}else if(!p.box){x0=Math.max(0,x0-2);y0=Math.max(0,y0-2);x1=Math.min(w-1,x1+2);y1=Math.min(h-1,y1+2)}}
 const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(p.cv,-x0,-y0);return{url:o.toDataURL('image/webp',.9),box:[x0/GS,y0/GS,o.width/GS,o.height/GS,...(p.only&&p.piv[p.only[0]]||[])].map(f1)}}
TREE=5;
window.Game={look(l){setPalette(l.pal);setWall(l.wall);TREE=l.tree;DARK=darkOf()},names:Object.entries(LAYERS).flatMap(([k,v])=>Array.isArray(v)?v.map(q=>k+'-'+q[0]):[k]),bake(n){const[k,s]=n.split('-'),v=LAYERS[k];return bake(s===undefined?v:v.find(q=>q[0]===s)[1],k==='out'||k==='back')}};
