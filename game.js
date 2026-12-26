// The café game. Pictures are painted ahead of time (img/), this file moves them and runs the visit:
// outside → door opens → inside → sit → bear asks → menu → wait → served with a note.
{
const $=s=>document.querySelector(s),W=1600,H=900,B=window.BOXES,IMG={};
let cv=$('#cv'),g=cv.getContext('2d'),view={};
// ---- the menu that is on the table (menus.js), kept in this browser
const{EATS,DRINKS,NAME}=Menus,MENU_KEY='cafe-menu-2',FIRST_MENU='rows';
let sheet=Menus.list.find(m=>m.id===FIRST_MENU);try{sheet=Menus.list.find(m=>m.id===localStorage.getItem(MENU_KEY))||sheet}catch(e){}
const pagesOf=m=>[['#foods','food',EATS,m.foods],['#drinks','drink',DRINKS,m.drinks]],picOf=(k,n,spot)=>(k==='food'&&!spot.side?'dish-':'food-')+n;
// how the picture of an item lies on the sheet: x, y, width, height
const lay=(k,n,spot)=>{let[x,y,z]=spot.pic;const b=B[picOf(k,n,spot)];if(k==='food'&&!spot.side)return[x+(b[0]-800)*z,y+(b[1]-500)*z,b[2]*z,b[3]*z];if(spot.side)return[x+(b[0]-800)*z,y+(b[1]-600)*z,b[2]*z,b[3]*z];z=z||Math.min(74/b[3],64/b[2]);return[x-b[2]*z/2,y-b[3]*z,b[2]*z,b[3]*z]};
const calm=matchMedia('(prefers-reduced-motion: reduce)');
// ---- the frame: which part of the 1600 by 900 scene the screen shows. A wide screen loses a little at the top, a narrow one the sides,
// and an upright one also sees more of the ground (the more- pictures). Outside, inside and at the table each have their own frame, all the same size
const GROUND=884,frames=a=>{const tall=a<1.25,w=tall?Math.min(1125,1212*a):Math.min(W,H*a),h=w/a,mid=(m,lo=0,hi=W-w)=>Math.min(hi,Math.max(lo,m-w/2)),f=(x,y)=>({x,y,w,h,r:x+w,b:y+h,cx:x+w/2,cy:y+h/2});
 return{tall,phone:tall&&w<860,out:f(W-w,tall?0:(H-h)*.9),in:f(mid(tall?872:800),tall?0:(H-h)*.85),table:f(tall?800-w/2:mid(800,Math.min(W-w,Math.max(0,1510-w))),tall?-100*(h-H)/312:H-h)}};
let V=frames(16/9),F=V.out,px=1; // px: how large one unit is on the screen
const K=()=>cv.width/F.w;
const between=(a,b,k)=>{const o={};for(const q in a)o[q]=a[q]+(b[q]-a[q])*k;return o},looking=()=>v.walk<1?between(V.out,V.in,v.walk):between(V.in,V.table,v.seat);
// where things move to when the frame is narrow
const playAt=()=>V.tall?{x:V.out.h>1050?V.out.cx:796,y:828+232*(V.out.h-H)/312,k:V.phone?1.2:1.1}:{x:796,y:828,k:1};
const say2=()=>{const f=V.table;if(f.r>=1360){const y=Math.max(108,f.y+14),u=px,low=f.y+(Math.max(10,22*u)+Math.max(40,62*u))/u,left=f.r-(Math.max(10,22*u)+Math.max(48,76*u)+Math.max(40,62*u))/u;
  // it stays clear of the round buttons in the corner
  return{x:1010,y,k:Math.min(1,((y+14<low?left:f.r)-1020)/490)}}return{x:f.cx-225,y:f.y+92,k:1}};
const cardBy=()=>{const x=Math.min(0,V.table.r-Math.max(125,82/px+12)-1290);return[x,x<-150?70:0]},vaseBy=()=>[Math.max(0,V.table.x+16-238),V.phone?40:0];
const LEAF=[1174.9,450.4,233.1,338.2],DOOR=[LEAF[0]+LEAF[2]/2,LEAF[1]+LEAF[3]/2];

// ---- what is happening now
let st='load',pick=[],served=[],tray=[],down=[],keys=false; // picked on the menu, ordered, on the bear's tray, and already on the table
const start=()=>({door:0,walk:0,slide:0,seat:0,bear:0,bx:800,by:730,bs:1,ba:1,nod:0,home:1,card:0,fly:0,table:0,note:0,big:0,fade:0,bubble:0,zoom:0});
let v=start(),pose='rest',step=0;

// ---- small animation helpers
const ease={io:x=>x<.5?2*x*x:1-(2-2*x)**2/2,out:x=>1-(1-x)**3,in:x=>x*x,back:x=>1+2.2*(x-1)**3+1.2*(x-1)**2,line:x=>x};
// starting over raises the visit number, and whatever the last visit was still waiting for never continues
let run=[],visit=0,signOff=-9;const lerp=(a,b,k)=>a+(b-a)*k,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,wait=s=>{const m=visit;return new Promise(r=>setTimeout(()=>m===visit&&r(),s*1000))};
const to=(o,sec,e='io')=>new Promise(res=>{const from={};for(const k in o)from[k]=v[k];run.push({from,o,sec:Math.max(.01,sec),e:ease[e],t:0,res})});
const tick=dt=>{const done=[];run=run.filter(a=>{a.t+=dt;const k=cl(a.t/a.sec);for(const n in a.o)v[n]=lerp(a.from[n],a.o[n],a.e(k));if(k>=1){done.push(a.res);return false}return true});done.forEach(f=>f())};
// with reduced motion a move becomes a short fade
const cut=async o=>{await to({fade:1},.25);Object.assign(v,o);await to({fade:0},.3)};

// ---- drawing
const img=(n,o={})=>{const b=B[n],i=IMG[n];if(!i||o.a===0)return;g.save();if(o.a!=null)g.globalAlpha*=o.a;const px=o.px??b[0]+b[2]/2,py=o.py??b[1]+b[3];g.translate(px+(o.x||0),py+(o.y||0));if(o.rot)g.rotate(o.rot);const s=o.s??1;g.scale(s*(o.sx??1),s*(o.sy??1));g.translate(-px,-py);g.drawImage(i,b[0],b[1],b[2],b[3]);g.restore()};
// a whole-scene picture, only the part in view (x, y, w, h), so that a close zoom stays exact
const big=(n,x,y,w,h)=>{const i=IMG[n],k=i.width/W;if(y+h<=0)return;const X=Math.max(0,Math.floor(x*k)),Y=Math.max(0,Math.floor(y*k)),X2=Math.min(i.width,Math.ceil((x+w)*k)),Y2=Math.min(i.height,Math.ceil((y+h)*k));if(X2>X&&Y2>Y)g.drawImage(i,X,Y,X2-X,Y2-Y,X/k,Y/k,(X2-X)/k,(Y2-Y)/k)};
const breath=(t,ph=0,k=.008)=>calm.matches?{}:{sy:1+k*Math.sin(t*1.9+ph),sx:1-k*.5*Math.sin(t*1.9+ph)};
const blink=(t,ph,per=4.3)=>!calm.matches&&(t+ph)%per<.14;
// ---- the animals. Each is painted in pieces (tail, ears, face, arms), and every piece turns where it is attached.
// act: a habit that comes around every `per` seconds and takes `dur`. Answers 0 to 1 while it lasts, otherwise 0
const act=(t,per,ph,dur)=>{if(calm.matches)return 0;const u=((t+ph)%per+per)%per;return u<dur?u/dur:0};
// hold: eases in, stays, eases out. e is the share of the time spent on each end
const hold=(k,e=.2)=>k<=0||k>=1?0:ease.io(Math.min(1,k/e,(1-k)/e));
const flick=k=>k?Math.sin(k*Math.PI*4)*(1-k):0,sway=(t,sp,ph=0)=>calm.matches?0:Math.sin(t*sp+ph);
// a tap on an animal starts its little hello
const poked={},HELLO=1.7,hello=n=>{const k=(T-(poked[n]??-9))/HELLO;return k>0&&k<1&&!calm.matches?k:0};
const LOWER=2.2; // how far a waving arm turns to hang down again
// o: x,y,rot,sx,sy move the whole animal · tail,e0,e1,head,foot,tray turn a piece · fx,fy move the face, mood 0 1 2 is open, closed, happy
// arm 0 to 1 lifts the waving arm, wag turns it · back, front: extra pieces behind and in front · flip for one that faces the other way
function animal(n,o={}){const go=o.go||{k:0,ph:0,dir:0,x:0,y:0},sn=Math.sin(go.ph)*go.k,bob=Math.abs(sn)*5,m=o.mirror?-1:1,has=k=>IMG[n+'-'+k],b=B[n+'-body'],px=o.px??b[0]+b[2]/2,py=o.py??b[1]+b[3],k=hello(n),e=flick(cl(k*1.6)),f=o.flip?-1:1,arm=has('wave')&&!o.front?Math.max(o.arm||0,hold(k,.2)):0; // paws that are busy do not wave
 const wag=(o.arm?o.wag||0:0)||(k?Math.sin(k*20)*.16:0),turn=(q,rot,m={})=>{if(!has(q))return;const c=B[n+'-'+q];img(n+'-'+q,{px:c[4],py:c[5],rot,...m})};
 at[n]=[go.x,go.y];g.save();if(o.a!=null)g.globalAlpha*=o.a;g.translate(go.x,go.y);if(has('shadow'))img(n+'-shadow');
 // the feet step in turn, the body rocks over them
 if(has('legL'))for(const[q,z]of[['legL',1],['legR',-1]])turn(q,Math.cos(go.ph)*.2*z*go.k*-(go.dir||1),{y:-Math.max(0,sn*z)*11});
 g.translate(px+(o.x||0),py+(o.y||0)-bob-(k?Math.abs(Math.sin(k*Math.PI*2))*(o.hop??12)*(1-k*.5):0));g.rotate((o.rot||0)+sn*.035);g.scale((o.s??1)*(o.sx??1),(o.s??1)*(o.sy??1));g.translate(-px,-py);
 turn('tail',(o.tail||0)+e*.12+sn*.1);if(o.tray!=null)turn('tray',o.tray+sn*.025);if(has('bag'))turn('bag',sn*.05*m);
 if(arm>0)turn('wave',f*((1-arm)*LOWER+arm*wag),{a:cl(arm*6)});
 for(const q of o.back||[])img(n+'-'+q);
 const headed=has('head');if(headed){img(n+'-body');const h=B[n+'-head'];g.save();g.translate(h[4],h[5]);g.rotate((o.head||0)+e*.03);g.translate(-h[4],-h[5])}
 turn('ear0',(o.e0||0)-e*.2-sn*.05);turn('ear1',(o.e1||0)+e*.2-sn*.05);img(n+(headed?'-head':'-body'));
 const mood=k&&has('f2')?2:o.mood||0;const face=go.k&&go.dir||o.look;if(face&&has('s0')&&!k&&mood<2)img(n+(mood===1?'-s1':'-s0'),{px,sx:face*m,y:go.k?0:o.fy||0});else img(n+'-f'+mood,{x:o.fx||0,y:(o.fy||0)});if(headed)g.restore();
 turn('foot',o.foot||0);
 if(!o.front||o.arms){turn('armL',sn*.2);if(has('armR'))turn('armR',sn*.2,{a:1-cl(arm*6)})}
 if(o.hold)o.hold();for(const q of o.front||[])img(n+'-'+q);
 g.restore()}
const eyes=(t,ph,per,open=0)=>blink(t,ph,per)||blink(t,ph+.32,per*2)?1:open;
const page=k=>k?['page'+Math.min(4,Math.floor(k*5))]:[];
// a walk. path: [start, seconds, x, y]…, each the next place to go, counted from where the animal is painted.
// Answers where it is now, which way it faces (-1, 0, 1), and its step: ph runs through the paces, k is how much it moves
const PACE=38,stroll=(where,t,path)=>{const r=ROUND[where],u=calm.matches?0:((t-since[where])%r+r)%r;let x=0,y=0,far=0;for(const[s,d,X,Y]of path){if(u<s)break;const k=cl((u-s)/d),e=k<.12?k*k/.24:k>.88?1-(1-k)**2/.24-.12:k-.06,q=e/.88,L=Math.hypot(X-x,Y-y);if(k<1)return{x:lerp(x,X,q),y:lerp(y,Y,q),dir:Math.sign(X-x),ph:(far+L*q)/PACE*Math.PI,k:Math.min(1,k*9,(1-k)*9)};x=X;y=Y;far+=L}return{x,y,dir:0,ph:0,k:0}};
// lifts something in four steps, holds it there, and puts it down again
const lift=(k,name,n=4)=>name+Math.round(hold(k,.24)*(n-1));

// The animals take turns. One round lasts ROUND seconds and starts again, and every habit has its own second in it,
// so there is a quiet pause before the next one. Outside and inside have separate rounds, counted from `since`
const ROUND={out:60,in:84},since={out:0,in:0},from=(where,t,sec,dur)=>act(t-since[where],ROUND[where],ROUND[where]-sec,dur);
const PLAY={
 // outside: 1 the bear waves · 6 the fox comes by with its shopping, stops at the squirrel, and goes on past the bear · 27.5 the squirrel turns a page
 // 32 the window bear waves · 36 the cat comes by with flowers, stops at the bear, and goes on past the squirrel · 56.5 the bear bounces
 greet(t){const on=(s,d)=>from('out',t,s,d),wv=[on(1,3.4),on(19.4,3),on(39.6,3.2)].find(k=>k)||0,l=on(17.4,1.8),r=on(36.8,2.4),h=on(56.5,.9),n=on(17.6,.8);animal('greet',{px:1478,py:878,flip:1,arm:hold(wv,.16),wag:sway(t,8)*.17,mood:eyes(t,.6,6.7,l||r?0:2),e0:flick(n)*.16,e1:flick(n)*-.2,fx:7*hold(r,.25)-7*hold(l,.25),rot:.028*hold(wv,.2)*sway(t,4),y:-Math.abs(Math.sin(h*Math.PI*2))*9*(h?1:0),...breath(t,.4)})},
 squirrel(t){const on=(s,d)=>from('out',t,s,d),r=on(25.1,2.3),p=on(27.5,1.1),fox=on(8.8,3.4),cat=on(49.4,2.4),u=hold(fox,.16)+hold(cat,.2),n=on(10,.6)||on(50,.6);animal('squirrel',{tail:.07*u*sway(t,3.2),e0:flick(n)*.16,e1:flick(n)*.16,head:.05*u,fx:5*u+4*Math.sin(r*Math.PI*2),fy:4-7*u,mood:u>.6?2:eyes(t,1.7,7.3),front:[...page(p),'front'],...breath(t,1.2,.005)})},
 window(t){const w=from('out',t,32,2.2);if(w>.08&&w<.92)img('win-wave'+[0,1,2,1][Math.floor(t*7)%4]);else if(w)img('win-happy');else if(!calm.matches&&blink(t,2.2,6.1))img('win-blink')},
 fox(t){const on=(s,d)=>from('out',t,s,d),go=stroll('out',t,[[0,.01,-940,0],[6,3,-630,0],[12.5,12.4,940,0],[25,.01,-940,0]]),n=on(10,.6);if(!calm.matches&&Math.abs(go.x)<930)animal('fox',{px:800,py:885,go,mood:eyes(t,2.6,5.7,on(9.2,2.9)?2:0),e0:flick(n)*.18,e1:flick(n)*-.18,...breath(t,.9)})},
 cat(t){const on=(s,d)=>from('out',t,s,d),go=stroll('out',t,[[0,.01,940,0],[36,3.6,490,0],[43,11.6,-940,0],[55,.01,940,0]]),n=on(40.4,.6);if(!calm.matches&&Math.abs(go.x)<930)animal('cat',{px:800,py:885,mirror:1,go,mood:eyes(t,1.9,6.2,on(39.8,3)?2:0),e0:flick(n)*.18,e1:flick(n)*-.18,...breath(t,1.7)})},
 // inside: 1 the counter bear waves · 5.2 the tiger goes to the counter and orders a drink · 10 the counter bear makes it and sets it down · 18 the tiger takes it back
 // 21 it sips · 25.4 the hedgehog reads and turns a page · 31 the tiger finishes its drink · 34.5 it brings the cup back · 41 the mouse eats · 47 the bear carries the tray
 // over to the hedgehog, who looks up · 48 the tiger visits the mouse and the bunny, waves, and walks back · 62 the bear walks back · 69.5 the bunny sips
 // 74 the counter bear rubs a mug · 80.5 the bear glances over
 barista(t){const on=(s,d)=>from('in',t,s,d),come=v.home<1?0:on(1,3.2),w=on(74,4.6),h=hold(w,.1),rub=w>.05&&w<.95&&!hello('barista'),s=t*6.5,go=stroll('in',t,[[10,1.1,-86,0],[13,1.3,50,0],[15.4,.9,0,0],[36.5,.8,50,0],[38,1,0,0]]),
   hear=on(7,2.9),nod=on(8.9,.9)||on(15,.7)||on(37.3,.7),make=on(11.1,1.9),cup=order2(t),holds=cup.at==='bear';
  animal('barista',{go,arm:hold(come,.16),wag:sway(t,7.5)*.17,mood:eyes(t,1,6.9,come||nod?2:0),fy:5*h+7*Math.sin(Math.PI*nod)+3*hold(make,.2),fx:rub?2*Math.cos(s*.5):9*hold(hear,.15)-8*hold(make,.2),rot:.012*h*Math.sin(s*.5)+.02*hold(hear,.2)+.012*hold(make,.2)*sway(t,9),
   hold:holds?()=>little(cup,306,488+cup.dy,t):0,front:rub?['polish'+Math.floor(s/1.6)%4]:holds?['hands']:0,...breath(t,1)})},
 mouse(t){const on=(s,d)=>from('in',t,s,d),a=on(41.2,3),up=hold(a,.24),chew=on(43.8,1.4),n=on(52.6,.6)||on(45.2,.6),full=a<.55;
  animal('mouse',{tail:.12*(hold(on(41,4),.2)+hold(on(52.3,3),.2))*sway(t,2.4),e0:flick(n)*.14,e1:flick(n)*-.14,mood:up>.6?1:2,fx:-6*hold(on(52.2,3),.2),fy:2*up+(chew?1.8*Math.sin(chew*Math.PI*6):0),rot:.02*up,front:[a?(full||up>.8?lift(a,'fork'):up>.3?'fork4':'arm'):'arm'],...breath(t,1)})},
 bunny(t){const on=(s,d)=>from('in',t,s,d),a=on(69.5,3.2),up=hold(a,.24),n=on(53.1,.7)||on(73,.7),see=on(52.4,3);
  animal('bunny',{e0:flick(n)*.16-.07*up,e1:flick(n)*-.16+.07*up,fx:-6*hold(see,.2),fy:-2*up,mood:up>.7?1:eyes(t,2,7.7,see||on(72.7,1.2)?2:0),front:[lift(a,'sip')],...breath(t,2.5)})},
 tiger(t){const on=(s,d)=>from('in',t,s,d),go=stroll('in',t,WAY),ask=on(7,2.6),wait=on(9.4,5.4),hi=on(52.2,3),glad=on(14.8,2.6)||on(22.8,1.6)||on(33,1.4)||on(36.6,1.6)||hi,n=on(15,.6)||on(23,.6)||on(33.2,.6),cup=order2(t),up=cup.up||0;
  animal('tiger',{px:512,py:690,go,look:on(6.8,10.9)||on(36.1,2.6)?-1:0,tail:.2*(hold(ask,.2)+hold(wait,.15)+hold(hi,.2)+hold(on(33,2),.2))*sway(t,3.4),e0:flick(n)*.2,e1:flick(n)*-.2,arm:cup.at==='tiger'?0:hold(ask,.18)+hold(hi,.18),wag:sway(t,8.4)*.14,
   mood:glad?2:up>.6?1:eyes(t,3.1,7.1),fx:hi?6*hold(hi,.2):glad&&(from('in',t,14.8,2.6)||from('in',t,36.6,1.6))?-6:0,fy:-3*hold(on(6.9,10.5),.1)-2*up,rot:-.02*up,hold:cup.at==='tiger'?()=>little(cup,512,666-LIFT[Math.round(up*2)],t):0,front:cup.at==='tiger'?['hands'+Math.round(up*2)]:0,...breath(t,.6)})},
 hog(t){const on=(s,d)=>from('in',t,s,d),r=on(25.4,2.2),p=on(27.6,1.1),u=on(49.5,3.2),f=on(50,1.9);
  animal('hog',{foot:.13*Math.abs(Math.sin(f*Math.PI*3)),fx:3.5*Math.sin(r*Math.PI*2)-4*hold(u,.2),fy:2-6*hold(u,.2),mood:u>.15&&u<.85?2:eyes(t,.4,8.3),back:page(p),...breath(t,3.4,.005)})},
 home(t){const on=(s,d)=>from('in',t,s,d),go=stroll('in',t,[[47,2.7,-160,130],[62,2.7,0,0]]),l=on(80.5,2),n=on(80.9,.6)||on(50.6,.6),h=on(49.8,3);
  animal('home',{px:724,py:716,go,tray:-.05*hold(l,.3)-.05*hold(h,.3),e0:flick(n)*.18,e1:flick(n)*-.18,fx:7*hold(l,.22)-7*hold(h,.2),mood:eyes(t,4,6.3,l?0:2),a:v.home,...breath(t,4)})}};
// ---- the tiger's order. Every round, and every visit, it fancies another drink
const FANCY=['matcha','latte','soda','coffee','tea','float'],WAY=[[0,.01,24,84],[5.2,1.6,-34,2],[18,1.6,24,84],[34.5,1.6,-34,2],[48,3.9,338,8],[56.5,3.9,-34,2],[66.5,1.6,24,84]],LIFT=[0,17,34],SPOT=[402,487];
// where the drink is just now: with the bear, on the counter, on its way (k), or with the tiger. gone is how much of it is drunk, dy how far below the counter
const order2=t=>{if(calm.matches)return{};const r=t-since.in,R=ROUND.in,u=(r%R+R)%R,n=FANCY[((Math.floor(r/R)+visit)%6+6)%6],on=(a,b)=>cl((u-a)/(b-a)),sip=(a,d)=>hold(on(a,a+d),.28),up=sip(21,2)+sip(31,2.2),gone=.5*on(21.6,22.4)+.5*on(31.7,32.5);
 return u<11.6?{n}:u<14.5?{n,at:'bear',gone,dy:60*(1-on(11.6,12.4))}:u<15?{n,at:'way',k:on(14.5,15),a:[356,488],b:SPOT,gone}:u<16?{n,at:'counter',gone}:u<16.6?{n,at:'way',k:on(16,16.6),a:SPOT,b:[478,668],gone}:u<36.6?{n,at:'tiger',gone,up}:u<37.2?{n,at:'way',k:on(36.6,37.2),a:[478,668],b:SPOT,gone}:u<37.8?{n,at:'counter',gone}:u<39?{n,at:'bear',gone,dy:90*on(38.2,39)}:{n}};
// a small drink standing at x, y
function little({n,gone},x,y,t,s=.29){g.save();g.beginPath();g.rect(x-80,y-160,160,163);g.clip();if(!gone)img('food-'+n,{px:800,py:600,x:x-800,y:y-600,s});else{g.translate(x,y);g.scale(s/2,s/2);g.translate(-800,-800);drinkful(n,0,t,gone)}g.restore()}
// over the counter, and in the tiger's thoughts
function onCounter(t){const o=order2(t);if(o.at==='counter')little(o,...SPOT,t);const m=from('in',t,11.2,2);if(m)img('eat-steam',{px:800,py:680,x:160-800,y:338-680,s:.42,sy:1+.08*sway(t,2),a:.9*hold(m,.3)})}
function thoughts(t){const o=order2(t),k=from('in',t,7.1,3);if(o.at==='way'){const q=ease.io(o.k);little(o,lerp(o.a[0],o.b[0],q),lerp(o.a[1],o.b[1],q)-34*Math.sin(Math.PI*q),t)}
 if(k){const e=ease.back(cl(k*9))*cl((1-k)*12);if(e>0){img('talk',{px:530,py:468,s:e,a:cl(e*2)});g.save();g.translate(530,468);g.scale(e,e);g.translate(-530,-468);const b=B['food-'+o.n],s=Math.min(122/b[3],112/b[2]);img('food-'+o.n,{px:800,py:600,x:624-800-(b[0]+b[2]/2-800)*s,y:360+b[3]*s/2-600-(b[1]+b[3]-600)*s,s});g.restore()}}}
// where each animal has walked to, so that a tap finds it
const at={};
// tapping an animal: the front ones first
const TAP={out:['cat','fox','greet','squirrel'],in:['home','tiger','hog','bunny','mouse','barista']};
const shadow=(x,y,rx,ry,a)=>{g.save();g.globalAlpha*=a;g.fillStyle='#b98352';g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();g.restore()};
let hot=null;
function glowImg(n,t,o={}){const k=K();g.save();g.shadowColor='#fff6cf';g.shadowBlur=(hot===o.id?46:26+(calm.matches?0:12*Math.sin(t*3)))*k;img(n,o);img(n,o);g.restore()}

function room(t){
 const e=v.seat;
 img('back',{px:0,py:0});if(V.tall)img('more-floor',{y:GROUND});
 const near2=stroll('in',t,WAY).y>30;
 PLAY.barista(t);img('counter');onCounter(t);PLAY.mouse(t);PLAY.bunny(t);img('corner');if(!near2)PLAY.tiger(t);if(v.home>0)PLAY.home(t);if(near2)PLAY.tiger(t);PLAY.hog(t);img('hogtable');thoughts(t);
 if(e<1){const o={px:850,py:872,s:1+1.6*e,y:330*e,a:1-cl((e-.35)/.45)};
  if(st==='in')glowImg('chair',t,{id:'chair'});else img('chair',{...o,x:46*v.slide+260*e,y:o.y+8*v.slide});
  img('table',o)}
}
function inside(t){
 g.save();const z=1+.3*v.seat;g.translate(800,430);g.scale(z,z);g.translate(-lerp(800,822,v.seat),-lerp(430,418,v.seat));
 room(t);if(view.light){const lit=()=>view.light.draw(g,calm.matches?6:t,view.lightEnv);lit();if(V.tall){ // below the picture the light goes on as its own reflection
  g.beginPath();g.rect(0,H,W,H);g.clip();g.translate(0,2*H);g.scale(1,-1);lit()}}g.restore();
 if(v.seat<=0)return;
 // the bear, up close
 if(v.bear>0){const hop=step?Math.abs(Math.sin(step))*13*v.bs:0,tilt=step?Math.sin(step)*.035:0,n=act(t,13,10,.6),l=act(t,13,5,1.9),wv=pose==='wave',pad=pose==='pad';
  shadow(v.bx,v.by+6,170*v.bs,26*v.bs,.4*v.ba*v.bear);
  const o={px:800,py:730,x:v.bx-800,y:v.by-730-hop+v.nod*16,s:v.bs,a:v.ba*v.bear,rot:tilt,...breath(t,0,.006)};
  if(v.nod){o.sy=(o.sy||1)*(1-.03*v.nod)}
  animal('big',{...o,hop:18,e0:flick(n)*.16+.5*tilt,e1:flick(n)*-.16+.5*tilt,mood:eyes(t,.7,5.9,v.nod>.02||pose!=='rest'&&!pad?2:0),
   // while waiting, the bear glances at the menu on the table, and looks down to write
   fx:writing?5:pad?16*hold(l,.2):0,fy:writing?9:pad?5*hold(l,.2):0,arm:wv?1:0,wag:sway(t,8)*.17,front:pad?['pad'+(writing&&!calm.matches?Math.floor(t*7)%3:0)]:pose==='serve'?['serve']:0});
  if(pose==='serve'&&v.fly===0)onTray(o)}
 const up=(1-ease.out(v.seat))*420;
 g.save();g.translate(0,up);img('bigtable');if(V.tall)img('more-cloth',{y:GROUND});const vase=vaseBy(),card=cardBy();img('bottle',{x:vase[0],y:vase[1]});
 if(v.card>0){const o={a:v.card,x:card[0],y:card[1]+(1-v.card)*-30};if(st==='ask')glowImg('menucard',t,{...o,id:'card'});else img('menucard',o)}
 g.restore();
 const E=spots();for(const n of[...served].sort((a,b)=>(a===near)-(b===near)||E[a][1]-E[b][1])){if(v.table||down.includes(n)){serving(n,E[n],t);continue}if(!v.fly||!tray.includes(n))continue;const f=v.fly,a=trayAt(n),b=E[n],q=ease.io(f),s=lerp(a[2],b[2],q);
  img('food-'+n,{px:800,py:600,x:lerp(a[0],b[0],q)-800,y:lerp(a[1],b[1],q)-600-70*Math.sin(Math.PI*f),s})}
 if(v.note>0){const[x,y,k]=noteBy(),o={a:cl(v.note*1.5)*(y>0?1-v.zoom:1),y:y-90*(1-v.note),x,s:k*(hot==='note'&&st==='served'?1.05:1)};if(st==='served')glowImg('note',t,{...o,id:'note'});else img('note',o)}
}
let writing=false;
const isDrink=n=>!!GLASS[n],few=()=>served.length<2||served.length===2&&isDrink(served[0])!==isDrink(served[1]);
// the note leans beside the order: x, y, size. Where there is no room beside it, it lies in front
const noteBy=()=>{const f=V.table,x=few()?served.some(n=>!isDrink(n))?70:20:285;if(V.tall&&f.h>1180&&f.r<(few()?1225:1510))return few()?[f.cx-1060,152,1]:[f.cx-1060,served.length>8?205:166,.82];return[Math.min(x,f.r-14-1192),-52,1]};
// where everything stands on the table: x, y, size. A small order stands large in front. A big one gets smaller and fills rows: the drinks at the back, the dishes before them
const spots=()=>{const o={},f=V.table,room=Math.min(850,f.w-40),mid=V.phone?f.cx:f.r<1400&&f.h<=1180?690:f.r<1400?f.cx:770,by=V.phone?42:0,D=served.filter(isDrink),F=served.filter(n=>!isDrink(n)),N=served.length;if(few()){for(const n of served)o[n]=N===2?isDrink(n)?[588+by,776,1]:[836+by,796,1]:isDrink(n)?[760+by,790,1]:[770+by*.7,796,1];return o}
 const row=(L,y,s,dx=0)=>{const w=L.map(n=>isDrink(n)?150:n==='jelly'?200:300),sum=w.reduce((a,b)=>a+b,0),k=Math.min(s,room/sum);let x=mid+dx-sum*k/2;L.forEach((n,i)=>{o[n]=[x+w[i]*k/2,y,Math.min(s,k*1.04)];x+=w[i]*k})};
 if(V.tall&&f.h>1180&&(V.phone||N>6)){ // more and shorter rows on an upright screen
  const per=F.length>8?4:F.length>4?3:2,L=V.phone&&D.length>4&&F.length<5?[D.slice(0,3),D.slice(3)]:D.length?[D]:[];for(let i=0;i<F.length;i+=per)L.push(F.slice(i,i+per));
  const top=L.length>2?684:736,step=Math.min(104,((L.length>3?900:858)-top)/Math.max(1,L.length-1));L.forEach((l,i)=>row(l,top+i*step,.74));return o}
 if(N<4)row([...D,...F],792,.8);else if(!F.length)row(D,784,.7);else if(F.length<5){if(D.length)row(D,716,.6);row(F,798,.72)}else if(F.length>8){
  // a feast: the drinks stand in the gaps between the dishes in front of them
  const m=F.length>>1;row(F.slice(0,m),750,.46,-52);row(F.slice(m),802,.6,30);const X=F.slice(0,m).map(n=>o[n][0]),gaps=X.slice(1).map((x,i)=>(x+X[i])/2);gaps.push(X[m-1]+72);D.forEach((n,i)=>o[n]=[gaps[i+(gaps.length-D.length>>1)],686,.56])}
 else{const m=F.length>>1;if(D.length)row(D,702,.58);row(F.slice(0,m),748,.58,F.length%2?0:-52);row(F.slice(m),802,.66,F.length%2?0:36)}return o};
const trayAt=n=>{const m=tray.length,i=tray.indexOf(n),mixed=m===2&&isDrink(tray[0])!==isDrink(tray[1]);return[v.bx+(m<2?0:mixed?(isDrink(n)?-118:62):(i+.5)*400/m-200)*v.bs,v.by+(-101)*v.bs,(m<3?.5:.38)*v.bs]};
function onTray(){g.save();g.globalAlpha*=v.ba*v.bear;const hop=step?Math.abs(Math.sin(step))*13*v.bs:0;for(const n of tray){const a=trayAt(n);img('food-'+n,{px:800,py:600,x:a[0]-800,y:a[1]-600-hop,s:a[2]})}g.restore()}

// ---- eating and drinking. A click on the food or the drink brings the view close, and every click after that is a bite or a sip.
// The close pictures (eat-…) are painted twice as large, standing at 800,800, with the dish apart from the food
// a bite: x and y on the food (0 to 1), its size against the height of the food, and which picture it is on
const BITES={shortcake:[[.98,.2,.33],[.97,.68,.42],[.54,.08,.45],[.66,.72,.42],[.2,.24,.45],[.1,.8,.6]],rollcake:[[.48,.1,.26],[.98,.45,.34],[.86,.85,.36],[.6,.45,.32],[.55,.85,.34],[.1,.7,.6]],
 pudding:[[.5,.1,.29],[.97,.6,.3],[.5,.42,.26],[.05,.65,.3],[.8,.9,.27],[.3,.8,.5]],pancakes:[[1,.35,.36],[.86,.85,.4],[.76,.2,.36],[.62,.7,.4],[.42,.25,.42],[0,.7,1]],jelly:[[.5,.07,.26],[.95,.35,.32],[.12,.36,.3],[.8,.75,.34],[.45,.55,.3],[.2,.9,.5]],
 croissant:[[.98,.75,.6],[.84,.3,.55],[.66,.42,.6],[.49,.35,.62],[.34,.36,.6],[0,.6,1]],omurice:[[1,.72,.36],[.93,.4,.4],[.8,.85,.4],[.7,.35,.44],[.57,.8,.42],[.1,.6,1]],
 curry:[[1,.55,.5],[.89,.35,.55],[.77,.7,.55],[.63,.35,.58],[.48,.62,.58],[0,.5,1]],pasta:[[1,.5,.5],[.89,.66,.55],[.77,.32,.55],[.63,.65,.58],[.48,.4,.58],[0,.5,1]],steak:[[1,.5,.46],[.9,.8,.42],[.78,.35,.46],[.66,.75,.46],[.5,.4,.48],[.1,.6,1]],
 toast:[[1,.5,.44],[.88,.4,.46],[.76,.62,.52],[.64,.36,.55],[.5,.58,.56],[0,.5,1]],sando:[[.55,.05,.3,'Second'],[.66,.42,.31,'Second'],[.5,1,.6,'Second'],[.55,.05,.3],[.66,.42,.31],[.5,1,.6]]};
const SIPS=5,TULIP=[[-140,37],[-120,34],[-92,33],[-66,34],[-48,26],[-36,10]],TUMB=[[-128,35],[-60,32],[-14,29],[-5,22]],TALL=[[-168,36],[-120,34],[-70,29],[-48,22],[-38,10]];
// a glass: its size, its shape, where the drink begins and ends, its surface, the ice (x, y, size, turn) and how wide the top is.  A cup: its size, where it opens, and how flat the opening looks from the chair
const GLASS={soda:{z:1.42,w:TULIP,a:-128,b:-39,face:'#a9c98c',ice:[[-14,-84,11,10],[14,-92,10,-14],[2,-64,9,28]],top:34},coffee:{z:1.5,w:TUMB,a:-108,b:-8,face:'#94634a',ice:[[-13,-74,10.5,12],[15,-56,10.5,-14],[-7,-32,10,26]]},
 matcha:{z:1.5,w:TUMB,a:-110,b:-8,face:'#b9c787',milk:.52,ice:[[-12,-92,10,10],[13,-82,10,-16]],top:30},float:{z:1.3,w:TALL,a:-156,b:-41,face:'#9a6648',ice:[],top:33},latte:{z:2,y:-84,flat:.26},tea:{z:1.7,y:-60,flat:.24}};
let eaten={},near=null,crumbs=[],bitAt={};const learned={};
const fresh=()=>{eaten={};near=null;crumbs=[];bitAt={};tray=[];down=[]},portion=n=>isDrink(n)?SIPS:BITES[n].length,had=n=>eaten[n]||0,left=n=>served.includes(n)&&had(n)<portion(n);
// the food without what has been bitten off. It is cut once per bite, and again when the café gets new colors
const cuts={};
function bitten(n,part,count){const name='eat-'+n+part,src=IMG[name],L=BITES[n].filter(b=>(b[3]||'Food')===part),m=Math.min(L.length,Math.max(0,count-(part==='Food'?BITES[n].length-L.length:0)));
 if(!m)return src;if(m===L.length)return null;const old=cuts[name];if(old&&old.src===src&&old.m===m)return old.cv;
 const cv=document.createElement('canvas'),w=cv.width=src.naturalWidth,h=cv.height=src.naturalHeight,q=cv.getContext('2d',{willReadFrequently:true}),rounds=[];q.drawImage(src,0,0);
 // one bite is a big round with a row of small teeth marks along its edge
 L.slice(0,m).forEach(([x,y,r],i)=>{const X=x*w,Y=y*h,s=r*h;rounds.push([X,Y,s*.93]);const teeth=Math.round(15+r*8);for(let j=0;j<teeth;j++){const a=(j+.3*Math.sin(j*5+i*3))/teeth*Math.PI*2,t=s*(.17+.025*Math.sin(j*7.3+i));rounds.push([X+Math.cos(a)*s*.88,Y+Math.sin(a)*s*.88,t])}});
 const ring=([x,y,r])=>{q.beginPath();q.arc(x,y,r,0,7)};q.globalCompositeOperation='destination-out';for(const o of rounds){ring(o);q.fill()}
 // a grainy edge, like the rest of the painting
 let e=7;const any=()=>(e=e*16807%2147483647)/2147483647;for(const[x,y,r]of rounds)for(let a=0;a<6.28;a+=7/r){const t=r+any()*2.4-1,u=a+any()*4/r;ring([x+Math.cos(u)*t,y+Math.sin(u)*t,.6+any()*2.2]);q.fill()}
 // nothing is left hanging in the air and no thin slivers stay: a rough map of the food finds them
 const S=5,W2=Math.ceil(w/S),H2=Math.ceil(h/S),d=q.getImageData(0,0,w,h).data,all=[...Array(W2*H2).keys()],on=(m,x,y)=>x>=0&&y>=0&&x<W2&&y<H2&&m[y*W2+x],disc=[];for(let a=-3;a<4;a++)for(let b=-3;b<4;b++)if(a*a+b*b<11)disc.push([a,b]);
 const solid=all.map(i=>d[(Math.min(h-1,(i/W2|0)*S+2)*w+Math.min(w-1,(i%W2)*S+2))*4+3]>90),core=all.map(i=>solid[i]&&disc.every(([a,b])=>on(solid,i%W2+a,(i/W2|0)+b))),thick=all.map(i=>solid[i]&&disc.some(([a,b])=>on(core,i%W2+a,(i/W2|0)+b))),
  by=all.map(i=>{const x=(i%W2+.5)*S,y=((i/W2|0)+.5)*S;return rounds.some(o=>Math.hypot(x-o[0],y-o[1])<o[2]+34)}),keep=all.map(i=>solid[i]&&(thick[i]||!by[i])),id=new Int32Array(all.length),size=[0];
 for(const i of all){if(id[i]||!keep[i])continue;const me=size.length,todo=[i];id[i]=me;size.push(0);while(todo.length){const a=todo.pop();size[me]++;const x=a%W2;for(const b of[x?a-1:-1,x<W2-1?a+1:-1,a-W2,a+W2])if(b>=0&&keep[b]&&!id[b]){id[b]=me;todo.push(b)}}}
 // the largest piece stays, and beside the omelette its leaves
 const most=Math.max(...size),stay=all.map(i=>id[i]&&size[id[i]]>=(n==='omurice'?most*.25:most));for(const i of all){const x=i%W2,y=i/W2|0;if(stay[i]||[-1,0,1].some(a=>[-1,0,1].some(b=>on(stay,x+a,y+b))))continue;q.beginPath();q.arc((x+.5)*S,(y+.5)*S,S*.95,0,7);q.fill()}
 // the bitten edge is a little paler, as if painted, with a fine darker rim
 q.globalCompositeOperation='source-atop';for(const[lw,col]of[[26,'rgba(255,241,205,.2)'],[16,'rgba(255,241,205,.3)'],[7,'rgba(150,84,42,.22)'],[3.5,'rgba(150,84,42,.3)']]){q.lineWidth=lw;q.strokeStyle=col;for(const o of rounds){ring(o);q.stroke()}}
 cuts[name]={src,m,cv};return cv}
// how much is gone, moving softly from the last sip to this one
const since2=n=>T-(bitAt[n]??-9),gone=n=>calm.matches?had(n):had(n)-1+ease.io(cl(since2(n)/.5)),jolt=(n,sec)=>calm.matches?0:Math.sin(Math.PI*cl(since2(n)/sec));
function plateful(n){const b=B['eat-'+n+'Food'],u=calm.matches?1:cl(since2(n)/.45),sq=u<1?Math.sin(u*Math.PI*2.5)*(1-u)*.07:0,o={px:b[0]+b[2]/2,py:b[1]+b[3],sy:1-sq,sx:1+sq*.6};img('eat-'+n+'Dish');
 for(const part of['Food','Second']){const name='eat-'+n+part,keep=IMG[name];if(!keep)continue;const p=bitten(n,part,had(n));if(p){IMG[name]=p;img(name,o);IMG[name]=keep}}
 if(IMG['eat-'+n+'Front'])img('eat-'+n+'Front')}
function drinkful(n,tip,t,part){const d=GLASS[n],z=d.z*2,e='eat-'+n,q=part!=null?part:had(n)?cl(gone(n)/SIPS):0,j=part!=null?0:jolt(n,.6),px=800;g.save();g.translate(800,800-16*j);g.rotate(-.07*j);g.translate(-800,-800);
 // a cup tips toward us: its side with the pattern gets shorter while the opening on top gets rounder
 const f=d.flat?lerp(d.flat,.42,tip)+.2*j:0,low=d.flat?Math.sqrt((1-f*f)/(1-d.flat*d.flat)):1;img(e+'Cup',{px:800,py:800,sy:low});
 if(d.flat){const py=800+d.y*z*low,o={px,py,sy:f*2,sx:1.035},r=27*z;img(e+'Rim',o);
  if(q<1){g.save();g.beginPath();g.ellipse(px,py,r-1,(r-1)*f,0,0,7);g.clip();img(e+'Drink',{...o,y:q*r*2*f,s:1-.1*q});g.restore();
   const a=tip*(1-q)*.85;if(a>0)img('eat-steam',{px,py:B['eat-steam'][1]+B['eat-steam'][3],x:sway(t,1.1)*5,y:py-B['eat-steam'][1]-B['eat-steam'][3]-14+q*20,sy:1-.3*q+.05*sway(t,1.7),a})}}
 else{const half=y=>{const w=d.w;let i=1;while(i<w.length-1&&y>w[i][0])i++;return lerp(w[i-1][1],w[i][1],cl((y-w[i-1][0])/(w[i][0]-w[i-1][0])))-5},y=lerp(d.a,d.b,q),Y=800+y*z,last=cl((1-q)*SIPS),
   head=()=>d.top&&last&&img(e+'Top',{px,py:800+d.a*z,y:(y-d.a)*z,s:Math.min(1-.4*q,half(y)/(d.top-3))*(last<1?last:1)});
  if(q<1){if(q){g.save();g.beginPath();g.rect(0,Y,W,H);g.clip()}img(e+'Drink');if(q){g.restore();const rx=half(y)*z;g.save();g.globalAlpha*=cl(q*8);g.fillStyle=d.milk<q?'#f3ecd0':d.face;g.beginPath();g.ellipse(px,Y,rx,rx*.15,0,0,7);g.fill();g.restore()}
   for(const[x,y0,s,rot]of d.ice){const m=(1-.45*q)*last,cy=Math.min(Math.max(y0,y+s*.5),d.b-s*m*.8),w=Math.max(0,half(cy)-s*m);if(m>0)img(e+'Ice',{px,py:800-80*z,x:cl(x,-w,w)*z,y:(cy+80)*z,s:s*m/10,rot:rot/57.3})}}
  if(q<.03){img(e+'Front');head()}else{head();img(e+'Front')}}
 g.restore()}
// the served food or drink: the small picture, and the close one as soon as the view comes near or something is missing
function serving(n,b,t){const a=had(n)?1:near===n?cl(v.zoom*5):0,o={px:800,py:600,x:b[0]-800,y:b[1]-600,s:b[2]*(hot===n&&st==='served'?1.03:1)},shine=st==='served'&&left(n),lit=(name,o)=>{if(shine){g.shadowColor='#fff6cf';g.shadowBlur=(hot===n?46:26+(calm.matches?0:12*Math.sin(t*3)))*K()}img(name,o);g.shadowColor='transparent';g.shadowBlur=0};
 if(a<1){g.save();lit('food-'+n,o);g.restore()}if(!a)return;
 g.save();g.globalAlpha*=a;g.translate(b[0],b[1]);g.scale(o.s/2,o.s/2);g.translate(-800,-800);if(shine)lit('eat-'+n+(!isDrink(n)?'Dish':GLASS[n].flat?'Cup':'Front'));
 if(isDrink(n))drinkful(n,near===n?v.zoom:0,t);else plateful(n);
 if(near===n)for(const c of crumbs){const u=(T-c.t)/.75;if(u<0||u>1)continue;g.save();g.globalAlpha*=1-u*u;g.fillStyle=c.col;g.translate(c.x+c.vx*u,c.y+c.vy*u+230*u*u);g.rotate(c.r+u*3);g.beginPath();g.ellipse(0,0,c.s,c.s*.7,0,0,7);g.fill();g.restore()}
 g.restore()}
// where the view goes: how close, and which point of the scene is in the middle
const boxOf=n=>{const[X,Y,s]=spots()[n],b=B['food-'+n];return[X+(b[0]-800)*s,Y+(b[1]-600)*s,b[2]*s,b[3]*s]};
const lens=n=>{const f=V.table,b=boxOf(n),z=Math.min(2.7/spots()[n][2],.69*Math.min(H,f.h)/b[3],Math.min(900,.88*f.w)/b[2]),x=f.w/2/z,y=f.h/2/z;return[z,cl(b[0]+b[2]/2,f.x+x,f.r-x),cl(b[1]+b[3]/2,f.y+y,f.b-y)]};
function closer(draw){if(!(v.zoom>0&&near))return draw();const[z,x,y]=lens(near),s=Math.pow(z,v.zoom),X=(x*z-V.table.cx)/(z-1),Y=(y*z-V.table.cy)/(z-1);g.save();g.translate(X,Y);g.scale(s,s);g.translate(-X,-Y);draw();g.restore()}
const hint=(n,x,y)=>{const e=$('#eatTag');e.textContent=!isDrink(n)?'Take a bite':'Take a sip';spot2(e,x,y,V.table);e.hidden=false};
// a button over everything that is left, the ones in front on top
const eatSpots=()=>{const E=spots();$('#plates').replaceChildren(...served.filter(left).sort((a,b)=>E[a][1]-E[b][1]).map(n=>{const b=document.createElement('button'),[x,y,w,h]=boxOf(n);b.className='spot';b.id='eat-'+n;b.setAttribute('aria-label',(isDrink(n)?'Drink the ':'Eat the ')+NAME[n].toLowerCase());b.onclick=()=>comeClose(n);
  for(const[e,q]of[['mouseenter',n],['focus',n],['mouseleave',null],['blur',null]])b.addEventListener(e,()=>hot=q);setPlace(b,[x,y,w,Math.min(h,(V.tall?V.table.b-110:802)-y)]);b.classList.toggle('slim',served.length>8&&!isDrink(n));return b}));
 const n=[...served].reverse().find(left);if(n&&!learned.food&&!learned.drink){const b=boxOf(n);hint(n,b[0]+b[2]/2,b[1]-12)}};
const biteBox=n=>{const[z,x,y]=lens(n),b=boxOf(n);return[V.table.cx+(b[0]-x)*z,V.table.cy+(b[1]-y)*z,b[2]*z,b[3]*z]};
const stopZoom=()=>{run=run.filter(a=>!('zoom'in a.o))};
async function comeClose(n){if(st!=='served'||!left(n))return;near=n;crumbs=[];set('eat');Sound.pop();stopZoom();
 const drink=isDrink(n),q=biteBox(n);place('#bite',q);
 $('#bite').setAttribute('aria-label',(drink?'Take a sip of the ':'Take a bite of the ')+NAME[n].toLowerCase());if(!learned[drink?'drink':'food'])hint(n,V.table.cx,Math.max(V.table.y+(V.phone?150:80),q[1]-14));$('#bite').focus({preventScroll:true,focusVisible:keys});
 say(NAME[n]+', up close. '+(drink?'Every click is a sip.':'Every click is a bite.')+' Click around it or press Escape to go back.');
 if(calm.matches)await cut({zoom:1});else await to({zoom:1},.6)}
async function putDown(words){if(st!=='eat'&&!words)return;const n=near;set('busy');stopZoom();if(!words)Sound.pop();if(calm.matches)await cut({zoom:0});else await to({zoom:0},.55);
 near=null;crumbs=[];const next=left(n)?n:served.find(left);if(words&&!next){pose='wave';Sound.yay();wait(2.2).then(()=>{if(pose==='wave')pose='happy'})}
 set('served');focus(next?'#eat-'+next:'#again');say(words?words+(next?'':' Everything is finished, and the bear is happy.'):'Back at the table.')}
function take(){const n=near;if(st!=='eat'||!left(n)||v.zoom<.6||since2(n)<.2)return;const drink=isDrink(n);learned[drink?'drink':'food']=1;$('#eatTag').hidden=true;if(!drink&&!calm.matches)crumble(n,BITES[n][had(n)]);
 eaten[n]=had(n)+1;bitAt[n]=T;Sound[drink?'sip':'bite']();
 if(left(n))return say((drink?'Sip ':'Bite ')+had(n)+' of '+portion(n)+'.');
 set('busy');const words='All gone. That was a good '+NAME[n].toLowerCase()+'.';say(words);wait(drink?1.1:.9).then(()=>putDown(words))}
// a few crumbs in the colors of the food, from the place of the bite
function crumble(n,[x,y,r,part='Food']){const src=bitten(n,part,had(n)),b=B['eat-'+n+part];crumbs=[];if(!src)return;const w=src.naturalWidth||src.width,h=src.naturalHeight||src.height,one=document.createElement('canvas');one.width=w;one.height=h;const q=one.getContext('2d',{willReadFrequently:true});q.drawImage(src,0,0);
 for(let i=0;i<40&&crumbs.length<8;i++){const a=i*2.4,X=cl(x+Math.cos(a)*r*h/w*.7*(i%5)/5,.02,.98),Y=cl(y+Math.sin(a)*r*.7*(i%5)/5,.02,.98),d=q.getImageData(X*w|0,Y*h|0,1,1).data;if(d[3]<200)continue;
  crumbs.push({t:T,x:b[0]+X*b[2],y:b[1]+Y*b[3],vx:Math.cos(a)*85,vy:-70-50*((i*7)%5)/5,r:a,s:4+(i*3)%5,col:`rgb(${d[0]},${d[1]},${d[2]})`})}}

// the door turns on its left edge, away from us. Everything here is seen from one eye, so all of its lines run to the same point
function leaf(){const[x,y,w,h]=LEAF,i=IMG.leaf,b=B.leaf,a=v.door*1.36+cl(v.walk*1.4)*.15,ca=Math.cos(a),sa=Math.sin(a),D=950,ex=x+w*.62,ey=y+h*.42;
 if(a<.004)return img('leaf');
 // the doorway is as deep as the wall: its right side, its top and the sill, behind the door
 const F=D/(D+80),L=ex+(x-ex)*F,R=ex+(x+w-ex)*F,U=ey+(y-ey)*F,S=ey+(y+h-ey)*F,face=(col,shade,...q)=>{g.beginPath();q.forEach((c,n)=>n?g.lineTo(...c):g.moveTo(...c));g.closePath();g.fillStyle=col;g.fill();g.fillStyle=`rgba(50,22,14,${shade})`;g.fill()};
 face(view.wood,.12,[x,y+h],[x+w,y+h],[R,S],[L,S]);face(view.wood,.5,[x,y],[x+w,y],[R,U],[L,U]);face(view.wood,.3,[x+w,y],[x+w,y+h],[R,S],[R,U]);face(view.wood,.3,[x,y],[x,y+h],[L,S],[L,U]);
 // the door itself, in narrow strips. Only its front faces us: its edge and its back point away, so they are never drawn
 const at=u=>{const f=D/(D+u*sa);return[ex+(x+u*ca-ex)*f,f]},n=90,kx=i.width/b[2],ky=i.height/b[3];
 for(let j=0;j<n;j++){const u=w*j/n,[X,f]=at(u),[X2,f2]=at(w*(j+1)/n),m=(f+f2)/2;if(X2>X)g.drawImage(i,(x+u-b[0])*kx,(y-b[1])*ky,w/n*kx,h*ky,X,ey+(y-ey)*m,X2-X+(j<n-1?.7:0),h*m)}
 // it gets a little darker the further it reaches into the room
 const[X,f]=at(w),T=ey+(y-ey)*f,q=g.createLinearGradient(x,0,X,0);q.addColorStop(0,`rgba(74,40,30,${.05*sa})`);q.addColorStop(1,`rgba(74,40,30,${.26*sa})`);g.fillStyle=q;g.beginPath();g.moveTo(x,y);g.lineTo(X,T);g.lineTo(X,T+h*f);g.lineTo(x,y+h);g.fill()}
function outside(t){const w=v.walk,z=Math.pow(26,w),k=ease.out(cl(w*1.25)),
  // the view never leaves the edge of the painted street
  px=Math.max(lerp(DOOR[0],800,k),W-(W-DOOR[0])*z),low=V.tall?V.out.b:H,py=Math.max(lerp(DOOR[1],450,k),low-(low-DOOR[1])*z);
 if(v.door>0){ // the room beyond the door, deeper than the door, so it grows more slowly
  g.save();g.beginPath();const[x,y,lw,lh]=LEAF;g.rect(px+(x-DOOR[0])*z-1,py+(y-DOOR[1])*z-1,lw*z+2,lh*z+2);g.clip();
  const fx=lerp(880,800,w),fy=lerp(530,450,w),x0=Math.max(F.x,px+(x-DOOR[0])*z),x1=Math.min(F.r,px+(x+lw-DOOR[0])*z),y0=Math.max(F.y,py+(y-DOOR[1])*z),y1=Math.min(F.b,py+(y+lh-DOOR[1])*z);
  // always large enough to fill the doorway
  const s=Math.max(Math.pow(.47,1-w),(px-x0)/fx,(x1-px)/(W-fx),(py-y0)/fy,(y1-py)/(low-fy));g.translate(px,py);g.scale(s,s);g.translate(-fx,-fy);inside(t);g.restore()}
 if(w>=1)return;
 g.save();g.translate(px,py);g.scale(z,z);g.translate(-DOOR[0],-DOOR[1]);
 {const x=DOOR[0]+(F.x-px)/z,y=DOOR[1]+(F.y-py)/z,w=F.w/z,h=F.h/z;big('out',x,y,w,h);if(V.tall){g.save();g.translate(0,GROUND);big('more-street',x,y-GROUND,w,h);g.restore()}}PLAY.window(t);leaf();PLAY.squirrel(t);PLAY.greet(t);
 if(w<.25){g.save();g.globalAlpha=1-w*4;PLAY.fox(t);PLAY.cat(t);g.restore()}
 const sign=st==='out'?1:calm.matches?0:1-cl((T-signOff)/.25);if(sign>0){g.save();g.globalAlpha=sign;glowPlay(t);g.restore()}
 g.save();g.globalAlpha=1-cl(w*4);g.transform(8/7,0,0,8/7,0,-38*8/7);if(w<.25&&view.petals)view.petals.draw(g,calm.matches?9:t,view.petalEnv);g.restore();
 g.restore()}
function glowPlay(t){const k=hot==='play'||hot==='door'?1.05:1+(calm.matches?0:.012*Math.sin(t*2.6));const p=playAt();g.save();g.translate(p.x,p.y);g.scale(p.k,p.k);g.translate(-796,-828);if(!Buttons.draw(g,Buttons.now.id,k))img('play',{px:796,py:828,s:k});g.restore()}

function draw(t){F=looking();const k=K(),all=()=>g.fillRect(F.x,F.y,F.w,F.h);g.setTransform(k,0,0,k,-F.x*k,-F.y*k);g.globalAlpha=1;g.fillStyle='#f1cf97';all();g.imageSmoothingQuality='medium';
 if(v.walk<1)outside(t);else closer(()=>inside(t));
 if(v.bubble>0){const b=say2();g.save();g.translate(b.x,b.y);g.scale(b.k,b.k);g.translate(-1010,-108);img('bubble',{px:1040,py:290,s:lerp(.7,1,v.bubble),a:cl(v.bubble*2)});g.restore()}
 if(v.big>0){g.fillStyle=`rgba(75,42,30,${.55*v.big})`;all();img('bignote',{px:800,py:450,x:F.cx-800,y:F.cy-450,s:lerp(.4,1,ease.back(v.big))*Math.min(1,(F.w-36)/750),a:cl(v.big*2)})}
 if(v.fade>0){g.fillStyle=`rgba(252,237,207,${v.fade})`;all()}}

// ---- the visit
const say=s=>$('#live').textContent=s;
// buttons and words lie over the picture, each at its place in the frame of its scene
const spot2=(e,x,y,f)=>Object.assign(e.style,{left:(x-f.x)/f.w*100+'%',top:(y-f.y)/f.h*100+'%'}),setPlace=(e,b,f=V.table)=>{spot2(e,b[0],b[1],f);e.style.width=b[2]/f.w*100+'%';e.style.height=b[3]/f.h*100+'%'},place=(id,b,f)=>setPlace($(id),b,f);
const arrange=()=>{const b=say2(),[cx,cy]=cardBy(),c=B.menucard;placePlay();place('#door',LEAF,V.out);place('#chair',B.chair,V.in);spot2($('#chairTag'),1018,598,V.in);place('#card',[c[0]+cx,c[1]+cy,c[2],c[3]]);spot2($('#cardTag'),1290+cx,594+cy,V.table);
 place('#say',[b.x+46*b.k,b.y+14*b.k,424*b.k,144*b.k]);$('#say').style.setProperty('--k',b.k);if(st==='served'||st==='big'){placeNote();if(st==='served')eatSpots()}if(st==='eat')place('#bite',biteBox(near))};
const show=(...ids)=>{for(const i of['#door','#play','#chair','#chairTag','#card','#cardTag','#say','#note','#after','#menu','#big','#plates','#eatTag','#away','#bite'])$(i).hidden=!ids.includes(i);hot=null};
const focus=id=>{if(keys)$(id).focus({preventScroll:true})};
function set(s){st=s;$('#home').hidden=s==='out'||s==='gone';
 if(s==='out'){show('#door','#play');focus('#play');say('Outside the café. Press Play to go in.')}
 else if(s==='in'){show('#chair','#chairTag');focus('#chair');say('Inside the café. Sit on the pink chair.')}
 else if(s==='ask'){show('#card','#cardTag','#say');focus('#card');say('The bear asks: What would you like?')}
 else if(s==='menu'){show('#menu');paintMenu();(document.querySelector('.item[aria-pressed=true]')||document.querySelector('.item')).focus({preventScroll:true,focusVisible:keys})}
 else if(s==='served'){show('#note','#after','#plates');placeNote();eatSpots();focus('#note');say('Here is your '+served.map(n=>NAME[n].toLowerCase()).join(', ').replace(/, ([^,]*)$/,' and $1')+'. Pick '+(served.length>1?'something':'it')+' to eat or drink. There is a note next to it. It says: love from kk.')}
 else if(s==='eat')show('#away','#bite');
 else if(s==='big'){show('#big');$('#big').focus({preventScroll:true,focusVisible:false})}
 else show()}
const placeNote=()=>{const b=B.note,[x,y,k]=noteBy(),cx=b[0]+b[2]/2+x,low=b[1]+b[3]+y;place('#note',[cx-b[2]*k/2,low-b[3]*k,b[2]*k,b[3]*k])};

// "Oh hello, come in!": the bear by the door waves, the bell rings and the door gives a little, then swings wide. A moment to look into the warm room, and in we go
async function goIn(){if(st!=='out')return;set('busy');signOff=T;since.in=T+3.5;Sound.start();
 if(calm.matches){Sound.bell();await cut({door:1,walk:1});Sound.murmur()}
 else{poked.greet=T;await wait(.3);Sound.bell();Sound.creak();await to({door:.1},.3,'out');await to({door:1.03},.8);await to({door:1},.3);Sound.murmur();await wait(.4);await to({walk:1},2.4)}
 set('in')}
async function sitDown(){if(st!=='in')return;set('busy');Sound.scrape();pose='rest';Object.assign(v,{bx:724,by:716,bs:.5,ba:1,bear:0});
 if(calm.matches){await cut({slide:1,seat:1,home:0,card:1,bear:1,bx:800,by:730,bs:1});pose='pad'}
 else{await to({slide:1},.4);await to({seat:1,home:0,card:1},1.3);Object.assign(v,{bx:520,by:640,bs:.5,bear:1,ba:0});pose='pad';await walkTo(800,730,1,1.5)}
 await to({bubble:1},.25,'out');$('#say').textContent='What would you like?';set('ask')}
async function walkTo(x,y,s,sec){to({ba:1},.3);const n=Math.round(sec*2.6),end=n*Math.PI,t0=performance.now();let last=0;const m=visit,loop=setInterval(()=>{if(m!==visit)return clearInterval(loop);const k=cl((performance.now()-t0)/sec/1000);step=k*end;const i=Math.floor(step/Math.PI);if(i>last){last=i;Sound.step()}},16);await to({bx:x,by:y,bs:s},sec);clearInterval(loop);step=0}
const openMenu=()=>{if(st!=='ask')return;Sound.page();set('menu')};
const closeMenu=()=>{if(st!=='menu')return;Sound.page();set('ask')};
async function order(){if(st!=='menu'||!pick.length)return;served=[...DRINKS,...EATS].map(q=>q[0]).filter(n=>pick.includes(n));fresh();v.table=0;set('busy');Sound.pop();say('The bear is getting your order.');
 $('#say').textContent=served.length>5?'Oh, a big one! Coming right up!':'Coming right up!';$('#say').hidden=false;writing=true;Sound.write();setTimeout(Sound.write,250);await wait(.6);writing=false;
 await to({nod:1},.2);await to({nod:0},.22);$('#say').hidden=true;to({bubble:0},.2);to({card:0},.35);await deliver()}
// the bear goes to the counter and comes back with a full tray, as often as the order needs
const TRAY=5;
async function deliver(){while(down.length<served.length){if(calm.matches){await to({ba:0},.3);load2();await wait(down.length?.8:1.6);await to({ba:1},.4)}
  else{to({ba:1},.01);pose='rest';const w=walkTo(560,650,.52,1);await wait(.8);to({ba:0},.25);await w;v.ba=0;await wait(.45);load2();v.bx=540;v.by=645;v.bs=.5;await walkTo(800,730,1,1.25)}
  await setDown()}
 await finish()}
const load2=()=>{const i=down.length,rest=served.length-i;tray=served.slice(i,i+Math.ceil(rest/Math.ceil(rest/TRAY)));v.fly=0;pose='serve'};
async function setDown(){if(!calm.matches){v.fly=.001;await to({fly:1},.75,'line')}down=[...down,...tray];tray=[];v.fly=0;Sound.plate();pose='happy';await wait(.35)}
async function finish(){v.table=1;await to({note:1},calm.matches?.01:.45,'out');Sound.yay();pose='wave';set('served');wait(2.2).then(()=>{if(pose==='wave')pose='happy'})}
async function again(){if(st!=='served')return;set('busy');pick=[];pose='happy';Sound.pop();await to({note:0},.25);v.table=0;served=[];fresh();pose='pad';await to({card:1},.3);await to({bubble:1},.2,'out');$('#say').textContent='What would you like?';set('ask');openMenu()}
async function goOut(){if(st==='out'||st==='gone'||st==='load')return;visit++;run=[];set('gone');Sound.pop();Sound.hush();await to({fade:1},.45);v=start();v.fade=1;since.out=T;pose='rest';step=0;writing=false;pick=[];served=[];fresh();Sound.bell();await to({fade:0},.5);set('out')}
async function bigNote(){if(st!=='served')return;set('big');Sound.page();await to({big:1},calm.matches?.01:.35,'line')}
async function smallNote(){if(st!=='big')return;await to({big:0},.2);set('served')}

// ---- the menu
const paintMenu=()=>{for(const b of document.querySelectorAll('.item'))b.setAttribute('aria-pressed',pick.includes(b.dataset.n));const n=pick.length;$('#order').disabled=!n;$('#order').textContent=n>1?`Order all ${n}`:'Order'};
function buildMenu(){for(const f of["600 20px Lora","20px 'Patrick Hand'"])document.fonts?.load(f);const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},pic=(n,c)=>{const m=el('img',c);m.src=IMG[n].src;m.alt='';return m},u=n=>`calc(var(--u)*${f(n)})`,f=n=>Math.round(n*10)/10,at=(e,[x,y,w,h])=>Object.assign(e.style,{left:u(x),top:u(y),width:u(w),height:u(h)});
 const m=sheet,box2=$('#sheet');$('#menu').dataset.sheet=m.id;box2.classList.toggle('mid',!!m.mid);for(const[q,x]of[['--menu-font',m.font],['--menu-ink',m.ink],['--menu-soft',m.soft],['--name',m.size[0]],['--line',m.size[1]]])box2.style.setProperty(q,x);
 for(const[box,k,L,spot]of pagesOf(m))$(box).replaceChildren(...L.map(([n,t,note,cost],i)=>{const{box:q,words:[x,w,y1,y2]}=spot[i],b=el('button','item '+k),d=pic(picOf(k,n,spot[i]),'dish'),name=el('b','',t),line=el('small'),[X,Y,W2,H2]=lay(k,n,spot[i]);
   b.dataset.k=k;b.dataset.n=n;b.id='pick-'+n;at(b,q);at(d,[X-q[0],Y-q[1],W2,H2]);at(name,[x-q[0],y1-q[1],w,0]);at(line,[x-q[0],y2-q[1],w,0]);line.append(el('span','',note),el('i'),el('span','','$'+cost));
   b.append(pic('swash','swash'),d,name,line,pic('tick','tick'));b.onclick=()=>{pick=pick.includes(n)?pick.filter(q=>q!==n):[...pick,n];Sound.pop();paintMenu()};return b}));
 const h=el('h3','head','Drinks');$('#drinks').prepend(h);
 $('#words').replaceChildren(...m.words.map(([t,x,y,size,al,col,extra])=>{const e=el('span',al+(extra?' extra':''),t);Object.assign(e.style,{left:u(x),top:u(y),color:col});e.style.setProperty('--s',size);return e}));
 const b=B[m.card],i=$('#cardImg');i.src=IMG[m.card].src;at(i,b)}

