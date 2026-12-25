// Moving light for the café. Five directions, each a pure function of time.
// Everything is painted into one small "light map" (mid grey = leave alone, darker = shade, lighter = sun)
// that is laid over the finished picture with hard-light. Textures are built once and cached.
const LT_S=.6,LT_W=960,LT_H=540,ltCache={};
const ltMemo=(k,f)=>k in ltCache?ltCache[k]:(ltCache[k]=f());
const ltCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const ltRnd=s=>()=>{s=s+0x6D2B79F5|0;let r=Math.imul(s^s>>>15,1|s);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296};
const ltClamp=(v,a,b)=>v<a?a:v>b?b:v,ltMix=(a,b,k)=>a+(b-a)*k,ltStep=(a,b,v)=>{v=ltClamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const ltRgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const ltMixC=(a,b,k)=>[ltMix(a[0],b[0],k),ltMix(a[1],b[1],k),ltMix(a[2],b[2],k)];
const ltWave=(t,per,ph=0)=>Math.sin((t/per+ph)*Math.PI*2);

// ---- smooth value noise, only used while building textures
const ltGrid=ltMemo('grid',()=>{const r=ltRnd(41),a=new Float32Array(65536);for(let i=0;i<65536;i++)a[i]=r();return a});
const ltNoise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const g=(a,b)=>ltGrid[(a&255)+((b&255)<<8)];
  return ltMix(ltMix(g(i,j),g(i+1,j),u),ltMix(g(i,j+1),g(i+1,j+1),u),v)};

// Turns any drawing into a gouache-like mask: wobbly edge, dry brush specks. col(x,y) may color it.
function ltPaint(w,h,draw,o={}){
  const {blur=3,wob=.5,edge=.12,grain=.25,size=11,col=null,soft=false}=o;
  w=Math.round(w);h=Math.round(h);
  const c=ltCanvas(w,h),g=c.getContext('2d');draw(g);
  const s=ltCanvas(w/blur,h/blur),q=s.getContext('2d');q.drawImage(c,0,0,s.width,s.height);
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.imageSmoothingEnabled=true;g.drawImage(s,0,0,w,h);
  const d=g.getImageData(0,0,w,h),p=d.data;
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
    let a=p[i+3]/255;
    if(a>.004){
      const n=ltNoise(x/size,y/size)*.6+ltNoise(x/size*2.7+9,y/size*2.7)*.4-.5;
      a=soft?a*(1+n*wob):ltStep(.5-edge,.5+edge,a+n*wob);
      const dry=ltNoise(x/2.1+50,y/1.5+7)*ltNoise(x/34,y/13+30);
      a*=1-grain*ltStep(.28,.6,dry);
    }
    const k=col?col(x,y):null;
    p[i]=k?k[0]:255;p[i+1]=k?k[1]:255;p[i+2]=k?k[2]:255;p[i+3]=ltClamp(a,0,1)*255;
  }
  g.putImageData(d,0,0);return c;
}

// ---- the window, whichever shape it has
function ltEnv(env){
  env=env||{};
  const box=env.glassBox||[621,40,418,367],glass=env.glass||`M${box[0]} ${box[1]}h${box[2]}v${box[3]}h${-box[2]}Z`,bars=env.bars||'';
  const lamps=env.lamps&&env.lamps.length?env.lamps:[[230,70,14],[430,70,14],[1330,78,16]];
  return ltMemo('win|'+glass+'|'+bars+'|'+box.join(),()=>{
    const G=new Path2D(glass),B=new Path2D(bars),k=.9,pad=14,w=box[2]*k+pad*2,h=box[3]*k+pad*2;
    // light that passes the panes: glass with the bars cut out
    const mask=ltPaint(w,h,g=>{g.setTransform(k,0,0,k,pad-box[0]*k,pad-box[1]*k);g.fillStyle='#fff';g.fill(G);g.globalCompositeOperation='destination-out';g.lineWidth=17;g.stroke(B)},{blur:2,wob:.55,size:10,edge:.16,grain:.22});
    return {G,B,box,mask,tint:ltCanvas(mask.width,mask.height),cx:box[0]+box[2]/2,cy:box[1]+box[3]/2}
  })&&Object.assign({lamps,night:env.night},ltCache['win|'+glass+'|'+bars+'|'+box.join()]);
}

