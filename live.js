// Moving petals, taken as they are from the café looks page. They draw themselves for a time t.
(()=>{
// ---------- drifting petals: three painted animations laid over the finished street
// Every petal's place is worked out from the time alone, so the animation can pause, scrub and resume.
const ptTau=Math.PI*2;
// steady "random" number 0..1 from whole numbers (no Math.random, so frames repeat exactly)
const ptH=(a,b=0,c=0)=>{let h=Math.imul(a|0,374761393)^Math.imul((b|0)+71,668265263)^Math.imul((c|0)+13,1274126177);h=Math.imul(h^h>>>15,2246822519);h=Math.imul(h^h>>>13,3266489917);return((h^h>>>16)>>>0)/4294967296};
const ptCl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ptLp=(a,b,k)=>a+(b-a)*k;
const ptS=(x,a=0,b=1)=>{x=ptCl((x-a)/(b-a));return x*x*(3-2*x)};
// time that runs normally and then settles gently at m: used for landing
const ptStop=(a,m,h=.32)=>a<m-6*h?a:m-h*Math.log(1+Math.exp(Math.min(60,(m-a)/h)));
const ptRGB=h=>{h=String(h).replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');return[0,2,4].map(i=>parseInt(h.substr(i,2),16)||0)};
const ptMx=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),ptC=(c,a=1)=>`rgba(${c.map(Math.round).join()},${a})`;

// ---------- petal sprites, made once per petal shape and colour set
const ptOutline=(g,leaf)=>{g.beginPath();
  if(leaf==='h'){g.moveTo(0,-.5);g.bezierCurveTo(-.3,-1.12,-1.12,-.95,-1,-.2);g.bezierCurveTo(-.92,.36,-.3,.62,0,1);g.bezierCurveTo(.3,.62,.92,.36,1,-.2);g.bezierCurveTo(1.12,-.95,.3,-1.12,0,-.5)}
  else if(leaf==='w'){g.moveTo(.05,-1.12);g.bezierCurveTo(.6,-.5,.5,.45,-.04,1.12);g.bezierCurveTo(-.46,.42,-.56,-.42,.05,-1.12)}
  else{g.moveTo(.03,-.82);g.bezierCurveTo(-.05,-.93,-.12,-1.06,-.25,-1.05);g.bezierCurveTo(-.6,-1,-.78,-.5,-.68,-.05);g.bezierCurveTo(-.58,.42,-.3,.78,-.05,1.06);g.bezierCurveTo(.02,1.1,.08,1.08,.13,1);g.bezierCurveTo(.36,.68,.62,.36,.71,-.1);g.bezierCurveTo(.79,-.56,.6,-1.04,.3,-1.06);g.bezierCurveTo(.16,-1.06,.1,-.94,.03,-.82)}
  g.closePath()};
// one flat colour, no shading or veins
function ptSprite(leaf,col,R){const N=Math.ceil(R*2.7),cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d');g.translate(N/2,N/2);g.scale(R,R);ptOutline(g,leaf);g.fillStyle=ptC(col);g.fill();return cv}
const ptCache=new Map();
function ptKit(env){const e=env||{},leaf=e.leaf||'o',P=e.pink||'#efaa9e',D=e.red||'#cf5d4a',W=e.cream||'#fcedcf',key=[leaf,P,D,W].join();let k=ptCache.get(key);if(k)return k;
  const col=ptMx(ptRGB(P),ptRGB(D),.08),make=R=>ptSprite(leaf,col,R);
  const sh=document.createElement('canvas');sh.width=64;sh.height=32;const g=sh.getContext('2d');g.scale(1,.5);const q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(122,70,38,.9)');q.addColorStop(.5,'rgba(122,70,38,.5)');q.addColorStop(1,'rgba(122,70,38,0)');g.fillStyle=q;g.fillRect(0,0,64,64);
  k={xs:make(10),md:make(26),lg:make(60),sh,line:ptC(ptMx(ptRGB(W),[255,255,255],.35))};
  if(ptCache.size>7)ptCache.delete(ptCache.keys().next().value);ptCache.set(key,k);return k}
// ---------- drawing. A petal is {id,x,y,r,rot,flip,spin,a,gy,big}
// flip runs through a cosine: it narrows the petal, turns it over
function ptPaint(g,list,env){const K=ptKit(env);g.save();const m=g.getTransform(),S=Math.hypot(m.a,m.b)||1,A=g.globalAlpha;g.imageSmoothingEnabled=true;
  for(const p of list)if(p.gy!=null&&p.a>.01){const h=p.gy-p.y;if(h<44){g.globalAlpha=A*p.a*.3*(1-Math.max(0,h)/44);const w=p.r*(2.3+Math.max(0,h)/40);g.drawImage(K.sh,p.x-w/2+1.5,p.gy-w*.2+3,w,w*.44)}}
  for(const p of list){if(p.a<.01||p.x<-90||p.x>1690||p.y<-90||p.y>990)continue;
    const c=p.flip,s=(c<0?-1:1)*Math.sqrt(c*c*.975+.025),L=p.big?K.lg:p.r*S<9?K.xs:K.md,im=L,z=p.r/(p.big?60:L===K.xs?10:26);
    const cr=Math.cos(p.rot),sr=Math.sin(p.rot),cs=Math.cos(p.spin),ss=Math.sin(p.spin);
    const a=z*(cr*cs-sr*s*ss),b=z*(sr*cs+cr*s*ss),d=z*(-cr*ss-sr*s*cs),e=z*(-sr*ss+cr*s*cs);
    g.setTransform(m.a*a+m.c*b,m.b*a+m.d*b,m.a*d+m.c*e,m.b*d+m.d*e,m.a*p.x+m.c*p.y+m.e,m.b*p.x+m.d*p.y+m.f);
    g.globalAlpha=A*p.a;g.drawImage(im,-im.width/2,-im.height/2)}
  g.restore()}
// the wind parts softly round faces and the sign, so petals seldom cross them: [x,y,half width,half height]
const ptFaces=[[388,655,84,70],[655,468,66,56],[1335,692,84,76],[1130,206,185,62]];
function ptRound(p,k=1){let dx=0,dy=0;for(const[x,y,w,h]of ptFaces){const u=(p.x-x)/w,v=(p.y-y)/h,d=u*u+v*v;if(d<9){const e=1.5*Math.exp(-d)*k*(1-d/9);dx+=u*w*e;dy+=v*h*e}}p.x+=dx;p.y+=dy;return p}
// a place in the lower, outer part of the treetop
const ptCrown=(a,b,c)=>{const x=ptLp(-10,462,Math.pow(ptH(a,b,c),.75));return[x,ptLp(70,322-.42*x,Math.sqrt(ptH(a,b,c+1)))]};
// resting places on the pavement
const ptGround=(x,h)=>ptLp(830,892,h);

// ---------- 1. a few petals let go, swing down and rest
function ptDrift(t){const o=[];
  for(let i=0;i<36;i++){const P=21+ptH(i,1)*6,T=t+P*(i*.618%1),n=Math.floor(T/P),h=k=>ptH(i*131+7,n,k);let u=T-n*P-h(1)*1.5;if(u<0)continue;
    const[x0,y0]=ptCrown(i*131+7,n,2),hang=1.6,v=ptLp(58,78,h(4)),wx=ptLp(16,104,Math.pow(h(5),1.15)),xe=x0+wx*(600/v),gy=ptGround(xe,h(6)),aL=(gy-y0)/v+.7,end=P-1.5-hang;
    const a=Math.max(0,u-hang),e=ptStop(a,aL),up=1-ptS(a,aL-2.4,aL),go=ptS(a,0,2),w=ptLp(1.55,2.1,h(7)),th=w*e+(h(8)<.5?0:Math.PI),A=ptLp(24,46,h(9)),ez=e-.7*(1-Math.exp(-e/.7));
    const breeze=s=>15*Math.sin(s*.43)+9*Math.sin(s*.91+1),b=(breeze(t-a+e)-breeze(t-a))*go*up;
    const p={id:'a'+i+'_'+n,x:x0+wx*ez+A*Math.sin(th)*go*up+b,y:y0+v*ez+A*.3*Math.sin(2*th)*go*up,r:ptLp(11,15.5,h(10)),a:ptS(u,0,1)*(1-ptS(u-hang,end-1.8,end)),gy};
    // turn over a whole number of half turns, so it lies flat at the end
    const f0=ptLp(-.6,.6,h(12)),turns=(1+Math.floor(h(13)*3))*Math.PI*(h(14)<.5?-1:1),f=ptLp(f0,turns,ptCl(e/aL)*.35+.65*ptS(e,aL*.12,aL))+.5*Math.sin(th+.8)*go*up;
    p.flip=Math.cos(f)*ptLp(1,.62,1-up);p.rot=(.55*Math.sin(th+.35)*go+.16*Math.sin(u*9)*ptS(u,.6,hang)*(1-go))*up;p.spin=h(15)*ptTau+(h(16)-.5)*.7*e;
    o.push(ptRound(p,go*up*.75))}
  return o}

// ---------- 2. gusts that pull a long curling ribbon of petals out of the tree
const ptWays=[ // over the awning, one big loop by the door, then away over the bear
  [[250,215],[400,300],[590,318],[780,300],[930,395],[1040,520],[1160,500],[1172,385],[1075,335],[985,415],[1040,545],[1190,585],[1370,500],[1530,390],[1720,330]],
  // high over the window, then a deep swoop past the door
  [[240,170],[400,120],[570,85],[740,125],[880,270],[960,440],[1060,575],[1200,560],[1330,440],[1470,400],[1600,470],[1730,540]],
  // a small loop in front of the arched window, then a long lazy S
  [[230,230],[390,235],[560,285],[700,235],[690,125],[585,105],[545,205],[640,315],[800,345],[950,300],[1120,300],[1290,395],[1440,480],[1580,420],[1730,300]],
  // dips by the door and curls on the far wall
  [[250,150],[420,215],[600,190],[770,190],[900,330],[1030,470],[1190,470],[1310,350],[1420,330],[1490,420],[1420,510],[1335,450],[1370,335],[1510,280],[1730,300]]];
const ptGust=12.5,ptGusts=new Map();
function ptWay(k){let w=ptGusts.get(k);if(w)return w;
  const c=((k%4)+4)%4,Q=ptWays[c].map(([x,y],i)=>[x+(ptH(k,i,41)-.5)*34,y+(ptH(k,i,42)-.5)*30]),X=[],Y=[];
  for(let i=0;i<Q.length-1;i++){const a=Q[Math.max(0,i-1)],b=Q[i],d=Q[i+1],e=Q[Math.min(Q.length-1,i+2)];for(let j=0;j<14;j++){const u=j/14,q=n=>.5*(2*b[n]+(d[n]-a[n])*u+(2*a[n]-5*b[n]+4*d[n]-e[n])*u*u+(3*b[n]-a[n]-3*d[n]+e[n])*u*u*u);X.push(q(0));Y.push(q(1))}}
  X.push(Q[Q.length-1][0]);Y.push(Q[Q.length-1][1]);
  // evenly spaced points, 12 units apart, with smoothed directions
  const px=[X[0]],py=[Y[0]];let need=12;for(let i=1;i<X.length;i++){let ax=X[i-1],ay=Y[i-1],l=Math.hypot(X[i]-ax,Y[i]-ay);while(l>=need){ax+=(X[i]-ax)*need/l;ay+=(Y[i]-ay)*need/l;px.push(ax);py.push(ay);l=Math.hypot(X[i]-ax,Y[i]-ay);need=12}need-=l}
  const N=px.length,tx=[],ty=[];for(let i=0;i<N;i++){const a=Math.max(0,i-4),b=Math.min(N-1,i+4),x=px[b]-px[a],y=py[b]-py[a],l=Math.hypot(x,y)||1;tx.push(x/l);ty.push(y/l)}
  w={px,py,tx,ty,N,len:(N-1)*12,t0:k*ptGust+(ptH(k,1,43)-.5)*1.6};
  if(ptGusts.size>24)ptGusts.delete(ptGusts.keys().next().value);ptGusts.set(k,w);return w}
// point at distance s along the way; runs straight on past the end
const ptOn=(w,s)=>{const f=ptCl(s/12,0,w.N-1.001),i=Math.floor(f),u=f-i,ov=s-f*12;const X=ptLp(w.tx[i],w.tx[i+1],u),Y=ptLp(w.ty[i],w.ty[i+1],u);return[ptLp(w.px[i],w.px[i+1],u)+X*ov,ptLp(w.py[i],w.py[i+1],u)+Y*ov,X,Y]};
// distance flown after a seconds: a slow lift, then a long steady rush
const ptRun=(a,v)=>v*(a-1.5*(1-Math.exp(-a/1.5)))+16*Math.sin(a*.9)*ptS(a,0,3);
function ptStream(w,k,j,a){const h=n=>ptH(k*211+j,n,51),v=ptLp(292,338,h(1)),s=ptRun(a,v),[x,y,tx,ty]=ptOn(w,s),tw=h(2)*ptTau+s/165,rad=(.3+.7*Math.sqrt(h(3)))*ptLp(16,50,ptS(s,100,900))*(j%6?1:1.35),off=Math.cos(tw)*rad,z=Math.sin(tw);
  const[cx,cy]=ptCrown(k*211+j,3,52),m=ptS(a,.1,2.6);return{x:ptLp(cx+a*14,x-ty*off,m),y:ptLp(cy+a*5,y+tx*off,m),z:z*m,ang:Math.atan2(ty,tx),tx,ty,s,m}}
function ptRibbon(t){const o=[],T=t+4.2,K=Math.floor(T/ptGust);
  for(let k=K-3;k<=K+1;k++){const w=ptWay(k),g=T-w.t0;if(g<-1||g>36)continue;
    for(let j=0;j<112;j++){const h=n=>ptH(k*211+j,n,51),dl=Math.pow(h(4),1.25)*4.1,a=g-dl;if(a<-1)continue;
      const shed=j%9===3,ts=ptLp(3,6.4,h(5)),q=Math.max(0,a);if(!shed&&q>14)continue;
      const p={id:'b'+k+'_'+j,r:ptLp(9.5,15,h(6)),a:ptS(a,-1,-.1),spin:h(8)*ptTau+(h(9)-.5)*1.4*q};
      const fl=h(10)*ptTau+(1.7+1.5*h(11))*(h(12)<.5?-1:1)*q,c=Math.cos(fl);
      if(!shed||q<ts){const f=ptStream(w,k,j,q);p.x=f.x;p.y=f.y;p.z=f.z;p.r*=1+.2*f.z;p.flip=ptLp(1,.94,f.m)*c;p.rot=Math.sin(f.ang)*.9*f.m;ptRound(p,f.m*.8);p.a*=1-ptS(p.x,1620,1690)}
      else{ // slips out of the ribbon, loses its speed and swings down to the pavement
        const f=ptStream(w,k,j,ts),f1=ptStream(w,k,j,ts-.02),vx=(f.x-f1.x)/.02,vy=(f.y-f1.y)/.02,b=q-ts,D=1.1,v=ptLp(62,80,h(13)),gy=ptGround(f.x+vx*D,h(14)),y0=f.y+vy*D,aL=Math.max(3.2,(gy-y0)/v+1.4),vv=(gy-y0)/(aL-1.4),e=ptStop(b,aL),up=1-ptS(b,aL-2.2,aL),go=ptS(b,0,2.2),wq=1.8,A=30*go*up;
        if(b>aL+7)continue;const d=D*(1-Math.exp(-e/D));
        p.x=f.x+vx*d+A*Math.sin(wq*e);p.y=f.y+vy*d+vv*(e-1.4*(1-Math.exp(-e/1.4)))+A*.28*Math.sin(2*wq*e);p.z=f.z;p.r*=ptLp(1+.2*f.z,1,go);p.gy=gy;
        const sg=ptH(k*211+j,15,51)<.5?-1:1,ph=h(10)*ptTau+(1.7+1.5*h(11))*(h(12)<.5?-1:1)*(ts+aL),near=Math.round(ph/Math.PI)*Math.PI-ph;
        const qe=ts+e;p.spin=h(8)*ptTau+(h(9)-.5)*1.4*qe;p.flip=Math.cos(h(10)*ptTau+(1.7+1.5*h(11))*(h(12)<.5?-1:1)*qe+near*ptS(b,0,aL))*ptLp(.94,.62,1-up);
        p.rot=(Math.sin(f.ang)*.9*(1-go)+.45*sg*Math.sin(wq*e+.3)*go)*up;p.a*=1-ptS(b,aL+4.5,aL+6.8);ptRound(p,.8*up)}
      o.push(p)}}
  // between gusts one or two petals still let go by themselves
  for(const p of ptDrift(t))if(+p.id.slice(1).split('_')[0]<7)o.push(p);
  return o}
// faint cream brush lines that ride along with the gust
function ptWind(g,t,env){const T=t+4.2,K=Math.floor(T/ptGust);g.save();g.fillStyle=ptKit(env).line;const A=g.globalAlpha;
  for(let k=K-1;k<=K+1;k++){const w=ptWay(k),a=T-w.t0;if(a<0||a>12)continue;
    for(const[dl,off,L,wd,al]of[[1.0,-26,600,7,.72],[1.9,30,400,5,.6]]){const s1=ptRun(Math.max(0,a-dl),322),s0=Math.max(s1-L,250);if(s1-s0<30||s0>w.len)continue;
      const n=Math.ceil((s1-s0)/14),U=[],V=[];for(let i=0;i<=n;i++){const u=i/n,s=ptLp(s0,s1,u),[x,y,tx,ty]=ptOn(w,s),q=off+7*Math.sin(s/120+k),b=wd*.5*Math.pow(Math.sin(Math.PI*Math.pow(u,.8)),.8)*(.86+.28*ptH(Math.floor(s/14),k,61)*Math.min(1,u*4));const X=x-ty*q,Y=y+tx*q;U.push([X-ty*b,Y+tx*b]);V.push([X+ty*b,Y-tx*b])}
      g.globalAlpha=A*al*ptS(s1-s0,30,240);g.beginPath();U.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));for(let i=n;i>=0;i--)g.lineTo(V[i][0],V[i][1]);g.closePath();g.fill()}}
  g.restore()}

// ---------- 3. a shower at three depths, with little swirls along the pavement
// the whole shower leans on one wind that rises and falls
const ptW=t=>t+.85*Math.sin(t*.47)+.4*Math.sin(t*.83+1.3)+.17*Math.sin(t*1.37+.4);
function ptShower(t){const o=[];
  const fall=(tag,n,P0,v0,v1,wx0,wx1,r0,r1,land)=>{for(let i=0;i<n;i++){const P=P0*(1+.22*ptH(i,tag,1)),T=t+P*(i*.618034%1),c=Math.floor(T/P),s=i*17+tag*5003,h=k=>ptH(s,c,k),u=T-c*P-h(1)*1.2;if(u<0)continue;
    const v=ptLp(v0,v1,h(2)),wx=ptLp(wx0,wx1,h(3)),tree=h(4)<(land?.56:.42);let x0,y0;if(tree)[x0,y0]=ptCrown(s,c,5);else{x0=ptLp(-420,1330,h(5));y0=-34-40*h(6)}
    const gy=land?ptGround(x0+wx*(820-y0)/v,h(7)):null,aL=land?(gy-y0)/v:99,e=land?ptStop(u,aL):u,up=land?1-ptS(u,aL-1.8,aL):1,go=ptS(u,0,1.6),tb=t-u,w=ptLp(1.7,2.6,h(8)),th=w*e+h(9)*ptTau,A=(land?20:9)*go*up;
    const x=x0+wx*(ptW(tb+e)-ptW(tb)),wave=(land?17:9)*Math.sin(x*.0062-(tb+e)*.8+tag)*go*up;
    const p={id:'c'+tag+'_'+i+'_'+c,x:x+A*Math.sin(th),y:y0+v*e+wave+A*.3*Math.sin(2*th),r:ptLp(r0,r1,h(10)),gy};
    if(land&&u>aL+4.6)continue;if(!land&&p.y>745)continue;
    p.a=(tree?ptS(u,0,.9):1)*(land?1-ptS(u,aL+2.6,aL+4.5):.92*(1-ptS(p.y,650,735)));
    const f0=h(12)*ptTau,rt=(1.3+1.7*h(13))*(h(14)<.5?-1:1),near=land?Math.round((f0+rt*aL)/Math.PI)*Math.PI-(f0+rt*aL):0;
    p.flip=Math.cos(f0+rt*e+near*ptCl(e/aL))*ptLp(1,.62,1-up);p.rot=(.3+.55*Math.sin(th+.3))*up;p.spin=h(15)*ptTau+(h(16)-.5)*1.6*e;o.push(ptRound(p,go*up*.95))}};
  fall(1,112,20.8,42,58,44,72,5.4,7.6,false);
  fall(2,92,19.6,72,98,66,112,10,14.5,true);
  // petals lying on the pavement get gathered up, turn round together and settle again
  for(let i=0;i<3;i++){const P=[13.5,15.2,17.1][i],T=t+[4,11,6.5][i],c=Math.floor(T/P),h=k=>ptH(i+900,c,k),u=T-c*P,go=ptS(u,1.2,3.6)*(1-ptS(u,8.6,11.2));if(u>12.6)continue;
    const x0=[ptLp(110,230,h(1)),ptLp(800,900,h(1)),ptLp(1010,1130,h(1))][i],cx=x0+ptLp(230,310,h(2))*ptS(u,1.4,11),cy=858+ptLp(-8,10,h(3))+5*Math.sin(u*.8);
    for(let j=0;j<11;j++){const q=k=>ptH(i*50+j+3000,c,k),an=q(1)*ptTau+1.75*(.86+.28*q(2))*(u<1.2?0:ptLp(0,u-1.2,ptS(u,1.2,3))-(u>8.6?(u-8.6)*ptS(u,8.6,11.2):0)),far=ptLp(58,112,Math.sqrt(q(3))),R=ptLp(far,ptLp(26,58,q(4)),go),lift=go*ptLp(2,46,q(5)*q(5))*(.75+.25*Math.sin(u*1.7+j));
      const gy=ptCl(cy+Math.sin(an)*R*.27,828,893),p={id:'e'+i+'_'+c+'_'+j,x:cx+Math.cos(an)*R,y:gy-lift,gy,r:ptLp(8.5,12,q(6)),a:ptS(u,0,1.1)*(1-ptS(u,11,12.5))};
      const b=an-q(1)*ptTau;p.flip=ptLp(.62*(q(8)<.6?1:-1),Math.cos(b*1.6+q(8)*6),go);p.rot=.5*Math.sin(an)*go;p.spin=q(9)*ptTau+b*.8;o.push(p)}}
  // three or four large soft petals close to us, kept to the top and bottom of the picture
  for(let i=0;i<4;i++){const P=[15.5,17.3,18.7,16.4][i],T=t+[2,8.5,5,0][i],c=Math.floor(T/P),h=k=>ptH(i+700,c,k),u=T-c*P-h(1)*2;if(u<0)continue;const tb=t-u,low=i%2,d=ptW(t)-ptW(tb);
    const x=-85+(low?205:225)*d,y=low?ptLp(858,900,h(2))+4*d+16*Math.sin(u*1.3+h(3)*6):ptLp(-38,2,h(2))+4*d+18*Math.sin(u*1.2+h(3)*6);if(x>1690)continue;
    const f=h(4)*ptTau+(1+.7*h(5))*u;o.push({id:'f'+i+'_'+c,x,y,r:ptLp(25,36,h(6)),a:.94,flip:Math.cos(f),rot:.4*Math.sin(u*1.1+h(8)*6),spin:h(9)*ptTau+.5*u,big:1})}
  return o}

const PETALS=[
  {name:'Soft breeze',note:'A few petals let go of the tree, swing gently down and rest on the pavement.',at:ptDrift,draw(g,t,env){ptPaint(g,ptDrift(t),env)}},
  {name:'Ribbon of wind',note:'Every so often a gust sweeps a long, curling ribbon of petals across the café, then the street goes quiet.',at:ptRibbon,draw(g,t,env){const L=ptRibbon(t);ptPaint(g,L.filter(p=>!(p.z>0)),env);ptWind(g,t,env);ptPaint(g,L.filter(p=>p.z>0),env)}},
  {name:'Petal shower',note:'Petals fall all around, near and far, and little swirls of them dance along the pavement.',at:ptShower,draw(g,t,env){ptPaint(g,ptShower(t),env)}}
];

window.Live={petals:PETALS,petalEnv:{"leaf": "o", "pink": "#efaa9e", "red": "#cf5d4a", "cream": "#fcedcf"}};
})();