// ---- mouse and keys
for(const[id,f]of[['#play',goIn],['#door',goIn],['#chair',sitDown],['#card',openMenu],['#note',bigNote],['#big',smallNote],['#again',again],['#leave',goOut],['#home',goOut],['#order',order],['#shut',closeMenu],['#bite',take],['#away',()=>putDown()],['#veil',closeMenu]])$(id).addEventListener('click',f);
for(const n of['play','door','chair','card','note'])for(const[e,q]of[['mouseenter',n],['focus',n],['mouseleave',null],['blur',null]])$('#'+n).addEventListener(e,()=>hot=q);
addEventListener('pointerdown',()=>keys=false,true);
addEventListener('keydown',e=>{keys=true;if($('#settings').open)return;if(e.key==='Escape'){if(st==='menu')closeMenu();else if(st==='big')smallNote();else if(st==='eat')putDown()}
 if(e.key==='Tab'&&st==='menu'){const L=[...$('#menu').querySelectorAll('button:not(:disabled):not([tabindex])'),$('#home')],i=L.indexOf(document.activeElement),n=e.shiftKey?(i<=0?L.length-1:i-1):(i+1)%L.length;e.preventDefault();L[n].focus()}},true);
$('#sound').onclick=()=>{const on=!Sound.on;Sound.start();Sound.set(on);$('#sound').setAttribute('aria-pressed',on);$('#waves').style.display=on?'':'none';$('#mute').style.display=on?'none':''};