// ---- textures
const ltDot=()=>ltMemo('dot',()=>{const c=ltCanvas(128,128),g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);[[0,1],[.25,.72],[.5,.34],[.75,.1],[1,0]].forEach(s=>r.addColorStop(s[0],`rgba(255,255,255,${s[1]})`));g.fillStyle=r;g.fillRect(0,0,128,128);return c});
const ltGlow=c=>ltMemo('glow'+c.join(),()=>{const o=ltCanvas(128,128),g=o.getContext('2d');g.drawImage(ltDot(),0,0);g.globalCompositeOperation='source-in';g.fillStyle=ltRgb(c);g.fillRect(0,0,128,128);return o});
const ltPuff=(g,c,x,y,rx,ry,a)=>{if(a<=0)return;g.globalAlpha=Math.min(1,a);g.drawImage(ltGlow(c),x-rx,y-ry,rx*2,ry*2);g.globalAlpha=1};
// broad brush marks so that no shade is a flat digital tint
const ltWash=()=>ltMemo('wash',()=>{const c=ltCanvas(480,270),g=c.getContext('2d'),d=g.createImageData(480,270),p=d.data;
  for(let y=0,i=0;y<270;y++)for(let x=0;x<480;x++,i+=4){const n=ltNoise(x/46+y/90,y/17)*.55+ltNoise(x/13+4,y/5+8)*.3+ltNoise(x/2,y/2)*.15-.5;p[i]=p[i+1]=p[i+2]=n>0?255:0;p[i+3]=Math.abs(n)*70}
  g.putImageData(d,0,0);return c});

function ltLeaf(g,x,y,a,l,w){g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.45,-w,l,0);g.quadraticCurveTo(l*.45,w,0,0);g.fill();g.restore()}
function ltBranch(g,r,x,y,a,len,leaf,depth=1){
  const n=Math.max(4,Math.round(len/(leaf*.42)));let px=x,py=y;const bend=(r()-.5)*.09;
  for(let i=0;i<n;i++){
    const nx=px+Math.cos(a)*len/n,ny=py+Math.sin(a)*len/n;
    g.lineWidth=Math.max(1.5,leaf*.17*(1-i/n));g.beginPath();g.moveTo(px,py);g.lineTo(nx,ny);g.stroke();
    const s=i%2?1:-1,l=leaf*(.7+r()*.6);ltLeaf(g,nx,ny,a+s*(.65+r()*.5),l,l*.36);
    if(r()<.45)ltLeaf(g,nx,ny,a-s*(.5+r()*.8),l*.85,l*.3);
    if(depth>0&&i>0&&i<n-1&&r()<.42)ltBranch(g,r,nx,ny,a+s*(.55+r()*.4),len*(.3+r()*.22),leaf*.92,depth-1);
    px=nx;py=ny;a+=bend+(r()-.5)*.16;
  }
  ltLeaf(g,px,py,a,leaf*1.15,leaf*.36);
}
const ltBoughs=(g,seed,list,leaf)=>{const r=ltRnd(seed);g.fillStyle=g.strokeStyle='#fff';g.lineCap='round';list.forEach(b=>ltBranch(g,r,b[0],b[1],b[2],b[3],leaf))};
// lilac-blue leaf shade: warm mauve melting into periwinkle, as in the café front reference
const ltShadeCol=(x,y)=>{const n=ltStep(.42,.66,ltNoise(x/38+3,y/30+70));return ltMixC([118,102,120],[104,108,154],n)};
// thins a drawing out towards the sides of its own canvas, so nothing ends in a straight cut
function ltFeather(g,w,h,m){g.save();g.globalCompositeOperation='destination-out';[[0,0,m,0],[w,0,w-m,0],[0,0,0,m],[0,h,0,h-m]].forEach(e=>{const f=g.createLinearGradient(...e);f.addColorStop(0,'rgba(0,0,0,1)');f.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=f;g.fillRect(0,0,w,h)});g.restore()}
const ltFoliage=(id,w,h,seed,list,leaf,o)=>ltMemo('fol'+id,()=>ltPaint(w,h,g=>{ltBoughs(g,seed,list,leaf);ltFeather(g,w,h,46)},Object.assign({blur:2,wob:.7,size:7,edge:.2,grain:.4,col:ltShadeCol},o)));
// a small branch that crosses the sun patches
const ltTwig=()=>ltMemo('twig',()=>ltPaint(420,380,g=>ltBoughs(g,12,[[430,20,2.75,360],[430,210,2.95,240]],36),{blur:2,wob:.6,size:8,edge:.25,grain:.2}));