// a tap on an animal, or on the bear at the table. Buttons lie on top of the canvas, so they always win
const under=e=>{const q=cv.getBoundingClientRect(),x=F.x+(e.clientX-q.left)/q.width*F.w,y=F.y+(e.clientY-q.top)/q.height*F.h,L=st==='ask'||st==='served'?['big']:TAP[st]||[];return L.find(n=>['body','head'].some(q=>{const b=B[n+'-'+q],[X,Y]=at[n]||[0,0];return b&&x-X>b[0]&&x-X<b[0]+b[2]&&y-Y>b[1]&&y-Y<b[1]+b[3]}))};
cv.addEventListener('pointermove',e=>cv.classList.toggle('hand',!!under(e)));
cv.addEventListener('pointerdown',e=>{const n=under(e);if(n&&!hello(n)){poked[n]=T;Sound.start();Sound.pop()}});

// ---- settings: a preview of every scene, and the assets panel
const AT_TABLE={door:1,walk:1,slide:1,seat:1,home:0,bear:1};
const SCENES=[
 {name:'Outside',st:'out',v:{}},
 {name:'Through the door',st:'busy',v:{door:1,walk:.3}},
 {name:'Inside the café',st:'in',v:{door:1,walk:1}},
 {name:'The bear takes your order',st:'ask',pose:'pad',v:{...AT_TABLE,card:1,bubble:1},say:'What would you like?'},
 {name:'The menu',st:'menu',pose:'pad',v:{...AT_TABLE,card:1,bubble:1},say:'What would you like?'},
 {name:'Your order arrives',st:'busy',pose:'serve',food:1,v:{...AT_TABLE}},
 {name:'Served, with the note',st:'served',pose:'happy',food:1,v:{...AT_TABLE,table:1,note:1}},
 {name:'The note up close',st:'big',pose:'happy',food:1,v:{...AT_TABLE,table:1,note:1,big:1}}];
const usual=()=>pick.length?[...DRINKS,...EATS].map(q=>q[0]).filter(n=>pick.includes(n)):['soda','shortcake'];
// paints a menu, words and all, over whatever is on the canvas
function paintSheet(m){g.fillStyle='rgba(75,42,30,.6)';g.fillRect(0,0,W,H);img(m.card);g.textBaseline='middle';const word=(x,X,Y,size,al,col)=>{g.font=`${m.mid?400:600} ${size}px ${m.font}`;g.textAlign=al;g.fillStyle=col;g.fillText(x,X,Y)};
 for(const q of m.words)word(...q);for(const[,k,L,spot]of pagesOf(m))L.forEach(([n,q,note,cost],i)=>{const[x,w,y1,y2]=spot[i].words,[a,b]=m.size;g.drawImage(IMG[picOf(k,n,spot[i])],...lay(k,n,spot[i]));
  if(m.mid){word(q,x+w/2,y1,a,'center',m.ink);word(note+'  $'+cost,x+w/2,y2,b,'center',m.soft)}else{word(q,x,y1,a,'left',m.ink);word(note,x,y2,b,'left',m.soft);word('$'+cost,x+w,y2,b*1.12,'right',m.ink)}});g.textBaseline='alphabetic'}
// paints one scene into a small canvas, without disturbing the visit
function preview(c,s){const old=[v,st,pose,served,g,cv,hot,step,eaten,near,tray,down,V,F],was={...since},there={...at};since.in=since.out=0;v={...start(),...s.v};st='still';pose=s.pose||'rest';served=s.food?usual():[];tray=served.slice(0,TRAY);down=[];cv=c;g=c.getContext('2d');hot=null;step=0;eaten={};near=null;V=frames(16/9);
 try{draw(6);const word=(x,X,Y,size,col='#4b2a1e',al='left')=>{g.font=`700 ${size}px 'Baloo 2',ui-rounded,system-ui,sans-serif`;g.textAlign=al;g.fillStyle=col;g.fillText(x,X,Y)};
  if(s.st==='out'&&!s.bare&&!Buttons.draw(g,Buttons.now.id))img('play');
  if(s.say&&s.st!=='menu')word(s.say,1268,206,34,'#4b2a1e','center');
  if(s.st==='menu')paintSheet(sheet);
 }finally{[v,st,pose,served,g,cv,hot,step,eaten,near,tray,down,V,F]=old;Object.assign(since,was);Object.assign(at,there)}}