// ---- the shared light map
const ltMap=()=>ltMemo('map',()=>{const c=ltCanvas(LT_W,LT_H);return c.getContext('2d')});
function ltBegin(c){const L=ltMap();L.setTransform(1,0,0,1,0,0);L.globalAlpha=1;L.globalCompositeOperation='source-over';L.fillStyle=ltRgb(c);L.fillRect(0,0,LT_W,LT_H);L.setTransform(LT_S,0,0,LT_S,0,0);return L}
const ltBrush=(L,a=1)=>{L.globalAlpha=a;L.drawImage(ltWash(),0,0,1600,900);L.globalAlpha=1};
// the view outside keeps its own light (top and bottom tints), bars belong to the room
function ltGlass(L,W,top,low,bar){if(W.night){top=ltMixC(top,[126,122,126],.8);low=ltMixC(low,[126,122,126],.8)}const b=W.box,q=L.createLinearGradient(0,b[1],0,b[1]+b[3]);q.addColorStop(0,ltRgb(top));q.addColorStop(1,ltRgb(low));L.fillStyle=q;L.fill(W.G);if(bar){L.strokeStyle=ltRgb(bar);L.lineWidth=9;L.stroke(W.B)}}
const ltLay=(g,a=1)=>{g.save();g.globalAlpha=a;g.globalCompositeOperation='hard-light';g.imageSmoothingEnabled=true;g.drawImage(ltMap().canvas,0,0,1600,900);g.restore()};
// window light, colored, with a branch swaying in front of it
function ltPanes(W,c1,c2,t,twig=.75){
  const c=W.tint,q=c.getContext('2d'),w=c.width,h=c.height;q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.globalAlpha=1;q.clearRect(0,0,w,h);q.drawImage(W.mask,0,0);
  if(twig){q.globalCompositeOperation='destination-out';q.globalAlpha=twig;const T=ltTwig();
    q.translate(w,h*.1);q.rotate(.05*ltWave(t,5.3)+.03*ltWave(t,3.1,.2));q.transform(1,0,.04*ltWave(t,4.1,.4),1,0,0);q.drawImage(T,-w*.92,-h*.1,w*.95,h*.95);q.setTransform(1,0,0,1,0,0);q.globalAlpha=1}
  q.globalCompositeOperation='source-in';const f=q.createLinearGradient(0,h,0,0);f.addColorStop(0,ltRgb(c1));f.addColorStop(1,ltRgb(c2));q.fillStyle=f;q.fillRect(0,0,w,h);return c;
}
// lays the window light on the floor: sill edge at the wall, arch towards us, wider as it nears
function ltFloor(L,c,x0,x1,y0,x2,x3,y1,a,fade=.25){
  if(a<=0)return;L.save();L.setTransform(1,0,0,1,0,0);
  const A=Math.round(y0*LT_S),B=Math.round(y1*LT_S),end=Math.min(B,LT_H),k=.55,v=f=>f*(1+k)/(1+k*f);
  for(let y=A;y<end;y++){const f=(y-A)/(B-A),f2=Math.min(1,(y+1-A)/(B-A)),s0=(1-v(f))*c.height,s1=(1-v(f2))*c.height,l=ltMix(x0,x2,f)*LT_S,r=ltMix(x1,x3,f)*LT_S;
    if(s0-s1<=0)continue;L.globalAlpha=Math.min(1,a)*(1-fade*f);L.drawImage(c,0,s1,c.width,s0-s1,l,y,r-l,1)}
  L.restore();
}
// lays it on an upright surface, leaning
const ltWallCast=(L,c,x,y,w,h,lean,a,flip)=>{if(a<=0)return;L.save();L.globalAlpha=Math.min(1,a);L.transform(1,lean,0,1,x,y);if(flip)L.transform(-1,0,0,1,w,0);L.drawImage(c,0,0,w,h);L.restore()};