function previews(){SCENES.forEach((s,i)=>preview($('#scenes').children[i].firstChild,s))}
$('#scenes').append(...SCENES.map((s,i)=>{const b=document.createElement('button'),c=document.createElement('canvas'),t=document.createElement('span');c.width=720;c.height=405;t.textContent=s.name;b.append(c,t);b.onclick=()=>visitScene(i);return b}));
async function visitScene(i){if(!await repaint())return;const s=SCENES[i];$('#settings').close();visit++;run=[];step=0;writing=false;fresh();since.in=since.out=T;Sound.start();
 v={...start(),...(i===1?{}:s.v)};pose=s.pose||'rest';served=s.food?usual():[];if(i<5)pick=[];$('#say').textContent=s.say||'';
 if(i<2){Sound.hush();set('out');if(i)goIn()}else{Sound.murmur();if(i===5){set('busy');load2();Object.assign(v,{bx:540,by:645,bs:.5});if(calm.matches)Object.assign(v,{bx:800,by:730,bs:1});else await walkTo(800,730,1,1.25);await setDown();await deliver()}else set(s.st)}}
// the panel may still be busy painting its own previews, so ask it for the latest picks before using them
let told=false,asked=0,heard=()=>{};
const latest=()=>told?new Promise(ok=>{heard=ok;$('#assets').contentWindow.postMessage({cafeAsk:++asked},'*');setTimeout(ok,8000)}):null;
let painting=Promise.resolve(true),drawn='',queue=0;
// brings the café up to date with what was picked under Assets. Answers false if it could not
// each call waits its turn, so the newest picks are always the ones that end up on screen
const repaint=()=>{$('#settings').dataset.busy=++queue;return painting=painting.then(async()=>{const bar=$('#painting');bar.classList.remove('bad');$('#painting p').textContent='Painting your café';$('#painting b').style.width='0';const slow=setTimeout(()=>bar.hidden=false,250);await latest();clearTimeout(slow);if(drawn===Look.sig()){bar.hidden=true;return true}bar.hidden=!Look.changed();
 try{let s;do{s=Look.sig();view=await Look.paint(IMG,(d,n)=>$('#painting b').style.width=100*d/n+'%')}while(s!==Look.sig());drawn=s;settle();if(st==='menu')paintMenu();bar.hidden=true;return true}
 catch(e){console.error(e);bar.hidden=false;bar.classList.add('bad');$('#painting p').textContent='The café could not be repainted. Please reload the page.';return false}}).then(ok=>{if(!--queue)delete $('#settings').dataset.busy;return ok})};
// the sound sets: a pick plays a taste of it, and closing the settings brings the room's own sound back
let tasted=0;const paintSounds=()=>{for(const b of $('#sounds').children)b.setAttribute('aria-pressed',b.dataset.id===Sound.choice);$('#quiet').hidden=!tasted};
const endTaste=()=>{if(!tasted)return;clearTimeout(tasted);tasted=0;Sound.stop();paintSounds();if(v.walk>=1&&st!=='out'&&st!=='gone')Sound.murmur()};
$('#sounds').append(...Sound.sets.map(s=>{const b=document.createElement('button'),n=document.createElement('b'),t=document.createElement('small');b.dataset.id=s.id;b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>';n.textContent=s.name;t.textContent=s.about;b.append(n,t);
 b.onclick=()=>{if(!Sound.on)$('#sound').click();clearTimeout(tasted);Sound.choose(s.id);tasted=setTimeout(endTaste,11200);paintSounds()};return b}));
$('#quiet').onclick=()=>{endTaste();$('#sounds [aria-pressed=true]').focus()};$('#settings').addEventListener('close',()=>endTaste());
// the menus: a pick is on the table right away
const paintMenus=()=>{Menus.list.forEach((m,i)=>{const b=$('#menus').children[i],old=[g,cv];b.setAttribute('aria-pressed',m===sheet);cv=b.firstChild;g=cv.getContext('2d');try{g.setTransform(cv.width/W,0,0,cv.height/H,0,0);g.fillStyle='#e6c08e';g.fillRect(0,0,W,H);g.imageSmoothingQuality='high';paintSheet(m)}finally{[g,cv]=old}})};
const useMenu=m=>{sheet=m;try{localStorage.setItem(MENU_KEY,m.id)}catch(e){}buildMenu();paintMenu()};
$('#menus').append(...Menus.list.map(m=>{const b=document.createElement('button'),c=document.createElement('canvas'),n=document.createElement('b'),t=document.createElement('small');c.width=960;c.height=540;b.dataset.id=m.id;n.textContent=m.name;t.textContent=m.about;b.append(c,n,t);
 b.onclick=()=>{useMenu(m);Sound.start();Sound.page();for(const q of $('#menus').children)q.setAttribute('aria-pressed',q===b)};return b}));