// ---- lamps
const ltCone=()=>ltMemo('cone',()=>{const w=420,h=440;return ltPaint(w,h,g=>{const d=g.createImageData(w,h),p=d.data;
    for(let y=0,i=0;y<h;y++){const f=y/h,half=(20+175*Math.pow(f,.8))*(1+.05*(ltNoise(y/60,3)-.5)),fall=(1-.62*ltStep(0,.75,f))*(1-ltStep(.8,1,f));for(let x=0;x<w;x++,i+=4){const e=Math.abs(x-w/2)/half,n=ltNoise(x/26,y/38)*.22;p[i]=p[i+1]=p[i+2]=255;p[i+3]=255*fall*(.72*(1-ltStep(.62,1.02,e+n-.1))+.28*(1-ltStep(.1,.6,e)))}}g.putImageData(d,0,0)
  },{soft:true,blur:2,wob:.22,size:20,grain:.12,col:(x,y)=>ltMixC([255,210,132],[214,154,92],ltClamp(y/h,0,1))})});
const ltPool=()=>ltMemo('pool',()=>ltPaint(300,110,g=>{g.translate(150,55);g.scale(1,.35);const f=g.createRadialGradient(0,0,0,0,0,142);[[0,1],[.6,.9],[.78,.62],[.9,.2],[1,0]].forEach(q=>f.addColorStop(q[0],`rgba(255,255,255,${q[1]})`));g.fillStyle=f;g.beginPath();g.arc(0,0,142,0,7);g.fill()},{soft:true,blur:2,wob:.45,size:15,grain:.3,col:()=>[205,162,102]}));
const ltFlick=(t,i)=>1+.05*ltWave(t,1.9,i*.37)+.035*ltWave(t,.83,i*.61)+.02*ltWave(t,.41,i*.2);
function ltLamps(L,W,t,on,swing=1){W.lamps.forEach((l,i)=>{const f=ltFlick(t,i)*on;L.save();L.globalCompositeOperation='screen';L.translate(l[0],l[1]);L.rotate(.045*swing*ltWave(t,5.2+i*.5,i*.3));
    L.globalAlpha=ltClamp(.72*f,0,1);L.drawImage(ltCone(),-305,-14,610,800);L.globalAlpha=ltClamp(.5*f,0,1);L.drawImage(ltPool(),-230,640,460,150);L.restore()})}
const ltHalo=()=>ltMemo('halo',()=>{const c=ltCanvas(320,320),g=c.getContext('2d');g.drawImage(ltGlow([255,206,120]),0,0,320,320);
  const r=ltPaint(320,320,q=>{q.strokeStyle='#fff';q.lineWidth=9;q.beginPath();q.arc(160,160,92,0,7);q.stroke()},{blur:3,wob:.7,size:16,edge:.3,grain:.7,col:()=>[255,236,190]});g.globalAlpha=.4;g.drawImage(r,0,0);return c});
function ltHalos(g,W,t,on,size=1){g.save();W.lamps.forEach((l,i)=>{const f=ltFlick(t,i),r=125*size*(.97+.03*f+.04*ltWave(t,4.4,i*.3));g.globalCompositeOperation='screen';g.globalAlpha=ltClamp(.8*on*f,0,1);g.drawImage(ltHalo(),l[0]-r,l[1]-r,r*2,r*2);g.globalAlpha=ltClamp(on*f*.95,0,1);g.drawImage(ltGlow([255,246,214]),l[0]-34,l[1]-26,68,62)});g.restore()}

// where the shade is kept thin so that everyone's face reads
const ltFACES=[[307,385,130],[512,545,100],[724,555,110],[350,692,120],[1270,535,110],[1465,520,110]];