$('#tryMenu').onclick=()=>visitScene(4);
// the button styles: each card shows Play on the street, and two of the other buttons under it
for(const[e,d]of[['pointerdown',true],['pointerup',false],['pointerleave',false],['pointercancel',false]])$('#play').addEventListener(e,()=>Buttons.down=d);
const placePlay=()=>{const p=playAt(),b=Buttons.now.box;place('#play',[p.x+(b[0]-796)*p.k,p.y+(b[1]-828)*p.k,b[2]*p.k,b[3]*p.k],V.out);$('#play').style.borderRadius=Buttons.now.id==='round'?'50%':''};
const useButtons=id=>{Buttons.use(id);placePlay();for(const b of $('#buttons').children)b.setAttribute('aria-pressed',b.dataset.id===id)};
$('#buttons').append(...Buttons.list.map(s=>{const b=document.createElement('button'),c=document.createElement('canvas'),d=document.createElement('span'),n=document.createElement('b'),t=document.createElement('small');c.width=900;c.height=360;b.dataset.id=s.id;d.dataset.buttons=s.id;d.className='sample';d.ariaHidden='true';for(const w of['Order','Order again']){const e=document.createElement('span');e.className='pill';e.textContent=w;d.append(e)}n.textContent=s.name;t.textContent=s.about;b.append(c,d,n,t);b.onclick=()=>{useButtons(s.id);Sound.start();Sound.pop()};return b}));
const paintButtons=()=>{const all=document.createElement('canvas');all.width=2400;all.height=1350;preview(all,{st:'out',bare:1,v:{}});for(const b of $('#buttons').children){const q=b.firstChild.getContext('2d');q.setTransform(1,0,0,1,0,0);q.drawImage(all,744,982,900,360,0,0,900,360);q.setTransform(1.5,0,0,1.5,-744,-982);if(!Buttons.draw(q,b.dataset.id)){const[x,y,w,h]=B.play;q.drawImage(IMG.play,x,y,w,h)}}useButtons(Buttons.now.id)};
// the cursors: each card shows both drawings, large. The mouse turns into the cursor of the card it is over
const paintCursors=()=>{for(const b of $('#cursors').children){b.setAttribute('aria-pressed',b.dataset.id===Cursors.now.id);b.querySelector('.sample').dataset.buttons=Buttons.now.id}};
const useCursor=id=>{Cursors.use(id);paintCursors()};
$('#cursors').append(...Cursors.list.map(s=>{const b=document.createElement('button'),c=document.createElement('canvas'),d=document.createElement('span'),e=document.createElement('span'),n=document.createElement('b'),t=document.createElement('small'),q=c.getContext('2d');c.width=600;c.height=260;b.dataset.id=s.id;
 q.fillStyle='#e6b27c';q.fillRect(0,0,600,260);if(!Cursors.draw(q,s.id,false,80,34,190)||!Cursors.draw(q,s.id,true,340,34,190)){const a=new Path2D('M0 0V96L23 76L38 110L54 103L39 70H69Z');q.lineWidth=8;q.lineJoin='round';q.translate(268,72);q.strokeStyle='#fff';q.stroke(a);q.fillStyle='#222';q.fill(a)}
 d.className='sample';d.ariaHidden='true';e.className='pill try';e.textContent='Try it here';d.append(e);n.textContent=s.name;t.textContent=s.about;b.append(c,d,n,t);b.onclick=()=>{useCursor(s.id);Sound.start();Sound.pop()};return b}));