// ================= 1 leafy sunlight =================
function ltLeafy(g,t,env){
  const W=ltEnv(env),L=ltBegin([146,137,112]);ltBrush(L,.8);
  ltPuff(L,[214,198,140],W.cx,W.cy+40,620,520,.75);ltPuff(L,[212,194,134],880+30*ltWave(t,9),760,700,230,.7);
  const gust=.65+.35*ltWave(t,11,.1);
  // each bough hangs from its own corner and has its own rhythm
  const bough=(c,ax,ay,x,y,w,h,ph,a,amp=1)=>{L.save();L.translate(ax,ay);const s=amp*gust;L.rotate(s*(.042*ltWave(t,4.6,ph)+.018*ltWave(t,2.3,ph*2)));L.transform(1,.02*s*ltWave(t,3.4,ph+.3),.06*s*ltWave(t,5.4,ph+.15),1,0,0);L.globalAlpha=a;L.drawImage(c,x-ax,y-ay,w,h);L.restore()};
  const A=ltFoliage('a',460,400,7,[[30,20,.42,390],[120,20,.95,330],[30,200,.2,250]],50);
  const B=ltFoliage('b',480,420,23,[[450,30,2.8,390],[380,20,2.2,300]],50);
  const C=ltFoliage('c',620,300,31,[[30,250,-.2,470],[30,130,.12,250]],46);
  const D=ltFoliage('d',560,300,57,[[530,250,-2.95,430],[530,120,3.05,270]],46);
  bough(B,1640,-30,960,-90,760,665,.0,.7);bough(A,-30,-30,-110,-90,760,660,.35,.7);
  bough(C,-30,900,-110,590,1000,400,.6,.62,.8);bough(D,1640,900,850,590,850,390,.15,.62,.8);
  ltFACES.forEach(f=>ltPuff(L,[150,141,114],f[0],f[1],f[2],f[2]*.8,.7));
  ltGlass(L,W,[150,144,120],[140,134,116],[158,146,112]);ltLay(g);
  // flecks of sun that wink as the leaves move
  g.save();g.globalCompositeOperation='soft-light';const r=ltRnd(5);for(let i=0;i<34;i++){const x=r()*1600,y=r()*900,s=16+r()*34,a=.5+.5*ltWave(t,3+r()*4,r());g.globalAlpha=.75*a;g.drawImage(ltGlow([255,250,214]),x-s+14*ltWave(t,4.6,i*.1),y-s*(y>596?.4:.8),s*2,s*(y>596?.8:1.6))}g.restore();
}

// ================= 2 golden hour =================
function ltGolden(g,t,env){
  const W=ltEnv(env),L=ltBegin([73,76,76]);ltBrush(L,1);const s=ltWave(t,36,-.12),b=W.box;
  ltPuff(L,[132,98,66],W.cx,W.cy+60,560,470,.8);
  const c=ltPanes(W,[208,144,80],[192,122,64],t);
  ltFloor(L,c,b[0]+40+70*s,b[0]+b[2]+50+70*s,602,b[0]-60+330*s,b[0]+b[2]*1.5+20+330*s,1010,1,.12);
  ltWallCast(L,c,1080+95*s,120-42*s,430,500,.2,.95);
  ltPanes(W,[208,144,80],[196,130,72],t,.22); // hardly any leaves over the barista's face
  ltWallCast(L,c,50+80*s,215-30*s,330,350,.2,.6,true);
  ltGlass(L,W,[178,142,98],[160,124,88],[104,80,62]);ltLay(g);
  g.save();g.globalCompositeOperation='soft-light';g.globalAlpha=.5;g.drawImage(ltGlow([255,190,96]),W.cx-430,W.cy-330,860,760);g.restore();
}

// ================= 3 sunbeams and dust =================
const ltBEAMS=[[.0,.2],[.27,.5],[.56,.76],[.82,1]];
// a beam starts on the glass diagonal and runs down to the left, widening
const ltBeamPt=(W,u,s)=>{const b=W.box,x=b[0]+b[2]*(.12+.86*u),y=b[1]+b[3]*(.10+.86*u),k=(u-.5)*150*s;return [x-860*s+k,y+(790-120*u)*s+k*.8]};
const ltBeam=(W,i)=>ltMemo('beam'+i+W.box.join(),()=>{const [u0,u1]=ltBEAMS[i],P=[ltBeamPt(W,u0,-.06),ltBeamPt(W,u1,-.06),ltBeamPt(W,u1+.05,1),ltBeamPt(W,u0-.05,1)],k=.5,pad=30;
  const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x=Math.min(...xs)-pad,y=Math.min(...ys)-pad,w=Math.max(...xs)+pad-x,h=Math.max(...ys)+pad-y,m0=ltBeamPt(W,(u0+u1)/2,-.06),m1=ltBeamPt(W,(u0+u1)/2,1);
  const c=ltPaint(w*k,h*k,g=>{g.setTransform(k,0,0,k,-x*k,-y*k);const f=g.createLinearGradient(m0[0],m0[1],m1[0],m1[1]);[[0,0],[.14,.8],[.4,.85],[.75,.55],[1,0]].forEach(q=>f.addColorStop(q[0],`rgba(255,255,255,${q[1]})`));g.fillStyle=f;g.beginPath();P.forEach(p=>g.lineTo(p[0],p[1]));g.fill()},{soft:true,blur:4,wob:.4,size:22,grain:.25,col:()=>[236,206,136]});
  return {c,x,y,w,h}});
const ltDUST=ltMemo('dust',()=>{const r=ltRnd(77);return Array.from({length:120},()=>({b:Math.floor(r()*4),u:r(),s:r(),v:.014+r()*.02,r:3+r()*r()*8,p:r(),q:4+r()*5}))});
function ltBeams(g,t,env){
  const W=ltEnv(env),L=ltBegin([98,82,78]);ltBrush(L,1);
  ltPuff(L,[190,158,104],W.cx,W.cy,470,420,.8);ltPuff(L,[176,146,96],270,800,520,190,.8);
  const br=ltBEAMS.map((_,i)=>.72+.28*ltWave(t,7.5+i*1.3,i*.29));
  L.globalCompositeOperation='screen';
  ltBEAMS.forEach((_,i)=>{const B=ltBeam(W,i);L.save();L.translate(W.cx,W.cy);L.rotate(.028*ltWave(t,17,i*.06));L.translate(-W.cx,-W.cy);L.globalAlpha=.8*br[i];L.drawImage(B.c,B.x,B.y,B.w,B.h);L.restore()});
  L.globalCompositeOperation='source-over';L.globalAlpha=1;
  ltGlass(L,W,[176,166,126],[160,148,112],[150,124,86]);ltLay(g);ltHalos(g,W,t,.85,1.05);
  g.save();g.globalCompositeOperation='lighter';const S=ltGlow([255,240,190]);
  ltDUST.forEach(d=>{const s=(d.s+t*d.v)%1,[u0,u1]=ltBEAMS[d.b],u=ltMix(u0,u1,d.u)+.025*ltWave(t,d.q,d.p),p=ltBeamPt(W,u,.04+s*.9),y=p[1]+14*ltWave(t,d.q*1.3,d.p*2);
    g.globalAlpha=ltClamp(Math.sin(Math.PI*s)*1.5,0,1)*(.55+.45*ltWave(t,2.2+d.q*.3,d.p));if(g.globalAlpha<.02)return;const r=d.r*1.5;g.drawImage(S,p[0]-r,y-r,r*2,r*2)});g.restore();
}