// ---- the history: versions of the café, kept in this browser, and the prompts from history.js
const OLD='cafe-versions-1',MOST=40,mark=s=>JSON.stringify([Look.peek(s.look),s.menu,s.sound,s.buttons,s.cursor||Cursors.list[0].id]);
const state=()=>({look:Look.copy(),menu:sheet.id,sound:Sound.choice,buttons:Buttons.now.id,cursor:Cursors.now.id}),ORIGINAL={id:0,name:'Original café',look:{},menu:FIRST_MENU,sound:'cozy',buttons:Buttons.list[0].id,cursor:Cursors.list[0].id};
const stored=()=>{try{const l=JSON.parse(localStorage.getItem(OLD));if(Array.isArray(l))return l.filter(o=>o&&o.look&&o.id)}catch(e){}return null};let versions=stored();
// a full browser drops the pictures first
const store=()=>{for(const l of[versions,versions.map(({pic,...o})=>o)])try{localStorage.setItem(OLD,JSON.stringify(l));return true}catch(e){}return false};
// looks that were saved before there was a history come along
if(!versions){versions=[];for(const look of Look.past()){const o={...ORIGINAL,id:versions.length+1,name:'Earlier look',look};if(![ORIGINAL,...versions].some(q=>mark(q)===mark(o)))versions.unshift(o)}if(versions.length)store()}
const PARTS={pal:'colors',shelf:'shelf',win:'window',view:'window view',pic:'pictures',chair:'chair',tree:'tree',petal:'petals',light:'light',menu:'menu',sound:'sounds',buttons:'buttons',cursor:'cursor'};
const flat=s=>{const l=Look.peek(s.look);return{pal:JSON.stringify(l.pal),...l.wall,tree:l.tree,petal:l.petal,light:l.light,menu:s.menu,sound:s.sound,buttons:s.buttons,cursor:s.cursor||Cursors.list[0].id}};
const changes=(a,b)=>{const x=flat(a),y=flat(b),L=Object.keys(PARTS).filter(k=>x[k]!==y[k]).map(k=>PARTS[k]);return'New '+(L.length>4?L.slice(0,3).join(', ')+' and more':L.length>1?L.slice(0,-1).join(', ')+' and '+L[L.length-1]:L[0])};
const snap=()=>{const c=document.createElement('canvas'),t=document.createElement('canvas'),q=c.getContext('2d');c.width=640;c.height=180;t.width=960;t.height=540;[SCENES[0],SCENES[2]].forEach((s,i)=>{preview(t,s);q.imageSmoothingQuality='high';q.drawImage(t,i*320,0,320,180)});return c.toDataURL('image/jpeg',.72)};
let last=null; // what the café looked like when the settings were opened, to name what changed since
// saves the café as it is now. Without a name it only does so if this version is not here yet
const keep=name=>{versions=stored()||versions;const s=state(),m=mark(s),had=versions.find(q=>mark(q)===m);if(had||!name&&m===mark(ORIGINAL)){if(had&&name){had.name=name;had.mine=1;return store()}return true}
 const o={id:Math.max(0,...versions.map(q=>q.id))+1,at:Date.now(),name:name||changes(last&&mark(last)!==m?last:ORIGINAL,s),...(name?{mine:1}:{}),...s};try{o.pic=snap()}catch(e){}versions=[o,...versions];
 // the oldest one that saved itself makes room first
 while(versions.length>MOST){const i=versions.findLastIndex(q=>!q.mine);versions.splice(i>0?i:versions.length-1,1)}return store()};
const bring=async s=>{$('#paneHistory').inert=true;try{if(!await repaint())return;keep();useButtons(s.buttons);useCursor(s.cursor);useMenu(Menus.list.find(m=>m.id===s.menu)||sheet);if(s.sound!==Sound.choice)Sound.pick(s.sound);await goBack(()=>Look.restore(s.look));last=state()}finally{$('#paneHistory').inert=false}$('#versions .on')?.focus();$('#live').textContent=s.name+' is in the café now.'};
const day=d=>d.toLocaleDateString(undefined,{month:'long',day:'numeric'}),hour=d=>d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
const paintHistory=()=>{const m=mark(state());$('#versions').replaceChildren(...[...versions,ORIGINAL].map(s=>{const li=document.createElement('li'),d=document.createElement('div'),n=document.createElement('b'),t=document.createElement('small'),on=mark(s)===m;
  if(s.pic&&s.pic.startsWith('data:image/jpeg')){const i=new Image;i.alt='';i.src=s.pic;li.append(i)}else{const q=document.createElement('span');q.className='dabs';for(const k of Object.values(Look.peek(s.look).pal)){const i=document.createElement('i');i.style.background=k;q.append(i)}li.append(q)}
  n.textContent=s.name;t.textContent=s.at?day(new Date(s.at))+', '+hour(new Date(s.at)):s===ORIGINAL?'How the café opens for everyone':'From before this history';d.append(n,t);li.append(d);
  if(on){const w=document.createElement('span');w.textContent='In the café now';li.className='on';li.tabIndex=-1;li.append(w)}else{const b=document.createElement('button');b.textContent='Bring back';b.setAttribute('aria-label','Bring back '+s.name);b.onclick=()=>bring(s);li.append(b)}return li}));
 $('#prompts').parentElement.hidden=!PROMPTS.length;if($('#prompts').children.length)return;const days=new Map;for(const[at,text,did,pics]of[...PROMPTS].reverse()){const d=new Date(at),k=day(d);if(!days.has(k)){const li=document.createElement('li'),h=document.createElement('h4'),ol=document.createElement('ol');h.textContent=k;li.append(h,ol);days.set(k,ol);$('#prompts').append(li)}
  const li=document.createElement('li'),q=document.createElement('q'),t=document.createElement('small');q.textContent=text;t.textContent=hour(d)+(pics?` · with ${pics===1?'a picture':pics+' pictures'}`:'')+' · '+did;li.append(q,t);days.get(k).append(li)}};
$('#keep').onsubmit=async e=>{e.preventDefault();if(!await repaint())return;const n=$('#keepName').value.trim(),m=mark(state()),ok=n||![ORIGINAL,...versions].some(q=>mark(q)===m)?keep(n||'My café'):true;$('#full').hidden=ok;if(ok){$('#keepName').value='';$('#live').textContent='Saved.'}paintHistory()};
$('#settings').addEventListener('close',()=>keep());
const TABS=['Scenes','Assets','Menus','Buttons','Cursors','Sounds','History'];
async function tab(n){if(n!=='Sounds')endTaste();for(const k of TABS){$('#tab'+k).setAttribute('aria-selected',String(k===n));$('#tab'+k).tabIndex=k===n?0:-1;$('#pane'+k).hidden=k!==n}
 if(n==='Assets'){const f=$('#assets');if(!f.src){f.onload=()=>Cursors.reach(f);f.src='assets/index.html';setTimeout(()=>{$('#noAssets').hidden=told},15000)}}else if(n==='Sounds')paintSounds();else if(n==='Cursors')paintCursors();else if(await repaint()){if(n==='Menus'){await document.fonts?.ready;paintMenus()}else if(n==='Buttons'){await document.fonts?.ready;paintButtons()}else if(n==='History'){$('#full').hidden=true;paintHistory()}else previews()}}
for(const k of TABS)$('#tab'+k).onclick=()=>tab(k);
$('#settings [role=tablist]').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const n=TABS[(TABS.findIndex(k=>$('#tab'+k).getAttribute('aria-selected')==='true')+(e.key==='ArrowRight'?1:TABS.length-1))%TABS.length];tab(n);$('#tab'+n).focus()}});
// going back: one change at a time, or all the way to the look the café came with
let before=null,picked=-1e4;const backs=()=>{$('#undoLook').disabled=!Look.past().length;$('#firstLook').disabled=Look.isFirst()};
const goBack=async how=>{if(told)await latest();how();const old=$('#assets'),f=old.cloneNode(),on=$('#tabAssets').getAttribute('aria-selected')==='true';told=false;heard();f.removeAttribute('src');old.replaceWith(f);picked=-1e4;before={sig:Look.sig(),copy:Look.copy()};backs();
 if(on){f.onload=()=>Cursors.reach(f);f.src='assets/index.html';await repaint()}else await tab(TABS.find(k=>$('#tab'+k).getAttribute('aria-selected')==='true'))};
$('#undoLook').onclick=()=>goBack(Look.undo);$('#firstLook').onclick=()=>goBack(Look.original);
$('#gear').onclick=()=>{last=state();before={sig:Look.sig(),copy:Look.copy()};backs();$('#settings').showModal();tab('Scenes')};
const closeSettings=async()=>{if(await repaint())$('#settings').close()};
$('#shutSettings').onclick=closeSettings;$('#settings').addEventListener('cancel',e=>{e.preventDefault();closeSettings()});
addEventListener('message',e=>{if(e.source!==$('#assets').contentWindow||!e.data||!e.data.cafeLook)return;Look.set(e.data.cafeLook);if(before&&Look.sig()!==before.sig){const now=performance.now();if(now-picked>1200)Look.remember(before.copy);picked=now;before={sig:Look.sig(),copy:Look.copy()}}backs();told=true;$('#noAssets').hidden=true;if(e.data.answer===asked)heard()});

// ---- size, clock, start
// the stage fills the screen. Only a very long or very narrow one keeps plain edges
const size=()=>{const e=$('#stage'),sw=document.documentElement.clientWidth,sh=innerHeight,a=cl(sw/sh,.44,2.17),w=Math.min(sw,sh*a),h=w/a;V=frames(a);F=looking();const u=px=w/V.out.w,m=e.classList.toggle('upright',V.tall&&a<1.15);
 e.style.width=w+'px';e.style.height=h+'px';e.style.setProperty('--u',u+'px');$('#sheet').style.setProperty('--u',(m?u:Math.min(w/W,h/H))+'px');
 const k=Math.min(1.5,Math.sqrt(2.1e6/V.out.w/V.out.h),Math.max(.4,u*Math.min(2,devicePixelRatio||1))),x=Math.round(V.out.w*k),y=Math.round(V.out.h*k);if(cv.width!==x||cv.height!==y){cv.width=x;cv.height=y}
 if(drawn){arrange();if(!$('#settings').open)draw(T)}};
addEventListener('resize',size);
let T=0,prev=0,manual=false;const frame=n=>{const dt=Math.min(.05,(n-prev)/1000||0);prev=n;T+=dt;tick(dt);if(!$('#settings').open)draw(T);requestAnimationFrame(frame)};
const settle=()=>{document.body.style.background=view.wall;buildMenu();arrange()};
async function load(){view=await Look.paint(IMG,(d,n)=>$('#load b').style.width=100*d/n+'%');
 size();settle();drawn=Look.sig();
 // paint the room once so that the first step inside is smooth
 v.walk=1;v.seat=.5;v.bear=1;draw(0);v=start();
 const back=window.claude?.hot?.data;if(back&&back.st&&back.st!=='out'){Object.assign(v,{door:1,walk:1});if(back.st!=='in'){Object.assign(v,{seat:1,slide:1,home:0,bear:1});if(back.st==='served'&&Array.isArray(back.served)){served=back.served;eaten=back.eaten||eaten;Object.assign(v,{table:1,note:1});pose='happy'}else{if(back.st==='served')back.st='ask';pick=Array.isArray(back.pick)?back.pick:[];Object.assign(v,{card:1,bubble:1});pose='pad';$('#say').textContent='What would you like?'}}set(back.st)}else set('out');
 $('#load').hidden=true;$('#sound').hidden=$('#gear').hidden=false;requestAnimationFrame(frame)}
window.claude?.hot?.snapshot?.(()=>({st:{out:'out',in:'in',ask:'ask',menu:'ask',served:'served',big:'served',eat:'served'}[st]||'out',pick,served,eaten}));
load().catch(e=>{$('#load').textContent='The café could not open. Please reload the page.';console.error(e)});
}