// ================= 4 lamplight evening =================
const ltSPOTS=[[340,484,300,30],[142,776,120,30],[850,735,190,48],[1355,650,190,46]];
const ltSpot=()=>ltMemo('spot',()=>ltPaint(240,80,g=>{g.fillStyle='#fff';g.beginPath();g.ellipse(120,40,96,26,0,0,7);g.fill()},{blur:8,wob:.5,size:12,edge:.4,grain:.35,col:()=>[208,160,100]}));
function ltMoths(g,W,t,on){g.save();g.globalAlpha=on;W.lamps.forEach((l,i)=>{if(i===1)return;const a=(t/(4.6+i*.6)+i*.3)*Math.PI*2,x=l[0]+62*Math.cos(a)+14*Math.sin(a*3),y=l[1]+34+22*Math.sin(a)+9*Math.sin(a*2),f=.35+.65*Math.abs(Math.sin(t*9+i));g.save();g.translate(x,y);g.rotate(.35*Math.sin(a));g.fillStyle='#fff3d2';[-1,1].forEach(s=>{g.beginPath();g.ellipse(s*4.6*f,-2,5.2*f,6,s*.5,0,7);g.fill()});g.fillStyle='#b98a5c';g.beginPath();g.ellipse(0,0,1.5,5,0,0,7);g.fill();g.restore()});g.restore()}
function ltEvening(g,t,env){
  const W=ltEnv(env),L=ltBegin([82,61,80]);ltBrush(L,1.1);const b=W.box;
  ltFloor(L,ltPanes(W,[104,96,146],[88,78,120],t,.6),b[0]+10,b[0]+b[2]+20,602,b[0]-20+20*ltWave(t,23),b[0]+b[2]*1.35+20*ltWave(t,23),960,.8,.4);
  ltLamps(L,W,t,1);
  ltPuff(L,[176,128,92],850,720,300,190,.7*ltFlick(t,5));
  L.globalCompositeOperation='screen';ltSPOTS.forEach((s,i)=>{L.globalAlpha=ltClamp(.5*ltFlick(t,i+3),0,1);L.drawImage(ltSpot(),s[0]-s[2]*1.2,s[1]-s[3]*1.5,s[2]*2.4,s[3]*3)});L.globalCompositeOperation='source-over';L.globalAlpha=1;
  ltGlass(L,W,[58,66,104],[98,84,116],[86,66,84]);ltLay(g);ltHalos(g,W,t,1,1.25);ltMoths(g,W,t,1);
}

// ================= 5 a whole day =================
//        when  room            window top     window low     sun on floor   sun  lamp
const ltDAY=[
  [.00,[ 90,104,130],[132,140,156],[142,138,142],[172,166,136],.85,.0],
  [.11,[104,112,122],[136,142,144],[138,136,130],[196,180,130],1,.0],
  [.24,[110,108,104],[146,146,134],[138,138,126],[222,204,150],1,.0],
  [.40,[ 84, 82, 78],[176,140, 96],[162,122, 86],[214,150, 82],1,.0],
  [.52,[ 88, 68, 82],[124,104,126],[158,112,102],[196,116, 78],.35,.6],
  [.62,[ 80, 61, 82],[ 58, 66,104],[ 96, 84,116],[150,100, 90],0,1],
  [.80,[ 78, 62, 86],[ 54, 62,106],[ 86, 80,118],[120,110,130],0,1],
  [.91,[ 88, 92,114],[108,112,142],[146,122,130],[150,150,150],0,.3]];
function ltDayAt(p){let i=ltDAY.length-1;for(let k=0;k<ltDAY.length;k++)if(p>=ltDAY[k][0])i=k;const a=ltDAY[i],b=ltDAY[(i+1)%ltDAY.length],e=b[0]<=a[0]?b[0]+1:b[0],l=(p-a[0])/(e-a[0]),f=ltMix(l,ltStep(0,1,l),.6);return a.map((v,j)=>j===0?p:Array.isArray(v)?ltMixC(v,b[j],f):ltMix(v,b[j],f))}
function ltDay(g,t,env){
  const p=((t/40)%1+1)%1,W=ltEnv(env),[,amb,top,low,sun,on,lamp]=ltDayAt(p),L=ltBegin(amb),b=W.box;ltBrush(L,1);
  const day=ltClamp(1-lamp,0,1),q=((p+.1)%1),m=ltClamp((q-.02)/.62,0,1)*2-1; // m: -1 sunrise .. 0 noon .. 1 sunset
  ltPuff(L,ltMixC(amb,sun,.55),W.cx,W.cy+40,560,460,.8*day);
  if(on>0){const c=ltPanes(W,sun,ltMixC(sun,amb,.15),t,.6),len=ltMix(790,1010,Math.abs(m)),x=430*-m,gold=ltStep(.45,.85,m)*on;
    ltFloor(L,c,b[0]+x*.16,b[0]+b[2]+x*.16,602,b[0]-70+x,b[0]+b[2]+70+x,len,on,.2);
    // low sun also reaches the walls: bench side in the morning, counter side at sunset
    const am=ltStep(.35,.8,-m)*on;ltWallCast(L,c,1120+x*.3-120,130+90*(1+m),400,470,.2,.8*am);if(gold>0)ltPanes(W,sun,ltMixC(sun,amb,.15),t,.2);ltWallCast(L,c,60-x*.12,170-60*(m-.6),400,440,-.2,.85*gold,true)}
  if(lamp>0){ltLamps(L,W,t,lamp);ltPuff(L,[176,128,92],850,720,300,190,.6*lamp)}
  L.globalCompositeOperation='source-over';L.globalAlpha=1;ltGlass(L,W,top,low,ltMixC(amb,sun,.3*day));ltLay(g);
  if(lamp>0)ltHalos(g,W,t,lamp,1.2);
}

const LIGHTS=[
  {name:'Leafy sunlight',note:'Pale golden light, with lilac-blue leaf shadows swaying over the walls and floor.',draw:ltLeafy},
  {name:'Golden hour',note:'The room falls into soft shade while orange window shapes slide slowly across it.',draw:ltGolden},
  {name:'Sunbeams and dust',note:'Wide beams of sun slant in from the window, with glowing dust drifting through them.',draw:ltBeams},
  {name:'Lamplight evening',note:'Dusk outside, plum shade inside, and warm pools of light under the gently swinging lamps.',draw:ltEvening},
  {name:'A whole day',note:'Morning, noon, golden hour and lamplit evening pass by in 40 seconds, then start again.',draw:ltDay}];

// what the light needs to know about the window that is showing now
function lightEnv(){const[ox,oy,k]=WINAT,X=x=>f1(ox+k*x),Y=y=>f1(oy+k*y),box=(x,y,w,h)=>[ox+k*x,oy+k*y,k*w,k*h],rect=(x,y,w,h)=>`M${X(x)} ${Y(y)}H${X(x+w)}V${Y(y+h)}H${X(x)}Z`,
  dome=(x,y,w,b,s,c)=>`M${X(x)} ${Y(b)}V${Y(s)}C${X(x)} ${Y(c)} ${X(x+w)} ${Y(c)} ${X(x+w)} ${Y(s)}V${Y(b)}Z`,ar=(x,y,w)=>dome(x,y,w,486,y+w*.5,y-w*.17),ln=(x1,y1,x2,y2)=>`M${X(x1)} ${Y(y1)}L${X(x2)} ${Y(y2)}`,q=186*.5523;
  const E0=[
   ()=>[dome(610,96,440,486,280.8,36.9),ln(756.7,112,756.7,486)+ln(903.3,112,903.3,486)+ln(610,259.8,1050,259.8),box(610,98,440,388)],
   ()=>[`M${X(644)} ${Y(290)}C${X(644)} ${Y(290-q)} ${X(830-q)} ${Y(104)} ${X(830)} ${Y(104)}S${X(1016)} ${Y(290-q)} ${X(1016)} ${Y(290)}S${X(830+q)} ${Y(476)} ${X(830)} ${Y(476)}S${X(644)} ${Y(290+q)} ${X(644)} ${Y(290)}Z`,ln(830,104,830,476)+ln(644,290,1016,290),box(644,104,372,372)],
   ()=>[rect(600,150,460,336),ln(753,150,753,486)+ln(907,150,907,486)+ln(600,262,1060,262),box(600,150,460,336)],
   ()=>[ar(600,146,130)+ar(762,108,136)+ar(930,146,130),[[600,146,130],[762,108,136],[930,146,130]].map(([x,y,w])=>ln(x,300,x+w,300)+ln(x+w/2,y,x+w/2,486)).join(''),box(600,108,460,378)],
   ()=>[rect(596,200,468,286),ln(752,200,752,486)+ln(908,200,908,486),box(596,200,468,286)],
   ()=>[ar(600,112,220)+ar(840,112,220),[600,840].map(x=>ln(x+110,112,x+110,486)+ln(x,300,x+220,300)).join(''),box(600,112,460,374)]];
  const[glass,bars,glassBox]=E0[WALL.win]();return{glass,bars,glassBox,lamps:[[230,70,14],[430,70,14],[1330,78,16]],night:WALL.win===5||!WALL.win&&(WALL.view===2||WALL.view===10)}}
