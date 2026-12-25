(()=>{
// Painting kit: turns simple shapes into grainy, fuzzy-edged gouache.
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hex=c=>Array.isArray(c)?c:[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mix=(a,b,t)=>{a=hex(a);b=hex(b);return a.map((v,i)=>v+(b[i]-v)*t)};
const f1=v=>Math.round(v*10)/10;
// ---- path helpers (all return SVG path strings)
const E=(x,y,rx,ry=rx)=>`M${f1(x-rx)} ${f1(y)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(rx*2)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-rx*2)} 0Z`;
const R=(x,y,w,h,r=8)=>{r=Math.min(r,w/2,h/2);return`M${x+r} ${y}h${w-2*r}q${r} 0 ${r} ${r}v${h-2*r}q0 ${r} ${-r} ${r}h${-(w-2*r)}q${-r} 0 ${-r} ${-r}v${-(h-2*r)}q0 ${-r} ${r} ${-r}Z`};
const C=(pts,closed=true,k=.5)=>{ // smooth curve through points
  const n=pts.length,g=i=>closed?pts[(i+n)%n]:pts[Math.max(0,Math.min(n-1,i))];let d=`M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for(let i=0;i<(closed?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),e=g(i+2);
    d+=`C${f1(b[0]+(c[0]-a[0])*k/3)} ${f1(b[1]+(c[1]-a[1])*k/3)} ${f1(c[0]-(e[0]-b[0])*k/3)} ${f1(c[1]-(e[1]-b[1])*k/3)} ${f1(c[0])} ${f1(c[1])}`}
  return d+(closed?'Z':'')};
const P=(...a)=>'M'+a.map(p=>p.join(' ')).join('L')+'Z';
const marks=(seed,x,y,w,h,n,len=70,th=5,vert=false)=>{const r=mulberry(seed);let d='';for(let i=0;i<n;i++){const l=len*(.5+r()),t=th*(.5+r()*.8),a=x+r()*w,b=y+r()*h;
  d+=vert?`M${f1(a)} ${f1(b)}q${f1(t)} ${f1(l/2)} 0 ${f1(l)}q${f1(-t)} ${f1(-l/2)} 0 ${f1(-l)}Z`:`M${f1(a)} ${f1(b)}q${f1(l/2)} ${f1(-t)} ${f1(l)} 0q${f1(-l/2)} ${f1(t)} ${f1(-l)} 0Z`}return d};

// ---- noise tiles
const N=1024;let TEX=null;
function tile(seed,cx,cy,oct){const r=mulberry(seed),out=new Float32Array(N*N);let amp=1;
  for(let o=0;o<oct;o++){const gx=Math.max(2,Math.round(N/cx*2**o)),gy=Math.max(2,Math.round(N/cy*2**o)),g=new Float32Array(gx*gy).map(()=>r());
    for(let y=0;y<N;y++){const v=y/N*gy,y0=v|0,ty=v-y0,sy=ty*ty*(3-2*ty),a=y0%gy*gx,b=(y0+1)%gy*gx;
      for(let x=0;x<N;x++){const u=x/N*gx,x0=u|0,tx=u-x0,sx=tx*tx*(3-2*tx),x1=(x0+1)%gx,p=g[a+x0]+(g[a+x1]-g[a+x0])*sx,q=g[b+x0]+(g[b+x1]-g[b+x0])*sx;out[y*N+x]+=(p+(q-p)*sy)*amp}}amp*=.5}
  let m=0,s=0;for(const v of out)m+=v;m/=out.length;for(const v of out)s+=(v-m)**2;s=Math.sqrt(s/out.length);
  for(let i=0;i<out.length;i++)out[i]=Math.max(0,Math.min(1,.5+(out[i]-m)/s*.24));return out}
function textures(S){return TEX||(TEX={fine:tile(1,2.1*S,2.1*S,1),mid:tile(2,8*S,8*S,2),mott:tile(3,120*S,70*S,3),streak:tile(4,260*S,24*S,3),paper:tile(5,3.4*S,3.4*S,2)})}
const ss=(a,b,x)=>{x=(x-a)/(b-a);return x<=0?0:x>=1?1:x*x*(3-2*x)};
const svgNS='http://www.w3.org/2000/svg';let probe;
function bbox(d){if(!probe){const s=document.createElementNS(svgNS,'svg');s.style.cssText='position:absolute;width:0;height:0';document.body.append(s);probe=document.createElementNS(svgNS,'path');s.append(probe)}probe.setAttribute('d',d);return probe.getBBox()}

function softBlur(o,w,h,s){const n=Math.max(1,Math.round(s*.95)),t=new Uint8Array(Math.max(w,h)),run=(st,sp,len)=>{let sum=0;for(let i=0;i<len;i++)t[i]=o[st+i*sp];for(let i=-n;i<=n;i++)sum+=i>=0&&i<len?t[i]:0;for(let i=0;i<len;i++){o[st+i*sp]=sum/(2*n+1);sum+=(i+n+1<len?t[i+n+1]:0)-(i-n>=0?t[i-n]:0)}};
  for(let q=0;q<2;q++){for(let y=0;y<h;y++)run(y*w,1,w);for(let x=0;x<w;x++)run(x,w,h)}}
class Painter{
  constructor(W,H,S,style={}){Object.assign(this,{W,H,S,st:{edge:1.6,amp:.75,mott:.13,streak:.05,shade:.42,shadeCol:'#4a2b2a',line:null,...style}});
    this.cv=document.createElement('canvas');this.cv.width=W*S;this.cv.height=H*S;this.g=this.cv.getContext('2d',{willReadFrequently:true});
    this.mc=document.createElement('canvas').getContext('2d',{willReadFrequently:true});this.M=new DOMMatrix().scale(S);this.t=textures(S);this.r=mulberry(77);this.cur='body';this.only=this.box=null;this.piv={}}
  // names the piece being drawn, and remembers the point it turns around. With `only` set, just those pieces are painted
  part(name,fn,x=0,y=0){const q=this.cur,t=this.M.transformPoint({x,y});this.piv[name]=[t.x/this.S,t.y/this.S];this.cur=name;fn();this.cur=q}
  at(x,y,s,fn,rot=0){const o=this.M,sx=Array.isArray(s)?s[0]:s,sy=Array.isArray(s)?s[1]:s;this.M=o.translate(x,y).rotate(rot).scale(sx,sy);fn();this.M=o}
  get k(){return Math.hypot(this.M.a,this.M.b)}
  region(d,pad){const b=bbox(d),c=[[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]].map(([x,y])=>this.M.transformPoint({x,y}));
    const X=c.map(p=>p.x),Y=c.map(p=>p.y),x=Math.max(0,Math.floor(Math.min(...X)-pad)),y=Math.max(0,Math.floor(Math.min(...Y)-pad));
    return{x,y,w:Math.min(this.cv.width,Math.ceil(Math.max(...X)+pad))-x,h:Math.min(this.cv.height,Math.ceil(Math.max(...Y)+pad))-y}}
  mask(d,r,blur,dx=0,dy=0,lw=0){const c=this.mc;if(c.canvas.width<r.w||c.canvas.height<r.h){c.canvas.width=Math.max(c.canvas.width,r.w);c.canvas.height=Math.max(c.canvas.height,r.h)}
    c.setTransform(1,0,0,1,0,0);c.filter='none';c.clearRect(0,0,r.w,r.h);c.save();c.beginPath();c.rect(0,0,r.w,r.h);c.clip();if(blur>.2)c.filter=`blur(${blur}px)`;
    const m=this.M;c.setTransform(m.a,m.b,m.c,m.d,m.e-r.x+dx,m.f-r.y+dy);const p=new Path2D(d);if(lw){c.lineWidth=lw;c.lineCap=c.lineJoin='round';c.stroke(p)}else c.fill(p);c.restore();
    const px=c.getImageData(0,0,r.w,r.h).data,o=new Uint8Array(r.w*r.h);for(let i=0;i<o.length;i++)o[i]=px[i*4+3];if(!('filter' in c)&&blur>.2)softBlur(o,r.w,r.h,blur);return o}
  // d: path · col: colour · o: {sh: shade size, hi: light size, x:[[path,colour,softness,strength]], a: opacity, lw: stroke, dry: broken coverage}
  f(d,col,o={}){const s=this.st,S=this.S,kk=Math.min(1.25,this.k/S),size=s.shade?(o.sh??9):0,sh=size*kk*S;const r=this.region(d,(8+(o.lw||0))*S);if(r.w<=0||r.h<=0)return this;
    // pieces left out still use up their random numbers, so every pose of an animal keeps the same grain
    if(this.box){const[X,Y,w,h]=this.box.map(v=>Math.round(v*S)),x2=Math.min(r.x+r.w,X+w),y2=Math.min(r.y+r.h,Y+h);r.x=Math.max(r.x,X);r.y=Math.max(r.y,Y);r.w=x2-r.x;r.h=y2-r.y}
    if(r.w<=0||r.h<=0||this.only&&!this.only.includes(this.cur)){this.r();this.r();if(s.line&&!o.lw&&!o.nl&&!o.dry)this.f(d,o.lc||s.line,{lw:2});return this}
    const e=(o.edge??s.edge)*S*Math.max(.5,Math.min(1,kk)),m=this.mask(d,r,e,0,0,o.lw),sm=size?this.mask(d,r,sh*.75,-sh*.55,-sh*.85,o.lw):null,hm=(o.hi||s.hiAll)&&!o.lw&&size&&!o.nl?this.mask(d,r,sh*.6,sh*.5,sh*.8):null;
    const rm=s.rim&&!o.lw&&!o.nr?this.mask(d,r,(s.rimW||5)*S*kk):null;const ex=(o.x||[]).map(q=>({a:this.mask(q[0],r,(q[2]??2)*S*kk,0,0,q[4]||0),c:hex(q[1]),k:q[3]??1,wide:(q[2]||0)>=20}));
    const sp=(o.tooth??1)*(this.soft??1)*(s.tooth||0)*Math.min(1,.35+.65*this.k/S),L0=(hex(col)[0]*.3+hex(col)[1]*.59+hex(col)[2]*.11)/255,pale=ss(.76,.93,L0),tc=mix(s.toothCol||'#fff6e4',col,.12+.3*(1-L0)),tp=s.toothAt??.7,wet=s.wet||0,shn=s.shn??.75,rk=mix(col,pale>.02?mix(s.shadeCol,'#d79a5e',pale):s.shadeCol,.38);const c=hex(col),dk=o.shc?hex(o.shc):mix(c,pale>.02?mix(s.shadeCol,'#d79a5e',pale):s.shadeCol,s.shade*(1-.35*pale)),lt=mix(c,s.lightCol||'#fff1d0',.42),al=o.a??1,amp=o.amp??s.amp,dry=o.dry||0;
    const im=this.g.getImageData(r.x,r.y,r.w,r.h),px=im.data,{fine,mid,mott,streak,paper}=this.t,ox=this.r()*N|0,oy=this.r()*N|0;
    for(let y=0,i=0;y<r.h;y++)for(let x=0;x<r.w;x++,i++){const v=m[i];if(!v)continue;const q=((y+oy+r.y)%N)*N+(x+ox+r.x)%N,n=fine[q]*.5+mid[q]*.5,fn=fine[q];
      const mv=v/255;let a=ss(.3,.7,mv+(n-.5)*amp*Math.min(1,(1-mv)*3.2));if(dry)a*=ss(dry-.12,dry+.12,streak[q]*.6+n*.4);if(a<=0)continue;
      let R0=c[0],G0=c[1],B0=c[2];
      if(sm){const t=ss(.42,.86,1-sm[i]/255+(n-.5)*shn);R0+=(dk[0]-R0)*t;G0+=(dk[1]-G0)*t;B0+=(dk[2]-B0)*t}
      if(hm){const t=ss(.42,.9,1-hm[i]/255+(n-.5)*.8)*(o.hi?.8:.45);R0+=(lt[0]-R0)*t;G0+=(lt[1]-G0)*t;B0+=(lt[2]-B0)*t}
      for(const z of ex){const w=z.a[i];if(!w)continue;const t=(z.wide?Math.max(0,Math.min(1,w/255+(n-.5)*.16)):ss(.3,.72,w/255+(n-.5)*.8))*z.k;R0+=(z.c[0]-R0)*t;G0+=(z.c[1]-G0)*t;B0+=(z.c[2]-B0)*t}
      if(wet){const t=ss(.42,.95,mott[q]*.88+streak[q]*.12)*wet;R0+=(lt[0]-R0)*t;G0+=(lt[1]-G0)*t;B0+=(lt[2]-B0)*t}
      if(rm){const t=Math.min(1,Math.max(0,(255-rm[i])/127-.12+(mott[q]-.5)*.5))**1.3*s.rim;R0+=(rk[0]-R0)*t;G0+=(rk[1]-G0)*t;B0+=(rk[2]-B0)*t}
      if(sp){const Q=((y+r.y)%N)*N+(x+r.x)%N,g=paper[Q]*.45+fine[Q]*.55,t=ss(tp,tp+.13,g+(mott[q]-.5)*.3)*sp;R0+=(tc[0]-R0)*t;G0+=(tc[1]-G0)*t;B0+=(tc[2]-B0)*t}
      const tn=1+(mott[q]-.5)*s.mott+(streak[q]-.5)*s.streak+(fn-.5)*.05;a*=al;const j=i*4,b=1-a;
      const a0=px[j+3]/255;if(a0>.996){px[j]=px[j]*b+R0*tn*a;px[j+1]=px[j+1]*b+G0*tn*a;px[j+2]=px[j+2]*b+B0*tn*a}else{const u=a+a0*b,w=a0*b/u,z=a/u;px[j]=px[j]*w+R0*tn*z;px[j+1]=px[j+1]*w+G0*tn*z;px[j+2]=px[j+2]*w+B0*tn*z;px[j+3]=u*255}}
    this.g.putImageData(im,r.x,r.y);
    if(s.line&&!o.lw&&!o.nl&&!dry)this.f(d,o.lc||s.line,{lw:(o.ol||s.lw||2.6)/Math.max(.55,this.k/S),sh:0,edge:.5,amp:.95,a:.9});return this}
  l(d,col,w=4,o={}){return this.f(d,col,{lw:w,sh:0,edge:.7,...o})}
  // drawn detail lines: white pencil on colour, a soft tan on pale things, or a darker tone of the colour itself
  d(d,w=2.6,base,o={}){const s=this.st;if(!s.det)return this;const b=hex(base||'#b5713f'),lum=(b[0]*.3+b[1]*.59+b[2]*.11)/255;
    const col=s.det==='tone'?mix(b,s.shadeCol,.42):lum>.84?(s.det2||'#e3b98a'):s.det;return this.f(d,col,{lw:w*(s.detW||1),sh:0,edge:.45,amp:.85,a:.93,nl:1,tooth:.6,...o})}
  // grainy pool of light
  glow(x,y,rx,ry,col,k=.5){const g=this.g,S=this.S,r={x:Math.max(0,(x-rx)*S|0),y:Math.max(0,(y-ry)*S|0)};r.w=Math.min(this.cv.width,(x+rx)*S|0)-r.x;r.h=Math.min(this.cv.height,(y+ry)*S|0)-r.y;if(r.w<1||r.h<1)return this;
    const im=g.getImageData(r.x,r.y,r.w,r.h),p=im.data,c=hex(col),{fine,mid}=this.t;for(let j=0,i=0;j<r.h;j++)for(let q=0;q<r.w;q++,i+=4){const u=((q+r.x)/S-x)/rx,v=((j+r.y)/S-y)/ry,z=1-Math.sqrt(u*u+v*v);if(z<=0)continue;
      const T=((j+r.y)%N)*N+(q+r.x)%N,a=Math.min(1,z*z*(.7+.6*(fine[T]*.4+mid[T]*.6)))*k;for(let h=0;h<3;h++){const b=p[i+h];p[i+h]=b+(255-(255-b)*(255-c[h])/255-b)*a}}g.putImageData(im,r.x,r.y);return this}
  finish({vig=.25,vc='#3a1f22',paper=.09,area}={}){const g=this.g,W=this.cv.width,H=this.cv.height,[ax,ay,aw,ah]=area||[0,0,W,H],im=g.getImageData(ax,ay,aw,ah),p=im.data,{fine,paper:pp}=this.t,c=hex(vc);
    for(let y=ay,i=0;y<ay+ah;y++)for(let x=ax;x<ax+aw;x++,i+=4){const T=(y%N)*N+x%N,t=1+(pp[T]-.5)*paper+(fine[T]-.5)*paper*.7,u=x/W*2-1,v=y/H*2-1,a=ss(.75,1.75,Math.sqrt(u*u+v*v)+(pp[T]-.5)*.15)*vig;for(let h=0;h<3;h++)p[i+h]=(p[i+h]*(1-a)+c[h]*a)*t}g.putImageData(im,ax,ay);return this}
}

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

// Furniture, food and decorations. Origin = bottom middle unless noted.
const heart=(x,y,s=1)=>`M${x} ${y+9*s}C${x-20*s} ${y-6*s} ${x-9*s} ${y-18*s} ${x} ${y-8*s}C${x+9*s} ${y-18*s} ${x+20*s} ${y-6*s} ${x} ${y+9*s}Z`;
const props={
 mug(p,c,o={}){p.l('M17 -26q17 -2 14 12q-2 10 -16 9',c,6);p.f('M-20 -34h40l-3 28q-1 6 -7 6h-20q-6 0 -7 -6Z',c,{sh:7,x:o.plain?[]:[[heart(0,-15,.55),o.mark||'#c9594a',.6]]});p.f(E(0,-34,20,5),o.drink||'#6b3d28',{sh:0});if(o.foam)p.f(E(0,-37,17,7),'#fff3dc',{sh:3})},
 steam(p,x=0,y=0,h=44){for(const s of[-7,8])p.l(`M${x+s} ${y}q-9 ${-h*.25} 0 ${-h*.5}q9 ${-h*.25} 0 ${-h*.5}`,'#fff6e4',5,{a:.5,edge:2.2})},
 book(p,c,w=62,h=46){p.f(P([-w/2,-h],[0,-h+7],[w/2,-h],[w/2,-3],[0,4],[-w/2,-3]),c,{sh:6});p.l(`M0 ${-h+7}V3`,mix(c,'#3b2420',.35),3)},
 books(p,w,seed,cols,h=52){const r=mulberry(seed);let x=0;while(x<w-9){const b=11+r()*11,q=h*(.68+r()*.32),c=cols[r()*cols.length|0];if(r()<.12&&x+30<w){p.at(x+4,0,1,()=>p.f(R(0,-q,b,q,3),c,{sh:4}),12);x+=b+14}else{p.f(R(f1(x),-q,b,q,3),c,{sh:4,x:[[R(f1(x),-q+8,b,4,1),mix(c,'#fff0d0',.6),.6]]});x+=b+1.5}}},
 jar(p,fill,o={}){p.f(R(-17,-42,34,42,9),o.glass||'#e9dcc0',{sh:6,x:[[R(-17,-30,34,32,7),fill,1.5]]});p.f(R(-15,-50,30,11,4),o.lid||'#a4623c',{sh:3})},
 honey(p){p.f(C([[-24,-44],[-30,-18],[-20,0],[20,0],[30,-18],[24,-44]]),'#e0a03d',{sh:9,hi:1,x:[[C([[-26,-48],[26,-48],[20,-30],[10,-22],[2,-34],[-10,-26],[-20,-34]]),'#f7cf74',1.5]]});p.f(R(-24,-54,48,12,5),'#fbf0d6',{sh:3})},
 cake(p,o={}){p.f(R(-30,-34,60,34,6),o.c||'#fbeed3',{sh:6,x:[[R(-30,-20,60,7,1),o.jam||'#d46a5c',1]]});p.f(C([[-32,-36],[-14,-44],[14,-44],[32,-36],[30,-26],[12,-30],[-8,-24],[-28,-28]]),o.ice||'#f2b9ae',{sh:4});p.f(E(0,-48,8),'#c8443c',{sh:3})},
 bun(p,c='#d8944a'){p.f(C([[-24,-3],[-22,-20],[0,-29],[22,-20],[24,-3],[0,0]]),c,{sh:7,hi:1,x:[['M-10 -23l5 10M2 -26l4 11','#f7dca8',.6,1,3]]})},
 dome(p,it){p.f(R(-58,-8,116,10,5),'#a4623c',{sh:3});p.at(-28,-8,.9,()=>props.bun(p));p.at(26,-8,.9,()=>props.bun(p,'#b96f38'));p.at(0,-24,.85,()=>props.bun(p,'#e6aa5c'));p.f('M-56 -9V-44C-56 -92 56 -92 56 -44V-9Z','#fff6e0',{a:.26,sh:0,x:[['M-42 -28C-44 -56 -34 -66 -20 -72','#ffffff',2,1,7]]});p.f(E(0,-86,8),'#a4623c',{sh:3})},
 plant(p,pot,g,o={}){const r=mulberry(o.seed||4),n=o.n||11;const ord=[...Array(n).keys()].sort((a,b)=>Math.abs(b-(n-1)/2)-Math.abs(a-(n-1)/2));for(const i of ord){const a=-Math.PI*(.1+.8*(i+.5)/n),l=(o.l||54)*(.75+r()*.45),x=Math.cos(a)*l*.95,y=-42+Math.sin(a)*l,q=a*57.3+90;p.at(x*.55,y*.5-24,1,()=>p.f(C([[0,l*.4],[13,0],[0,-l*.45],[-13,0]]),mix(g,i%3?'#5c6b34':'#d8cf7c',i%3?.18*(i%3):.3),{sh:5}),q)}
   if(o.fl)for(let i=0;i<5;i++){const x=(i-2)*22,y=-72-r()*34;p.f(E(x-5,y,6)+E(x+5,y,6)+E(x,y-6,6)+E(x,y+5,6),o.fl,{sh:2,ol:1.2}).f(E(x,y,3.6),'#e9b04a',{sh:0,nl:1})}
   p.f('M-27 -38h54l-7 34q-1 4 -6 4h-28q-5 0 -6 -4Z',pot,{sh:8}).f(R(-31,-44,62,12,5),mix(pot,'#fff0d6',.12),{sh:4})},
 table(p,w,h,c,o={}){const a=w/2,ry=a*.19+7;p.f(E(0,-2,a*.5,13),c.leg,{sh:6});p.f(C([[-11,-h],[-14,-h*.5],[-20,-8],[20,-8],[14,-h*.5],[11,-h]],true,.6),c.leg,{sh:8});
   if(o.cloth)p.f(`M${-a} ${-h}L${-a-3} ${-h+30}q${a*.25} 34 ${a*.5} 14q${a*.25} 30 ${a*.503} 10q${a*.25} 20 ${a*.503} -10q${a*.25} 20 ${a*.5} -14L${a} ${-h}Z`,o.cloth,{sh:12,x:o.check?[[check(-a,-h-4,w,80,15),o.check,.8,.7]]:[]});
   else p.f(E(0,-h+9,a,ry),mix(c.top,c.leg,.6),{sh:0});
   p.f(E(0,-h,a,ry),o.cloth||c.top,{sh:7,x:o.check?[[check(-a,-h-ry,w,ry*2,15),o.check,.8,.7]]:o.cloth?[]:[[marks(6,-a,-h-ry,w*.7,ry*2,9,w*.35,4),mix(c.top,c.leg,.35),1.2,.6]]})},
 pendant(p,len,col,o={}){p.l(`M0 0V${len}`,INK,3.4);p.at(0,len,o.s||1,()=>{p.f(E(0,44,17,15),'#ffeab0',{sh:0});p.f(o.tulip?C([[-10,-4],[-44,20],[-50,44],[-33,38],[-17,48],[0,39],[17,48],[33,38],[50,44],[44,20],[10,-4]],true,.8):C([[-12,-6],[-46,18],[-58,42],[0,48],[58,42],[46,18],[12,-6]],true,.7),col,{sh:9,hi:1});p.f(R(-12,-14,24,14,5),mix(col,'#4a2b2a',.35),{sh:2})})},
 pic(p,w,h,c,kind){p.f(R(-w/2,-h/2,w,h,7),c.frame,{sh:5}).f(R(-w/2+9,-h/2+9,w-18,h-18,3),c.bg,{sh:0,nl:1});const s=Math.min(w,h)/80;p.at(0,4,s,()=>{if(kind==='paw')p.f(E(0,8,14,11)+E(-17,-6,6,8)+E(17,-6,6,8)+E(-6,-15,6,8)+E(7,-15,6,8),c.ink,{sh:0,nl:1});
   else if(kind==='flower'){p.l('M0 24V-2M0 12q12 -2 14 -10',c.ink,3.4);for(let i=0;i<5;i++)p.f(E(Math.cos(i*1.257-1.57)*9,-10+Math.sin(i*1.257-1.57)*9,7),c.hot,{sh:0,nl:1});p.f(E(0,-10,5),'#f3c765',{sh:0,nl:1})}
   else if(kind==='cup')p.at(-3,18,.95,()=>props.mug(p,c.hot,{mark:c.bg}));else p.f(heart(0,2,1.5),c.hot,{sh:0,nl:1})})},
 clock(p,c){p.f(E(0,0,34),c.frame,{sh:6}).f(E(0,0,25),c.bg,{sh:0,nl:1}).l('M0 0V-15M0 0l10 6',INK,4);p.f(E(0,0,3.5),INK,{sh:0,nl:1})},
 cushion(p,c,o={}){p.f(C([[-36,-40],[0,-36],[36,-40],[33,-20],[38,2],[0,-2],[-38,2],[-33,-20]],true,.8),c,{sh:9,x:o.check?[[check(-40,-44,80,50,11),o.check,.7,.8]]:o.heart?[[heart(0,-19,.9),o.heart,.7]]:[]})},
 armchair(p,c){p.f(C([[-92,-24],[-98,-120],[-70,-186],[0,-200],[70,-186],[98,-120],[92,-24]],true,.75),c,{sh:20,x:[[E(-34,-130,4)+E(34,-130,4)+E(0,-104,4)+E(0,-156,4),mix(c,'#4a2b2a',.5),.8]]});p.f(R(-46,-10,14,18,4)+R(32,-10,14,18,4),'#6d4230',{sh:2});p.f(C([[-74,-76],[0,-86],[74,-76],[72,-30],[0,-22],[-72,-30]]),mix(c,'#fff0d8',.14),{sh:12});for(const s of[-1,1])p.f(C([[s*66,-98],[s*92,-112],[s*114,-92],[s*108,-8],[s*70,-6]],true,.7),c,{sh:12})},
 floorLamp(p,h,col){p.f(E(0,-3,34,9),'#6d4230',{sh:3}).l(`M0 -6V${-h}`,'#6d4230',7);p.f(C([[-30,-h-70],[30,-h-70],[58,-h],[0,-h+9],[-58,-h]],true,.35),col,{sh:9,hi:1})},
 case(p,w,h,c){ // glass pastry case
   p.f(R(-w/2,-h,w,h,16),c.wood,{sh:7}).f(R(-w/2+12,-h+12,w-24,h-24,8),mix(c.in,'#fff0d0',.35),{sh:0,nl:1});const rows=2,rh=(h-24)/rows;for(let r=0;r<rows;r++){const y=-h+12+rh*(r+1);p.f(R(-w/2+12,y-7,w-24,7,2),c.wood,{sh:0,nl:1});const n=Math.floor((w-40)/50);for(let i=0;i<n;i++)p.at(-w/2+44+i*(w-88)/(n-1),y-7,.68,()=>(i+r)%3===0?props.cake(p,{ice:c.a}):(i+r)%3===1?props.bun(p):props.bun(p,'#b56c38'))}
   p.l(`M${-w/2+26} ${-h+58}l26 -34M${-w/2+26} ${-h+80}l40 -54`,'#ffffff',6,{a:.4})},
 menu(p,w,h,c){p.f(R(-w/2,-h/2,w,h,9),c.frame,{sh:6}).f(R(-w/2+11,-h/2+11,w-22,h-22,4),c.g,{sh:0,nl:1});const k=c.chalk;const cols=[c.a,'#7b4a30','#a9b86f'];for(let i=0;i<3;i++){const y=-h/2+(h-22)*(i+.62)/3+12;p.at(-w/2+44,y+10,.86,()=>props.mug(p,k,{plain:1,drink:cols[i]}));p.l(`M${-w/2+80} ${y-10}H${w/2-34}M${-w/2+80} ${y+6}H${w/2-54}`,k,4,{a:.85})}},
 stool(p,c,seat){p.f('M-30 -40l-8 40h13l7 -38ZM30 -40l8 40h-13l-7 -38Z',c,{sh:4}).f(C([[-44,-48],[0,-62],[44,-48],[42,-34],[0,-30],[-42,-34]]),seat,{sh:7})},
 chair(p,c,cush,o={}){ // seen from the front-left, empty and inviting
   p.f('M-44 -70l-8 72h15l8 -66ZM44 -70l8 72h-15l-8 -66Z',c,{sh:5});
   p.f(C([[-54,-84],[-60,-170],[-40,-212],[0,-224],[40,-212],[60,-170],[54,-84]],true,.7),c,{sh:11,x:[[marks(3,-46,-210,84,110,7,50,6,true),mix(c,'#3b2420',.3),1.5,.6]]});
   p.f(C([[-38,-96],[-42,-166],[0,-196],[42,-166],[38,-96]],true,.75),cush,{sh:11,x:o.check?[[check(-44,-200,88,110,14),mix(cush,'#ffffff',.55),.6,.8]]:[]});if(!o.check)p.f(heart(0,-146,1),mix(cush,'#fff0d8',.6),{sh:0,nl:1});
   p.f(C([[-62,-84],[0,-98],[62,-84],[60,-62],[0,-54],[-60,-62]]),mix(cush,'#fff0d8',.12),{sh:9})},
 machine(p,c,o={}){const m=o.m||'#f3dfb8';p.f(R(-66,-20,132,20,7),m,{sh:4});p.f(R(-60,-112,120,46,14),c,{sh:9,hi:1}).f(R(-54,-72,108,56,5),mix(c,'#3b2420',.45),{sh:5});p.f(R(-66,-124,132,16,7),m,{sh:4});
   for(const x of[-26,26]){p.f(R(x-11,-68,22,10,3),m,{sh:2}).l(`M${x} -62h22`,'#6d4230',7);p.at(x,-19,.6,()=>props.mug(p,'#fff3dc',{plain:1}))}p.f(E(0,-90,12),'#fff6e0',{sh:3}).l('M0 -90l5 -6',INK,2.4);p.f(E(-38,-90,5)+E(38,-90,5),'#c9543f',{sh:0,nl:1});
   for(const x of[-40,-8,24])p.at(x,-124,.62,()=>props.mug(p,x<-20?'#fff3dc':x<0?'#e9a99b':'#7fae9f',{plain:1}))},
 kettle(p,c){p.l('M-20 -50q20 -36 40 0',INK,5);p.l('M26 -30l24 -20',c,10);p.f(C([[-32,-14],[-26,-46],[0,-56],[26,-46],[32,-14],[20,0],[-20,0]]),c,{sh:8,hi:1})},
 bunting(p,x1,y1,x2,y2,sag,n,cols){const q=t=>[(1-t)**2*x1+2*t*(1-t)*(x1+x2)/2+t*t*x2,(1-t)**2*y1+2*t*(1-t)*((y1+y2)/2+sag)+t*t*y2];p.l(`M${x1} ${y1}Q${(x1+x2)/2} ${(y1+y2)/2+sag} ${x2} ${y2}`,'#7b4a30',3.4);for(let i=0;i<n;i++){const[a,b]=q((i+.5)/n);p.f(P([a-17,b],[a+17,b],[a,b+31]),cols[i%cols.length],{sh:4})}},
 lights(p,x1,y1,x2,y2,sag,n){p.l(`M${x1} ${y1}Q${(x1+x2)/2} ${(y1+y2)/2+sag} ${x2} ${y2}`,'#54301f',3);for(let i=0;i<n;i++){const t=(i+.5)/n,a=(1-t)**2*x1+t*(1-t)*(x1+x2)+t*t*x2,b=(1-t)**2*y1+2*t*(1-t)*((y1+y2)/2+sag)+t*t*y2+8;p.f(E(a,b,6,8),'#ffdf8a',{sh:0,nl:1});p.glow(a,b,34,34,'#ffb84d',.55)}},
 board(p,c,o={}){p.f(R(-52,-128,104,120,10),c,{sh:7}).f(R(-42,-118,84,98,5),o.g||'#3f4a3c',{sh:0,nl:1});const w='#f8ecd2';p.l('M-14 -96h20q0 18 -10 18q-10 0 -10 -18M6 -92q9 0 6 8q-2 4 -8 3',w,3);p.l('M-28 -62h34M-28 -48h26M-28 -34h36',w,3,{a:.8});p.f(heart(24,-62,.55)+heart(24,-48,.55)+heart(24,-34,.55),'#ec9a8b',{sh:0,nl:1});p.l('M-38 -8l-5 12M38 -8l5 12',c,8)},
 vine(p,len,g,o={}){p.l(`M0 0q14 ${len*.3} 0 ${len*.6}q-10 ${len*.2} 2 ${len*.4}`,mix(g,'#5a3328',.4),3.4);for(let i=0;i<len/19;i++){const y=i*19+8,s=i%2?1:-1;p.at(s*9+Math.sin(y/22)*7,y,1,()=>p.f(C([[0,-9],[11,2],[0,15],[-11,2]]),mix(g,i%3?'#e6dc8c':'#4c5b30',.2),{sh:3}),s*-38)}},
 stoolCush(p,c){p.f(C([[-52,-14],[0,-28],[52,-14],[50,2],[0,8],[-50,2]]),c,{sh:8})}
};
const check=(x,y,w,h,s)=>{let d='';for(let a=x;a<x+w;a+=s*2)d+=R(a,y,s,h,0);for(let b=y;b<y+h;b+=s*2)d+=R(x,b,w,s,0);return d};

const W=1600,H=900;
const TH={
 caramel:{st:{edge:2.3,amp:.95,mott:.14,streak:.06,shade:.34},wall:'#c98350',wallL:'#dc9d69',wallD:'#a96238',panel:'#8d5033',panelD:'#6b3827',floor:'#e0ae70',floorD:'#bd8349',wood:'#8a4d31',woodL:'#e5b67a',dark:'#5a3024',a:'#4f9a8e',pink:'#efaa9e',red:'#cf5d4a',cream:'#fcedcf',green:'#8f9f5c',must:'#e8b75c',sky:['#f7e3bd','#f8cfae'],view:'blossom',cush:'#e78f80'},
 morning:{st:{edge:1.9,amp:.85,mott:.08,streak:.05,shade:.22,shadeCol:'#8a5548'},wall:'#fae6c6',wallL:'#fff4dd',wallD:'#edcfa4',panel:'#f6d3c3',panelD:'#e3b2a0',floor:'#efd0a0',floorD:'#dab27e',wood:'#b47a50',woodL:'#ecc48d',dark:'#8f5f40',a:'#97ad7d',pink:'#f0a59c',red:'#d9705f',cream:'#fffaec',green:'#90aa70',must:'#f2cb7e',sky:['#dcedee','#fbe3d8'],view:'blossom',cush:'#f0aca4'},
 dusk:{st:{edge:2,amp:.9,mott:.13,streak:.06,shade:.42,shadeCol:'#35213a'},wall:'#7d5a5e',wallL:'#946a66',wallD:'#64464f',panel:'#5c3a40',panelD:'#432a35',floor:'#b47c50',floorD:'#8f5a3e',wood:'#7b4937',woodL:'#dba56c',dark:'#432a30',a:'#567f8a',pink:'#e5a08f',red:'#c8664e',cream:'#fbe6c2',green:'#7f8f5a',must:'#eab155',sky:['#33456e','#8d7898'],view:'dusk',cush:'#eab155'},
 dollhouse:{st:{edge:1,amp:.6,mott:.07,streak:.04,shade:.2,shadeCol:'#8a5548',line:'#84533f',lw:2.8},wall:'#fdebc8',wallL:'#fff5dd',wallD:'#f0d3a2',panel:'#b9d3cb',panelD:'#97b8b0',floor:'#edc793',floorD:'#d6a56d',wood:'#cc9462',woodL:'#f4d7a6',dark:'#a5704c',a:'#93bdb5',pink:'#f7bfb2',red:'#e5846f',cream:'#fff9ea',green:'#a5b97c',must:'#f4cf83',sky:['#cfe8ea','#fdf0d2'],view:'summer',cush:'#f5afa1'}
};
// Bright morning's shapes and soft brush, corner bakery's colours: a deep and a lighter version.
const soft={edge:1.9,amp:.85,mott:.1,streak:.05,shade:.3};
TH.blend={...TH.caramel,st:soft,panel:'#9a5a39',panelD:'#743f2a',frame:'#fcedcf',beam:'#ffdf9c',tile2:'#eec48a'};
TH.blendlight={...TH.caramel,st:{...soft,shade:.28},wall:'#e6b27c',wallL:'#f0c593',wallD:'#d89d65',panel:'#a86440',panelD:'#844a30',floor:'#e8bb80',floorD:'#c58d54',woodL:'#f7dcae',frame:'#fff3dc',beam:'#ffe9b4',tile2:'#f8dfb2'};
const shadow=(p,c,x,y,rx,ry)=>p.f(E(x,y,rx,ry),mix(c.floorD,p.st.shadeCol,.4),{sh:0,a:.4,edge:7,nl:1});
function wallFloor(p,c,x,y,w,hz,h,o={}){
  p.f(R(x,y,w,hz-y+10,0),c.wall,{sh:0,nl:1,x:[[marks(11,x,y,w-200,hz-y,34,200,14),c.wallL,4,.5],...(o.brick?[[bricks(x,y,w,hz-y),c.wallD,1,.6]]:[]),...(o.stripe?[[stripes(x,y,w,hz-y,o.stripe),c.wallD,1.4,.42]]:[])]});
  if(o.panel){const t=hz-o.panel;p.f(R(x,t,w,o.panel+4,0),c.panel,{sh:0,nl:1});let d='';for(let i=x+30;i<x+w-20;i+=92)d+=`M${i} ${t+34}h64v${o.panel-62}h-64Z`;p.l(d,c.panelD,4,{a:.8}).f(R(x,t-12,w,20,6),mix(c.panel,c.woodL,.35),{sh:5,nl:1})}
  p.f(R(x,hz,w,h-hz,0),c.floor,{sh:0,nl:1,x:[[marks(21,x,hz,w-200,h-hz,34,220,9),c.floorD,2,.4],[R(x,hz,w,26,0),c.floorD,14,.7],...(o.tiles?[[tiles(x,hz,w,h-hz),o.tiles,1.3,.75]]:[])]});
  if(!o.tiles){let d='';for(let yy=hz+42,g=44;yy<h;yy+=g,g*=1.2)d+=`M${x} ${f1(yy)}H${x+w}`;const q=mulberry(9);for(let yy=hz,g=42;yy<h;yy+=g,g*=1.2)for(let i=0;i<5;i++){const a=x+q()*w;d+=`M${f1(a)} ${f1(yy)}V${f1(Math.min(h,yy+g))}`}p.l(d,c.floorD,4,{a:.75})}
  p.f(R(x,hz-16,w,20,3),mix(o.panel?c.panel:c.wood,c.dark,.3),{sh:4,nl:1})}
const bricks=(x,y,w,h)=>{const q=mulberry(5);let d='';for(let i=0;i<46;i++){const r=(q()*h/30|0),c=(q()*w/66|0);d+=R(x+c*66+(r%2)*33,y+r*30,54,21,6)}return d};
const stripes=(x,y,w,h,s)=>{let d='';for(let i=x;i<x+w;i+=s*2)d+=R(i,y,s,h,0);return d};
const tiles=(x,y,w,h,to=h)=>{let d='',v=w/2+x;const rows=[];for(let yy=0,g=34;yy<to;yy+=g,g*=1.26)rows.push([yy,Math.min(to,yy+g)]);rows.forEach(([a,b],j)=>{const k=t=>1+t/h*.75;for(let i=-16;i<16;i++)if((i+j)%2===0){const s=78;d+=P([v+i*s*k(a),y+a],[v+(i+1)*s*k(a),y+a],[v+(i+1)*s*k(b),y+b],[v+i*s*k(b),y+b])}});return d};
function win(p,c,x,y,w,h,o={}){ // window with a view; origin top-left of the glass
  const ar=o.arch?w*.42:0,D=(m)=>ar?`M${x-m} ${y+h+m}V${y+ar}C${x-m} ${y-ar*.32-m} ${x+w+m} ${y-ar*.32-m} ${x+w+m} ${y+ar}V${y+h+m}Z`:R(x-m,y-m,w+2*m,h+2*m,m?10:3),q=mulberry(o.seed||3),X=[[R(x-9,y+h*.35,w+18,h,0),c.sky[1],h*.2]];
  p.f(D(18),o.frame||c.wood,{sh:9});
  const hill=(b,k,col,s=2)=>X.push([C([[x-60,y+h*b],[x+w*.25,y+h*(b-k)],[x+w*.6,y+h*(b+k*.5)],[x+w+60,y+h*(b-k*.6)],[x+w+60,y+h*1.4],[x-60,y+h*1.4]]),col,s]);
  const houses=(cols,lit)=>{let a=x-20,i=0;while(a<x+w){const hw=62+q()*46,hh=h*(.24+q()*.16),t=y+h*.84-hh;X.push([R(a,t,hw,h,2),cols[i%cols.length],1.4],[P([a-9,t+4],[a+hw/2,t-hw*.42],[a+hw+9,t+4]),mix(cols[(i+1)%cols.length],p.st.shadeCol,.3),1.4],[R(a+hw*.2,t+18,hw*.2,24,3)+R(a+hw*.6,t+18,hw*.2,24,3),lit,.8]);a+=hw+4;i++}};
  if(c.view==='dusk'){let s='';for(let i=0;i<22;i++)s+=E(x+q()*w,y+q()*h*.55,1.4+q()*1.8);X.push([E(x+w*.72,y+h*.2,h*.07),'#fbe7b6',1],[s,'#fbeecf',.6]);houses(['#4a4a6e','#5d5378','#3f4266'],'#ffcf72');hill(.95,.03,'#3a3d57')}
  else{X.push([E(x+w*.2,y+h*.2,w*.13,h*.04)+E(x+w*.27,y+h*.17,w*.08,h*.05),'#ffffff',3,.8]);hill(.6,.09,mix(c.green,c.sky[1],.55));houses([c.cream,c.pink,mix(c.a,c.cream,.4),c.must],mix(c.a,c.dark,.4));hill(.93,.04,mix(c.green,c.must,.25));
    const k=c.view==='blossom'?['#e89a9b','#f6bdb8','#fde0da']:['#8fae68','#a9c47c','#cbdc97'],tx=x+w*(o.tree??.9);X.push([`M${tx+14} ${y+h}Q${tx-6} ${y+h*.6} ${tx+6} ${y+h*.3}M${tx} ${y+h*.5}Q${tx-w*.12} ${y+h*.32} ${tx-w*.3} ${y+h*.26}`,'#8a5a44',1.2,1,w*.035]);
    for(let j=0;j<3;j++){let d='';for(let i=0;i<15;i++){const a=q()*6.28,r=Math.sqrt(q());d+=E(tx-w*.08+Math.cos(a)*r*w*.36,y+h*.17+Math.sin(a)*r*h*.24,w*(.035+q()*.035)+4)}X.push([d,k[j],2])}}
  p.f(D(0),c.sky[0],{sh:0,x:X});let b='';for(let i=1;i<(o.cols||2);i++)b+=`M${x+w*i/(o.cols||2)} ${f1(y+(ar?ar*.1:0))}V${y+h}`;b+=`M${x} ${y+h*(o.bar||.36)}H${x+w}`;p.l(b,o.frame||c.wood,9);
  p.f(R(x-34,y+h+8,w+68,20,8),c.woodL,{sh:6})}
function curtains(p,c,x,y,w,h,col,o={}){const k=o.check?[[check(x-60,y-30,w+120,h+60,o.sz||16),o.check,.9,.75]]:[];
  for(const s of[0,1]){const e=s?x+w+34:x-34,d=s?-1:1;p.f(`M${e-d*4} ${y-26}H${e+d*w*.36}Q${e+d*w*.33} ${y+h*.4} ${e+d*w*.1} ${y+h*.6}Q${e+d*w*.18} ${y+h*.8} ${e+d*w*.17} ${y+h*1.02}H${e-d*8}Q${e-d*2} ${y+h*.7} ${e-d*2} ${y+h*.6}Q${e-d*10} ${y+h*.3} ${e-d*4} ${y-26}Z`,col,{sh:13,x:k});p.f(C([[e-d*8,y+h*.58],[e+d*w*.13,y+h*.58],[e+d*w*.13,y+h*.66],[e-d*8,y+h*.66]],true,.4),o.tie||c.red,{sh:3})}
  if(o.val!==0){let d=`M${x-44} ${y-26}H${x+w+44}V${y+16}`;const n=Math.round((w+88)/52),s=(w+88)/n;for(let i=0;i<n;i++)d+=`q${-s/2} 34 ${-s} 0`;p.f(d+'Z',col,{sh:8,x:k})}
  p.l(`M${x-56} ${y-28}H${x+w+56}`,c.dark,8);p.f(E(x-58,y-28,9)+E(x+w+58,y-28,9),c.must,{sh:2})}
function shelf(p,c,x,y,w,fn){p.f(R(x,y,w,15,6),c.woodL,{sh:5});for(const a of[x+26,x+w-40])p.f(P([a,y+14],[a+14,y+14],[a+5,y+36]),c.wood,{sh:2});fn&&fn(x,y)}
function row(p,c,x,y,n,gap,s=.85,seed=1){const cs=[c.cream,c.pink,c.a,c.must,c.red];for(let i=0;i<n;i++){const k=(i*2+seed)%5;p.at(x+i*gap,y,s,()=>props.mug(p,cs[k],{mark:k===4||k===1?c.cream:c.red,plain:(i+seed)%3===0}))}}
function jars(p,c,x,y,n,gap,s=.95){const k=['#7a4529',c.pink,c.green,c.must,c.cream];for(let i=0;i<n;i++)p.at(x+i*gap,y,s,()=>props.jar(p,k[i%5],{lid:i%2?c.red:c.a}))}
function counter(p,c,x,y,w,h,o={}){const X=[];
  p.f(R(x,y+20,w,h,10),o.col||c.a,{sh:14});
  if(o.kind==='tile'){let d='';const s=44,n=Math.floor((w-24)/s),m=Math.floor((h-46)/s),ox=(w-n*s)/2;for(let i=0;i<n;i++)for(let j=0;j<m;j++)d+=R(x+ox+i*s+3,y+48+j*s+3,s-6,s-6,7);p.f(d,o.tile||c.cream,{sh:3,nl:1})}
  else if(o.kind==='stripe'){let d='';for(let i=x+14;i<x+w-24;i+=68)d+=R(i,y+40,34,h-36,6);p.f(d,o.tile||c.cream,{sh:4,nl:1})}
  else{const n=Math.round(w/150),s=(w-20)/n;for(let i=0;i<n;i++)p.f(R(f1(x+20+i*s),y+56,f1(s-20),h-66,12),mix(o.col||c.a,'#fff0d8',.14),{sh:6,x:[[heart(x+10+i*s+s/2,y+h*.62+10,1.5),o.mark||c.cream,.8]]})}
  p.f(R(x-4,y+h+2,w+8,22,6),c.wood,{sh:5});p.f(R(x-22,y-6,w+44,34,14),c.woodL,{sh:8,x:[[marks(43,x,y,w-120,24,9,130,5),mix(c.woodL,c.wood,.4),1,.6]]})}
const holdMug=(c,o={})=>p=>p.at(0,-52,1.05,()=>{props.mug(p,c,o);props.steam(p,0,-44,34)});
const holdBook=c=>p=>p.at(0,-44,1.25,()=>props.book(p,c));
const holdFork=c=>p=>{p.at(-6,-46,.8,()=>props.cake(p,{ice:c.pink}))};
const tray=c=>p=>{p.f(R(66,-112,92,11,5),c.wood,{sh:3});p.at(92,-112,.8,()=>props.mug(p,c.cream));p.at(130,-112,.8,()=>props.cake(p,{ice:c.pink}));props.steam(p,92,-146,28)};
const T=c=>({leg:c.wood,top:c.woodL});
const seat=(p,c,x,y,kind,o={})=>{shadow(p,c,x,y+6,92,17);p.at(x,y,o.cs||.92,()=>{p.f('M-46 -60l-8 62h15l9 -60ZM46 -60l8 62h-15l-9 -60Z',c.wood,{sh:4});p.f(C([[-62,-60],[-70,-140],[-42,-178],[0,-186],[42,-178],[70,-140],[62,-60]],true,.7),c.wood,{sh:9})});p.at(x,y-44,o.s||.95,()=>animal(p,kind,{bust:1,...o}))};
function hero(p,c,x,y,o={}){ // the empty seat that belongs to the player
  shadow(p,c,x+30,y+2,230,28);p.at(x+168,y-12,1.12,()=>props.chair(p,c.wood,c.cush,o));p.at(x,y,1,()=>props.table(p,300,138,T(c),o.t));
  p.at(x-66,y-132,.72,()=>props.plant(p,c.a,c.green,{seed:8,l:38,n:7,fl:c.pink}));p.at(x+30,y-130,.62,()=>{p.f(P([-52,-74],[40,-84],[54,2],[-40,10]),c.cream,{sh:5});p.l('M-20 -38l50 -5M-16 -20l50 -5',mix(c.wood,c.cream,.2),4);p.f(heart(-2,-60,.7),c.red,{sh:0,nl:1})})}
const F=c=>({frame:c.wood,bg:c.cream,ink:c.dark,hot:c.red});
const SC={
 caramel(p,c){const hz=590;wallFloor(p,c,-20,-20,1640,hz,920,{brick:1,panel:150});
  win(p,c,110,120,400,300,{cols:3,tree:.86});curtains(p,c,110,120,400,300,c.pink,{check:mix(c.pink,c.cream,.75)});
  p.at(150,428,.8,()=>props.plant(p,c.red,c.green,{seed:3,fl:c.cream}));p.at(470,428,.8,()=>props.plant(p,c.a,c.green,{seed:7}));p.at(300,428,.9,()=>props.plant(p,c.must,c.green,{seed:5,l:34,n:7,fl:c.pink}));
  p.at(645,190,1.15,()=>props.pic(p,78,92,F(c),'paw'));p.at(645,330,1,()=>props.clock(p,F(c)));
  shelf(p,c,790,170,420,(x,y)=>{row(p,c,826,y,6,48,.86,1);jars(p,c,1112,y,2,44)});shelf(p,c,790,284,420,(x,y)=>{jars(p,c,826,y,3,44);row(p,c,968,y,3,48,.86,3);p.at(1150,y,.8,()=>props.plant(p,c.pink,c.green,{seed:2,l:40,n:8}))});
  p.at(1400,186,1,()=>props.menu(p,230,212,{frame:c.wood,g:'#3f5a50',chalk:c.cream,a:'#c98d58'}));
  p.at(1050,560,1.12,()=>animal(p,'bear',{apron:c.cream,arms:'wave',eyes:'happy',open:1,mark:c.red}));counter(p,c,806,466,724,150,{kind:'panel'});
  p.at(894,464,.94,()=>props.machine(p,c.red,{m:c.cream}));p.at(1348,464,1,()=>props.case(p,290,140,{wood:c.wood,in:c.woodL,a:c.pink}));
  p.at(640,690,.98,()=>{shadow(p,c,0,4,92,16);animal(p,'bear',{fur:'honey',apron:c.a,arms:'tray',mark:c.cream,bow:c.red,held:tray(c)})});
  seat(p,c,160,742,'cat',{arms:'hold',held:holdMug(c.a),eyes:'happy'});seat(p,c,436,742,'fox',{arms:'hold',top:c.must,held:holdMug(c.pink),open:1});p.at(298,778,1,()=>{props.table(p,230,112,T(c),{cloth:c.cream,check:c.pink});p.at(-34,-112,.8,()=>props.cake(p));p.at(44,-110,.8,()=>props.bun(p))});
  seat(p,c,1390,812,'bunny',{arms:'book',flop:1,top:c.pink,knit:1,held:holdBook(c.a)});p.at(1236,850,1,()=>{shadow(p,c,0,2,80,14);props.table(p,170,104,T(c));p.at(-10,-104,.8,()=>props.mug(p,c.pink));props.steam(p,-10,-140,34)});
  hero(p,c,760,868);p.at(70,880,1.4,()=>props.plant(p,c.a,c.green,{seed:5,l:62}));p.at(1540,888,1.15,()=>props.board(p,c.wood));
  for(const x of[720,980,1236]){p.at(x,-10,1.1,()=>props.pendant(p,x===1000?70:52,c.a));p.glow(x,110,210,190,'#ffc56b',.42)}p.glow(300,300,420,330,'#fff0c4',.3);p.finish({vig:.28})},
 morning(p,c){const hz=596;wallFloor(p,c,-20,-20,1640,hz,920,{stripe:46,panel:140,tiles:c.tile2||mix(c.floor,c.cream,.75)});p.f(P([640,600],[1010,600],[1190,900],[640,900]),c.beam||'#fff6d8',{sh:0,a:.5,edge:16,nl:1});
  win(p,c,610,96,440,390,{arch:1,cols:3,bar:.42,tree:.8,frame:c.frame||c.cream});p.f(R(570,486,520,20,8),c.woodL,{sh:5});
  for(const[x,s,f]of[[640,3,c.pink],[730,6,null],[930,4,c.cream],[1022,7,null]])p.at(x,488,.82,()=>props.plant(p,x%4?c.pink:c.a,c.green,{seed:s,l:48,fl:f}));
  shelf(p,c,120,166,400,(x,y)=>{row(p,c,158,y,5,50,.88,2);p.at(450,y,.8,()=>props.plant(p,c.must,c.green,{seed:4,l:40,n:8}))});shelf(p,c,120,278,400,(x,y)=>{jars(p,c,158,y,4,46);row(p,c,358,y,3,50,.88,4)});
  p.at(300,540,1.1,()=>animal(p,'bear',{fur:'cream',apron:c.pink,arms:'wave',mark:c.cream}));counter(p,c,70,470,540,152,{kind:'tile',col:c.a});
  p.at(150,468,.95,()=>props.machine(p,c.pink,{m:c.cream}));p.at(420,468,.86,()=>props.dome(p));p.at(540,468,.95,()=>props.cake(p,{ice:c.pink}));
  p.at(1190,150,1,()=>props.pic(p,86,100,F(c),'flower'));p.at(1310,190,1,()=>props.pic(p,104,84,{...F(c),hot:c.pink},'cup'));p.at(1440,150,1,()=>props.pic(p,86,100,F(c),'heart'));p.at(1250,300,.9,()=>props.clock(p,F(c)));
  // window bench with cushions
  p.f(R(1130,470,440,150,26),c.a,{sh:14,x:[[stripes(1150,480,400,130,34),mix(c.a,c.cream,.35),1.2,.7]]});p.at(1190,590,1,()=>props.cushion(p,c.pink,{heart:c.cream}));p.at(1520,590,1,()=>props.cushion(p,c.must,{check:c.cream}));p.f(R(1112,592,476,52,18),mix(c.a,c.cream,.25),{sh:8}).f(R(1130,640,440,40,6),c.wood,{sh:5});
  p.at(1262,652,.96,()=>animal(p,'mouse',{arms:'hold',top:c.must,sleeve:c.must,held:holdFork(c),eyes:'happy'}));p.at(1450,652,.96,()=>animal(p,'bunny',{arms:'hold',bow:c.pink,held:holdMug(c.red,{mark:c.cream})}));p.at(1356,752,1,()=>{shadow(p,c,0,4,120,18);props.table(p,270,122,T(c),{cloth:c.cream,check:c.pink});p.at(-46,-122,.7,()=>props.plant(p,c.pink,c.green,{seed:9,l:34,n:6,fl:c.must}));p.at(44,-120,.8,()=>props.bun(p))});
  p.at(706,700,.98,()=>{shadow(p,c,0,4,92,16);animal(p,'bear',{fur:'honey',apron:c.cream,arms:'tray',eyes:'happy',mark:c.red,held:tray(c)})});
  seat(p,c,300,846,'hedgehog',{arms:'book',held:holdBook(c.red),s:.9});p.at(140,874,1,()=>{shadow(p,c,0,2,84,14);props.table(p,180,104,T(c));p.at(0,-104,.8,()=>props.mug(p,c.pink));props.steam(p,0,-140,34)});
  hero(p,c,850,872,{t:{cloth:c.pink,check:c.cream}});p.at(1530,890,1.35,()=>props.plant(p,c.pink,c.green,{seed:5,l:66,fl:c.cream}));
  for(const[x,l]of[[560,190],[600,96],[1070,120],[1108,210]])p.at(x,-6,1,()=>props.vine(p,l,c.green));for(const x of[230,430])p.at(x,-10,1,()=>props.pendant(p,30,c.pink,{tulip:1}));p.at(1330,-10,1.1,()=>props.pendant(p,30,c.a,{tulip:1}));
  p.glow(830,290,560,430,'#fff3cf',.22);p.finish({vig:.08,vc:'#c58f62',paper:.08})},
 dusk(p,c){const hz=590;wallFloor(p,c,-20,-20,1640,hz,920,{panel:130});
  // book wall
  p.f(R(60,70,400,520,16),c.wood,{sh:10}).f(R(82,92,356,480,6),c.dark,{sh:0});const B=[c.a,c.must,c.pink,c.red,c.cream,c.green,'#8c6a86'];for(let i=0;i<4;i++){const y=196+i*116;p.at(94,y,1,()=>props.books(p,i%2?200:334,i*7+3,B,76));if(i===1){p.at(340,y,.8,()=>props.plant(p,c.a,c.green,{seed:3,l:44,n:8}));p.at(404,y,.9,()=>props.mug(p,c.cream))}if(i===3){p.at(344,y,.95,()=>props.kettle(p,c.must));p.at(406,y,.95,()=>props.jar(p,c.pink,{lid:c.a}))}p.f(R(82,y,356,14,3),c.woodL,{sh:4})}
  win(p,c,570,130,280,310,{arch:1,cols:2,bar:.45});curtains(p,c,570,150,280,310,c.must,{val:0,tie:c.red});p.at(620,452,.8,()=>props.plant(p,c.pink,c.green,{seed:5,fl:c.cream}));p.at(800,452,.8,()=>props.plant(p,c.a,c.green,{seed:8}));
  shelf(p,c,960,164,330,(x,y)=>row(p,c,996,y,6,50,.88,3));shelf(p,c,960,276,330,(x,y)=>{jars(p,c,996,y,4,46);row(p,c,1194,y,2,48,.86,1)});p.at(1436,230,1,()=>props.menu(p,216,236,{frame:c.wood,g:'#3a3648',chalk:c.cream,a:'#c98d58'}));
  p.at(1190,536,1.1,()=>animal(p,'bear',{fur:'cocoa',apron:c.must,arms:'hold',eyes:'happy',mark:c.cream,held:p=>p.at(0,-52,.9,()=>props.kettle(p,c.cream))}));counter(p,c,940,466,620,152,{kind:'stripe',col:c.a,tile:mix(c.a,c.cream,.28)});p.at(1030,464,.95,()=>props.machine(p,c.must,{m:c.cream}));p.at(1340,464,.88,()=>props.dome(p));p.at(1470,464,1,()=>props.cake(p,{ice:c.pink,c:c.cream}));
  p.at(796,696,.98,()=>{shadow(p,c,0,4,92,16);animal(p,'bear',{fur:'honey',top:c.pink,knit:1,arms:'tray',held:tray(c)})});
  p.at(120,690,1,()=>{shadow(p,c,0,2,50,10);props.floorLamp(p,270,c.must)});
  p.at(290,770,1.12,()=>{shadow(p,c,0,6,130,18);props.armchair(p,c.a);p.at(0,-44,.86,()=>animal(p,'cat',{bust:1,arms:'book',eyes:'sleep',scarf:c.red,held:holdBook(c.pink)}))});p.at(490,800,1,()=>{shadow(p,c,0,2,76,12);props.table(p,160,96,T(c));p.at(-20,-96,.8,()=>props.mug(p,c.cream));props.steam(p,-20,-130,34);p.at(38,-95,.7,()=>props.bun(p))});
  seat(p,c,1190,800,'badger',{arms:'hold',top:c.red,knit:1,held:holdMug(c.cream),s:.92});seat(p,c,1460,800,'owl',{arms:'hold',scarf:c.must,held:holdMug(c.pink),s:.9});p.at(1326,846,1,()=>{shadow(p,c,0,4,110,16);props.table(p,240,112,T(c));p.at(-10,-112,.86,()=>props.cake(p,{ice:c.must}))});
  hero(p,c,730,872);p.at(62,890,1.3,()=>props.plant(p,c.red,c.green,{seed:5,l:62}));
  for(const[x,l]of[[520,50],[900,70],[1130,40],[1330,40]]){p.at(x,-10,1.05,()=>props.pendant(p,l,c.must));p.glow(x,l+40,250,230,'#ff9f45',.5)}p.glow(120,390,260,260,'#ffae52',.6);p.glow(760,700,640,320,'#ff9a48',.22);p.finish({vig:.42,vc:'#231a30'})},
 dollhouse(p,c){ // the whole little shop with its front wall open
  p.f(R(-20,-20,1640,940,0),c.sky[0],{sh:0,nl:1,x:[[R(-20,300,1640,500,0),c.sky[1],120],[E(170,130,90,26)+E(230,108,60,30)+E(1400,190,100,26)+E(1340,168,56,30),'#ffffff',5,.9]]});
  p.f(C([[-60,640],[200,560],[420,620],[1200,600],[1420,540],[1680,620],[1680,960],[-60,960]]),mix(c.green,c.sky[1],.35),{sh:0});
  for(const[x,y,s,k]of[[96,690,1.1,0],[1500,680,1.25,1]])p.at(x,y,s,()=>{p.f(R(-13,-120,26,130,8),c.wood,{sh:6});p.f(C([[-86,-120],[-96,-190],[-52,-256],[10,-272],[70,-240],[96,-176],[80,-114],[0,-96]]),k?c.pink:c.green,{sh:20,x:[[E(-30,-210,20,16)+E(30,-220,22,16)+E(46,-160,20,15)+E(-44,-150,18,14)+E(2,-176,16,12),k?'#fde0da':'#cbdc97',2]]})});
  p.f(C([[-60,770],[400,740],[1200,740],[1680,770],[1680,960],[-60,960]]),mix(c.must,c.cream,.45),{sh:0,x:[[(()=>{const q=mulberry(3);let d='';for(let i=0;i<46;i++)d+=E(q()*1600,780+q()*120,26+q()*22,9+q()*5);return d})(),mix(c.must,c.floorD,.35),1.4,.5]]});
  p.f(R(190,130,1220,670,18),c.red,{sh:16});p.f(R(222,214,1156,556,8),c.wall,{sh:0});const g=p.g,S=p.S;wallFloor(p,c,226,216,1148,590,768,{stripe:38,panel:120,tiles:c.cream});
  win(p,c,280,290,230,176,{cols:2,tree:.8,frame:c.cream});curtains(p,c,280,290,230,176,c.pink,{check:mix(c.pink,c.cream,.7),sz:12,val:0});p.at(320,478,.6,()=>props.plant(p,c.a,c.green,{seed:3,fl:c.pink}));p.at(470,478,.6,()=>props.plant(p,c.must,c.green,{seed:6}));
  p.at(610,330,.92,()=>props.pic(p,86,100,F(c),'paw'));p.at(700,300,.8,()=>props.clock(p,F(c)));
  shelf(p,c,800,304,300,(x,y)=>row(p,c,834,y,6,46,.8,1));shelf(p,c,800,386,300,(x,y)=>{jars(p,c,832,y,3,42,.84);row(p,c,966,y,3,46,.8,3)});p.at(1250,316,.72,()=>props.menu(p,216,200,{frame:c.wood,g:'#6f8f86',chalk:c.cream,a:'#d49a62'}));
  p.at(1000,584,.96,()=>animal(p,'bear',{fur:'bear',apron:c.pink,arms:'wave',eyes:'happy',open:1,mark:c.cream}));counter(p,c,780,500,556,122,{kind:'panel',col:c.a});p.at(850,498,.78,()=>props.machine(p,c.red,{m:c.cream}));p.at(1210,498,.82,()=>props.case(p,250,130,{wood:c.wood,in:c.woodL,a:c.pink}));
  p.at(690,664,.84,()=>{shadow(p,c,0,4,90,14);animal(p,'bear',{fur:'cream',apron:c.a,arms:'tray',mark:c.cream,bow:c.red,held:tray(c)})});
  seat(p,c,324,706,'squirrel',{arms:'hold',top:c.red,held:holdMug(c.cream),s:.8,cs:.8});seat(p,c,540,706,'mouse',{arms:'hold',bow:c.pink,held:holdFork(c),s:.8,cs:.8,eyes:'happy'});p.at(430,736,.9,()=>{props.table(p,210,106,T(c),{cloth:c.cream,check:c.pink});p.at(-30,-106,.75,()=>props.bun(p));p.at(40,-106,.75,()=>props.mug(p,c.a))});
  p.at(900,758,.84,()=>hero(p,c,0,0));seat(p,c,1270,728,'owl',{arms:'book',held:holdBook(c.pink),s:.76,cs:.8});
  for(const x of[560,770,1130]){p.at(x,214,.8,()=>props.pendant(p,20,c.must));p.glow(x,262,150,130,'#ffe39a',.35)}
  // awning, sign with bear ears, outside bits
  p.f(R(170,768,1260,40,10),c.woodL,{sh:8});let a='',b='';const n=20,s=1300/n;for(let i=0;i<n;i++){const x=150+i*s,q=x+(800-x)*.05;const d=`M${f1(q)} 120H${f1(q+s*.95)}L${f1(x+s)} 208q${f1(-s/2)} 40 ${f1(-s)} 0Z`;i%2?a+=d:b+=d}p.f(b,c.cream,{sh:7}).f(a,c.red,{sh:7});p.f(R(196,100,1208,30,12),c.wood,{sh:6});
  p.f(E(690,46,33)+E(910,46,33),FUR.bear[0],{sh:7});p.f(R(630,40,340,100,44),c.cream,{sh:10});p.at(0,12,1,()=>{p.l('M718 58q-34 -8 -34 22q0 30 34 20M744 100l16 -44l18 44M750 86h22M800 100V58h26M800 78h20M876 58h-26v42h26M850 78h20M862 48l10 -10',c.wood,8);p.f(heart(922,82,1.3),c.red,{sh:0,nl:1}).f(heart(652,82,.9),c.red,{sh:0,nl:1});});
  p.at(92,874,1.1,()=>props.board(p,c.wood,{g:'#6f8f86'}));p.at(236,884,1.1,()=>props.plant(p,c.a,c.green,{seed:5,l:58,fl:c.pink}));p.at(1390,884,1.1,()=>props.plant(p,c.red,c.green,{seed:7,l:58,fl:c.cream}));p.at(1500,880,1,()=>props.plant(p,c.must,c.green,{seed:2,l:48}));p.f(C([[690,830],[910,830],[950,872],[650,872]],true,.3),c.wood,{sh:6});p.f([[-34,0],[34,0]].map(([x])=>E(800+x,858,10,6)+E(792+x-7,848,4,4)+E(800+x,845,4,4)+E(808+x+7,848,4,4)).join(''),c.woodL,{sh:0,nl:1});
  p.finish({vig:.05,vc:'#cc9462',paper:.06})}
};
SC.blend=SC.blendlight=SC.morning;
function draw(name,S=1){const c=TH[name],p=new Painter(W,H,S,c.st);SC[name](p,c);return p.cv}

// Contact sheet: every piece on its own, drawn by the same kit.
function sheet(name,S=1){const c=TH[name],p=new Painter(1600,1180,S,c.st),ks={mott:p.st.mott,streak:p.st.streak};p.st.mott=.03;p.st.streak=0;p.f(R(-20,-20,1640,1220,0),name==='dusk'?mix(c.wall,c.cream,.35):mix(c.cream,c.woodL,.42),{sh:0,nl:1});Object.assign(p.st,ks);
  const A=[['bear',{apron:c.cream,arms:'wave',eyes:'happy',open:1}],['bear',{fur:'honey',apron:c.a,arms:'tray',mark:c.cream,bow:c.red,held:tray(c)}],['bear',{fur:'cream',apron:c.pink,mark:c.cream,arms:'hold',held:holdMug(c.a,{plain:1})}],['bear',{fur:'cocoa',top:c.must,knit:1,eyes:'sleep'}],['cat',{arms:'hold',held:holdMug(c.a)}],['fox',{top:c.must,arms:'book',held:holdBook(c.a)}],['bunny',{flop:1,top:c.pink,knit:1}],
   ['mouse',{bow:c.pink,arms:'hold',held:holdFork(c),eyes:'happy'}],['hedgehog',{arms:'book',held:holdBook(c.red)}],['squirrel',{top:c.red,arms:'hold',held:holdMug(c.cream)}],['owl',{scarf:c.must}],['badger',{top:c.red,knit:1,arms:'wave'}],['bunny',{bow:c.red,eyes:'happy',arms:'wave'}],['bear',{fur:'honey',hat:c.red,scarf:c.a,arms:'hold',held:holdMug(c.pink)}]];
  A.forEach(([k,o],i)=>{const x=126+(i%7)*222,y=306+(i/7|0)*290;shadow(p,c,x,y,78,12);p.at(x,y,.86,()=>animal(p,k,o))});
  const I=[[150,()=>props.machine(p,c.red,{m:c.cream})],[150,()=>props.dome(p)],[90,()=>{props.mug(p,c.cream);props.steam(p,0,-44,34)}],[80,()=>props.mug(p,c.a,{foam:1})],[80,()=>props.mug(p,c.pink,{drink:'#a9b86f',mark:c.cream})],[80,()=>props.kettle(p,c.a)],[90,()=>props.honey(p)],[90,()=>props.cake(p)],[80,()=>props.cake(p,{ice:c.must,c:c.woodL})],[70,()=>props.bun(p)],[60,()=>props.jar(p,'#7a4529',{lid:c.a})],[60,()=>props.jar(p,c.pink,{lid:c.red})],[110,()=>props.plant(p,c.a,c.green,{seed:3,fl:c.pink})],[110,()=>props.plant(p,c.red,c.green,{seed:7})]];
  let x=54;const tot=I.reduce((s,a)=>s+a[0],0),g=(1500-tot)/(I.length-1);for(const[w,f]of I){p.at(x+w/2,790,1,f);x+=w+g}
  const J=[[320,()=>props.case(p,300,140,{wood:c.wood,in:c.woodL,a:c.pink})],[150,()=>props.chair(p,c.wood,c.cush)],[262,()=>props.table(p,240,130,T(c),{cloth:c.cream,check:c.pink})],[210,()=>props.table(p,190,130,T(c))],[230,()=>props.armchair(p,c.a)],[110,()=>props.floorLamp(p,190,c.must)],[110,()=>props.board(p,c.wood)],[90,()=>p.at(0,-50,1,()=>props.pic(p,86,100,F(c),'paw'))]];
  x=50;const t2=J.reduce((s,a)=>s+a[0],0),g2=(1500-t2)/(J.length-1);for(const[w,f]of J){p.at(x+w/2,1100,1,f);x+=w+g2}p.finish({vig:0});return p.cv}

// Pastries, fruit and redrawn furniture with line details. Origin = bottom middle.
const seeds=(pts,r=1.7)=>pts.map(([x,y])=>E(x,y,r,r*1.5)).join('');
const ORIG={...props};
Object.assign(props,{
 berry(p,c={}){p.f(C([[0,-46],[17,-30],[21,-12],[11,-1],[-11,-1],[-21,-12],[-17,-30]]),c.red||'#d9483c',{sh:7,hi:1});p.f(seeds([[-9,-26],[5,-32],[-2,-17],[11,-20],[-12,-11],[6,-8]]),p.st.seed||'#ffe3a0',{sh:0,nl:1,edge:.4,nr:1,tooth:0})},
 half(p,r=20,c={}){const D=k=>`M${-r*k} ${-r*(1-k)*.35}C${-r*k} ${-r*1.35*k} ${r*k} ${-r*1.35*k} ${r*k} ${-r*(1-k)*.35}Z`;p.f(D(1),c.red||'#d9483c',{sh:0,nl:1,x:[[D(.74),mix(c.pink||'#f3a79b','#fff0e4',.25),1.6],[E(0,-r*.32,r*.26,r*.13),mix(c.pink||'#f3a79b',c.red||'#d9483c',.25),1.6]]})},
 kiwi(p,r=18){p.f(E(0,-r*.8,r,r*.8),'#a9bf4f',{sh:0,nl:1,x:[[E(0,-r*.8,r*.8,r*.62),'#c9d86e',2],[E(0,-r*.8,r*.3,r*.22),'#f6f3cf',1.4]]});let d='';for(let i=0;i<9;i++)d+=E(Math.cos(i*.7)*r*.5,-r*.8+Math.sin(i*.7)*r*.38,1.3,1.8);p.f(d,'#4b3a2c',{sh:0,nl:1,edge:.4,nr:1,tooth:0})},
 orange(p,r=17){p.f(C([[-r,-r*.3],[-r*.7,-r*1.2],[r*.2,-r*1.35],[r,-r*.7],[r*.7,-1],[-r*.4,0]]),'#f0a03c',{sh:0,nl:1,x:[[E(0,-r*.8,r*.5,r*.3),'#f8bf66',4]]})},
 blueb(p,r=15){p.f(E(0,-r,r),'#5670a6',{sh:6,hi:1});p.f(P(...[...Array(10).keys()].map(i=>{const a=i*.628-1.57,q=i%2?r*.2:r*.5;return[Math.cos(a)*q,-r*1.1+Math.sin(a)*q]})),'#33456f',{sh:0,nl:1,edge:.5,nr:1})},
 swirl(p,s=1,c){p.at(0,0,s,()=>{const w=c||'#fffaf0';p.f(C([[-26,-2],[-30,-14],[-18,-22],[-20,-32],[-8,-38],[0,-52],[8,-38],[20,-32],[18,-22],[30,-14],[26,-2],[0,2]]),w,{sh:7});p.d('M-22 -14q24 10 44 -4M-14 -29q16 7 28 -3',2.6,w)})},
 cake(p,o={}){const c={red:o.red||'#d9483c',pink:'#f3a79b'},sp=o.c||'#f3cd80',cr='#fffaf0';p.f(E(0,-1,44,8),o.plate||'#a9cfc6',{sh:3});p.d('M-34 1l8 -4M-20 5l5 -5M-4 6v-6M12 6l-3 -6M27 3l-6 -5',1.8,o.plate||'#8fc0b6');
   p.f(R(-31,-46,62,45,5),cr,{sh:5});p.f(R(-31,-14,62,12,3)+R(-31,-37,62,9,2),sp,{sh:0,nl:1});for(const x of[-18,1,20])p.at(x,-15,1,()=>props.half(p,9,c));
   p.f(C([[-33,-42],[-26,-50],[0,-53],[26,-50],[33,-42],[24,-39],[8,-43],[-8,-38],[-22,-42]]),o.ice||cr,{sh:3});p.at(0,-48,.55,()=>props.berry(p,c))},
 slice(p,c,o={}){ // big hero slice of cake, about 220 wide
   const cr='#fffaf0',sp=o.sponge||'#f4cf83';let sc='';const n=26;for(let i=0;i<n;i++){const a=i/n*6.283;sc+=E(Math.cos(a)*134,-6+Math.sin(a)*32,11,8)}p.f(sc+E(0,-6,134,32),o.plate||mix(c.a,'#e8f5ee',.45),{sh:4});
   let l='';for(let i=0;i<30;i++){const a=i/30*6.283;l+=`M${f1(Math.cos(a)*92)} ${f1(-6+Math.sin(a)*20)}L${f1(Math.cos(a)*126)} ${f1(-6+Math.sin(a)*29)}`}p.l(l,'#fffaf0',2.8,{nl:1});
   p.f('M-104 -164H106L104 -8Q0 10 -102 -8Z',cr,{sh:8});for(const[y,h]of[[-40,34],[-98,26],[-150,12]])p.f(`M-103 ${y}Q0 ${y+5} 105 ${y-3}V${y+h}Q0 ${y+h+9} -103 ${y+h}Z`,sp,{sh:0,nl:1,x:[[marks(y&31,-100,y,150,h,9,40,5),mix(sp,'#fff3d4',.5),1.4,.6],[`M-103 ${y+h-3}Q0 ${y+h+5} 105 ${y+h-3}`,mix(sp,'#a8672f',.45),1.4,.75,4]]});
   const F2=[[-72,0],[-22,3],[28,0],[74,1]];F2.forEach(([x,k],i)=>{p.at(x,-41,1,()=>k===0?props.half(p,28,c):k===3?props.orange(p,19):props.kiwi(p,21));p.at(x+(i%2?6:0),-99,1,()=>i%2?props.half(p,26,c):i?props.kiwi(p,18):props.orange(p,17))});
   p.f('M-108 -158Q-108 -172 -90 -180L-30 -214Q-18 -220 0 -220H78Q102 -220 104 -200L110 -160q-2 16 -20 12q-14 -14 -30 0q-16 10 -34 -2q-16 -8 -32 4q-16 8 -32 -4q-18 -8 -34 4q-32 6 -36 -12Z',cr,{sh:7});p.d('M-92 -166Q0 -160 96 -166',2.6,cr);
   p.at(74,-190,1,()=>props.swirl(p));p.at(18,-196,1.5,()=>props.berry(p,c),6);p.at(-44,-178,1.75,()=>props.berry(p,c),-5);p.at(88,-172,1.1,()=>props.blueb(p,15));
   p.at(34,-170,1,()=>{p.f(R(-24,-44,48,40,14),'#7a4529',{sh:4});p.d(R(-19,-39,38,30,10),2,'#7a4529');p.f(heart(0,-24,.8),c.pink,{sh:0,nl:1,nr:1})},9)},
 croissant(p,c='#e29a47'){const L='#f7cf8b';p.f(C([[-40,-2],[-42,-16],[-28,-32],[0,-40],[28,-32],[42,-16],[40,-2],[26,-6],[0,-14],[-26,-6]],true,.9),c,{sh:7,hi:1,x:[['M-26 -30q6 12 0 24M-10 -38q4 14 0 26M10 -38q-4 14 0 26M26 -30q-6 12 0 24',mix(c,'#8a3f1c',.55),1.2,.9,3.4]]});p.d('M-18 -31l1 6M0 -34v7M18 -31l-1 6',2.6,c)},
 donut(p,ic='#f3a79b'){p.f(E(0,-24,27,25),'#dd9a52',{sh:6});p.f(C([[-24,-24],[-18,-42],[0,-47],[18,-42],[24,-24],[17,-10],[6,-13],[-4,-6],[-16,-11]]),ic,{sh:4});p.f(E(0,-26,8,7),'#fbeccb',{sh:0,nl:1});p.l('M-15 -34l5 3M-14 -19l5 -3M12 -38l-3 5M16 -22l-5 -2M2 -13l3 -4','#fffaf0',2.8,{nl:1})},
 loaf(p,c='#d68c44'){p.f(C([[-14,-6],[-19,-60],[-14,-112],[0,-124],[14,-112],[19,-60],[14,-6],[0,0]]),c,{sh:7,hi:1});p.l('M-7 -92q8 -10 15 -8M-8 -66q8 -10 16 -8M-8 -40q8 -10 16 -8','#fff0cf',6,{nl:1})},
 cupcake(p,c={}){p.f('M-20 -26h40l-6 26h-28Z',c.cup||'#a75c33',{sh:4});p.l('M-11 -22l3 18M0 -22v18M11 -22l-3 18','#fffaf0',2.6,{nl:1});p.f(C([[-26,-26],[-28,-38],[-14,-50],[0,-54],[14,-50],[28,-38],[26,-26],[0,-22]]),c.pink||'#f3a79b',{sh:5});p.f(E(0,-56,8),c.red||'#d9483c',{sh:3})},
 bun(p,c='#d8944a'){p.f(C([[-24,-3],[-22,-20],[0,-29],[22,-20],[24,-3],[0,0]]),c,{sh:7,hi:1});p.l('M-11 -23l5 11M1 -26l4 12M13 -22l2 9','#fff0cf',3.4,{nl:1})},
 mug(p,c,o={}){p.l('M17 -26q17 -2 14 12q-2 10 -16 9',c,6);p.f('M-20 -34h40l-3 28q-1 6 -7 6h-20q-6 0 -7 -6Z',c,{sh:7});p.d('M-16 -6h32',2.2,c);if(!o.plain)p.f(heart(0,-16,.55),o.mark||'#c9594a',{sh:0,nl:1,nr:1,tooth:.3});p.f(E(0,-34,20,5),o.drink||'#6b3d28',{sh:0,nr:1});if(o.foam)p.f(E(0,-37,17,7),'#fff3dc',{sh:3})},
 dome(p){p.f(R(-60,-8,120,10,5),'#a4623c',{sh:3});p.at(-26,-8,.78,()=>props.croissant(p));p.at(28,-8,.8,()=>props.donut(p));p.at(4,-32,.62,()=>props.bun(p,'#e6aa5c'));p.f('M-56 -9V-44C-56 -92 56 -92 56 -44V-9Z','#fff6e0',{a:.2,sh:0,nr:1,tooth:0});p.l('M-55 -9V-44C-55 -91 55 -91 55 -44V-9M-42 -30C-43 -54 -34 -64 -22 -70',p.st.det==='tone'?'#d3a878':'#fffaf0',3,{a:.9,nl:1});p.f(E(0,-86,8),'#a4623c',{sh:3})},
 case(p,w,h,c){p.f(R(-w/2,-h,w,h,16),c.wood,{sh:7}).f(R(-w/2+12,-h+12,w-24,h-24,8),mix(c.in,'#fff8e8',.6),{sh:0,nl:1});p.d(R(-w/2+6,-h+6,w-12,h-12,12),2.4,c.wood);const rh=(h-24)/2,F=[()=>props.cake(p),()=>props.croissant(p),()=>props.donut(p),()=>props.cupcake(p),()=>props.bun(p)];for(let r=0;r<2;r++){const y=-h+12+rh*(r+1);p.f(R(-w/2+12,y-7,w-24,7,2),c.wood,{sh:0,nl:1});const n=Math.floor((w-40)/52);for(let i=0;i<n;i++)p.at(-w/2+44+i*(w-88)/(n-1),y-7,.7,F[(i*2+r*3)%5])}
   p.l(`M${-w/2+24} ${-h+50}l22 -28M${-w/2+24} ${-h+70}l36 -46`,'#ffffff',5,{a:.5,nl:1})},
 armchair(p,c){p.f(C([[-92,-24],[-98,-120],[-70,-186],[0,-200],[70,-186],[98,-120],[92,-24]],true,.75),c,{sh:20});p.d(C([[-74,-60],[-80,-122],[-58,-172],[0,-184],[58,-172],[80,-122],[74,-60]],false,.75)+'M-30 -132l8 8M-22 -132l-8 8M22 -132l8 8M30 -132l-8 8M-4 -156l8 8M4 -156l-8 8',3,c);p.f(R(-46,-10,14,18,4)+R(32,-10,14,18,4),'#6d4230',{sh:2});p.f(C([[-74,-76],[0,-86],[74,-76],[72,-30],[0,-22],[-72,-30]]),mix(c,'#fff0d8',.18),{sh:12});p.d('M-58 -38q58 12 116 0',2.8,c);for(const s of[-1,1]){p.f(C([[s*66,-98],[s*92,-112],[s*114,-92],[s*108,-8],[s*70,-6]],true,.7),c,{sh:12});p.d(C([[s*78,-88],[s*92,-98],[s*102,-86],[s*98,-20]],false,.7),2.8,c)}},
 chair(p,c,cush,o={}){p.f('M-44 -70l-8 72h15l8 -66ZM44 -70l8 72h-15l-8 -66Z',c,{sh:5});const B=C([[-54,-84],[-60,-170],[-40,-212],[0,-224],[40,-212],[60,-170],[54,-84]],true,.7);p.f(B,c,{sh:11});p.d(C([[-49,-96],[-52,-168],[-35,-203],[0,-214],[35,-203],[52,-168],[49,-96]],false,.7),2.6,c);
   p.f(C([[-38,-96],[-42,-166],[0,-196],[42,-166],[38,-96]],true,.75),cush,{sh:11});p.d(C([[-29,-100],[-32,-160],[0,-184],[32,-160],[29,-100]],false,.75),2.4,cush);p.f(heart(0,-140,1.1),'#fffaf0',{sh:0,nl:1,nr:1});
   p.f(C([[-62,-84],[0,-98],[62,-84],[60,-62],[0,-54],[-60,-62]]),mix(cush,'#fff0d8',.12),{sh:9});p.d('M-50 -68q50 12 100 0',2.6,cush)},
 stoolred(p,c){p.l('M-34 -92C-40 -190 40 -190 34 -92M-12 -94C-16 -140 -14 -158 -8 -164M12 -94C16 -140 14 -158 8 -164',c,11);p.l('M-28 -84l-8 82M30 -84l10 82M-6 -78l-3 74',c,12);p.f(C([[-44,-92],[0,-106],[44,-92],[40,-74],[0,-68],[-40,-74]]),c,{sh:6});p.d('M-30 -82q30 9 60 0',2.6,c)}
});
{const t=props.table;props.table=(p,w,h,c,o={})=>{t(p,w,h,c,o);const a=w/2,ry=a*.19+7;if(!o.check)p.d(E(0,-h,a*.88,ry*.8),2.6,o.cloth||c.top);p.d(`M-4 ${-h+ry+16}q-3 ${h*.4} -6 ${h-ry-40}`,2.4,c.leg)};
 const pl=props.plant;props.plant=(p,pot,g,o={})=>{pl(p,pot,g,o);const n=o.n||11,r=mulberry(o.seed||4);const ord=[...Array(n).keys()].sort((a,b)=>Math.abs(b-(n-1)/2)-Math.abs(a-(n-1)/2));let d='';for(const i of ord){const a=-Math.PI*(.1+.8*(i+.5)/n),l=(o.l||54)*(.75+r()*.45);if(Math.abs(i-(n-1)/2)>n*.36)continue;const x=Math.cos(a)*l*.95,y=-42+Math.sin(a)*l;d+=`M${f1(x*.42)} ${f1(-34+(y+42)*.35)}L${f1(x*.72)} ${f1(-34+(y+42)*.78)}`}p.d(d,2.2,g);p.d('M-22 -30h44',2.4,pot)};
 const pe=props.pendant;props.pendant=(p,len,col,o={})=>{pe(p,len,col,o);p.at(0,len,o.s||1,()=>p.d(o.tulip?'M-12 2Q-28 18 -32 34M0 2V34M12 2Q28 18 32 34':'M-42 32Q0 42 42 32',2.6,col))};
 const cu=props.cushion;props.cushion=(p,c,o={})=>{cu(p,c,o);p.d(C([[-28,-34],[0,-30],[28,-34],[26,-20],[30,-5],[0,-8],[-30,-5],[-26,-20]],true,.8),2,c)};
 const bk=props.book;props.book=(p,c,w=62,h=46)=>{bk(p,c,w,h);p.d(`M${-w/2+7} ${-h+9}L-6 ${-h+14}M${w/2-7} ${-h+9}L6 ${-h+14}M${-w/2+7} -10L-6 -5M${w/2-7} -10L6 -5`,2,c)};
 const ma=props.machine;props.machine=(p,c,o={})=>{ma(p,c,o);p.d('M-50 -80h100M-50 -103h20M30 -103h20',2.4,c)}}
// The café from the street. About 430 wide, 470 tall.
props.front=(p,c)=>{const g=c.front||c.a,g2=c.front2||mix(g,'#fff0d8',.25),cr=c.cream,k=c.cakey;
 p.f(E(0,2,240,16),mix(c.floorD,'#fff6e4',.35),{sh:0,nl:1,edge:4,a:.6});
 if(!k){p.f(E(-88,-452,34)+E(88,-452,34),'#c98a4c',{sh:6,x:[[E(-88,-448,17)+E(88,-448,17),c.pink,2]]});p.f(R(-196,-440,392,30,3)+R(-184,-412,368,40,2)+R(-200,-376,400,18,3),g2,{sh:4});p.d('M-192 -424H192M-180 -384H180',3,g2)}
 else{p.f(R(-196,-446,392,96,12),'#fffaf0',{sh:8});p.f(R(-196,-398,392,24,3),'#f4cf83',{sh:0,nl:1});for(let i=0;i<8;i++)p.at(-168+i*48,-440,.95,()=>props.swirl(p));for(const[x,s]of[[-52,1.7],[0,2.1],[50,1.6]])p.at(x,-452,s,()=>props.berry(p,c),x/8);p.at(98,-460,1.2,()=>props.blueb(p));p.at(-102,-458,1.2,()=>props.kiwi(p))}
 p.f(R(-190,-362,380,360,6),g2,{sh:10});
 for(const s of[-1,1]){const x=s<0?-176:58;p.f(R(x,-262,118,150,k?58:6),'#fffaf0',{sh:0,nr:1});if(k)p.l(R(x,-262,118,150,58),c.wood,8);p.at(x,0,1,()=>{if(s<0){p.at(32,-124,1,()=>props.loaf(p));p.at(80,-190,.98,()=>props.cupcake(p,c));p.at(80,-124,1,()=>props.donut(p,c.pink))}else{p.at(56,-196,1.05,()=>props.croissant(p));p.at(32,-122,.8,()=>props.cake(p));p.at(86,-124,.95,()=>props.bun(p))}});p.d(R(x+4,-94,110,78,2),3,g2)}
 const D=k?'M-46 0V-190C-46 -262 46 -262 46 -190V0Z':R(-46,-262,92,262,2);p.f(D,k?c.wood:g,{sh:8});p.f(k?'M-32 -98V-188C-32 -240 32 -240 32 -188V-98Z':R(-32,-246,64,142,3),k?'#fbd58f':'#fff3dc',{sh:0,nl:1});if(k)p.l('M0 -226V-98M-32 -160H32',c.wood,5);else p.d(R(-42,-256,84,250,2),2.6,g);
 p.d(R(-30,-84,60,54,2),2.8,k?c.wood:g);p.f(R(-28,-190,56,30,8),'#fffaf0',{sh:3});p.l('M-20 -190L0 -214L20 -190',c.wood,2.6,{nl:1}).l('M-17 -182a5 7 0 1 0 .1 0M-7 -168v-14q9 1 8 5q-1 4 -8 3M14 -182h-8v13h8M6 -176h6M18 -168v-14l8 13v-14',c.red,2.6,{nl:1});p.l('M37 -120v26',c.wood,6);
 let a='',b='';const n=10,s=404/n;for(let i=0;i<n;i++){const x=-202+i*s,q=x*.96,d=`M${f1(q)} -362H${f1((x+s)*.96)}L${f1(x+s)} -286q${f1(-s/2)} 34 ${f1(-s)} 0Z`;i%2?a+=d:b+=d}p.f(a+b,k?c.pink:g,{sh:8});if(c.awn)p.f(a,c.awn,{sh:6});p.d('M-198 -306H198',3,k?c.pink:g);
 p.f(R(-58,-14,116,18,3)+R(-72,2,144,20,3),mix(c.woodL,'#e9dcc8',.4),{sh:4});p.at(206,18,.95,()=>props.stoolred(p,c.red));p.at(-206,20,1,()=>props.plant(p,k?c.a:c.red,c.green,{seed:5,l:60,fl:c.pink}))};

// Four ways of drawing the light honey café.
const TH4={
 crayon:{name:'Crayon print',st:{edge:1,amp:.72,mott:.05,streak:.03,shade:0,tooth:.5,toothAt:.7,toothCol:'#fff3da',det:'#fffaf0',det2:'#e5b67c',seed:'#7a1f1a'},wall:'#f3c98a',wallL:'#f8d9a6',wallD:'#ebb871',panel:'#74b27c',panelD:'#5a9a66',floor:'#fbe7c4',floorD:'#dfb67c',tile2:'#f3cf97',wood:'#ad5a35',woodL:'#f7dcae',dark:'#6b3524',a:'#3da184',pink:'#f4a48e',red:'#d9442b',cream:'#fffaf0',green:'#5fa35c',must:'#f0b548',sky:['#d5ece4','#fdf0d6'],view:'blossom',cush:'#e8644a',frame:'#fffaf0',beam:'#fff6de',wp:'line',front:'#3da184',front2:'#74b27c',vig:0,paper:.03,glow:0},
 pastel:{name:'Pastel shortcake',st:{edge:1.6,amp:.88,mott:.07,streak:.05,shade:.13,shadeCol:'#c9743f',shn:1.1,tooth:.62,toothAt:.62,toothCol:'#fffaf0',det:'#fffdf5',det2:'#ecb98f',detW:1.25,seed:'#8e2f2b'},wall:'#f9dc9e',wallL:'#fdeabf',wallD:'#f4cc80',panel:'#a5d3c6',panelD:'#83bcae',floor:'#fdf2dc',floorD:'#dcbf94',tile2:'#c9e5da',wood:'#c08a55',woodL:'#fbe6bd',dark:'#8a5a3a',a:'#86c1b8',pink:'#f7b3a5',red:'#e2534d',cream:'#fffdf5',green:'#8db877',must:'#f3c65f',sky:['#cdeae3','#fff3dc'],view:'blossom',cush:'#f08d84',frame:'#fffdf5',beam:'#fffbe9',wp:'flower',front:'#86c1b8',front2:'#a5d3c6',awn:'#fffdf5',vig:0,paper:.04,glow:.1},
 water:{name:'Watercolor patisserie',st:{edge:.8,amp:.4,mott:.06,streak:.05,shade:.34,shadeCol:'#6b2f26',shn:.22,rim:.42,rimW:4.5,wet:.34,hiAll:1,tooth:0,det:'tone',detW:.72,lightCol:'#fffaf0',seed:'#ffd98a'},wall:'#f4cd92',wallL:'#fbe3b8',wallD:'#e6b06a',panel:'#a2623f',panelD:'#7c4329',floor:'#fbe8c6',floorD:'#c98f55',tile2:'#efc88e',wood:'#83492e',woodL:'#f3d09a',dark:'#54291c',a:'#7d9f63',pink:'#f3a19b',red:'#d53c2e',cream:'#fff8e9',green:'#6f9a45',must:'#efb04c',sky:['#cfe2f2','#fdeedd'],view:'blossom',cush:'#e8736b',frame:'#fff8e9',beam:'#fff3cf',wp:'wash',front:'#83492e',front2:'#fff4de',awn:'#fff8e9',vig:.06,paper:.05,glow:.2},
 cake:{name:'Cake house',st:{edge:1.05,amp:.65,mott:.06,streak:.05,shade:.2,shadeCol:'#a04a35',shn:.6,rim:.12,rimW:4,tooth:.26,toothAt:.66,toothCol:'#fff6e4',det:'#fffaf0',det2:'#eebb8b',seed:'#ffe3a0'},wall:'#f6cf93',wallL:'#fbe0b4',wallD:'#efbd76',panel:'#fffaf0',panelD:'#f4cf83',floor:'#fff3dc',floorD:'#e0ae78',tile2:'#f9c9bb',wood:'#9b5535',woodL:'#fae0b2',dark:'#6b3524',a:'#53a596',pink:'#f7ab9f',red:'#dc4a40',cream:'#fffaf0',green:'#7dab5b',must:'#f3bc55',sky:['#cfe9e6','#fdeedd'],view:'blossom',cush:'#ee7f78',frame:'#9b5535',beam:'#fffaec',wp:'cream',cakey:1,vig:0,paper:.03,glow:.1}
};
function room(p,c){const hz=596,w=1640,x=-20;
  p.f(R(-20,-20,1640,hz+30,0),c.wall,{sh:0,nl:1,nr:1,x:c.wp==='wash'?[[marks(11,x,-20,w-200,hz,46,260,22),c.wallL,6,.6],[marks(12,x,-20,w-200,hz,30,220,14),c.wallD,6,.35]]:[]});
  if(c.wp==='line'){let d='';for(let i=16;i<1600;i+=92)d+=`M${i} -10V460M${i+12} -10V460`;p.l(d,c.cream,2.6,{a:.75,nl:1})}
  if(c.wp==='flower'){let a='',b='',g='';for(let r=0;r<6;r++)for(let i=0;i<19;i++){const X=i*92+(r%2)*46-10,Y=26+r*82;for(let q=0;q<5;q++)a+=E(X+Math.cos(q*1.257)*6,Y+Math.sin(q*1.257)*6,4.6);b+=E(X,Y,3);g+=`M${X+38} ${Y+38}h12M${X+44} ${Y+32}v12`}p.f(a,'#fffdf5',{sh:0,nl:1,edge:.7}).f(b,c.pink,{sh:0,nl:1,edge:.5});p.l(g,'#fffdf5',2.4,{a:.8,nl:1})}
  if(c.wp==='wash'){let d='';for(let i=16;i<1600;i+=62)d+=R(i,-20,30,480,0);p.f(d,c.wallL,{a:.45,sh:0,nl:1,edge:3})}
  if(c.wp==='cream'){let d='M-20 -20H1620V34';for(let i=0;i<20;i++)d+=`q-10 ${[30,54,22,40][i%4]} -41 ${[26,40,16,30][i%4]}q-31 6 -41 ${-[26,40,16,30][i%4]}`;p.f(d+'Z',c.cream,{sh:9});let q='';for(let i=30;i<1600;i+=82)for(let y=130;y<440;y+=82)q+=heart(i+((y/82|0)%2)*41,y,.42);p.f(q,c.cream,{sh:0,nl:1,edge:.8})}
  const t=hz-140; // lower wall
  if(c.wp==='cream'){p.f(R(x,t,w,144,0),c.cream,{sh:0,nl:1});for(const[y,h]of[[t-4,24],[t+66,20],[t+124,20]])p.f(R(x,y,w,h,4),c.panelD,{sh:0,nl:1,x:[[marks(y,x,y,w-80,h,60,60,5),mix(c.panelD,'#fff3d4',.5),1.5,.6],[R(x,y+h-3,w,5,2),mix(c.panelD,'#a8672f',.4),1.4,.8]]});for(let i=0;i<30;i++)p.at(4+i*56,t+(i%2?120:64),1,()=>[()=>props.half(p,27,c),()=>props.kiwi(p,21),()=>props.half(p,25,c),()=>props.orange(p,19)][(i*3+(i/4|0))%4]())}
  else{p.f(R(x,t,w,144,0),c.panel,{sh:0,nl:1,nr:1});let d='';for(let i=10;i<1600;i+=92)d+=R(i,t+32,68,84,3);c.wp==='wash'?p.l(d,c.panelD,3.4,{a:.8,nl:1}):p.l(d,c.cream,3,{a:.95,nl:1});p.f(R(x,t-12,w,20,6),c.wp==='wash'?mix(c.panel,c.woodL,.3):mix(c.panel,c.cream,.25),{sh:4,nl:1});p.d(`M-10 ${t+2}H1610`,2.2,c.panel)}
  p.f(R(x,hz,w,340,0),c.floor,{sh:0,nl:1,nr:1,x:[[tiles(x,hz,w,324),c.tile2,1.1,.92],...(p.st.shade>.15?[[R(x,hz,w,20,0),c.floorD,14,.45]]:[])]});
  if(c.wp==='line'||c.wp==='flower'){let d='';for(let yy=0,g=34;yy<324;yy+=g,g*=1.26)d+=`M-10 ${f1(hz+yy)}H1610`;p.l(d,c.cream,2.6,{nl:1,a:.8})}
  p.f(R(x,hz-14,w,18,3),c.wp==='cream'?c.wood:c.wp==='wash'?mix(c.panel,c.dark,.35):c.panelD,{sh:3,nl:1})}
const cakeTray=c=>p=>{p.f(R(64,-112,100,11,5),c.wood,{sh:3});p.d('M72 -106h84',2,c.wood);p.at(90,-112,.85,()=>props.mug(p,c.cream));p.at(132,-112,.8,()=>props.cake(p,c));props.steam(p,90,-148,28)};
function cafe(p,c){room(p,c);p.f(P([640,600],[1010,600],[1190,900],[640,900]),c.beam,{sh:0,a:.42,edge:12,nl:1,nr:1,tooth:0});
  win(p,c,610,96,440,390,{arch:1,cols:3,bar:.42,tree:.8,frame:c.frame});p.d('M598 486V250C598 40 1062 40 1062 250V486',2.6,c.frame);p.f(R(570,486,520,20,8),c.woodL,{sh:5});p.d('M584 498H1076',2.2,c.woodL);
  for(const[x,s,f]of[[640,3,c.pink],[730,6,null],[930,4,c.cream],[1022,7,null]])p.at(x,488,.82,()=>props.plant(p,x%4?c.pink:c.a,c.green,{seed:s,l:48,fl:f}));
  shelf(p,c,120,166,400,(x,y)=>{row(p,c,158,y,5,50,.88,2);p.at(450,y,.8,()=>props.plant(p,c.must,c.green,{seed:4,l:40,n:8}))});shelf(p,c,120,278,400,(x,y)=>{jars(p,c,158,y,4,46);row(p,c,358,y,3,50,.88,4)});p.d('M130 175H510M130 287H510',2.2,c.woodL);
  p.at(300,540,1.1,()=>animal(p,'bear',{fur:'bear',apron:c.pink,arms:'wave',mark:c.cream,eyes:'happy',open:1}));counter(p,c,70,470,540,152,{kind:'tile',col:c.a});p.d(R(82,508,516,108,6),3,c.a);p.d('M66 486H614',2.4,c.woodL);
  p.at(150,468,.95,()=>props.machine(p,c.red,{m:c.cream}));p.at(424,468,.9,()=>props.dome(p));p.at(546,468,1,()=>props.cake(p,c));
  p.at(1190,150,1,()=>props.pic(p,86,100,F(c),'flower'));p.at(1310,190,1,()=>props.pic(p,104,84,{...F(c),hot:c.pink},'cup'));p.at(1440,150,1,()=>props.pic(p,86,100,F(c),'heart'));p.at(1250,300,.9,()=>props.clock(p,F(c)));
  p.f(R(1130,470,440,150,26),c.a,{sh:14});{let d='';for(let i=1170;i<1560;i+=44)d+=`M${i} 486V590`;p.d(d+R(1140,480,420,130,20),3,c.a)}p.at(1190,590,1,()=>props.cushion(p,c.pink,{heart:c.cream}));p.at(1520,590,1,()=>props.cushion(p,c.must));p.f(R(1112,592,476,52,18),mix(c.a,c.cream,.25),{sh:8});p.d('M1126 630H1574',2.6,c.a);p.f(R(1130,640,440,40,6),c.wood,{sh:5});p.d('M1140 668H1560',2.4,c.wood);
  p.at(1262,652,.96,()=>animal(p,'mouse',{arms:'hold',top:c.must,held:holdFork(c),eyes:'happy'}));p.at(1450,652,.96,()=>animal(p,'bunny',{arms:'hold',bow:c.pink,held:holdMug(c.red,{mark:c.cream})}));p.at(1356,752,1,()=>{shadow4(p,c,0,4,120,18);props.table(p,270,122,T(c),{cloth:c.cream,check:c.pink});p.at(-50,-122,.7,()=>props.plant(p,c.pink,c.green,{seed:9,l:34,n:6,fl:c.must}));p.at(50,-118,.85,()=>props.croissant(p))});
  p.at(706,700,.98,()=>{shadow4(p,c,0,4,92,16);animal(p,'bear',{fur:'honey',apron:c.cream,arms:'tray',mark:c.red,bow:c.red,held:cakeTray(c)})});
  p.at(300,846,1,()=>{shadow4(p,c,0,6,92,17);p.f('M-46 -60l-8 62h15l9 -60ZM46 -60l8 62h-15l-9 -60Z',c.wood,{sh:4});p.at(0,-44,.9,()=>animal(p,'hedgehog',{bust:1,arms:'book',held:holdBook(c.red)}))});p.at(140,874,1,()=>{shadow4(p,c,0,2,84,14);props.table(p,180,104,T(c));p.at(-24,-104,.8,()=>props.mug(p,c.pink));props.steam(p,-24,-140,34);p.at(36,-102,.75,()=>props.donut(p,c.pink))});
  hero4(p,c,850,872);p.at(1530,890,1.35,()=>props.plant(p,c.pink,c.green,{seed:5,l:66,fl:c.cream}));
  for(const[x,l]of[[560,190],[600,96],[1070,120],[1108,210]])p.at(x,-6,1,()=>props.vine(p,l,c.green));for(const x of[230,430])p.at(x,-10,1,()=>props.pendant(p,30,c.pink,{tulip:1}));p.at(1330,-10,1.1,()=>props.pendant(p,30,c.a,{tulip:1}));
  if(c.glow)p.glow(830,290,560,430,'#fff3cf',c.glow);p.finish({vig:c.vig,vc:'#c58f62',paper:c.paper})}
const shadow4=(p,c,x,y,rx,ry)=>p.f(E(x,y,rx,ry),mix(c.floorD,p.st.shadeCol,.12),{sh:0,a:.42,edge:p.st.shade>.3?6:1.4,nl:1,nr:1});
function hero4(p,c,x,y){shadow4(p,c,x+30,y+2,230,28);p.at(x+168,y-12,1.12,()=>props.chair(p,c.wood,c.cush));p.at(x,y,1,()=>props.table(p,300,138,T(c),{cloth:c.pink,check:c.cream}));p.at(x-84,y-132,.72,()=>props.plant(p,c.a,c.green,{seed:8,l:38,n:7,fl:c.cream}));
  p.at(x+20,y-130,.62,()=>{p.f(P([-52,-74],[40,-84],[54,2],[-40,10]),c.cream,{sh:5});p.l('M-20 -38l50 -5M-16 -20l50 -5',mix(c.wood,c.cream,.2),4,{nl:1});p.f(heart(-2,-60,.7),c.red,{sh:0,nl:1})})}
function draw4(name,S=1){const c=TH4[name],p=new Painter(W,H,S,c.st);cafe(p,c);return p.cv}
function sheet4(name,S=1){const c=TH4[name],p=new Painter(1600,1420,S,c.st);const o={...p.st};Object.assign(p.st,{mott:.03,streak:0,wet:0,tooth:0});p.f(R(-20,-20,1640,1460,0),name==='pastel'?'#d5ece3':name==='crayon'?'#f9dfb2':name==='water'?'#fbe4bf':'#fdeed3',{sh:0,nl:1,nr:1});Object.assign(p.st,o);
  p.at(272,530,c.cakey?.89:.98,()=>props.front(p,c));p.at(736,520,1.32,()=>props.slice(p,c));
  const A=[['bear',{apron:c.pink,arms:'wave',eyes:'happy',open:1,mark:c.cream}],['bear',{fur:'honey',apron:c.cream,arms:'tray',mark:c.red,bow:c.red,held:cakeTray(c)}],['bear',{fur:'cream',apron:c.a,mark:c.cream,arms:'hold',held:holdMug(c.pink,{plain:1})}],['cat',{arms:'hold',held:holdMug(c.a)}],['fox',{top:c.must,arms:'book',held:holdBook(c.a)}],['bunny',{flop:1,top:c.pink,knit:1}],
   ['mouse',{bow:c.pink,arms:'hold',held:holdFork(c),eyes:'happy'}],['hedgehog',{arms:'book',held:holdBook(c.red)}],['squirrel',{top:c.red,arms:'hold',held:holdMug(c.cream)}],['owl',{scarf:c.must}],['badger',{top:c.red,knit:1,arms:'wave'}],['bunny',{bow:c.red,eyes:'happy',arms:'wave'}],['bear',{fur:'cocoa',hat:c.red,scarf:c.a,arms:'hold',held:holdMug(c.pink)}]];
  A.forEach(([k,q],i)=>{const x=i<6?1030+(i%3)*208:130+(i-6)*222,y=i<3?272:i<6?540:828;shadow4(p,c,x,y,78,12);p.at(x,y,.82,()=>animal(p,k,q))});
  const I=[[130,()=>props.machine(p,c.red,{m:c.cream})],[125,()=>props.dome(p)],[84,()=>{props.mug(p,c.cream);props.steam(p,0,-44,34)}],[76,()=>props.mug(p,c.a,{foam:1})],[76,()=>props.mug(p,c.pink,{drink:'#a9b86f',mark:c.cream})],[80,()=>props.kettle(p,c.a)],[90,()=>props.cake(p,c)],[86,()=>props.croissant(p)],[58,()=>props.donut(p,c.pink)],[44,()=>props.loaf(p)],[58,()=>props.cupcake(p,c)],[50,()=>p.at(0,0,1.2,()=>props.berry(p,c))],[40,()=>props.kiwi(p,20)],[40,()=>props.blueb(p,18)],[40,()=>props.jar(p,'#7a4529',{lid:c.a})],[110,()=>props.plant(p,c.a,c.green,{seed:3,fl:c.pink})]];
  let x=54;const tot=I.reduce((s,a)=>s+a[0],0),g=(1496-tot)/(I.length-1);for(const[w,f]of I){p.at(x+w/2,1040,1,f);x+=w+g}
  const J=[[320,()=>props.case(p,300,150,{wood:c.wood,in:c.woodL,a:c.pink})],[140,()=>props.chair(p,c.wood,c.cush)],[262,()=>props.table(p,240,130,T(c),{cloth:c.cream,check:c.pink})],[200,()=>props.table(p,190,130,T(c))],[230,()=>props.armchair(p,c.a)],[110,()=>props.floorLamp(p,170,c.must)],[100,()=>props.stoolred(p,c.red)],[100,()=>p.at(0,-50,1,()=>props.pic(p,86,100,F(c),'paw'))]];
  x=46;const t2=J.reduce((s,a)=>s+a[0],0),g2=(1510-t2)/(J.length-1);for(const[w,f]of J){p.at(x+w/2,1360,1,f);x+=w+g2}p.finish({vig:0,paper:c.paper});return p.cv}

// v5: the original light honey café (its colours, animals, food and layout) painted with the cake house brush.
TH.honey={...TH.blendlight,st:{...TH4.cake.st,det2:'#e0ab78'}};
for(const k of['cake','bun','dome','case'])props[k]=ORIG[k];
{const b=props.bun,c=props.cake,d=props.dome,e=props.case;
 props.cake=(p,o={})=>{c(p,o);p.d('M-24 -5H24',2,o.c||'#fbeed3');p.d('M-20 -36q18 -7 36 -4',2,o.ice||'#f2b9ae')};
 props.dome=(p,it)=>{d(p,it);p.l('M-55 -9V-44C-55 -91 55 -91 55 -44V-9','#fffaf0',2.8,{a:.85,nl:1})};
 props.case=(p,w,h,q)=>{e(p,w,h,q);p.d(R(-w/2+6,-h+6,w-12,h-12,12),2.4,q.wood)}}
const seat5=(p,c,x,y,kind,o={})=>{shadow4(p,c,x,y+6,92,17);p.at(x,y,o.cs||.92,()=>{p.f('M-46 -60l-8 62h15l9 -60ZM46 -60l8 62h-15l-9 -60Z',c.wood,{sh:4});p.f(C([[-62,-60],[-70,-140],[-42,-178],[0,-186],[42,-178],[70,-140],[62,-60]],true,.7),c.wood,{sh:9})});p.at(x,y-44,o.s||.95,()=>animal(p,kind,{bust:1,...o}))};
function hero5(p,c,x,y,o={}){ // the empty seat that belongs to the player
  shadow4(p,c,x+30,y+2,230,28);p.at(x+168,y-12,1.12,()=>props.chair(p,c.wood,c.cush,o));p.at(x,y,1,()=>props.table(p,300,138,T(c),o.t));
  p.at(x-66,y-132,.72,()=>props.plant(p,c.a,c.green,{seed:8,l:38,n:7,fl:c.pink}));p.at(x+30,y-130,.62,()=>{p.f(P([-52,-74],[40,-84],[54,2],[-40,10]),c.cream,{sh:5});p.l('M-20 -38l50 -5M-16 -20l50 -5',mix(c.wood,c.cream,.2),4);p.f(heart(-2,-60,.7),c.red,{sh:0,nl:1})})}
const V5={
 morning(p,c){const hz=596;wallFloor(p,c,-20,-20,1640,hz,920,{stripe:46,panel:140,tiles:c.tile2||mix(c.floor,c.cream,.75)});{let d='';for(let i=10;i<1600;i+=92)d+=R(i,hz-106,64,78,3);p.d(d,2.6,c.panel)}p.f(P([640,600],[1010,600],[1190,900],[640,900]),c.beam||'#fff6d8',{sh:0,a:.42,edge:12,nl:1,nr:1,tooth:0});
  win(p,c,610,96,440,390,{arch:1,cols:3,bar:.42,tree:.8,frame:c.frame||c.cream});p.d('M598 486V250C598 40 1062 40 1062 250V486',2.6,c.frame);p.f(R(570,486,520,20,8),c.woodL,{sh:5});p.d('M584 498H1076M130 175H510M130 287H510',2.2,c.woodL);
  for(const[x,s,f]of[[640,3,c.pink],[730,6,null],[930,4,c.cream],[1022,7,null]])p.at(x,488,.82,()=>props.plant(p,x%4?c.pink:c.a,c.green,{seed:s,l:48,fl:f}));
  shelf(p,c,120,166,400,(x,y)=>{row(p,c,158,y,5,50,.88,2);p.at(450,y,.8,()=>props.plant(p,c.must,c.green,{seed:4,l:40,n:8}))});shelf(p,c,120,278,400,(x,y)=>{jars(p,c,158,y,4,46);row(p,c,358,y,3,50,.88,4)});
  p.at(300,540,1.1,()=>animal(p,'bear',{fur:'cream',apron:c.pink,arms:'wave',mark:c.cream}));counter(p,c,70,470,540,152,{kind:'tile',col:c.a});p.d(R(82,508,516,108,6),3,c.a);p.d('M66 486H614',2.4,c.woodL);
  p.at(150,468,.95,()=>props.machine(p,c.pink,{m:c.cream}));p.at(420,468,.86,()=>props.dome(p));p.at(540,468,.95,()=>props.cake(p,{ice:c.pink}));
  p.at(1190,150,1,()=>props.pic(p,86,100,F(c),'flower'));p.at(1310,190,1,()=>props.pic(p,104,84,{...F(c),hot:c.pink},'cup'));p.at(1440,150,1,()=>props.pic(p,86,100,F(c),'heart'));p.at(1250,300,.9,()=>props.clock(p,F(c)));
  // window bench with cushions
  p.f(R(1130,470,440,150,26),c.a,{sh:14,x:[[stripes(1150,480,400,130,34),mix(c.a,c.cream,.35),1.2,.7]]});p.d(R(1140,480,420,130,20),3,c.a);p.at(1190,590,1,()=>props.cushion(p,c.pink,{heart:c.cream}));p.at(1520,590,1,()=>props.cushion(p,c.must,{check:c.cream}));p.f(R(1112,592,476,52,18),mix(c.a,c.cream,.25),{sh:8}).f(R(1130,640,440,40,6),c.wood,{sh:5});p.d('M1126 630H1574',2.6,c.a);p.d('M1140 668H1560',2.4,c.wood);
  p.at(1262,652,.96,()=>animal(p,'mouse',{arms:'hold',top:c.must,sleeve:c.must,held:holdFork(c),eyes:'happy'}));p.at(1450,652,.96,()=>animal(p,'bunny',{arms:'hold',bow:c.pink,held:holdMug(c.red,{mark:c.cream})}));p.at(1356,752,1,()=>{shadow4(p,c,0,4,120,18);props.table(p,270,122,T(c),{cloth:c.cream,check:c.pink});p.at(-46,-122,.7,()=>props.plant(p,c.pink,c.green,{seed:9,l:34,n:6,fl:c.must}));p.at(44,-120,.8,()=>props.bun(p))});
  p.at(706,700,.98,()=>{shadow4(p,c,0,4,92,16);animal(p,'bear',{fur:'honey',apron:c.cream,arms:'tray',eyes:'happy',mark:c.red,held:tray(c)})});
  seat5(p,c,300,846,'hedgehog',{arms:'book',held:holdBook(c.red),s:.9});p.at(140,874,1,()=>{shadow4(p,c,0,2,84,14);props.table(p,180,104,T(c));p.at(0,-104,.8,()=>props.mug(p,c.pink));props.steam(p,0,-140,34)});
  hero5(p,c,850,872,{t:{cloth:c.pink,check:c.cream}});p.at(1530,890,1.35,()=>props.plant(p,c.pink,c.green,{seed:5,l:66,fl:c.cream}));
  for(const[x,l]of[[560,190],[600,96],[1070,120],[1108,210]])p.at(x,-6,1,()=>props.vine(p,l,c.green));for(const x of[230,430])p.at(x,-10,1,()=>props.pendant(p,30,c.pink,{tulip:1}));p.at(1330,-10,1.1,()=>props.pendant(p,30,c.a,{tulip:1}));
  p.glow(830,290,560,430,'#fff3cf',.12);p.finish({vig:.04,vc:'#c58f62',paper:.03})}
};
function draw5(name,S=1){const c=TH[name],p=new Painter(W,H,S,c.st);V5.morning(p,c);return p.cv}
function sheet5(name,S=1){const c=TH[name],p=new Painter(1600,1180,S,c.st),ks={mott:p.st.mott,streak:p.st.streak,tooth:p.st.tooth};p.st.mott=.03;p.st.streak=0;p.st.tooth=0;p.f(R(-20,-20,1640,1220,0),name==='dusk'?mix(c.wall,c.cream,.35):mix(c.cream,c.woodL,.42),{sh:0,nl:1,nr:1});Object.assign(p.st,ks);
  const A=[['bear',{apron:c.cream,arms:'wave',eyes:'happy',open:1}],['bear',{fur:'honey',apron:c.a,arms:'tray',mark:c.cream,bow:c.red,held:tray(c)}],['bear',{fur:'cream',apron:c.pink,mark:c.cream,arms:'hold',held:holdMug(c.a,{plain:1})}],['bear',{fur:'cocoa',top:c.must,knit:1,eyes:'sleep'}],['cat',{arms:'hold',held:holdMug(c.a)}],['fox',{top:c.must,arms:'book',held:holdBook(c.a)}],['bunny',{flop:1,top:c.pink,knit:1}],
   ['mouse',{bow:c.pink,arms:'hold',held:holdFork(c),eyes:'happy'}],['hedgehog',{arms:'book',held:holdBook(c.red)}],['squirrel',{top:c.red,arms:'hold',held:holdMug(c.cream)}],['owl',{scarf:c.must}],['badger',{top:c.red,knit:1,arms:'wave'}],['bunny',{bow:c.red,eyes:'happy',arms:'wave'}],['bear',{fur:'honey',hat:c.red,scarf:c.a,arms:'hold',held:holdMug(c.pink)}]];
  A.forEach(([k,o],i)=>{const x=126+(i%7)*222,y=306+(i/7|0)*290;shadow4(p,c,x,y,78,12);p.at(x,y,.86,()=>animal(p,k,o))});
  const I=[[150,()=>props.machine(p,c.red,{m:c.cream})],[150,()=>props.dome(p)],[90,()=>{props.mug(p,c.cream);props.steam(p,0,-44,34)}],[80,()=>props.mug(p,c.a,{foam:1})],[80,()=>props.mug(p,c.pink,{drink:'#a9b86f',mark:c.cream})],[80,()=>props.kettle(p,c.a)],[90,()=>props.honey(p)],[90,()=>props.cake(p)],[80,()=>props.cake(p,{ice:c.must,c:c.woodL})],[70,()=>props.bun(p)],[60,()=>props.jar(p,'#7a4529',{lid:c.a})],[60,()=>props.jar(p,c.pink,{lid:c.red})],[110,()=>props.plant(p,c.a,c.green,{seed:3,fl:c.pink})],[110,()=>props.plant(p,c.red,c.green,{seed:7})]];
  let x=54;const tot=I.reduce((s,a)=>s+a[0],0),g=(1500-tot)/(I.length-1);for(const[w,f]of I){p.at(x+w/2,790,1,f);x+=w+g}
  const J=[[320,()=>props.case(p,300,140,{wood:c.wood,in:c.woodL,a:c.pink})],[150,()=>props.chair(p,c.wood,c.cush)],[262,()=>props.table(p,240,130,T(c),{cloth:c.cream,check:c.pink})],[210,()=>props.table(p,190,130,T(c))],[230,()=>props.armchair(p,c.a)],[110,()=>props.floorLamp(p,190,c.must)],[110,()=>props.board(p,c.wood)],[90,()=>p.at(0,-50,1,()=>props.pic(p,86,100,F(c),'paw'))]];
  x=50;const t2=J.reduce((s,a)=>s+a[0],0),g2=(1500-t2)/(J.length-1);for(const[w,f]of J){p.at(x+w/2,1100,1,f);x+=w+g2}p.finish({vig:0,paper:.03});return p.cv}
// v17: 45% less grain and crayon texture, everywhere
{const s=TH.honey.st;window.ST0={...s};for(const[k,d]of[['tooth',0],['mott',.13],['streak',.05],['amp',.75],['shn',.75]])s[k]=(s[k]??d)*(window.GRAIN??.55)}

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

// v14: drinks, desserts, coffee tools and potted flowers, redrawn from the references. Origin = bottom middle.
const OLD_PROPS={...props};
const GL='#fdf3de',WH='#fffaf0',CRS='#e8d8b8',DKB='#5b3222',SIL='#c3bdb4',SILD='#97908a',BIS='#c98d4b';
const TEACUP='#bdd2d8';
const wob=(pts,k=.6)=>C(pts,true,k);
// ---- small parts
const swirlTop=(p,w,h,c=WH)=>{p.f(C([[-w,0],[-w*1.02,-h*.26],[-w*.66,-h*.42],[-w*.62,-h*.66],[-w*.22,-h*.78],[w*.04,-h*1.08],[w*.3,-h*.76],[w*.64,-h*.62],[w*.66,-h*.4],[w*1.02,-h*.24],[w,0],[0,h*.08]],true,.95),c,{sh:0});
  p.l(`M${-w*.5} ${-h*.2}Q${w*.1} ${-h*.02} ${w*.6} ${-h*.24}M${-w*.26} ${-h*.54}Q${w*.08} ${-h*.4} ${w*.34} ${-h*.56}`,CRS,Math.max(2.6,w*.1),{nl:1})};
const cherry=(p,x,y,r=9,lean=5)=>{p.l(`M${x} ${y-r*.6}Q${x} ${y-r*2} ${x+lean} ${y-r*2.6}`,DKB,Math.max(2.8,r*.34));p.f(E(x,y,r,r*.94),'#d6432f',{sh:0})};
const berryCut=(p,r=9)=>{p.f(C([[0,-r*1.1],[r*.85,-r*.35],[r*.6,r*.6],[0,r],[-r*.6,r*.6],[-r*.85,-r*.35]],true,.8),'#e0604c',{sh:0})};
const berryW=(p,r=11)=>strawb(p,r);
const kiwiCut=(p,r=9)=>{p.f(E(0,0,r),'#7f973a',{sh:0});p.f(E(0,0,r*.76),'#b5c765',{sh:0});p.f(E(0,0,r*.32),'#f1edc6',{sh:0});let d='';for(let i=0;i<6;i++)d+=E(Math.cos(i*1.047)*r*.54,Math.sin(i*1.047)*r*.54,r*.1);p.f(d,'#4b3a2c',{sh:0,edge:.4,tooth:0})};
const orangeCut=(p,r=10)=>{p.f(`M${-r} 0A${r} ${r} 0 0 1 ${r} 0Q0 ${r*.35} ${-r} 0Z`,'#e98f36',{sh:0});p.f(`M${-r*.74} -1A${r*.74} ${r*.74} 0 0 1 ${r*.74} -1Z`,'#f5b85e',{sh:0})};
const biscuit=(p,r=15)=>{p.f(E(0,0,r),BIS,{sh:0});p.f(E(-r*.35,-r*.3,1.9)+E(r*.35,-r*.2,1.9)+E(0,r*.35,1.9),'#8b5327',{sh:0,edge:.5,tooth:0})};
const wafer=(p,h=46)=>{p.f(R(-6,-h,12,h,5),BIS,{sh:0});let d='';for(let y=6;y<h;y+=11)d+=`M-5 ${-y}l10 -6`;p.l(d,'#8b5327',2.6)};
const spoonUp=(p,h=66)=>{p.l(`M0 0V${-h}`,SILD,6);p.l(`M0 ${-h}v-9`,SILD,10)};
const spoonFlat=(p,w=60)=>{p.l(`M${-w/2} 0H${w*.24}`,SIL,5.4);p.f(E(w*.36,0,w*.17,w*.1),SIL,{sh:3,x:[[E(w*.36,1,w*.1,w*.05),SILD,1.4]]})};
const cube=(p,x,y,s,col,rot=0)=>p.at(x,y,1,()=>p.f(R(-s*.85,-s*.85,s*1.7,s*1.7,3.5),mix(col,'#fff6e6',.42),{sh:0,a:.75}),rot);
const scoop=(p,r,c)=>{p.f(C([[-r*1.08,0],[-r,-r*.5],[-r*.6,-r*.98],[0,-r*1.12],[r*.6,-r*.98],[r,-r*.5],[r*1.08,0],[r*.6,r*.18],[r*.2,r*.02],[-r*.25,r*.2],[-r*.65,r*.06]],true,.9),c,{sh:0})};
const mintLeaf=(p,s=1)=>{for(const a of[-38,34])p.at(0,0,s,()=>p.f('M0 0C-9 -7 -8 -18 0 -24C8 -18 9 -7 0 0Z',HC.green,{sh:0}),a)};
// ---- glass
const prof=pts=>y=>{if(y<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(y<=pts[i][0]){const[a,b]=pts[i-1],[c,d]=pts[i],t=(y-a)/(c-a);return b+(d-b)*t}return pts[pts.length-1][1]};
const band=(w,a,b,i=5,wave=0,wb=0,top=3)=>{let l=[],r=[];for(let y=a;y<=b+.1;y+=(b-a)/8){l.push([-Math.max(3,w(y)-i),y]);r.push([Math.max(3,w(y)-i),y])}const q=(A,B,k,wv)=>wv?`C${f1(A[0]+(B[0]-A[0])*.33)} ${f1(A[1]+wv)} ${f1(A[0]+(B[0]-A[0])*.66)} ${f1(B[1]-wv)} ${f1(B[0])} ${f1(B[1])}`:`Q0 ${f1(A[1]+k)} ${f1(B[0])} ${f1(B[1])}`;
  return`M${f1(l[0][0])} ${f1(l[0][1])}`+q(l[0],r[0],top,wave)+r.map(z=>`L${f1(z[0])} ${f1(z[1])}`).join('')+q(r[8],l[8],top+1,-wb)+l.reverse().map(z=>`L${f1(z[0])} ${f1(z[1])}`).join('')+'Z'};
// pts: [y, half width] from rim down to the bottom of the bowl. foot: [half width, stem height]
function glass(p,pts,foot,inside,o={}){const w=prof(pts),[y0,w0]=pts[0],[y1]=pts[pts.length-1],ry=o.ry??w0*.17,lw=o.lw||6;
  if(foot){const[f,s]=foot;p.f(E(0,-9,f,8.5),GL,{sh:0,a:.32});p.l(E(0,-9,f,8.5),GLINE,lw);p.l(`M-6 ${-s}V-15M6 ${-s}V-15`,GLINE,lw*.9)}
  p.f(E(0,y0,w0,ry)+band(w,y0,y1,0),GL,{sh:0,a:.42});p.l(`M${-w0} ${y0}A${w0} ${ry} 0 0 1 ${w0} ${y0}`,GLINE,lw);if(o.behind)o.behind();inside(w);
  const L=pts.map(([y,x])=>[-x,y]),D=C([...L,[0,y1+(o.bot??3)],...pts.map(([y,x])=>[x,y]).reverse()],false,.62);p.l(D,GLINE,lw);p.l(`M${-w0} ${y0}A${w0} ${ry} 0 0 0 ${w0} ${y0}`,GLINE,lw);
  if(o.over)o.over();}
const liquid=(p,w,a,b,col,o={})=>p.f(band(w,a,b,5,o.wave,o.wb),col,{sh:0,x:o.x});
const plate=(p,w,h,col,ring,o={})=>{p.f(E(0,-h,w,h),col,{sh:5});p.f(E(0,-h-1,w*.8,h*.76),mix(col,'#ffffff',.42),{sh:0});if(ring)p.l(E(0,-h,w*.92,h*.9),ring,o.lw||3)};
const TALL=[[-168,36],[-120,34],[-70,29],[-48,22],[-38,10]],TULIP=[[-140,37],[-120,34],[-92,33],[-66,34],[-48,26],[-36,10]],COUPE=[[-92,42],[-60,42],[-44,40],[-38,30]],TUMB=[[-128,35],[-60,32],[-14,29],[-5,22]];
Object.assign(props,{
 // ---- drinks
 coffeeCup(p,c={}){const k=c.cup||HC.cream,g=c.ring||HC.green;p.f(E(0,-11,60,14),mix(k,HC.woodL,.35),{sh:4});p.l(E(0,-12,47,9.5),g,2.8);p.l('M28 -56q26 -6 24 12q-3 17 -28 14',mix(k,HC.woodL,.25),8);p.f('M-34 -70C-36 -44 -30 -26 -20 -15Q0 -8 20 -15C30 -26 36 -44 34 -70Z',k,{sh:9});p.l('M-34 -61Q0 -51 34 -61',g,3);p.f(E(0,-70,34,9.5),k,{sh:0});p.l(E(0,-70,33,8.8),mix(k,HC.wood,.16),2);p.f(E(0,-68.6,27,6.6),c.drink||'#5f3322',{sh:0,x:[[E(-7,-70,11,2.4),'#8a553a',1.4]]});if(c.art)p.f(heart(0,-68,.62),WH,{sh:0,tooth:0});p.at(-14,-7,1,()=>spoonFlat(p,64),12)},
 teaCup(p,c={}){const k=c.cup||TEACUP;p.f(E(0,-7,50,8),k,{sh:0});p.l('M-36 -5Q0 3 36 -5',CRS,2);p.l('M26 -48q22 -3 19 12q-3 13 -23 11',k,6.5);p.f('M-31 -60C-31 -34 -26 -20 -16 -12H16C26 -20 31 -34 31 -60Z',k,{sh:0});p.f(E(0,-60,31,7.5),mix(k,HC.wood,.1),{sh:0});p.f(E(0,-59,25,5),c.drink||'#b4672f',{sh:0});const m=c.mark||HC.pink;for(let i=0;i<5;i++)p.f(E(Math.cos(i*1.257-1.57)*5.4,-35+Math.sin(i*1.257-1.57)*5.4,4),m,{sh:0});p.f(E(0,-35,2.8),HC.must,{sh:0});p.f('M9 -28q9 -8 13 -2q-5 7 -13 2ZM-9 -28q-9 -8 -13 -2q5 7 13 2Z',HC.green,{sh:0})},
 latteMug(p,c={}){const k=c.cup||HC.a;p.l('M27 -66q28 -4 24 20q-4 22 -27 18',k,8);p.f('M-31 -84Q-31 -40 -26 -10Q-24 0 -14 0H14Q24 0 26 -10Q31 -40 31 -84Z',k,{sh:0});p.f(heart(0,-40,1.05),c.mark||HC.cream,{sh:0});p.f(E(0,-84,31,8),mix(k,WH,.35),{sh:0});p.f(E(0,-83,26,6),'#c98f5a',{sh:0,x:[[E(0,-83,15,3.6),'#f7e4c6',1.4]]})},
 creamSoda(p,c={}){const k=c.c||'#79a85a';glass(p,TULIP,[34,40],w=>{liquid(p,w,-128,-39,k,{x:[[E(-14,-112,2.4)+E(10,-60,2.6)+E(-8,-52,2)+E(17,-108,2)+E(2,-92,2.2),mix(k,WH,.5),1]]});p.f(band(w,-138,-122,4),mix(k,WH,.78),{sh:0});cube(p,-14,-84,11,k,10);cube(p,14,-92,10,k,-14);cube(p,2,-64,9,k,28)},{over:()=>{p.at(-2,-138,1,()=>scoop(p,30,'#fbeec4'));cherry(p,4,-176,9,9);cherry(p,17,-170,9,-2)}})},
 iceCoffee(p,c={}){const k=c.c||'#74432b';glass(p,TUMB,null,w=>{liquid(p,w,-108,-8,k,{x:[[band(w,-108,-92,5),mix(k,'#3b2018',.45),4]]});cube(p,-13,-74,10.5,k,12);cube(p,15,-56,10.5,k,-14);cube(p,-7,-32,10,k,26);p.l('M10 -108L1 -36',mix('#e98d35',k,.45),7)},{over:()=>p.l('M10 -110L19 -168L2 -190','#eb9a4a',7.5)})},
 chocoFloat(p,c={}){const k=c.c||'#7a432b';glass(p,TALL,[33,42],w=>{liquid(p,w,-156,-41,k,{x:[[`M${-w(-90)+10} -90Q-20 -60 -6 -52`,'#4f2718',2,.9,8]]})},{behind:()=>p.at(-18,-160,1,()=>wafer(p,58),-17),over:()=>{p.at(0,-160,1,()=>swirlTop(p,33,46));cherry(p,16,-192,9.5,6)}})},
 blueSoda(p,c={}){const k=c.c||'#86bcd2';glass(p,TALL,[33,42],w=>{liquid(p,w,-152,-41,k,{x:[[E(-14,-136,3.4)+E(8,-124,4.6)+E(-6,-108,3)+E(15,-98,3.2)+E(-12,-84,4.4)+E(5,-72,3)+E(-3,-56,4)+E(18,-142,2.6)+E(9,-50,2.4),mix(k,WH,.72),1]]})},{behind:()=>p.at(-19,-150,1,()=>spoonUp(p,62),-14),over:()=>{p.at(26,-172,1.45,()=>orangeCut(p,10),62);p.at(0,-160,1,()=>swirlTop(p,32,44));cherry(p,6,-190,9,6)}})},
 icedMatcha(p,c={}){glass(p,TUMB,null,w=>{liquid(p,w,-64,-8,'#fbf0d8',{sh:0});liquid(p,w,-110,-56,'#93a84c',{wb:9,sh:0,x:[[band(w,-66,-52,5,0,9),mix('#93a84c',WH,.45),5,.8]]});cube(p,-12,-92,10,'#93a84c',10);cube(p,13,-82,10,'#93a84c',-16)},{over:()=>{p.at(0,-124,1,()=>swirlTop(p,29,34));p.at(12,-150,1,()=>mintLeaf(p,.8),10)}})},
 // ---- desserts
 pudding(p){p.f(E(0,-9,38,9),SIL,{sh:4});p.l('M14 -6q12 -1 17 -5',WH,2.4);p.f(C([[-7,-44],[-11,-32],[-6,-24],[-10,-12],[10,-12],[6,-24],[11,-32],[7,-44]],true,.8),SIL,{sh:4});p.f(E(0,-72,52,13),SILD,{sh:0});p.f(C([[-33,-70],[-28,-92],[-24,-110],[0,-114],[24,-110],[28,-92],[33,-70],[0,-62]],true,.5),'#f2c57e',{sh:6});p.f(C([[-26,-104],[-24,-113],[0,-117],[24,-113],[27,-103],[20,-94],[12,-101],[2,-92],[-8,-100],[-18,-92]],true,.8),'#b8662c',{sh:0});p.f(`M-52 -72Q0 -52 52 -72C50 -48 26 -38 0 -38C-26 -38 -50 -48 -52 -72Z`,SIL,{sh:7});p.l('M-38 -56q10 9 24 11',WH,3,{a:.8});p.at(0,-111,1,()=>swirlTop(p,18,22));cherry(p,3,-138,8,5)},
 parfait(p){glass(p,COUPE,[38,42],w=>{const m='#8a9a3f';liquid(p,w,-88,-40,m,{x:[[E(-22,-78,2)+E(4,-80,2)+E(24,-74,2)+E(-10,-46,2)+E(14,-48,2),mix(m,'#4c5b2c',.6),1]]});p.f(band(w,-72,-50,5,8,-6),'#fbf0d8',{sh:0});p.f(band(w,-67,-51,5,8,-6),'#84503a',{sh:0,x:[[E(-20,-58,2.2)+E(0,-60,2.2)+E(20,-62,2.2),'#5a3122',1]]})},{behind:()=>p.at(-22,-116,1.25,()=>biscuit(p,15)),over:()=>p.at(2,-88,1,()=>swirlTop(p,38,48))})},
 coffeeJelly(p){glass(p,COUPE,[38,42],w=>{liquid(p,w,-80,-40,'#5a2f22',{x:[[`M-28 -64q4 12 14 14`,'#8a553a',1.6,.9,4]]})},{behind:()=>p.at(28,-90,1,()=>spoonUp(p,56),24),over:()=>{p.at(0,-86,1,()=>swirlTop(p,38,46));p.at(-2,-126,1,()=>mintLeaf(p,.8),-6)}})},
 fruitParfait(p){glass(p,TULIP,[34,40],w=>{liquid(p,w,-72,-39,'#7b4a30',{sh:0});liquid(p,w,-92,-70,'#e2b169',{sh:0,wave:5});liquid(p,w,-108,-88,WH,{sh:0});liquid(p,w,-128,-104,'#a5b455',{sh:0,wave:5});p.f(E(-16,-60,3)+E(6,-54,3)+E(18,-64,3),'#c98d4b',{sh:0})},{behind:()=>{p.at(-22,-150,1,()=>scoop(p,18,'#8a553a'));p.at(24,-150,1,()=>scoop(p,18,'#f7dfa6'));p.at(27,-166,1,()=>wafer(p,42),22)},over:()=>{p.at(0,-140,1,()=>swirlTop(p,24,40));p.at(-26,-142,1,()=>berryCut(p,12),-24);p.at(-5,-139,1,()=>kiwiCut(p,11));p.at(19,-138,1.1,()=>orangeCut(p,12),14);cherry(p,3,-184,9,6)}})},
 matchaJelly(p){const m='#8a9a3f';glass(p,[[-62,44],[-46,42],[-34,30],[-28,12]],[36,32],w=>{p.f(C([[-34,-46],[-31,-74],[-25,-96],[0,-102],[25,-96],[31,-74],[34,-46],[0,-36]],true,.5),m,{sh:7});p.l('M-20 -92q-6 22 -6 46M-7 -96q-2 24 -2 54M7 -96q2 24 2 54M20 -92q6 22 6 46',mix(m,'#4c5b2c',.5),4);p.l('M-14 -92q-5 20 -5 34',mix(m,WH,.5),3)},{over:()=>{p.at(0,-99,1,()=>swirlTop(p,14,14));cherry(p,1,-118,8.5,6)}})},
 shortcake(p,o={}){const ic=o.ice||WH,sp='#f5cf86';if(!o.bare)plate(p,64,15,o.plate||mix(HC.a,HC.cream,.55),WH);p.at(-2,-13,1,()=>{p.f(P([32,-48],[52,-66],[52,-14],[32,2]),mix(ic,HC.woodL,.5),{sh:0});p.f(P([-48,-58],[32,-50],[32,2],[-48,-10]),ic,{sh:4});p.f(P([-48,-49],[32,-40],[32,-26],[-48,-36])+P([-48,-25],[32,-15],[32,-2],[-48,-13]),sp,{sh:0});p.at(-34,-27,1,()=>berryCut(p,7));p.at(-15,-25,1,()=>o.plain?berryCut(p,7):kiwiCut(p,6.4));p.at(4,-22,1,()=>berryCut(p,7));p.at(21,-20,1,()=>o.plain?berryCut(p,7):p.f(E(0,0,6.4),'#ee9f42',{sh:0}));p.f(P([-49,-60],[33,-51],[53,-67],[34,-74],[4,-73]),mix(ic,WH,.35),{sh:0});p.f('M-49 -61L33 -52L33 -43Q27 -39 22 -45Q16 -40 10 -47Q3 -42 -3 -49Q-10 -44 -16 -50Q-23 -46 -29 -52Q-36 -48 -41 -53Q-46 -50 -49 -54Z',mix(ic,WH,.12),{sh:0});p.l('M-46 -60L33 -51L52 -66',mix(ic,HC.woodL,.55),2);p.at(36,-61,1,()=>swirlTop(p,14,20));p.at(6,-72,1.15,()=>berryW(p,11),-6);p.at(-16,-66,1,()=>berryW(p,10),-16)})},
 fruitSando(p){p.f(E(0,-15,76,17),HC.wood,{sh:4});p.f(E(0,-18,69,13.5),mix(HC.wood,HC.woodL,.22),{sh:0});const one=F=>{p.f(P([10,-102],[52,-12],[-8,-6]),'#eec38a',{sh:5});p.f(P([-12,-102],[12,-104],[-6,-5],[-40,-10]),'#f3d3a0',{sh:0});p.f(P([-6,-102],[6,-103],[-12,-6],[-34,-9]),WH,{sh:0});F.forEach((f,i)=>p.at(-1-i*7.2,-86+i*23,1,f,12))};
   p.at(-30,-8,1,()=>one([()=>p.at(0,4,1,()=>orangeCut(p,9)),()=>kiwiCut(p,9),()=>p.at(0,4,1,()=>orangeCut(p,10)),()=>kiwiCut(p,10)]));p.at(26,-2,.92,()=>one([0,0,0,0].map(()=>()=>berryCut(p,9.5))))},
 creamBun(p){p.f(E(0,-7,62,8),WH,{sh:4});p.f(C([[-42,-22],[-36,-40],[0,-47],[36,-40],[42,-22],[34,-8],[0,-5],[-34,-8]],true,.9),'#df9f58',{sh:9});p.f(marks(5,-30,-40,50,16,9,12,4),'#fbe6c0',{sh:0,a:.8});p.f(C([[-23,-36],[-24,-50],[-12,-58],[-15,-70],[-2,-80],[-4,-92],[8,-102],[12,-88],[8,-78],[17,-66],[14,-56],[24,-48],[21,-34],[10,-38],[6,-26],[-3,-24],[-7,-37]],true,.9),'#fff3d6',{sh:6});p.l('M-15 -50q14 8 29 -4M-7 -70q9 5 17 -3',CRS,2.8);cherry(p,31,-48,9,8)},
 toast(p){p.f(E(0,-20,64,20),WH,{sh:4});p.l(E(0,-20,56,16),mix(HC.a,HC.cream,.4),2.6);p.f(P([-40,-20],[2,-38],[44,-22],[2,-3]),'#b9743a',{sh:0});p.f(wob([[-40,-26],[2,-45],[44,-28],[2,-9]],.14),'#f0c581',{sh:0,x:[[wob([[-31,-26],[2,-40],[35,-28],[2,-14]],.14),'#f9dda6',4],['M-19 -36L23 -18M-18 -17L23 -37','#d99a55',1.2,.8,2.6]]});p.f(C([[-14,-29],[2,-37],[18,-29],[14,-21],[4,-19],[-8,-20]],true,.9),'#fbe38e',{sh:0});p.f(P([-7,-33],[3,-38],[12,-33],[2,-28]),'#fff3bd',{sh:0});p.f(P([-7,-33],[2,-28],[2,-22],[-7,-27])+P([2,-28],[12,-33],[12,-27],[2,-22]),'#f4d56f',{sh:0})},
 omurice(p){plate(p,82,27,WH,HC.green,{lw:4});p.at(-46,-30,1,()=>{for(const[x,y,a]of[[-8,-2,-70],[-4,-12,-42],[6,-16,-14],[0,6,-104]])p.at(x,y,1,()=>{p.f('M0 6C-13 0 -12 -18 0 -27C12 -18 13 0 0 6Z',HC.green,{sh:3});p.l('M0 3V-18',mix(HC.green,WH,.45),1.8)},a)});p.f(C([[-38,-24],[-22,-48],[14,-58],[48,-46],[58,-28],[36,-14],[-8,-10]],true,.9),'#f3c65b',{sh:8});p.f(C([[2,-24],[6,-42],[22,-52],[40,-46],[46,-32],[60,-22],[40,-15],[22,-19],[10,-13]],true,.9),HC.red,{sh:4});for(const[x,y,k]of[[-14,-58,HC.red],[2,-64,'#ee9f42']]){p.f(E(x,y,8.5,9),k,{sh:3});p.f(P([x-5,y-8],[x,y-13],[x+5,y-8],[x,y-6]),HC.green,{sh:0})}},
 pasta(p){plate(p,82,27,WH,HC.must,{lw:4});p.f(C([[-56,-26],[-40,-46],[-8,-50],[8,-30],[-6,-12],[-40,-12]],true,.9),'#f3cf83',{sh:5});p.l('M-50 -28q16 -18 36 -10M-46 -20q18 -20 42 -8M-34 -40q18 -8 32 4M-38 -14q14 -12 34 -4M-30 -30q12 -6 18 3q-4 9 -14 5','#d9a24d',2.4);p.f(C([[-14,-24],[-4,-48],[22,-56],[52,-44],[60,-26],[40,-12],[8,-9]],true,.9),mix(HC.red,'#d9602f',.35),{sh:6,x:[[E(6,-34,4)+E(24,-44,4)+E(40,-32,4)+E(20,-22,4)+E(48,-24,3),'#8f3524',2]]});p.at(-22,-46,1.05,()=>p.f(E(0,0,10,8),HC.red,{sh:0,x:[[E(0,0,7,5),'#f29b7c',1]]}));p.at(8,-36,1,()=>mintLeaf(p,.72),40);p.at(-2,-22,1,()=>mintLeaf(p,.6),-60)},
 curry(p){plate(p,82,27,mix(HC.woodL,HC.wood,.25),HC.wood);p.f(C([[-2,-50],[30,-54],[62,-34],[54,-14],[16,-7],[-14,-12]],true,.9),'#96572c',{sh:5});p.f(C([[-62,-30],[-46,-50],[-12,-58],[12,-46],[4,-34],[8,-20],[-14,-10],[-46,-12]],true,.9),WH,{sh:6});p.l('M-46 -34l4 -3M-32 -44l5 1M-30 -24l5 -2M-14 -46l3 4M-12 -28l5 1M-20 -16l4 -2M-46 -22l4 2',CRS,2.4);for(const[x,y,r]of[[30,-40,8],[46,-24,8],[22,-20,8]])p.f(E(x,y,r,r*.85),'#6d3a22',{sh:2});p.f(R(12,-38,12,9,4)+R(32,-19,12,9,4),'#ee9f42',{sh:0});p.f(E(44,-42,3)+E(36,-30,3)+E(20,-46,3)+E(14,-16,3)+E(56,-32,3),HC.green,{sh:0})},
 cookies(p){plate(p,54,13,mix(HC.pink,HC.cream,.4),WH);p.at(-20,-20,[1,.62],()=>biscuit(p,20));p.at(20,-20,[1,.62],()=>biscuit(p,20));p.at(0,-33,[1,.7],()=>{p.f(E(0,0,20),'#f0c581',{sh:4});p.f(heart(0,4,1),HC.red,{sh:0})})},
 // ---- coffee tools
 grinder(p){const w=HC.wood;p.f(R(-38,-10,76,10,3),w,{sh:3});p.f(R(-33,-62,66,53,3),mix(w,HC.woodL,.28),{sh:7,x:[[marks(3,-32,-60,50,50,7,34,3),w,1.4,.5]]});p.f(R(-23,-44,46,25,4),mix(w,HC.woodL,.5),{sh:3});p.f(E(0,-31,4.6),DKB,{sh:0});p.f(R(-38,-70,76,10,3),w,{sh:3});p.f('M-31 -98Q-28 -72 -16 -70H16Q28 -72 31 -98Z','#675850',{sh:7});p.f(E(0,-98,32,6),'#83736a',{sh:0});p.f(E(-12,-100,6,4)+E(0,-102,6,4)+E(12,-100,6,4)+E(-5,-97,6,4)+E(7,-97,6,4),DKB,{sh:0});p.l('M0 -102V-126H44','#675850',6);p.f(E(0,-127,6),'#83736a',{sh:0});p.l('M44 -126v-10','#675850',5);p.f(R(36,-152,16,18,7),HC.red,{sh:3})},
 pourOver(p){p.f(R(-60,-9,120,9,4),mix(HC.wood,HC.woodL,.3),{sh:3});p.l('M-46 -10V-160','#675850',6);p.f(E(-46,-161,5),'#83736a',{sh:0});p.l('M-54 -118H36','#675850',6);p.f('M-24 -148H44L16 -92H4Z',HC.woodL,{sh:6});p.l('M-6 -142L6 -100M10 -142V-100M27 -142L14 -100',mix(HC.woodL,HC.wood,.3),2.2);p.f(E(10,-148,34,6),mix(HC.woodL,WH,.5),{sh:0,x:[[E(10,-146,25,4),'#74432b',1.4]]});p.l('M10 -90V-46','#74432b',3);const D='M-10 -78H30L27 -64Q42 -46 40 -24Q38 -10 26 -10H-6Q-18 -10 -20 -24Q-22 -46 -7 -64Z';p.f(D,GL,{sh:0,a:.5});p.f('M-17 -42H37Q38 -34 37 -26Q35 -14 26 -14H-6Q-15 -14 -17 -26Q-18 -34 -17 -42Z','#74432b',{sh:4});p.l(D,GL,5);p.l('M37 -60q22 2 18 20q-4 14 -16 14',GL,6);p.l('M-9 -34v10',WH,3.4,{a:.7})},
 gooseneck(p,c){const k=c||HC.red;p.l('M30 -68q34 -10 32 20q-2 24 -32 28',mix(k,DKB,.35),8);p.l('M-28 -22q-20 -4 -22 -28q-2 -22 -24 -30',k,9);p.f('M-26 -78Q-30 -40 -42 -8Q-42 0 -34 0H34Q42 0 42 -8Q30 -40 26 -78Z',k,{sh:10});p.f(C([[-28,-78],[-20,-92],[0,-96],[20,-92],[28,-78],[0,-74]],true,.8),mix(k,WH,.12),{sh:4});p.l('M-28 -77Q0 -70 28 -77',mix(k,DKB,.4),3);p.f(E(0,-100,6.5),HC.wood,{sh:2});p.l('M-24 -58q-3 22 -9 36',mix(k,WH,.6),3.6)},
 teaKettle(p,c){const k=c||HC.green,d=mix(k,DKB,.32);p.l('M-34 -70C-36 -140 36 -140 34 -70',d,6);p.f(R(-41,-86,14,24,5)+R(27,-86,14,24,5),BIS,{sh:2});p.l('M-41 -78h14M-41 -70h14M27 -78h14M27 -70h14','#8b5327',2);p.f('M-36 -34Q-58 -40 -58 -66L-68 -72L-48 -76Q-42 -58 -28 -56Z',k,{sh:4});p.f(C([[-46,-24],[-42,-52],[0,-66],[42,-52],[46,-24],[34,-4],[0,0],[-34,-4]],true,.8),k,{sh:10});p.f(C([[-24,-58],[-16,-68],[0,-71],[16,-68],[24,-58],[0,-54]],true,.8),mix(k,WH,.18),{sh:3});p.f(E(0,-74,6,5),d,{sh:0});for(const[x,y]of[[-18,-34],[8,-40],[26,-24],[-4,-18],[-30,-18]])p.f(E(x-3,y,3)+E(x+3,y,3)+E(x,y-3.6,3)+E(x,y+3.2,3),mix(k,WH,.42),{sh:0})},
 sugarJar(p){p.f(R(-25,-54,50,54,13),GL,{sh:0,a:.5});for(const[x,y,a]of[[-12,-12,4],[5,-11,-8],[-4,-25,14],[12,-24,-4],[-13,-33,-12],[6,-37,20]])p.at(x,y,1,()=>p.f(R(-7,-7,14,14,3),WH,{sh:3}),a);p.l(R(-25,-54,50,54,13),GL,4.6);p.l('M22 -62L38 -86',SILD,5);p.f(R(-22,-64,44,12,5),SIL,{sh:3});p.l('M-13 -64V-82Q0 -96 13 -82V-64',SILD,4.4);p.f(E(0,-92,4.6),SILD,{sh:0})},
 milkJug(p,c){const k=c||SIL;p.l('M20 -56q24 -4 20 20q-3 16 -18 18',mix(k,DKB,.22),7);p.f('M-22 -70L-34 -74L-24 -58Q-20 -40 -30 -10Q-31 0 -22 0H22Q31 0 30 -10Q20 -40 23 -70Z',k,{sh:9});p.f(E(1,-70,22,5.5),mix(k,DKB,.2),{sh:0,x:[[E(1,-69,17,3.6),WH,1]]});p.l('M-14 -50q0 20 -6 36',WH,3.4,{a:.8})},
 orderPad(p){p.f(R(-34,-104,68,104,7),HC.wood,{sh:4});p.f(R(-27,-94,54,87,2),WH,{sh:0});p.f(R(-15,-110,30,14,5),'#675850',{sh:2});const L='#c9a27a';p.l('M-20 -62H20M-20 -48H20M-20 -34H20M8 -74V-24',L,2);p.l('M-18 -80h22',HC.wood,4);p.f(heart(16,-80,.42),HC.red,{sh:0});p.l('M-18 -68h16M-18 -55h12M-18 -41h18',HC.wood,2.6);p.l('M12 -69l3 4l6 -8M12 -42l3 4l6 -8',HC.red,2.6);p.l('M-2 -16h20',HC.wood,3)},
 woodLamp(p,len=40){p.l(`M0 0V${len}`,'#5a4b44',6);p.at(0,len,1,()=>{p.glow(0,62,70,52,'#ffd98a',.0);p.f(E(0,58,17,15),'#ffd979',{sh:0});p.l('M-30 64l-8 6M-18 78l-5 9M0 82v10M18 78l5 9M30 64l8 6','#ffd979',4);p.f(R(-9,-4,18,12,4),HC.wood,{sh:2});p.f(C([[-16,6],[16,6],[40,22],[40,54],[-40,54],[-40,22]],true,.18),mix(HC.wood,HC.must,.45),{sh:8});p.l('M-20 26V50M0 22V50M20 26V50',HC.wood,3)})}
});
// ---- pots and flowers
const pot=(p,w,h,col,o={})=>{const b=w*(o.t??.8),r=o.r??7;p.f(`M${-w} ${-h}L${-b} ${-r}Q${-b+1} 0 ${-b+r} 0H${b-r}Q${b-1} 0 ${b} ${-r}L${w} ${-h}Z`,col,{sh:8});if(o.ribs)p.l([.24,.44,.64,.84].map(t=>`M${-(w+(b-w)*t)+4} ${-h*(1-t)}Q0 ${-h*(1-t)+7} ${w+(b-w)*t-4} ${-h*(1-t)}`).join(''),mix(col,DKB,.2),3);
  if(o.lip)p.f(R(-w-4,-h-5,w*2+8,15,5),mix(col,WH,.12),{sh:4});else{p.f(E(0,-h,w,w*.2),mix(col,WH,.25),{sh:0});p.f(E(0,-h+1,w*.86,w*.145),'#8f5a35',{sh:0})}
  if(o.label){p.f(R(-17,-h*.62,34,14,o.round?7:2),WH,{sh:0});p.l(`M-9 ${-h*.62+7}h18`,mix(col,DKB,.35),2.4)}};
const stem=(p,d,c,w=3.6)=>p.l(d,c||HC.green,w);
const leaf=(p,x,y,l,w,a,c,v)=>p.at(x,y,1,()=>{p.f(`M0 0C${-w*1.3} ${-l*.3} ${-w} ${-l*.8} 0 ${-l}C${w} ${-l*.8} ${w*1.3} ${-l*.3} 0 0Z`,c||HC.green,{sh:3});if(v)p.l(`M0 -2V${-l*.75}`,mix(c||HC.green,WH,.35),1.7)},a);
const petals=(p,x,y,r,n,c,mid,o={})=>p.at(x,y,o.sq?[1,o.sq]:1,()=>{let d='';for(let i=0;i<n;i++){const a=i/n*6.283-1.57;d+=E(Math.cos(a)*r*.62,Math.sin(a)*r*.62,r*.48)}p.f(d+E(0,0,r*.5),c,{sh:o.sh??2,x:o.x});if(mid)p.f(E(0,0,r*(o.m||.27)),mid,{sh:0})},o.rot||0);
const daisy=(p,x,y,r,n=10,c=WH,mid)=>p.at(x,y,1,()=>{const q=(a,b,A)=>`M${f1(Math.cos(A)*r*a)} ${f1(Math.sin(A)*r*a)}L${f1(Math.cos(A)*r*b)} ${f1(Math.sin(A)*r*b)}`;let d='';for(let i=0;i<n;i++)d+=q(.3,.82,i/n*6.283+.2);p.f(E(0,0,r*.72),mix(c,HC.woodL,.75),{sh:0});p.l(d,c,r*.4);p.f(E(0,0,r*.31),mid||HC.must,{sh:2})});
const G=(k=0)=>k<0?mix(HC.green,'#42562c',-k):mix(HC.green,'#d3d06c',k);
Object.assign(props,{
 marigold(p){pot(p,34,46,'#c7a6bd',{label:1,t:.9});const g=G(.15);for(const[x,y,s]of[[-34,-96,.8],[-16,-116,.8],[2,-142,1.1],[36,-132,1.1],[52,-108,.75],[-18,-128,0]]){if(!s)continue;stem(p,`M${x*.42} -48Q${x*.5} ${(y-48)/2} ${x} ${y+8}`,g);}
   for(const[x,y]of[[-10,-62],[2,-70],[2,-92],[2,-114],[17,-66],[24,-88]]){leaf(p,x,y,15,6,-62,G(.4));leaf(p,x,y-3,15,6,62,G(.25))}
   for(const[x,y,s]of[[-34,-96,.8],[-16,-116,.8],[2,-142,1.1],[36,-132,1.1],[52,-108,.75]])p.at(x,y,s,()=>{p.f(C([[-7,2],[-9,-6],[9,-6],[7,2],[0,8]],true,.8),G(-.1),{sh:0});p.f(C([[-9,-4],[-19,-12],[-15,-22],[-6,-20],[0,-27],[7,-20],[16,-22],[19,-12],[9,-4]],true,.9),'#ec9f34',{sh:4,x:[['M-9 -8L-11 -18M0 -7V-20M9 -8L11 -18','#cf7424',1.2,.8,2.6]]})},x*.25);
   },
 quince(p){pot(p,34,52,mix(SIL,HC.cream,.5),{lip:0,t:.62,r:12});const b='#8a5636';p.l('M0 -48Q-6 -84 -42 -138M-4 -66Q8 -104 6 -148M2 -58Q26 -88 50 -132M22 -86Q30 -112 26 -128M-24 -104Q-20 -122 -26 -140',b,4.4);const L=[[-42,-138,-30],[-34,-126,60],[-30,-116,-70],[-20,-98,58],[-20,-96,-70],[-11,-78,-66],[6,-148,6],[7,-132,-60],[7,-126,58],[5,-108,-66],[3,-90,56],[50,-132,34],[42,-120,-24],[38,-112,82],[28,-98,70],[26,-128,0],[18,-80,72],[-26,-140,10]];L.forEach(([x,y,a],i)=>leaf(p,x,y,17,5.5,a,G(i%3?-.12:.2)));
   for(const[x,y,r]of[[-34,-124,10],[-14,-108,10],[-24,-84,9],[20,-124,9],[36,-104,10],[8,-116,8]])p.at(x,y,1,()=>{p.f(E(-r*.5,0,r*.6)+E(r*.5,0,r*.6)+E(0,-r*.5,r*.62)+E(0,r*.4,r*.6),HC.red,{sh:2});p.f(E(0,0,r*.26),HC.must,{sh:0})});p.f(E(-6,-132,5)+E(46,-118,5)+E(12,-92,5)+E(-2,-100,4.6)+E(30,-86,4.6),HC.red,{sh:2});},
 violet(p){pot(p,34,46,mix('#6f7f86',HC.a,.25),{t:.74});stem(p,'M0 -46Q2 -80 -10 -104M2 -46Q16 -70 26 -92M-2 -46Q-18 -60 -30 -78',G(.3),4);for(const[x,y,a,c]of[[-6,-46,-62,-.1],[6,-46,62,-.1],[-3,-46,-112,.1],[3,-46,112,.1],[0,-50,176,.3]])leaf(p,x,y,34,14,a,G(c),1);for(const[x,y,s]of[[-10,-108,19],[28,-94,17],[-32,-80,17]])petals(p,x,y,s,4,mix(HC.pink,WH,.22),HC.red,{rot:20,m:.24})},
 camellia(p){pot(p,37,46,mix('#7fa6cf',HC.a,.18),{t:.72,r:12});const b='#8a5636';p.l('M-4 -46Q-8 -88 -8 -124M4 -46Q18 -70 14 -84M16 -48Q26 -80 32 -106M-14 -46Q-22 -62 -28 -72',b,4.6);const L=[[-8,-128,14],[-8,-116,72],[-10,-112,-70],[-8,-96,66],[-9,-92,-74],[14,-84,-10],[14,-82,60],[32,-106,30],[34,-96,84],[30,-92,-54],[-28,-72,-60],[-26,-66,-108],[-4,-70,56],[-6,-66,-56],[22,-66,74],[4,-56,78]];L.forEach(([x,y,a],i)=>leaf(p,x,y,20,8,a,G([-.3,.25,.05][i%3])));for(const[x,y]of[[-10,-124],[-12,-94],[30,-98],[-30,-72],[8,-74]])petals(p,x,y,14,5,'#fbe3d4',HC.pink,{m:.3});},
 cyclamen(p){pot(p,31,44,mix(HC.pink,WH,.5),{t:.82});for(const[x,y]of[[-26,-108],[-6,-124],[16,-122],[36,-106],[4,-98]])stem(p,`M${x*.3} -44Q${x*.5} -76 ${x} ${y+4}`,G(.35),4.4);for(const[x,y,s]of[[-26,-108,1],[36,-106,1],[-6,-124,1.1],[16,-122,1.1],[4,-98,.85]])p.at(x,y,s,()=>{p.f(C([[-6,4],[-14,-8],[-12,-22],[-3,-19],[2,-26],[8,-19],[16,-20],[14,-6],[6,4]],true,.9),mix(HC.pink,WH,.12),{sh:3});p.f(C([[-7,5],[-9,-5],[-3,-1],[1,-8],[4,-1],[9,-5],[7,5],[0,9]],true,.7),mix(HC.red,HC.pink,.35),{sh:0})},x*.4);for(const[x,y,r,k]of[[-34,-62,15,-.25],[34,-64,15,-.2],[-14,-70,14,.05],[16,-72,14,-.05],[-24,-46,16,-.4],[26,-46,16,-.4],[0,-50,17,-.12]]){p.at(x,y,1,()=>p.f(C([[0,-r*.7],[r*.7,-r],[r*1.1,-r*.1],[r*.7,r*.75],[0,r],[-r*.7,r*.75],[-r*1.1,-r*.1],[-r*.7,-r]],true,.9),G(k),{sh:4}))}p.l('M-34 -62l-8 6M-34 -62l8 7M34 -64l8 6M34 -64l-7 7M0 -50l-9 8M0 -50l9 8M0 -50v11M-24 -46l-9 5M26 -46l9 5',G(.35),2)},
 primrose(p){pot(p,32,46,mix(HC.panel||'#a86440','#7f5a6e',.62),{t:.86,r:4});const F=[[-8,-116,11],[-22,-100,10],[4,-104,11],[26,-110,11],[-34,-84,10],[18,-90,10],[38,-92,10],[-16,-76,10]];for(const[x,y]of F)stem(p,`M${x*.35} -46Q${x*.45} ${(y-46)/2} ${x} ${y}`,G(.3),3.4);for(const[x,y,a]of[[-24,-52,-62],[-20,-46,-86],[-12,-54,-30],[8,-54,24],[12,-52,58],[24,-52,72],[26,-46,96],[22,-62,40],[-2,-48,-70],[0,-50,66]])leaf(p,x,y,16,7,a,G(a%4?-.25:.1));for(const[x,y,r]of F)petals(p,x,y,r+1,5,mix(HC.pink,HC.red,.16),HC.must,{m:.3});},
 pansies(p){pot(p,36,42,mix(HC.wood,HC.must,.4),{label:1,round:1,t:.92,r:4});for(const[x,y,a]of[[-42,-50,-72],[-34,-44,-104],[42,-50,72],[36,-44,104],[-14,-46,-150],[14,-46,150],[46,-62,50],[-46,-62,-50]])leaf(p,x,y,20,9,a,G(-.2),1);for(const[x,y]of[[-34,-62],[-12,-56],[12,-57],[34,-62],[-40,-82],[40,-82],[-20,-78],[2,-76],[23,-80],[-26,-98],[-4,-97],[18,-100],[-10,-114],[8,-114]]){const c=mix('#b3a8dc',HC.cream,.12);p.f(E(x-7,y-5,8.4)+E(x+7,y-5,8.4)+E(x-7,y+4,7.6)+E(x+7,y+4,7.6)+E(x,y+7,8),c,{sh:3,x:[[`M${x} ${y}l-6 -3M${x} ${y}l6 -3M${x} ${y}v8M${x} ${y}l-5 5M${x} ${y}l5 5`,'#6f5fb0',1.2,.9,2.6]]});p.f(E(x,y+1,2.4),HC.must,{sh:0})}for(const[x,y,a]of[[-20,-44,-120],[4,-42,170],[26,-44,130]])leaf(p,x,y,15,8,a,G(-.1),1)},
 daisies(p){pot(p,24,33,mix(HC.wood,'#e08a52',.62),{lip:1,t:.76,r:4});for(const[x,y,a]of[[-16,-34,-44],[-6,-36,-18],[6,-36,16],[16,-34,42],[-20,-32,-76],[20,-32,76],[0,-34,-2]])leaf(p,x,y,24,8,a,G(a%3?-.15:.12),1);for(const[x,y]of[[-22,-66],[0,-74],[22,-66]])daisy(p,x,y,16,9);},
 rapeseed(p){pot(p,35,58,mix('#a9cbe0',HC.a,.12),{t:.86,r:9});const g=G(.35);stem(p,'M-6 -58Q-10 -100 -14 -142M6 -58Q14 -96 26 -130M-8 -84Q-22 -96 -30 -112M12 -84Q28 -92 36 -100',g,4.4);for(const[x,y,a]of[[-7,-68,-54],[-8,-80,56],[-10,-98,-50],[-12,-112,54],[8,-70,58],[12,-84,-46],[18,-104,-48],[21,-112,60],[-20,-94,-70]])leaf(p,x,y,19,6,a,G(-.05));for(const[x,y]of[[-14,-148],[-22,-138],[-6,-137],[-14,-129],[26,-138],[34,-128],[19,-127],[-32,-116],[-26,-106],[38,-106],[31,-98]])petals(p,x,y,10,4,mix(HC.must,'#ffd23f',.5),'#d58c2c',{m:.24,rot:40,sh:1});},
 bottle(p){const D='M-13 -70V-60Q-25 -52 -25 -38V-8Q-25 0 -17 0H17Q25 0 25 -8V-38Q25 -52 13 -60V-70Z';p.f(D,GL,{sh:0,a:.42});p.f('M-21 -38H21V-9Q21 -4 16 -4H-16Q-21 -4 -21 -9Z','#a9cfe0',{sh:0,a:.7});stem(p,'M6 -8Q-4 -60 -14 -104M-6 -8Q6 -50 24 -88',G(.2),4);leaf(p,-5,-66,20,6,-58,G(-.05));leaf(p,9,-62,20,6,66,G(.1));leaf(p,-9,-82,17,6,54,G(.2));p.l(D,GL,4.6);p.l('M-15 -73H15',GL,6.5);p.l('M17 -34v16',WH,3.4,{a:.7});daisy(p,-15,-110,21,11);daisy(p,27,-94,20,11)},
 daffodils(p){pot(p,34,46,mix(SIL,WH,.1),{ribs:1,t:.8,r:5});for(const[x,y]of[[-26,-104],[-4,-120],[20,-112],[34,-94],[4,-94]])stem(p,`M${x*.35} -44Q${x*.55} -74 ${x} ${y}`,G(.2),4);for(const[x,l,a]of[[-16,54,-22],[-8,60,-9],[2,52,3],[10,60,13],[18,52,26],[-20,38,-40],[22,38,42]])leaf(p,x*.8,-42,l,5.5,a,G(-.28));for(const[x,y]of[[-28,-106],[34,-96],[-4,-124],[21,-114],[3,-97]]){for(let i=0;i<6;i++)p.at(x,y,1,()=>{p.f('M0 0C-9 -5 -8 -13 0 -20C8 -13 9 -5 0 0Z','#fdf0c4',{sh:3})},i*60+x);p.f(E(x,y,6.6),'#eda644',{sh:0,x:[[E(x,y,3),'#c9742c',1.2]]})}},
 roses(p){pot(p,35,46,mix(HC.a,WH,.62),{t:.78,r:7});for(const[x,y]of[[-24,-90],[0,-108],[24,-94],[40,-108],[-34,-70],[38,-74]])stem(p,`M${x*.3} -46Q${x*.5} -66 ${x} ${y}`,G(-.1),4);for(const[x,y,a]of[[-26,-58,-60],[-16,-56,-24],[-34,-64,-88],[14,-58,28],[28,-60,58],[36,-66,92],[0,-56,4],[-8,-66,-50],[12,-70,46],[-12,-50,-84],[14,-50,86],[34,-88,30],[44,-86,70]])leaf(p,x,y,17,8.5,a,G(a%3?-.3:-.08),1);const c1='#ef9a72',c2=mix(HC.red,'#e8734d',.5);for(const[x,y,r,c]of[[-28,-90,15,c1],[2,-112,15,c1],[-10,-97,14,c2],[24,-94,15,c2],[-2,-78,14,c1],[40,-112,8,c2],[42,-78,10,c1]]){p.f(E(x-r*.35,y+r*.1,r*.7)+E(x+r*.35,y+r*.12,r*.7)+E(x,y-r*.35,r*.7)+E(x,y+r*.35,r*.66),c,{sh:3});p.l(`M${x-r*.1} ${y}q${r*.3} ${-r*.35} ${r*.4} ${r*.1}q${-r*.1} ${r*.5} ${-r*.65} ${r*.3}q${-r*.5} ${-r*.4} ${-r*.1} ${-r*.85}`,mix(c,'#9c3f26',.45),2.3)}},
 tulips(p){pot(p,35,45,mix(HC.red,HC.pink,.5),{t:.8,r:6});const V=mix('#8f6fc0',HC.pink,.08);for(const[x,y]of[[-28,-98],[-8,-112],[14,-116],[34,-100]])stem(p,`M${x*.35} -44Q${x*.55} -74 ${x} ${y+6}`,G(.3),4.6);for(const[x,l,a,k]of[[-14,58,-26,-.2],[16,58,28,-.2],[-6,50,-10,0],[8,54,12,.08],[-20,40,-50,-.05],[22,42,52,-.1]])leaf(p,x*.8,-42,l,9,a,G(k),1);for(const[x,y]of[[-28,-98],[-8,-112],[14,-116],[34,-100]])p.at(x,y,1,()=>p.f(C([[0,8],[-11,2],[-13,-12],[-7,-23],[-2,-16],[1,-26],[5,-16],[9,-22],[13,-10],[10,3]],true,.7),V,{sh:4,x:[['M-4 4Q-8 -8 -3 -16M5 4Q8 -8 4 -16',mix(V,'#4f3d8a',.5),1.4,.7,2]]}),x*.3);p.l('M12 -45V-58',WH,3.6);p.f(R(-6,-68,36,16,3),WH,{sh:2});p.f(heart(12,-59,.42),HC.red,{sh:0})},
 wateringCan(p,dry){const k=mix(SIL,HC.cream,.25);p.l('M34 -56Q66 -66 54 -30Q48 -14 32 -14',mix(k,DKB,.15),8);p.f('M-24 -16L-66 -62L-76 -58L-70 -74L-52 -78L-56 -68L-22 -42Z',k,{sh:4});p.f('M-28 -66H32Q38 -30 40 -6Q40 0 34 0H-30Q-36 0 -36 -6Q-34 -30 -28 -66Z',k,{sh:9});p.f(E(2,-66,30,6.5),mix(k,DKB,.22),{sh:0});p.f(P([-20,-32],[-11,-44],[-2,-32],[-11,-20])+P([2,-32],[11,-44],[20,-32],[11,-20]),HC.a,{sh:0});if(!dry)p.f([[-76,-44],[-66,-36],[-84,-30],[-73,-22]].map(([x,y])=>`M${x} ${y-7}q6 8 0 11q-6 -3 0 -11Z`).join(''),'#8fbfd6',{sh:0})}
});
const FLOWERS=['tulips','daisies','roses','violet','daffodils','cyclamen','marigold','camellia','pansies','rapeseed','primrose','quince'];
// ---- counter pieces rebuilt with the new goods
Object.assign(props,{
 cake(p,o={}){p.at(1,0,.72,()=>props.shortcake(p,{...o,ice:o.ice?mix(o.ice,WH,.12):0,plain:1}))},
 dome(p){p.f(R(-60,-9,120,9,4),HC.wood,{sh:3});p.at(-27,-8,.74,()=>props.croissant(p));p.at(28,-8,.8,()=>props.bun(p));p.at(1,-28,.68,()=>props.croissant(p,'#d68c44'));const D='M-55 -10V-46C-55 -94 55 -94 55 -46V-10Z';p.f(D,GL,{a:.2,sh:0});p.l(D,GL,4.6);p.l('M-42 -34C-42 -56 -34 -66 -22 -71',WH,4,{a:.8});p.f(E(0,-89,7.5),HC.wood,{sh:3})},
 case(p,w,h,c){p.f(R(-w/2,-h,w,h,14),c.wood,{sh:7}).f(R(-w/2+11,-h+11,w-22,h-22,7),mix(c.in,WH,.45),{sh:0});p.d(R(-w/2+5,-h+5,w-10,h-10,11),2.4,c.wood);const rh=(h-22)/2,F=[['shortcake',.5],['pudding',.36],['creamBun',.5],['matchaJelly',.38],['fruitSando',.42],['cookies',.55],['coffeeJelly',.36]];for(let r=0;r<2;r++){const y=-h+11+rh*(r+1);p.f(R(-w/2+11,y-6,w-22,6,2),c.wood,{sh:0});const n=Math.max(3,Math.round((w-30)/66));for(let i=0;i<n;i++){const[k,s]=F[(i+r*4)%7];p.at(-w/2+44+i*(w-88)/(n-1),y-5,s,()=>props[k](p))}}p.l(`M${-w/2+22} ${-h+44}l20 -24M${-w/2+22} ${-h+62}l34 -42`,'#ffffff',4.4,{a:.55})},
 menu(p,w,h,c){p.f(R(-w/2,-h/2,w,h,9),c.frame,{sh:6}).f(R(-w/2+11,-h/2+11,w-22,h-22,4),c.g,{sh:0});const F=[['coffeeCup',.56,0],['icedMatcha',.33,0],['creamSoda',.29,0]];F.forEach(([k,s],i)=>{const y=-h/2+11+(h-22)*(i+.86)/3;p.at(-w/2+54,y,s,()=>props[k](p));p.l(`M${-w/2+98} ${y-30}H${w/2-34}M${-w/2+98} ${y-14}H${w/2-54}`,c.chalk,4,{a:.85})})}
});

// The food, flat and simple, after the pictures: few big shapes, plain colors, soft dots, plates with one ring and thick glass outlines.
// Origin = bottom middle. Every drawing names its pieces, so that the game can lift the food off its dish:
// 'dish' (plate, pan or bowl), 'front' (the part of a bowl in front of the food), 'second' (a second helping) and the food itself.
const SPONGE='#ecd08c',CREAMY='#fff8e6',CREAMD='#e9dcc0',OLIVE='#94993a',OLIVED='#6b7a35',CARROT='#e98f36',CURRY='#96562a',PLATEB='#c3d3da',TANP='#d9b993';
const flat=(p,d,col,x)=>p.f(d,col,{sh:0,x}),dish=(p,o,fn)=>{if(!o||!o.bare)p.part('dish',fn)};
const dotsAt=(pts,r=1.6)=>pts.map(([x,y])=>E(x,y,r,r*.9)).join('');
// a plate: its edge, its face and one ring
const plateF=(p,w,h,col,ring,lw=3.4)=>{flat(p,E(0,-h+4,w,h-1),mix(col,HC.wood,.2));flat(p,E(0,-h,w,h),col);if(ring)p.l(E(0,-h,w*.84,h*.8),ring,lw)};
const blob=(p,x,y,w,h,col,rot=0)=>p.at(x,y,1,()=>flat(p,C([[-w,-h*.5],[-w*.1,-h],[w,-h*.6],[w*.9,h*.7],[0,h],[-w*.9,h*.6]],true,.58),col),rot);
const strawb=(p,r=12)=>{flat(p,C([[-r*.35,-r],[r*.4,-r],[r*.88,-r*.1],[r*.8,r*.75],[0,r],[-r*.8,r*.75],[-r*.88,-r*.1]],true,.58),'#e0604c');flat(p,dotsAt([[-r*.3,-r*.5],[r*.3,-r*.42],[0,0],[-r*.48,r*.2],[r*.5,r*.18],[-r*.12,r*.55],[r*.32,r*.6]],r*.11),'#a83a2c')};
const GLINE='#d9cbb1';
Object.assign(props,{
 shortcake(p,o={}){const ic=o.ice||CREAMY,ln=o.ice?mix(o.ice,HC.wood,.18):CREAMD;dish(p,o,()=>plateF(p,78,29,o.plate||PLATEB,WH));p.at(-2,-17,1,()=>{
  // the cream behind and beside, then the cut face
  flat(p,C([[22,-66],[28,-84],[44,-87],[55,-74],[56,-40],[53,-10],[38,3],[26,-4]],true,.7),ic);p.l('M34 -72q3 -7 11 -6M40 -58q3 -6 11 -5',ln,3.4);
  flat(p,`M-50 -62Q-50 -67 -44 -67L34 -58Q40 -57 40 -52L39 0Q38 5 33 4L-45 -9Q-50 -10 -50 -15Z`,ic);p.l('M-40 -58L18 -51',ln,3.2);
  flat(p,P([-46,-50],[35,-40],[35,-27],[-46,-38])+P([-46,-24],[35,-11],[34,0],[-46,-13]),SPONGE);
  const f=o.plain?['#e0604c','#e0604c','#e0604c','#e0604c']:['#e0604c',CARROT,'#8a9f45','#e0604c'];f.forEach((k,i)=>blob(p,-36+i*21,-31+i*3.1,7.5,4.8,k,8));
  p.at(-28,-72,1,()=>strawb(p,12.5),-8);p.at(-6,-72,1,()=>strawb(p,12.5),6)})},
 rollcake(p,o={}){dish(p,o,()=>plateF(p,80,29,mix(HC.a,WH,.62),0));p.at(0,-16,1,()=>{
  flat(p,C([[-52,-16],[-54,-46],[-36,-70],[-4,-78],[28,-76],[30,-20],[-20,2],[-42,-4]],true,.58),OLIVED);flat(p,dotsAt([[-46,-34],[-40,-52],[-44,-18],[-26,-66],[-36,-36],[-8,-73]],1.7),mix(OLIVED,DKB,.35));
  flat(p,C([[-32,-14],[-34,-42],[-14,-64],[18,-70],[46,-56],[54,-30],[42,-8],[8,4],[-20,3]],true,.58),OLIVE);
  // one long curl of cream
  p.l('M30 -5C-2 4 -24 -8 -20 -32C-16 -54 14 -62 32 -48C46 -36 34 -18 16 -18C2 -18 -2 -32 10 -36',CREAMY,9.5);
  flat(p,dotsAt([[-27,-26],[-24,-46],[4,-63],[30,-60],[48,-36],[46,-18],[-14,-2],[24,-28]],1.7),OLIVED);
  p.at(-6,-75,1,()=>{flat(p,C([[-24,-2],[-22,-14],[-8,-19],[8,-18],[22,-12],[23,1],[8,7],[-8,8]],true,.58),CREAMY);p.l('M-12 -5q5 8 14 8M6 -4q5 3 10 0',CREAMD,3.2)});cherry(p,-5,-99,11,8)})},
 pudding(p,o={}){dish(p,o,()=>{flat(p,E(0,-9,34,9),SIL);flat(p,C([[-7,-40],[-10,-26],[-15,-13],[15,-13],[10,-26],[7,-40]],true,.7),SIL);p.l('M-20 -7q20 7 40 0',SILD,2.6);flat(p,E(0,-62,70,17),mix(SIL,SILD,.45))});
  // biscuits, melon and a wafer stand at the back
  p.at(-40,-80,1,()=>flat(p,E(0,0,10,25),'#f0d08a'),-28);p.at(-28,-90,1,()=>flat(p,E(0,0,10,25),'#e8bf74'),-10);
  p.at(34,-78,1,()=>{flat(p,E(0,0,24,24),'#9db257');flat(p,E(0,3,19,20),'#dfe3a0')},12);p.at(52,-58,1,()=>{flat(p,R(-9,-50,18,52,3),'#e0a850');p.l('M-5 -40l10 9M-5 -26l10 9M5 -40l-10 9M5 -26l-10 9','#b9762f',2.2)},24);
  flat(p,C([[-36,-52],[-32,-80],[-25,-106],[0,-111],[25,-106],[32,-80],[36,-52],[0,-46]],true,.5),'#f5d47e');flat(p,C([[-28,-94],[-25,-108],[0,-114],[25,-108],[28,-94],[18,-87],[8,-94],[-4,-86],[-16,-93]],true,.58),'#a9602c');
  p.at(0,-108,1,()=>swirlTop(p,18,19));cherry(p,1,-131,9.5,8);
  p.at(-46,-62,1,()=>strawb(p,13),-10);p.at(45,-52,1.25,()=>orangeCut(p,14),-8);for(const[x,y]of[[-20,-50],[2,-48],[23,-51]])p.at(x,y,1,()=>{flat(p,E(0,0,14,11),CREAMY);p.l('M-6 -1q5 -6 11 -3',CREAMD,2.8)});
  if(!o.bare)p.part('front',()=>{flat(p,'M-70 -62A70 17 0 0 0 70 -62C64 -44 34 -35 0 -35C-34 -35 -64 -44 -70 -62Z',SIL);p.l('M-62 -51Q0 -31 62 -51',mix(SIL,WH,.65),3)})},
 fruitParfait(p,o={}){const w=prof([[-134,47],[-122,41],[-104,39],[-70,37],[-52,29],[-42,12]]),side=s=>`M${s*48} -138C${s*36} -124 ${s*41} -110 ${s*40} -88C${s*39} -62 ${s*34} -48 ${s*8} -41`;
  dish(p,o,()=>{flat(p,'M-48 -138C-36 -124 -41 -110 -40 -88C-39 -62 -34 -48 -8 -41H8C34 -48 39 -62 40 -88C41 -110 36 -124 48 -138Q0 -122 -48 -138Z',mix(GL,GLINE,.3));p.l(E(0,-10,33,8.5),GLINE,6);p.l('M-8 -40Q-5 -26 -10 -17M8 -40Q5 -26 10 -17',GLINE,6)});
  flat(p,band(w,-78,-45,4,5),'#6f4324');flat(p,dotsAt([[-18,-64],[2,-58],[20,-66],[-6,-72]],1.9),'#9a6a42');flat(p,band(w,-94,-74,4,6,-5),'#b98a55');flat(p,dotsAt([[-24,-82],[-4,-86],[16,-80]],1.9),'#dcb684');
  flat(p,band(w,-110,-90,4,-6,6),'#7f973a');flat(p,band(w,-126,-106,4,5,-6),'#f3e6c8');
  p.at(-28,-146,1,()=>flat(p,E(0,0,21,21),'#7c472c'));p.at(26,-150,1,()=>flat(p,E(0,0,9.5,25),'#f0cf94'),14);p.at(37,-140,1,()=>flat(p,E(0,0,9,23),'#e4b874'),26);
  p.at(0,-134,1,()=>swirlTop(p,25,36));p.at(-28,-127,1,()=>blob(p,0,0,12,9,CARROT));p.at(28,-126,1,()=>blob(p,0,0,12,9,CARROT));p.at(0,-124,1.25,()=>kiwiCut(p,11));cherry(p,3,-174,10,7);
  if(!o.bare)p.part('front',()=>{p.l(side(-1)+side(1)+'M-9 -41Q0 -39 9 -41',GLINE,6);p.l('M-48 -138C-38 -120 -24 -118 -14 -128C-6 -118 8 -118 15 -128C24 -118 38 -120 48 -138',GLINE,6)})},
 pancakes(p,o={}){dish(p,o,()=>plateF(p,80,29,PLATEB,WH));const berry=(x,y,r=7.5)=>{flat(p,E(x,y,r,r*.95),'#4f6596');flat(p,E(x+r*.1,y-r*.3,r*.36,r*.26),'#34446e')};
  // four thick pancakes, each a pale side under a brown top
  for(const[x,y,w]of[[0,-28,54],[2,-44,52],[-2,-60,53],[1,-76,50]]){flat(p,C([[-w+x,y],[-w+x+2,y+9],[-w*.6+x,y+18],[x,y+21],[w*.6+x,y+18],[w+x-2,y+9],[w+x,y],[x,y-10]],true,.6),'#f3d596');flat(p,E(x,y,w,15),'#d9974c')}
  flat(p,E(1,-78,41,10.5),'#e6ae62');
  // syrup runs over the edge, with butter and blueberries on top
  flat(p,C([[-34,-80],[-8,-88],[26,-86],[42,-76],[42,-58],[36,-52],[31,-60],[27,-66],[17,-64],[14,-46],[7,-40],[1,-47],[-2,-63],[-14,-65],[-20,-57],[-27,-57],[-31,-68]],true,.55),'#a9602c');
  p.at(-14,-86,1,()=>{flat(p,P([-13,-2],[1,4],[1,12],[-13,5]),'#f3dc7c');flat(p,P([1,4],[14,-3],[14,4],[1,12]),'#e6c656');flat(p,P([-13,-2],[1,-9],[14,-3],[1,4]),'#fdf0ae')});
  berry(12,-83);berry(27,-81);berry(19,-93);berry(-50,-17);berry(-37,-11);berry(52,-20)},
 matchaJelly(p,o={}){const g='#7c9132',d='#566a26';dish(p,o,()=>{flat(p,E(0,-66,48,11)+'M-48 -66L-42 -32Q0 -18 42 -32L48 -66Z',mix(GL,GLINE,.3));p.l('M-48 -66A48 11 0 0 1 48 -66',GLINE,6);p.l(E(0,-10,36,9),GLINE,6);p.l('M-8 -26Q-6 -18 -16 -13M8 -26Q6 -18 16 -13',GLINE,6)});
  flat(p,C([[-39,-36],[-36,-66],[-30,-96],[-16,-106],[0,-108],[16,-106],[30,-96],[36,-66],[39,-36],[20,-28],[0,-26],[-20,-28]],true,.7),g);p.l('M-26 -84L-31 -44M-10 -80L-12 -38M10 -80L12 -38M26 -84L31 -44',d,4.6);p.l('M-24 -97q6 5 9 1M-8 -94q8 5 16 0M15 -96q3 4 9 -1',d,4);
  cherry(p,0,-108,10.5,7);
  if(!o.bare)p.part('front',()=>p.l('M-48 -66A48 11 0 0 0 48 -66M-48 -66L-42 -34Q0 -20 42 -34L48 -66',GLINE,6))},
 steak(p,o={}){const iron='#4a4644';dish(p,o,()=>{const b='#b5793f',d=C([[-98,-36],[-90,-62],[-44,-74],[44,-74],[90,-62],[98,-36],[90,-14],[44,-5],[-44,-5],[-90,-14]],true,.8);p.at(0,6,1,()=>flat(p,d,mix(b,DKB,.3)));flat(p,d,b);p.l('M-80 -22Q0 -4 80 -22',mix(b,WH,.25),3);
   flat(p,R(-90,-50,180,22,6),iron);flat(p,E(0,-40,76,29),iron);flat(p,E(0,-42,66,22.5),mix(iron,'#1e1a1a',.55))});
  p.at(-30,-62,1,()=>{flat(p,E(0,0,8,19),CARROT)},-46);p.at(-18,-66,1,()=>flat(p,E(0,0,8,18),'#dd7a2a'),-22);p.at(10,-66,1,()=>flat(p,'M-13 9Q-9 -14 3 -20Q13 -8 14 9Z','#ecd2a0'),8);p.at(27,-62,1,()=>flat(p,'M-12 9Q-8 -12 3 -18Q12 -8 13 9Z','#e0bd80'),20);
  p.at(50,-52,1,()=>flat(p,E(-7,2,10)+E(5,-6,10)+E(8,6,9)+E(0,2,9),'#6f8f3e'));
  const m='#a85a35',s=C([[-54,-38],[-44,-56],[-6,-62],[36,-58],[54,-44],[48,-28],[8,-22],[-38,-24]],true,.58);p.at(0,8,1,()=>flat(p,s,mix(m,'#d98a5c',.45)));flat(p,s,m);p.l('M-40 -44L-18 -28M-24 -54L12 -28M6 -56L38 -32M-14 -56L-40 -34M20 -54L-12 -28M42 -48L16 -28','#7c3b22',4);
  p.at(2,-44,1,()=>{flat(p,E(0,3,18,8.5),'#d99a5a');flat(p,R(-11,-9,22,14,4),'#fbe894');p.l('M-7 1h14','#ecd06a',2.6)})},
 fruitSando(p,o={}){dish(p,o,()=>plateF(p,84,29,TANP,'#a4703a'));const one=(f)=>{flat(p,C([[2,-100],[12,-100],[56,-8],[48,2],[-10,2]],true,.25),'#d9a45e');flat(p,C([[-10,-100],[4,-102],[-2,0],[-38,-6],[-44,-12]],true,.22),'#f3dba8');flat(p,P([-6,-96],[2,-97],[-8,-4],[-32,-9]),CREAMY);f()};
  const cut=()=>{p.at(-3,-76,1,()=>blob(p,0,0,6,6.5,CARROT));p.at(-9,-53,1,()=>kiwiCut(p,9.5));p.at(-17,-24,1,()=>blob(p,0,0,11,10,'#e0604c',10))};
  p.at(-28,-24,.96,()=>one(cut));p.part('second',()=>p.at(30,-15,.9,()=>one(()=>{p.at(-3,-76,1,()=>blob(p,0,0,6,6.5,'#e0604c'));p.at(-9,-52,1,()=>blob(p,0,0,9,9,'#e0604c',10));p.at(-17,-24,1,()=>blob(p,0,0,11,10,CARROT))})))},
 toast(p,o={}){dish(p,o,()=>plateF(p,74,27,PLATEB,WH));flat(p,C([[-50,-34],[0,-58],[52,-34],[52,-22],[2,0],[-50,-22]],true,.2),'#b9743a');flat(p,C([[-50,-36],[-2,-60],[4,-60],[52,-36],[4,-13],[-2,-13]],true,.2),'#efc27a');flat(p,C([[-36,-36],[0,-53],[38,-36],[2,-20]],true,.25),'#f8dfa4');
  flat(p,C([[-22,-37],[2,-46],[24,-38],[22,-26],[14,-22],[4,-26],[-10,-24]],true,.58),'#f3c862');p.at(2,-38,1,()=>{flat(p,P([-12,-2],[1,5],[1,12],[-12,5]),'#efd062');flat(p,P([1,5],[14,-2],[14,5],[1,12]),'#e6c24e');flat(p,P([-12,-2],[1,-9],[14,-2],[1,5]),'#fdf0ae')})},
 omurice(p,o={}){dish(p,o,()=>plateF(p,86,32,CREAMY,HC.green,3.8));
  flat(p,E(-50,-46,12)+E(-60,-36,11)+E(-46,-32,12),'#8a9f45');p.at(-30,-56,1,()=>flat(p,E(0,0,9.5),'#e0604c'));p.at(-13,-61,1,()=>flat(p,E(0,0,9.5),CARROT));
  flat(p,C([[-44,-28],[-32,-48],[2,-60],[42,-54],[62,-34],[44,-16],[4,-11],[-30,-14]],true,.58),'#f4c95c');p.l('M-26 -34C-18 -52 -10 -50 -8 -36C-6 -22 6 -24 10 -40C14 -52 24 -50 26 -36C28 -24 38 -24 46 -38','#d9523c',9)},
 pasta(p,o={}){dish(p,o,()=>plateF(p,86,32,CREAMY,HC.must,3.8));flat(p,C([[-56,-30],[-44,-50],[-6,-60],[38,-54],[58,-34],[42,-16],[0,-9],[-42,-14]],true,.58),'#f5d489');
  p.l('M-46 -30q8 -14 22 -14M-38 -20q16 10 34 6M22 -14q20 0 26 -14M-26 -26q4 10 16 10M36 -46q12 4 12 12','#dba54e',3.4);flat(p,C([[-28,-40],[-12,-58],[16,-60],[38,-46],[32,-30],[12,-24],[-4,-30],[-20,-26]],true,.58),'#d9523c');flat(p,E(-10,-42,5.5,4.8)+E(10,-50,5.5,4.8)+E(22,-38,5.5,4.8)+E(5,-35,4.6,4),'#a83a2c');p.at(2,-52,1,()=>mintLeaf(p,.8),4)},
 curry(p,o={}){dish(p,o,()=>plateF(p,88,33,TANP,'#a4703a',3.8));flat(p,C([[-4,-60],[34,-58],[62,-38],[56,-20],[24,-10],[-10,-10],[-6,-34]],true,.58),CURRY);
  for(const[x,y]of[[22,-44],[44,-32],[14,-22]]){flat(p,E(x,y,8.5,7.6),'#ba7a48');flat(p,dotsAt([[x-3,y-2],[x+3,y+1],[x-1,y+3]],1.1),CURRY)}blob(p,40,-48,6.5,4.6,CARROT,20);blob(p,32,-19,6.5,4.6,CARROT,-14);flat(p,dotsAt([[10,-53],[33,-37],[24,-31],[54,-40],[46,-20]],2.6),'#8a9f45');flat(p,dotsAt([[28,-54],[12,-34],[52,-27]],2),'#f0bf4c');
  flat(p,C([[-66,-34],[-50,-52],[-18,-60],[4,-56],[-2,-42],[6,-30],[-6,-20],[-8,-9],[-36,-12],[-58,-20]],true,.58),CREAMY);flat(p,dotsAt([[-52,-34],[-42,-46],[-38,-28],[-26,-52],[-28,-38],[-22,-22],[-12,-46],[-14,-32],[-40,-18],[-6,-52],[-50,-24]],2.1),CREAMD)},
 croissant(p,k='#e2a052'){const d=mix(k,'#8a3f1c',.42);flat(p,C([[-42,0],[-44,-14],[-30,-31],[0,-40],[30,-31],[44,-14],[42,0],[27,-6],[0,-13],[-27,-6]],true,.58),k);p.l('M-31 -28Q-22 -18 -26 -5M-13 -36Q-8 -22 -9 -11M13 -36Q8 -22 9 -11M31 -28Q22 -18 26 -5',d,3.6)}
});

// v19: directions for the back wall. Three parts, each picked on its own: shelf (behind the counter), window, pictures.
const WALL0={shelf:1,win:0,pic:1,view:0,chair:3},WALL={...WALL0}; // WALL0 = the picks
const NAVY='#3d4b70';
// ---------- shelves, inside x 120-520, y 90-290
const board=(p,c,x,y,w,o={})=>{p.f(R(x,y,w,o.h||14,6),o.col||c.woodL,{sh:5});if(o.br!==0)for(const a of[x+26,x+w-40])p.f(P([a,y+13],[a+14,y+13],[a+5,y+34]),c.wood,{sh:2})};
const plateArt=(p,c,x,y,r,col,k)=>p.at(x,y,1,()=>{p.f(E(0,0,r),col,{sh:5});p.f(E(0,0,r*.7),mix(col,WH,.5),{sh:0});const g=mix(col,DKB,.35);
  if(k==='heart')p.f(heart(0,2,r/26),c.red,{sh:0});else if(k==='flower')petals(p,0,0,r*.42,5,c.pink,c.must,{sh:0});else if(k==='leaf'){for(const a of[-60,0,60])leaf(p,0,r*.34,r*.72,r*.2,a,c.green)}
  else if(k==='rays'){let d='';for(let i=0;i<14;i++){const a=i*.4488;d+=`M${f1(Math.cos(a)*r*.76)} ${f1(Math.sin(a)*r*.76)}L${f1(Math.cos(a)*r*.93)} ${f1(Math.sin(a)*r*.93)}`}p.l(d,c.cream,3);p.f(E(0,0,r*.26),c.must,{sh:0})}
  else if(k==='check')p.f(E(0,0,r*.7),mix(col,WH,.5),{sh:0,x:[[check(-r,-r,r*2,r*2,r*.24),col,.8,.6]]});else if(k==='ring'){p.l(E(0,0,r*.84),c.cream,2.8);p.l(E(0,0,r*.4),g,2.4)}});
const SHELVES=[
 ['Two shelves',(p,c)=>{shelf(p,c,120,166,400,(x,y)=>{row(p,c,158,y,5,50,.88,2);p.at(452,y,.86,()=>props.daisies(p))});shelf(p,c,120,278,400,(x,y)=>{jars(p,c,154,y,2,44);p.at(258,y,.5,()=>props.grinder(p));p.at(338,y,.56,()=>props.teaKettle(p));p.at(410,y,.62,()=>props.sugarJar(p));p.at(468,y,.66,()=>props.milkJug(p))});p.d('M130 175H510M130 287H510',2.2,c.woodL)}],
 ['Mugs on pegs',(p,c)=>{const y=184;board(p,c,116,y,408,{br:0});p.at(162,y,.6,()=>props.gooseneck(p,c.a));jars(p,c,226,y,3,40,.9);p.at(362,y,.5,()=>props.grinder(p));p.at(424,y,.62,()=>props.sugarJar(p));p.at(480,y,.62,()=>props.violet(p));
   p.f(R(128,y+16,384,22,6),c.wood,{sh:4});const cs=[c.pink,c.cream,c.must,c.a,c.red,c.cream];cs.forEach((k,i)=>{const x=164+i*62;p.l(`M${x} ${y+27}v9`,c.woodL,6);p.at(x-24,y+72,.86,()=>props.mug(p,k,{mark:k===c.pink||k===c.red?c.cream:c.red,plain:i%3===1}))})}],
 ['Glass cabinet',(p,c)=>{const x=134,y=100,w=372,h=188;p.f(R(x-12,y-14,w+24,20,7),c.a,{sh:4});p.f(R(x,y,w,h,8),c.a,{sh:8});for(const s of[0,1]){const a=x+12+s*(w/2-3),b=w/2-21;p.f(R(a,y+14,b,h-26,5),mix(c.cream,c.woodL,.35),{sh:0});p.f(R(a,y+92,b,8,2),mix(c.a,c.cream,.35),{sh:2})}
   const T1=y+92,T2=y+h-12;p.at(182,T1,.62,()=>props.teaCup(p));plateArt(p,c,248,T1-29,28,c.pink,'heart');p.at(364,T1,.6,()=>props.teaKettle(p,c.must));p.at(446,T1,.62,()=>props.teaCup(p,{cup:mix(c.pink,WH,.4),mark:c.red}));
   for(let i=0;i<4;i++)p.f(E(180,T2-5-i*8,31-i*2,6.5),[mix(c.a,c.cream,.3),c.must,mix(c.pink,c.red,.2),mix(c.a,c.cream,.5)][i],{sh:2});p.at(258,T2,.62,()=>props.milkJug(p));p.at(358,T2,.74,()=>props.honey(p));p.at(422,T2,.8,()=>props.jar(p,'#7a4529',{lid:c.red}));p.at(464,T2,.8,()=>props.jar(p,c.pink,{lid:c.must}));
   p.l(`M${x+24} ${y+58}l26 -30M${x+24} ${y+76}l14 -16M${x+w/2+22} ${y+58}l26 -30`,WH,4,{a:.65});p.f(E(x+w/2-7,y+98,4.4)+E(x+w/2+8,y+98,4.4),c.must,{sh:0});p.d(`M${x-2} ${y-4}h${w+4}`,2.4,c.a)}],
 ['Cubby boxes',(p,c)=>{const x=128,y=98,s=96,h=94;p.f(R(x-8,y-8,s*4+16,h*2+14,8),c.wood,{sh:7});const bg=[c.cream,c.pink,c.cream,mix(c.a,c.cream,.45),mix(c.must,c.cream,.3),c.cream,mix(c.green,c.cream,.45),c.cream],F=[()=>p.at(-5,0,1.25,()=>props.mug(p,c.red,{mark:c.cream})),()=>p.at(0,0,.54,()=>props.daffodils(p)),()=>p.at(4,0,.62,()=>props.teaKettle(p)),()=>{p.at(-18,0,1,()=>props.jar(p,'#7a4529',{lid:c.red}));p.at(20,0,1,()=>props.jar(p,c.pink,{lid:c.must}))},()=>p.at(0,0,.56,()=>props.grinder(p)),()=>{for(let i=0;i<3;i++)p.at(-4,-i*24,.86,()=>props.mug(p,[c.a,c.pink,c.must][i],{plain:1,drink:mix([c.a,c.pink,c.must][i],DKB,.3)}))},()=>p.at(-1,6,.68,()=>props.shortcake(p,{bare:1,plain:1})),()=>p.at(2,0,.74,()=>props.sugarJar(p))];
   for(let i=0;i<8;i++){const a=x+i%4*s,b=y+(i/4|0)*h;p.f(R(a+4,b+3,s-8,h-9,4),mix(bg[i],c.wood,.06),{sh:0});p.at(a+s/2,b+h-7,1,F[i])}}],
 ['Wall of plates',(p,c)=>{for(const[x,y,r,k,m]of[[160,152,35,'a','rays'],[238,136,29,'cream','flower'],[320,146,42,'pink','heart'],[404,136,29,'must','check'],[482,152,35,'a','leaf'],[238,216,27,'red','ring'],[404,216,27,'pink','rays']])plateArt(p,c,x,y,r,c[k],m);board(p,c,116,268,408);p.at(156,268,.6,()=>props.teaCup(p));p.at(476,268,.6,()=>props.cyclamen(p));}],
 ['Chalkboard menu',(p,c)=>{const x=136,y=96,w=368,h=190,k=mix(c.cream,WH,.2);p.f(R(x,y,w,h,9),c.wood,{sh:7});p.f(R(x+11,y+11,w-22,h-22,4),'#3f5a50',{sh:0,x:[[marks(9,x+20,y+30,w-140,h-50,8,120,14),'#5b766a',5,.35]]});[['coffeeCup',.62],['icedMatcha',.5],['creamSoda',.44]].forEach(([q,s],i)=>{const a=x+72+i*112;p.at(a,y+118,s,()=>props[q](p));p.l(`M${a-34} ${y+138}h68M${a-22} ${y+152}h44`,k,4,{a:.9});p.f(heart(a,y+168,.42),c.pink,{sh:0})});p.l(`M${x+128} ${y+42}v116M${x+240} ${y+42}v116`,k,2.4,{a:.5});p.f(R(x+w-86,y+h-4,56,7,3),c.woodL,{sh:2});p.l(`M${x+w-76} ${y+h-7}h16`,WH,5)}]
];
// ---------- windows, sill at y 486
const cloudsX=(x,y,w,h)=>[[E(x+w*.2,y+h*.2,w*.1,h*.04)+E(x+w*.27,y+h*.17,w*.07,h*.055)+E(x+w*.72,y+h*.3,w*.09,h*.035)+E(x+w*.66,y+h*.28,w*.055,h*.045),'#ffffff',3,.85]];
const land=(x,y,w,h,b,k,col,ph=0)=>[C([[x-80,y+h*b],[x+w*(.2+ph),y+h*(b-k)],[x+w*(.62+ph),y+h*(b+k*.5)],[x+w+80,y+h*(b-k*.6)],[x+w+80,y+h*1.5],[x-80,y+h*1.5]]),col,2];
const VIEW={
 hills:(c,x,y,w,h)=>{const g=c.green,X=[...cloudsX(x,y,w,h),[E(x+w*.76,y+h*.2,h*.085),'#f9d777',1.6],land(x,y,w,h,.58,.09,mix(g,'#cfe0d8',.55)),land(x,y,w,h,.7,.08,mix(g,'#e6dc8c',.35),.18),land(x,y,w,h,.86,.07,mix(g,'#5c6b34',.12),-.05)];
   const tree=(a,b,s,k)=>X.push([R(a-3*s,b-22*s,6*s,26*s,2),'#8a5a44',1],[E(a,b-40*s,19*s,24*s),mix(g,k?'#4c5b30':'#d8cf7c',.3),1.6]);tree(x+w*.16,y+h*.63,1,1);tree(x+w*.25,y+h*.66,.8,0);tree(x+w*.86,y+h*.78,1.25,1);
   const hx=x+w*.52,hy=y+h*.7;X.push([R(hx-24,hy-30,48,34,2),c.cream,1.2],[P([hx-32,hy-28],[hx,hy-56],[hx+32,hy-28]),c.red,1.2],[R(hx-6,hy-18,12,22,2),c.wood,1],[R(hx+10,hy-50,8,16,1),c.wood,1],[`M${hx} ${hy+4}Q${hx-30} ${hy+40} ${hx+20} ${y+h}L${hx+80} ${y+h}Q${hx+10} ${hy+40} ${hx+8} ${hy+4}Z`,'#f3dca8',1.6]);return['#d5e8e6',X]},
 sea:(c,x,y,w,h)=>{const X=[...cloudsX(x,y,w,h),[E(x+w*.24,y+h*.3,h*.08),'#f9d777',1.6],land(x,y,w,h,.49,.06,mix(c.green,'#a9cdd0',.45),.1),[R(x-20,y+h*.5,w+40,h,0),'#7fb6c4',1.6],[marks(5,x,y+h*.55,w*.8,h*.26,14,Math.max(16,w*.11),4),'#d8edee',1.2,.8],land(x,y,w,h,.9,.05,'#f3dca8')];for(const[a,b,S,k]of[[.44,.68,1.25,c.red],[.84,.6,.85,c.must]]){const s=S*Math.min(1,.12+w/420),q=x+w*a,z=y+h*b;X.push([`M${q-22*s} ${z}h${44*s}l${-9*s} ${13*s}h${-26*s}Z`,c.wood,1],[P([q+2*s,z-5*s],[q+2*s,z-52*s],[q+24*s,z-5*s]),c.cream,1],[P([q-2*s,z-5*s],[q-2*s,z-42*s],[q-19*s,z-5*s]),k,1])}return['#cfe6ea',X]},
 garden:(c,x,y,w,h)=>{const g=c.green,q=mulberry(12),X=[...cloudsX(x,y,w,h)];for(const[a,b,r,k]of[[.08,.42,.2,.3],[.36,.38,.16,.1],[.62,.4,.2,.36],[.92,.36,.2,.18]])X.push([R(x+w*a-6,y+h*b,12,h*.4,3),'#8a5a44',1.2],[E(x+w*a,y+h*b,w*r*.62,h*r*.95),mix(g,k>.25?'#4c5b30':'#d8cf7c',k),2.4]);let d='';for(let i=0;i<14;i++)d+=R(x+i*w/13-9,y+h*.56,18,h*.3,5);X.push([d+R(x-10,y+h*.63,w+20,9,2),c.cream,1.2],land(x,y,w,h,.8,.02,mix(g,'#d8cf7c',.25)));for(const k of[c.pink,c.red,c.must,WH]){let s='';for(let i=0;i<9;i++)s+=E(x+q()*w,y+h*(.82+q()*.14),5.5);X.push([s,k,1])}return['#d9ebe4',X]},
 night:(c,x,y,w,h)=>{const q=mulberry(6),X=[[R(x-9,y+h*.4,w+18,h,0),'#7b6f97',h*.2]];let s='';for(let i=0;i<34;i++)s+=E(x+q()*w,y+q()*h*.52,1.6+q()*1.8);X.push([s,'#fbeecf',.6]);const m=[x+w*.3,y+h*.2,h*.085];X.push([E(...m),'#fbe3a4',1.2],land(x,y,w,h,.66,.07,'#4e5a78'));let a=x-14,i=0;while(a<x+w){const b=58+q()*40,k=h*(.2+q()*.16),t=y+h*.86-k,z=['#56608a','#6b5f86','#4a5a7c'][i%3];X.push([R(a,t,b,k,2),z,1.2],[P([a-8,t+4],[a+b/2,t-b*.42],[a+b+8,t+4]),mix(z,'#27304e',.45),1.2],[R(a+b*.18,t+16,b*.22,22,3)+(i%2?'':R(a+b*.6,t+16,b*.22,22,3)),'#ffd27a',.9]);a+=b+4;i++}X.push(land(x,y,w,h,.94,.03,'#3b4a5c'));return[NAVY,X]},
 autumn:(c,x,y,w,h)=>{const q=mulberry(8),X=[...cloudsX(x,y,w,h),land(x,y,w,h,.62,.07,'#d9a860')];[c.cream,mix(c.a,c.cream,.35),c.pink,c.must,c.cream].forEach((z,i)=>{const b=w/4.6,a=x-20+i*(b+6),k=h*(.3+((i*7)%4)*.035),t=y+h*.86-k;X.push([R(a,t,b,k,2),z,1.3],[P([a-9,t+4],[a+b/2,t-b*.4],[a+b+9,t+4]),i%2?c.red:'#8f5a40',1.3],[R(a+b*.16,t+18,b*.24,26,3)+R(a+b*.6,t+18,b*.24,26,3),mix(c.a,c.dark,.4),.9],[R(a+b*.38,t+k-42,b*.24,46,8),c.wood,1])});for(const[a,r]of[[.1,1],[.9,1.15]]){X.push([R(x+w*a-6,y+h*.5,12,h*.42,3),'#7d4d38',1.2]);for(const[k,l]of[['#c9632f',0],['#e59a3f',1],['#f2c062',2]]){let d='';for(let i=0;i<9;i++){const t=q()*6.28,u=Math.sqrt(q());d+=E(x+w*a+Math.cos(t)*u*w*.11*r,y+h*.42+Math.sin(t)*u*h*.15*r-l*5,14)}X.push([d,k,1.8])}}X.push(land(x,y,w,h,.92,.02,'#e6bd7a'));let s='';for(let i=0;i<16;i++)s+=E(x+q()*w,y+h*(.5+q()*.46),4,3);X.push([s,'#d9762f',1]);return['#f8e3bb',X]}};
const glassPane=(p,c,D,view,box,o={})=>{const[sky,X]=VIEW[view](c,...box);p.f(D(o.m||17),o.frame||c.frame,{sh:7});p.f(D(0),sky,{sh:0,x:X})};
const sill=(p,c,a=570,w=520)=>p.f(R(a,486,w,20,8),c.woodL,{sh:5});
const arch=(x,y,w,h)=>m=>`M${x-m} ${y+h+m}V${y+w*.5}C${x-m} ${y-w*.17-m} ${x+w+m} ${y-w*.17-m} ${x+w+m} ${y+w*.5}V${y+h+m}Z`;
const WINDOWS=[
 ['Arch, blossom town',(p,c)=>{win(p,c,610,96,440,390,{arch:1,cols:3,bar:.42,tree:.8,frame:c.frame||c.cream});sill(p,c)}],
 ['Round, green hills',(p,c)=>{const f=c.frame;glassPane(p,c,m=>E(830,290,186+m),'hills',[644,104,372,372],{m:18});p.l('M830 104V476M644 290H1016',f,9);sill(p,c,610,440)}],
 ['Half curtains, garden',(p,c)=>{const f=c.frame;glassPane(p,c,m=>R(600-m,132-m,460+2*m,354+m*2,m?12:3),'garden',[600,132,460,354]);p.l('M753 132V486M907 132V486M600 262H1060',f,9);
   const k=[[check(590,286,480,210,15),c.cream,.8,.75]];for(const[a,b]of[[600,824],[836,1060]]){let d=`M${a} 296H${b}V478`;const n=5,s=(b-a)/n;for(let i=0;i<n;i++)d+=`q${-s/2} 15 ${-s} 0`;p.f(d+'Z',c.pink,{sh:9,x:k});let l='';for(let i=1;i<n;i++)l+=`M${a+i*s} 304q-5 80 0 168`;p.l(l,mix(c.pink,c.red,.3),2.2,{a:.6})}
   p.l('M588 294H1072',c.wood,7);p.f(E(586,294,8)+E(1074,294,8),c.must,{sh:2});let v='M584 112H1076V146';for(let i=0;i<10;i++)v+='q-24.6 32 -49.2 0';p.f(v+'Z',c.pink,{sh:7,x:[[check(580,108,500,60,15),c.cream,.8,.75]]});sill(p,c)}],
 ['Three arches, seaside',(p,c)=>{[[600,146,130],[762,108,136],[930,146,130]].forEach(([x,y,w])=>{glassPane(p,c,arch(x,y,w,486-y),'sea',[600,120,460,366],{m:13});p.l(`M${x} 300H${x+w}M${x+w/2} ${y+14}V486`,c.frame,7)});sill(p,c)}],
 ['Striped awning, autumn street',(p,c)=>{glassPane(p,c,m=>R(596-m,150-m,468+2*m,336+m*2,m?12:3),'autumn',[596,150,468,336]);p.l('M752 150V486M908 150V486',c.frame,9);const n=10,x0=572,s=51.6;for(let i=0;i<n;i++){const a=x0+i*s,b=a+s,t=q=>830+(q-830)*.93;p.f(`M${f1(t(a))} 100H${f1(t(b))}L${f1(b)} 178q${-s/2} 30 ${-s} 0Z`,i%2?c.cream:c.a,{sh:4})}p.f(R(586,90,488,16,6),c.wood,{sh:4});sill(p,c)}],
 ['Evening, string lights',(p,c)=>{for(const x of[600,840]){glassPane(p,c,arch(x,112,220,374),'night',[600,100,460,386],{m:14,frame:c.wood});p.l(`M${x+110} 124V486M${x} 300H${x+220}`,c.wood,8)}sill(p,c);const L=(a,b,y,sag)=>{p.l(`M${a} ${y}Q${(a+b)/2} ${y+sag*2} ${b} ${y}`,DKB,3);for(let i=0;i<7;i++){const t=(i+.5)/7,X=a+(b-a)*t,Y=y+4*sag*t*(1-t);p.f(E(X,Y+10,6.5,8.5),'#ffe08e',{sh:0});const G0=p.M.transformPoint({x:X,y:Y+10});if(!p.noGlow)p.glow(G0.x/p.S,G0.y/p.S,30,30,'#ffce6b',.4)}};L(576,830,92,26);L(830,1084,92,26)}]
];
// ---------- pictures, inside x 1130-1500, y 90-345
const frameP=(p,c,x,y,w,h,o,fn)=>p.at(x,y,1,()=>{const f=o.f||c.wood,b=o.b||8,D=o.oval?(k=>E(0,0,w/2-k,h/2-k)):(k=>R(-w/2+k,-h/2+k,w-2*k,h-2*k,k?3:7));p.f(D(0),f,{sh:5});p.f(D(b),o.bg||c.cream,{sh:0,x:o.x});if(o.mat)p.l(D(b+6),mix(o.bg||c.cream,c.wood,.25),2);fn&&fn();if(o.over){p.l(D(b/2),f,b)}},o.rot||0);
const portrait=(p,kind,o,s,y)=>p.at(0,y,s,()=>critter(p,kind,{build:'dome',arms:'rest',eyes:'dot',shape:{},...o}));
const stemArt=(p,c,k)=>{const g=c.green;if(k===0){stem(p,'M0 38V-14',g,3);for(const[y,s]of[[24,-1],[12,1],[0,-1],[-10,1]])leaf(p,0,y,19,6,s*52,g);petals(p,0,-24,14,5,c.pink,c.must)}else if(k===1){stem(p,'M0 38Q4 0 -2 -30',g,3);for(let i=0;i<5;i++){leaf(p,1,28-i*13,17,7,-58,G(.1));leaf(p,1,28-i*13,17,7,58,G(-.15))}leaf(p,-2,-28,18,7,0,G(.2))}else if(k===2){stem(p,'M0 38V-8M0 20Q-12 4 -14 -8M0 16Q12 4 15 -4',g,3);for(const[x,y]of[[0,-18],[-15,-14],[16,-10]])p.f(C([[0+x,12+y],[-8+x,4+y],[-8+x,-10+y],[-2.5+x,-4+y],[x,-12+y],[2.5+x,-4+y],[8+x,-10+y],[8+x,4+y]],true,.7),c.red,{sh:2});leaf(p,0,36,26,6,-28,G(-.1));leaf(p,0,36,26,6,28,G(.1))}else{stem(p,'M0 38V-6M0 24L-13 2M0 22L14 0',g,3);daisy(p,0,-18,15,9);daisy(p,-15,-2,11,8);daisy(p,16,-4,11,8);leaf(p,0,34,17,6,-64,g);leaf(p,0,34,17,6,64,g)}};
const clockAt=(p,c,x,y,s=.9)=>p.at(x,y,s,()=>props.clock(p,F(c)));
const PICS=[
 ['Three frames and a clock',(p,c)=>{p.at(1190,150,1,()=>props.pic(p,86,100,F(c),'flower'));p.at(1310,190,1,()=>props.pic(p,104,84,{...F(c),hot:c.pink},'cup'));p.at(1440,150,1,()=>props.pic(p,86,100,F(c),'heart'));clockAt(p,c,1250,300)}],
 ['Gallery wall',(p,c)=>{const g=c.must,a=c.a;frameP(p,c,1174,150,78,98,{f:c.wood,bg:mix(c.pink,c.cream,.4)},()=>p.at(0,34,.42,()=>props.tulips(p)));frameP(p,c,1262,128,72,58,{f:g},()=>p.at(-3,18,.9,()=>props.mug(p,c.red,{mark:c.cream})));frameP(p,c,1262,204,70,70,{f:a,oval:1,bg:mix(c.must,c.cream,.5)},()=>p.f(heart(0,2,1.2),c.red,{sh:0}));frameP(p,c,1396,164,150,100,{f:c.wood,bg:VIEW.hills(c,-67,-42,134,84)[0],x:VIEW.hills(c,-67,-42,134,84)[1]});
   frameP(p,c,1172,254,72,72,{f:g},()=>p.at(0,24,.38,()=>props.shortcake(p,{bare:1,plain:1})));frameP(p,c,1346,268,74,88,{f:a,bg:mix(c.a,c.cream,.7)},()=>stemArt(p,c,3));frameP(p,c,1440,262,66,60,{f:c.wood,bg:c.pink,oval:0},()=>p.f(E(0,6,11,9)+E(-14,-5,5,6.5)+E(14,-5,5,6.5)+E(-5,-13,5,6.5)+E(6,-13,5,6.5),c.cream,{sh:0}));clockAt(p,c,1262,290,.86)}],
 ['One big painting',(p,c)=>{const V=VIEW.hills(c,-160,-98,320,196);frameP(p,c,1316,212,350,226,{f:c.must,b:15,bg:V[0],x:V[1]},()=>{p.f(E(-70,84,58,8),c.cream,{sh:0,x:[[check(-130,70,120,30,9),c.red,.7,.55]]});portrait(p,'bear',{sit:1,fur:'honey',eyes:'happy'},.3,82);p.at(-122,82,1,()=>portrait(p,'bunny',{sit:1,bow:c.pink},.27,0));p.at(-58,86,.24,()=>props.shortcake(p,{bare:1,plain:1}))});p.d(R(1148,106,336,212,5),2.6,c.must)}],
 ['Family portraits',(p,c)=>{const L=[[1180,186,'bunny',{bow:c.pink},mix(c.a,c.cream,.55),.36],[1302,186,'bear',{fur:'honey',scarf:c.red},mix(c.pink,c.cream,.35),.42],[1424,186,'cat',{bow:c.red},mix(c.must,c.cream,.4),.38]];for(const[x,y,k,o,b,s]of L)frameP(p,c,x,y,108,144,{oval:1,b:10,f:k==='bear'?c.wood:c.must,bg:b,over:1},()=>portrait(p,k,o,s,k==='bunny'?52:50));clockAt(p,c,1241,304,.84);p.f(heart(1363,300,1.3),c.red,{sh:2})}],
 ['Pressed flowers',(p,c)=>{for(let i=0;i<4;i++)frameP(p,c,1172+i*94,178,80,124,{f:i%2?c.a:c.wood,bg:i%2?c.cream:mix(c.cream,WH,.3),mat:1},()=>stemArt(p,c,i));clockAt(p,c,1313,298,.94)}],
 ['Picture ledge',(p,c)=>{const y=268;const f=(x,w,h,o,fn)=>frameP(p,c,x,y-h/2,w,h,o,fn);f(1188,96,122,{f:c.wood,bg:mix(c.a,c.cream,.55)},()=>portrait(p,'bear',{fur:'cream',scarf:c.red},.36,46));f(1279,72,72,{f:c.must},()=>p.f(heart(0,2,1.3),c.red,{sh:0}));{const V=VIEW.sea(c,-58,-38,116,76);f(1386,128,92,{f:c.a,bg:V[0],x:V[1]})}p.at(1477,y,.62,()=>props.bottle(p));p.f(R(1130,y,376,14,6),c.woodL,{sh:5});p.f(P([1158,y+13],[1172,y+13],[1163,y+34])+P([1464,y+13],[1478,y+13],[1469,y+34]),c.wood,{sh:2});clockAt(p,c,1444,142,.86);p.at(1312,130,1,()=>props.bunting(p,-60,-14,72,-14,18,5,[c.red,c.cream,c.a,c.must,c.pink]))}]
];
const WALLS={shelf:SHELVES,win:WINDOWS,pic:PICS},WALLBOX={shelf:[100,64,440,246],win:[556,64,548,462],pic:[1112,78,410,280]};
const setWall=o=>{for(const k in WALL)WALL[k]=WALLS[k][o[k]]?o[k]:WALL0[k]};
function wallThumb(kind,i,S=1){const was={...WALL};WALL.view=kind==='view'?i:WALL0.view;try{return thumbOf(kind==='view'?'win':kind,kind==='view'?0:i,S)}finally{Object.assign(WALL,was)}}
function thumbOf(kind,i,S){const[x,y,w,h]=WALLBOX[kind],p=new Painter(w,h,S,HC.st);p.noGlow=1;p.at(-x,-y,1,()=>{p.f(R(x-20,y-20,w+40,h+40,0),HC.wall,{sh:0,nl:1,x:[[stripes(x-20-(x-20+20)%92,y-20,w+160,h+40,46),HC.wallD,1.4,.42]]});WALLS[kind][i][1](p,HC)});return p.cv}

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

// v21: landscapes behind the arched window. The frame, bars and sill stay the same; only the view changes.
// Scenes are painted in café coordinates: the glass is x 610-1050, y 70-486, bars at x 757 and 903, y 260.
const vSky=(p,top,low)=>p.f(R(580,50,500,450,0),top,{sh:0,x:[[R(560,230,540,300,0),low,60,.9]]});
const vCloud=(p,x,y,s=1,c='#fffaf2')=>p.f(E(x,y,34*s,11*s)+E(x-14*s,y-8*s,15*s,12*s)+E(x+9*s,y-12*s,19*s,15*s),c,{sh:0,a:.92});
const vHill=(p,pts,col,o={})=>p.f(C([[560,520],...pts,[1100,520]],true,.6),col,{sh:o.sh??5,x:o.x});
const vTree=(p,x,y,s,col,o={})=>p.at(x,y,s,()=>{p.f(R(-4,-26,8,28,3),'#8a5a44',{sh:2});p.f(o.tall?C([[0,-96],[17,-70],[20,-38],[0,-20],[-20,-38],[-17,-70]]):C([[0,-78],[22,-66],[28,-44],[16,-24],[-16,-24],[-28,-44],[-22,-66]]),col,{sh:7});p.l(o.tall?'M-6 -72l3 7M5 -56l-3 7M-8 -42l3 6':'M-10 -60l4 7M8 -54l-4 7M-6 -40l4 6',mix(col,WH,.4),2.2)});
const vFlowers=(p,seed,x,y,w,h,n,cols,r=3.4)=>{const q=mulberry(seed);cols.forEach(k=>{let d='';for(let i=0;i<n;i++)d+=E(x+q()*w,y+q()*h,r*(.8+q()*.4));p.f(d,k,{sh:0,edge:.5})})};
const vLamp=(p,x,y,s,on)=>p.at(x,y,s,()=>{p.l('M0 0V-92','#4d4a4a',4.6);p.f(R(-8,-5,16,6,2),'#4d4a4a',{sh:0});p.f(P([-9,-94],[9,-94],[12,-116],[-12,-116]),on?'#ffe08e':'#fff0c4',{sh:0});p.f(P([-15,-115],[15,-115],[0,-128]),'#4d4a4a',{sh:0});p.l('M-9 -94L-12 -116M9 -94L12 -116','#4d4a4a',2.6)});
const vWin=(p,x,y,w,h,o={})=>{p.f(R(x-w/2-3,y-h-3,w+6,h+6,4),o.f||WH,{sh:0});p.f(R(x-w/2,y-h,w,h,2),o.g,{sh:0});p.l(`M${x} ${y-h}V${y}M${x-w/2} ${y-h*.52}h${w}`,o.f||WH,2.2);if(o.box){p.f(E(x-w*.32,y+1,5)+E(x,y-1,5)+E(x+w*.32,y+1,5),o.box,{sh:0});p.f(R(x-w/2-4,y+3,w+8,7,2),'#8a5a44',{sh:0})}};
// one little shop. x = left, b = ground, w x h = wall
function vShop(p,c,x,b,w,h,o){const L=o.lit,g=L?'#ffd27a':mix(c.a,'#e9f3ee',.55),r=o.roof,top=b-h;p.f(R(x,top,w,h,2),o.col,{sh:7});
  if(o.gable)p.f(P([x-8,top+4],[x+w/2,top-w*.42],[x+w+8,top+4]),r,{sh:5});else p.f(P([x-7,top+4],[x+7,top-24],[x+w-7,top-24],[x+w+7,top+4]),r,{sh:4});
  p.d(o.gable?`M${x+w*.2} ${top-w*.08}h8M${x+w*.5} ${top-w*.24}h8M${x+w*.68} ${top-w*.06}h8`:`M${x+16} ${top-10}h9M${x+w*.5} ${top-14}h9M${x+w-28} ${top-8}h9`,2,r);
  const n=w>90?2:1,wh=Math.min(30,h*.17),ww=wh*.8;for(let i=0;i<n;i++)vWin(p,x+w*(i+.5)/n,top+h*.33,ww,wh,{g,box:o.box&&(i%2?o.box[1]:o.box[0])});
  const sy=b-h*.4,sh=h*.32,dw=w*.24,dl=o.flip?x+7:x+w-dw-7,wl=o.flip?x+dw+16:x+8,wd=w-dw-24;
  p.f(R(wl-3,sy-3,wd+6,sh+6,3),c.wood,{sh:2});p.f(R(wl,sy,wd,sh,2),L?'#ffdf9a':mix(c.cream,'#e9f3ee',.4),{sh:0});if(o.goods)p.at(wl+wd/2,sy+sh-1,o.gs||1,o.goods);p.f(R(dl,b-h*.44,dw,h*.44,dw*.4),o.door||c.wood,{sh:3});p.f(R(dl+5,b-h*.38,dw-10,h*.17,4),g,{sh:0});p.f(E(dl+(o.flip?dw-6:6),b-h*.17,2),c.must,{sh:0});
  const k=6,s=(w+6)/k,ay=sy-15;for(let i=0;i<k;i++)p.f(`M${f1(x-3+i*s+(k/2-i)*1.2)} ${f1(ay)}h${f1(s-1.2)}L${f1(x-3+(i+1)*s)} ${f1(ay+17)}q${f1(-s/2)} 9 ${f1(-s)} 0Z`,i%2?c.cream:o.awn,{sh:2})}
function vStreet(p,c,night){const N=night,q=mulberry(31),D=(k,t=.42)=>N?mix(k,'#3c4674',t):k;
  if(N){vSky(p,'#3d4b7c','#a88aa6');let s='';for(let i=0;i<34;i++)s+=E(620+q()*420,82+q()*130,1.4+q()*1.6);p.f(s,'#fdf1cf',{sh:0,edge:.4,tooth:0});p.f(E(872,128,20),'#fbe5a8',{sh:0,x:[[E(866,122,4)+E(879,134,3),'#efd08a',1]]})}else{vSky(p,'#cfe5e6','#fbe9cf');vCloud(p,806,128,1.05);vCloud(p,968,176,.7)}
  const n2=Object.create(c);for(const k of['cream','a','pink','red','must','wood','woodL','green'])n2[k]=D(c[k],k==='cream'?.3:.36);
  // far end of the street
  vHill(p,[[600,330],[720,306],[830,300],[950,308],[1060,332]],D(mix(c.green,'#cfe0d8',.45)));
  const h3=(x,w,h,k,r)=>{p.f(R(x,372-h,w,h,1),D(k),{sh:3});p.f(P([x-5,375-h],[x+w/2,372-h-w*.5],[x+w+5,375-h]),D(r),{sh:3});p.f(R(x+w*.2,372-h+13,w*.2,12,2)+R(x+w*.6,372-h+13,w*.2,12,2),N?'#ffd27a':mix(c.a,c.dark,.3),{sh:0})};
  h3(770,34,58,c.pink,c.wood);h3(858,36,54,c.must,c.red);p.f(R(809,268,42,106,1),D(c.cream),{sh:4});p.f(P([802,272],[830,226],[858,272]),D(c.a),{sh:4});p.l('M830 228v-13',D(c.wood),3);p.f(E(830,292,12.5),D(c.wood),{sh:0});p.f(E(830,292,9.4),N?'#ffe9b0':WH,{sh:0});p.l('M830 292v-6M830 292l5 3',DKB,2);p.f('M818 374v-24q12 -18 24 0v24Z',D(c.wood),{sh:2});
  // road
  p.f(P([560,500],[560,430],[790,370],[870,370],[1100,430],[1100,500]),D(mix(c.floor,c.cream,.45)),{sh:0});p.f(C([[803,370],[857,370],[900,410],[968,500],[692,500],[760,410]],true,.3),D(mix(c.woodL,'#c9b59b',.45)),{sh:0});
  let co='';for(let r=0;r<8;r++){const y=382+r*r*1.75+r*3,hw=30+(y-370)*.86,m=4+r%2;for(let i=0;i<m;i++){const t=(i+.5+(r%2?.1:-.1))/m;co+=`M${f1(830-hw+t*2*hw-5)} ${f1(y)}q${3+r*.8} -4 ${6+r*1.6} 0`}}p.l(co,D(mix(c.wood,c.woodL,.4)),2.4,{a:.6});
  // near shops
  const T=n2,L=N;
  vShop(p,T,714,404,66,118,{col:D(c.must),roof:D(c.a),awn:T.red,lit:L,box:[c.red,c.pink],goods:()=>{p.f(E(-9,-6,5)+E(3,-6,5)+E(-3,-13,5),c.red,{sh:0});p.f(E(12,-5,5),'#ee9f42',{sh:0})},gs:.8,flip:1});
  vShop(p,T,884,404,66,124,{col:D(mix(c.a,c.cream,.4)),roof:D(c.wood),awn:T.pink,lit:L,gable:1,box:[c.pink,c.red],goods:()=>p.f(R(-14,-12,6,12,1)+R(4,-10,7,10,1),c.red,{sh:0}),gs:.9});
  vShop(p,T,592,446,124,196,{col:D(mix(c.pink,c.cream,.22)),roof:D(c.wood),awn:T.a,lit:L,gable:1,box:[c.red,c.must],goods:()=>{p.at(-22,0,.34,()=>props.shortcake(p,{plain:1}));p.at(18,0,.62,()=>props.croissant(p))}});
  vShop(p,T,946,446,124,186,{col:D(mix(c.cream,c.woodL,.2)),roof:D(c.red),awn:T.must,lit:L,box:[c.pink,c.red],flip:1,goods:()=>{p.at(-20,0,.33,()=>props.tulips(p));p.at(2,0,.36,()=>props.daisies(p));p.at(22,0,.33,()=>props.roses(p))}});
  // hanging sign, bunting, lamps, pots, a bicycle and two neighbours
  p.l('M716 322h22',D(c.wood),3.4);p.f(E(731,337,12),D(c.cream,.2),{sh:2});p.at(730,344,.36,()=>props.mug(p,c.red,{plain:1}));
  p.l('M716 262Q830 306 946 262',D(c.wood),2);for(let i=0;i<11;i++){const t=(i+.5)/11,x=716+230*t,y=262+88*t*(1-t);if(N)p.f(E(x,y+5,4,5),'#ffe08e',{sh:0});else p.f(P([x-7,y],[x+7,y],[x,y+14]),[c.red,c.cream,c.a,c.must,c.pink][i%5],{sh:0})}
  vLamp(p,752,432,.78,N);vLamp(p,914,432,.78,N);if(N)for(const x of[752,914])p.f(E(x,350,26),'#ffe08e',{sh:0,a:.22,edge:9});
  p.at(934,456,.36,()=>props.cyclamen(p));p.at(690,474,.4,()=>props.marigold(p));
  p.at(985,474,.62,()=>{const k=D(c.a,.25);p.l(E(-26,-17,16)+E(28,-17,16),'#5a4b44',3.2);p.l('M-26 -17L-8 -42H18L28 -17M-26 -17H2L18 -42M2 -17L-10 -46M18 -42l-3 -12h10',k,4);p.l('M-17 -47h13',c.wood,5);p.f(R(22,-58,22,15,4),BIS,{sh:2});p.f(E(27,-60,5)+E(38,-60,5),c.red,{sh:0});p.f(E(33,-64,5),c.pink,{sh:0})});
  p.at(806,438,.17,()=>critter(p,'bunny',{build:'dome',arms:'rest',eyes:'dot',shape:{},top:c.pink,knit:1}));p.at(848,442,.19,()=>critter(p,'bear',{build:'dome',arms:'wave',eyes:'happy',shape:{},fur:'bear',top:c.must,knit:1}))}
const VIEWS=[
 ['Blossom town',null],
 ['Little shop street',(p,c)=>vStreet(p,c,0)],
 ['Shop street at night',(p,c)=>vStreet(p,c,1)],
 ['Hills and a cottage',(p,c)=>{const g=c.green;vSky(p,'#cfe5e6','#fdf0d2');p.f(E(958,150,27),'#f9d777',{sh:0});vCloud(p,700,168,1.1);vCloud(p,872,120,.8);vHill(p,[[600,322],[700,286],[820,318],[940,280],[1070,312]],mix(g,'#cfe0d8',.5));vHill(p,[[600,350],[740,352],[880,322],[1070,356]],mix(g,'#e6dc8c',.4));
   vTree(p,700,372,.62,mix(g,'#4c5b30',.25));vTree(p,672,378,.5,mix(g,'#d8cf7c',.3),{tall:1});vHill(p,[[600,402],[720,378],[860,372],[980,392],[1070,372]],mix(g,'#d8cf7c',.2));p.f(C([[884,378],[902,378],[884,416],[822,446],[846,500],[752,500],[776,440],[850,404]],true,.6),'#f3dca8',{sh:0});
   p.at(896,382,1,()=>{p.f(R(-40,-52,80,54,2),c.cream,{sh:6});p.f(R(18,-104,13,34,2),c.wood,{sh:2});p.f(P([-52,-48],[-30,-88],[30,-88],[52,-48]),c.red,{sh:6});p.d('M-22 -74h9M4 -78h9M-34 -58h9M22 -60h9',2.2,c.red);p.f('M-9 2v-26q9 -13 18 0v26Z',c.wood,{sh:2});vWin(p,-25,-16,14,16,{g:'#a9d0cf',box:c.pink});vWin(p,26,-16,14,16,{g:'#a9d0cf',box:c.pink});p.l('M25 -110q-9 -9 0 -18q8 -8 0 -16',WH,5,{a:.7})});
   vTree(p,968,394,.86,mix(g,'#4c5b30',.15));vTree(p,1012,404,1.05,mix(g,'#d8cf7c',.15));for(const[x,y,s]of[[688,424,.9],[742,412,.7],[654,446,1.05]])p.at(x,y,s,()=>{p.l('M-7 -3v7M6 -3v7',DKB,3);p.f(E(-8,-10,8)+E(0,-14,9)+E(8,-10,8)+E(0,-7,10,7),WH,{sh:3});p.f(E(15,-13,5.5,6.5),'#6d574b',{sh:0})});vHill(p,[[600,466],[760,482],[900,476],[1070,452]],mix(g,'#5c6b34',.12));vFlowers(p,4,606,466,440,20,14,[WH,c.pink,c.must])}],
 ['Harbor and lighthouse',(p,c)=>{const g=c.green;vSky(p,'#cbe4ea','#fdeed6');p.f(E(704,166,25),'#f9d777',{sh:0});vCloud(p,812,130,1.1);vCloud(p,966,196,.75);p.l('M868 186q7 -8 13 0q7 -8 13 0M906 166q6 -7 11 0q6 -7 11 0',DKB,2.6);p.f(C([[590,330],[700,304],[800,322],[840,336],[590,344]],true,.6),mix(g,'#a9cdd0',.45),{sh:0});p.f(R(570,330,520,170,0),'#7fb6c4',{sh:0,x:[[R(560,410,540,100,0),'#a5d0d2',26,.8]]});p.l('M632 356h22M706 372h30M790 350h18M812 392h30M664 404h26M880 372h16M742 420h22','#e4f3f0',3,{a:.85});
   p.f(C([[924,356],[960,330],[1080,318],[1090,440],[1000,428],[944,396]],true,.7),mix(g,'#d8cf7c',.15),{sh:8});p.f(C([[916,366],[946,350],[944,398],[1000,430],[1090,440],[1090,460],[990,446],[930,410]],true,.5),'#b89a80',{sh:5});
   p.at(990,346,1,()=>{p.f(P([-19,2],[19,2],[13,-112],[-13,-112]),WH,{sh:6});p.f(P([-17.4,-24],[17.4,-24],[16,-48],[-16,-48])+P([-15,-70],[15,-70],[13.6,-94],[-13.6,-94]),c.red,{sh:3});p.f(R(-17,-120,34,9,2),c.wood,{sh:0});p.f(R(-10,-138,20,19,2),'#ffe08e',{sh:0});p.f('M-13 -137Q0 -160 13 -137Z',c.red,{sh:2});p.f('M-6 2v-14q6 -9 12 0v14Z',c.wood,{sh:0})});p.at(1030,356,1,()=>{p.f(R(-16,-26,34,28,2),c.cream,{sh:3});p.f(P([-22,-24],[1,-46],[24,-24]),c.a,{sh:3});p.f(R(-5,-14,10,16,3),c.wood,{sh:0})});
   for(const[x,y,s,a,b]of[[742,408,1.15,c.red,c.cream],[856,366,.66,c.must,c.cream],[650,374,.6,c.cream,c.pink]])p.at(x,y,s,()=>{p.f(P([3,-12],[3,-76],[38,-12]),a,{sh:3});p.f(P([-3,-12],[-3,-62],[-27,-12]),b,{sh:3});p.l('M0 -8V-82',c.wood,3);p.f('M-32 -9H38L27 9H-20Z',c.wood,{sh:3});p.l('M-26 -3H32',c.cream,2.2)});
   p.f(C([[560,452],[690,440],[820,462],[930,452],[1100,470],[1100,520],[560,520]],true,.5),'#f5dfae',{sh:0});p.at(890,484,.62,()=>{p.l('M0 0V-66',c.wood,4);for(let i=0;i<4;i++)p.f(`M0 -78Q${-46+i*23} -74 ${-46+i*23} -46H${-23+i*23}Q${-23+i*23} -74 0 -78Z`,i%2?c.cream:c.pink,{sh:2})});p.f(E(654,470,7,4)+E(946,478,6,4),mix(c.pink,WH,.3),{sh:0})}],
 ['Tulip fields and a windmill',(p,c)=>{const g=c.green;vSky(p,'#d3e8ea','#fdf0d6');vCloud(p,690,150,1.15);vCloud(p,940,130,.9);vCloud(p,850,196,.6);vHill(p,[[600,326],[740,314],[900,322],[1070,314]],mix(g,'#cfe0d8',.45));vTree(p,650,338,.5,mix(g,'#d8cf7c',.15));vTree(p,682,340,.42,mix(g,'#4c5b30',.2));vTree(p,1010,338,.5,mix(g,'#4c5b30',.15));vTree(p,980,340,.4,mix(g,'#d8cf7c',.2));
   p.f(R(570,334,520,170,0),mix(g,'#d8cf7c',.15),{sh:0});const K=[c.red,c.must,c.pink,'#a78bc9',c.cream,c.red,c.must,c.pink,'#a78bc9'];K.forEach((k,i)=>{const a=-4.5+i,f=t=>[830+(a+t)*44,336],b=t=>[830+(a+t)*150,506];p.f(P(f(.12),f(.88),b(.88),b(.12)),mix(k,g,.12),{sh:0});let d='',l='';for(let r=0;r<8;r++){const t=.06+r*r*.0175,y=336+170*t,w0=44+106*t;for(let j=0;j<3;j++){const x=830+(a+.28+j*.22)*w0,s=1.6+t*5.4;if(x>600&&x<1060){d+=`M${f1(x-s)} ${f1(y-s*1.3)}l${f1(s*.6)} ${f1(s*.7)}l${f1(s*.4)} ${f1(-s)}l${f1(s*.4)} ${f1(s)}l${f1(s*.6)} ${f1(-s*.7)}q${f1(s*.4)} ${f1(s*2.4)} ${f1(-s)} ${f1(s*2.5)}q${f1(-s*1.4)} ${f1(-s*.1)} ${f1(-s)} ${f1(-s*2.5)}Z`;l+=`M${f1(x)} ${f1(y+s)}v${f1(s*1.5)}`}}}p.l(l,mix(g,'#4c5b30',.25),2);p.f(d,mix(k,k===c.cream?c.pink:WH,.42),{sh:1.5,edge:.6})});
   p.at(812,350,1,()=>{p.f(P([-30,2],[30,2],[19,-92],[-19,-92]),c.cream,{sh:8});p.f(C([[-23,-90],[-14,-114],[0,-122],[14,-114],[23,-90]],true,.7),c.wood,{sh:4});p.f(R(-34,-34,68,7,2),c.wood,{sh:0});p.f('M-9 2v-22q9 -12 18 0v22Z',c.wood,{sh:2});vWin(p,0,-48,13,15,{g:'#a9d0cf'});for(let i=0;i<4;i++)p.at(0,-98,1,()=>{p.l('M0 0V-72',c.wood,3.4);p.f(R(1,-72,17,50,2),WH,{sh:2});p.l('M9.500 -72v50M1 -56h17M1 -39h17',mix(c.woodL,c.wood,.35),1.8)},22+i*90);p.f(E(0,-98,5),c.red,{sh:0})})}],
 ['Mountain lake',(p,c)=>{const g=c.green;vSky(p,'#d5e6ea','#fbe3cf');vCloud(p,690,160,.95);vCloud(p,980,140,.8);p.f(P([570,350],[668,206],[744,300],[800,350]),'#a9b7c6',{sh:7});p.f(P([700,350],[838,158],[960,350]),'#93a6ba',{sh:9});p.f(P([880,350],[984,214],[1100,350]),'#a9b7c6',{sh:7});p.f(P([838,158],[868,199],[852,192],[842,208],[828,194],[808,200])+P([668,206],[688,231],[674,228],[664,240],[651,231])+P([984,214],[1005,239],[990,235],[979,247],[965,239]),'#fff6ea',{sh:2});
   vHill(p,[[600,336],[720,342],[830,332],[960,344],[1070,330]],mix(g,'#a9bfae',.3));for(const[x,s,k]of[[626,.72,.2],[660,.9,.05],[694,.62,.25],[964,.66,.2],[996,.94,.05],[1034,.76,.22]])vTree(p,x,366,s,mix(g,'#4c6b4c',k+.1),{tall:1});p.f(C([[570,372],[700,358],[840,362],[960,358],[1090,372],[1090,470],[570,470]],true,.4),'#8fc0cc',{sh:0,x:[[P([700,364],[838,440],[960,364]),'#7fa9bd',5,.7],[R(560,430,540,60,0),'#b5dadb',18,.8]]});p.l('M640 392h26M730 404h30M900 390h24M950 416h34M690 430h26M850 428h20','#e6f4f1',3,{a:.85});
   p.at(838,418,1,()=>{p.at(-2,-4,.3,()=>critter(p,'bear',{build:'dome',arms:'rest',eyes:'happy',shape:{},fur:'honey',top:c.red,knit:1}));p.f('M-46 -16Q0 -4 46 -16Q38 10 24 11H-24Q-38 10 -46 -16Z',c.wood,{sh:4});p.l('M-38 -7Q0 3 38 -7',c.woodL,2.4);p.l('M26 -20L56 12',c.woodL,4);p.l('M-34 17q34 6 68 0','#e6f4f1',3)});
   vHill(p,[[600,452],[700,446],[800,474],[920,470],[1070,440]],mix(g,'#d8cf7c',.12));vFlowers(p,9,606,462,130,24,9,[WH,c.must,c.pink]);vFlowers(p,12,930,462,120,24,9,[WH,c.pink,c.red]);p.at(1000,470,.62,()=>{p.f(R(-34,-30,68,8,2)+R(-34,-18,68,7,2),c.wood,{sh:2});p.f(R(-28,-12,6,16,1)+R(22,-12,6,16,1),c.wood,{sh:0})})}],
 ['Autumn park',(p,c)=>{const q=mulberry(5);vSky(p,'#f6e2b8','#fbeed2');vCloud(p,820,136,1.05,'#fffaf0');vHill(p,[[600,318],[740,296],[880,312],[1070,290]],'#e2b46c');[[636,326,.7,'#d9762f',1],[676,330,.8,'#e59a3f'],[724,330,.6,'#c9632f',1],[934,328,.65,'#e8b75c'],[976,328,.85,'#cf6a34',1],[1024,326,.75,'#e59a3f']].forEach(([x,y,s,k,t])=>vTree(p,x,y,s,k,{tall:t}));vHill(p,[[600,350],[760,340],[900,344],[1070,336]],'#e9c27a');p.f(C([[812,342],[850,342],[884,400],[990,506],[660,506],[772,402]],true,.45),'#f8e4b8',{sh:0});
   const big=(x,y,s,K)=>p.at(x,y,s,()=>{p.f('M-10 4Q-4 -60 -8 -110H8Q4 -60 12 4Z','#7d4d38',{sh:4});p.l('M0 -78L-34 -116M2 -88L34 -126','#7d4d38',7);K.forEach((k,j)=>{let d='';for(let i=0;i<9;i++){const a=q()*6.28,u=Math.sqrt(q());d+=E(Math.cos(a)*u*62,-140-j*7+Math.sin(a)*u*46,20)}p.f(d,k,{sh:5})})});big(660,462,1.05,['#c9632f','#e08a38','#f0b552']);big(1008,456,1.1,['#d07a34','#e8a547','#f4cc74']);
   vLamp(p,896,424,.84);p.at(766,436,.8,()=>{p.f(R(-34,-44,68,9,3)+R(-34,-31,68,8,3)+R(-38,-18,76,8,3),c.wood,{sh:2});p.l('M-30 -12V4M30 -12V4M-33 -44V-14M33 -44V-14','#4d4a4a',4)});p.at(772,424,.21,()=>critter(p,'squirrel',{build:'sitter',arms:'hold',eyes:'dot',shape:{},top:c.red,knit:1,thing:c.a}));vFlowers(p,7,606,140,440,340,9,['#d9762f','#c9632f','#f0b552'],3.6);vFlowers(p,17,606,440,440,44,16,['#d9762f','#c9632f','#e59a3f'],4)}],
 ['Garden with a pond',(p,c)=>{const g=c.green;vSky(p,'#d6ebe4','#fdf2d6');vCloud(p,716,150,1);vCloud(p,944,166,.85);[[624,340,1,.2],[676,336,1.25,-.1],[738,336,.95,.3],[930,336,1,.25],[986,338,1.3,-.05],[1040,340,1,.2]].forEach(([x,y,s,k])=>vTree(p,x,y,s,G(k)));p.f(R(570,332,520,180,0),G(.22),{sh:0});let f='';for(let x=606;x<1056;x+=21)if(x<796||x>856)f+=`M${x} 366V326l6 -8l6 8V366Z`;p.f(f,WH,{sh:2});p.f(R(596,342,200,6,2)+R(868,342,200,6,2),WH,{sh:0});
   p.l('M798 370V300Q830 252 862 300V370',c.wood,7);p.f([[800,330],[800,304],[812,284],[830,276],[848,284],[860,306],[862,334]].map(([x,y])=>E(x,y,9)).join(''),G(-.1),{sh:3});vFlowers(p,3,796,274,70,64,7,[c.pink,c.red],4);p.f(C([[812,366],[850,366],[846,404],[800,430],[812,500],[740,500],[748,430],[806,400]],true,.6),'#f3dca8',{sh:0});
   p.f(C([[866,430],[930,406],[1010,414],[1044,442],[990,470],[900,468]],true,.8),'#b9a48e',{sh:3});p.f(C([[876,432],[932,413],[1006,420],[1032,442],[986,462],[904,460]],true,.8),'#8fc7cf',{sh:0});p.l('M910 446h22M966 430h20','#e6f4f1',3);for(const[x,y]of[[908,430],[990,450]]){p.f(E(x,y,12,5),G(-.1),{sh:0});p.f(E(x,y-3,4.4),c.pink,{sh:0})}p.at(956,446,.8,()=>{p.f(C([[-18,-4],[-22,-14],[-8,-10],[4,-12],[6,-26],[14,-32],[22,-24],[18,-12],[14,-1],[-8,2]],true,.8),WH,{sh:3});p.f(P([21,-26],[30,-23],[21,-20]),'#ee9f42',{sh:0});p.f(E(15,-26,1.7),DKB,{sh:0})});
   vFlowers(p,8,604,378,130,26,10,[c.pink,WH,c.must],4.4);vFlowers(p,21,876,376,170,20,9,[c.red,WH,c.must],4.2);p.at(658,470,.55,()=>props.roses(p));p.at(706,478,.5,()=>props.daisies(p));p.at(676,430,.2,()=>critter(p,'bunny',{build:'dome',arms:'wave',eyes:'happy',shape:{},x:0,bow:c.red}))}]
];
function archWindow(p,c){const V=VIEWS[WALL.view];if(!V[1]){win(p,c,610,96,440,390,{arch:1,cols:3,bar:.42,tree:.8,frame:c.frame||c.cream});sill(p,c);return}
  const x=610,y=96,w=440,h=390,ar=w*.42,S=p.M.a,D=m=>`M${x-m} ${y+h+m}V${y+ar}C${x-m} ${y-ar*.32-m} ${x+w+m} ${y-ar*.32-m} ${x+w+m} ${y+ar}V${y+h+m}Z`,ox=590,oy=60,fr=c.frame||c.cream;
  p.f(D(18),fr,{sh:9});const v=new Painter(480,446,S,p.st),m=new Painter(480,446,S,p.st);v.at(-ox,-oy,1,()=>V[1](v,c));m.at(-ox,-oy,1,()=>m.f(D(0),'#ffffff',{sh:0}));v.g.globalCompositeOperation='destination-in';v.g.drawImage(m.cv,0,0);const q=p.M.transformPoint({x:ox,y:oy});p.g.drawImage(v.cv,Math.round(q.x),Math.round(q.y));
  let b='';for(let i=1;i<3;i++)b+=`M${x+w*i/3} ${f1(y+ar*.1)}V${y+h}`;p.l(b+`M${x} ${y+h*.42}H${x+w}`,fr,9);p.f(R(x-34,y+h+8,w+68,20,8),c.woodL,{sh:6});sill(p,c)}
WINDOWS[0]=['Arch',archWindow];WALLS.view=VIEWS;WALLBOX.view=WALLBOX.win;WALLS.chair=CHAIRS;WALLBOX.chair=[-150,-242,300,256];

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

// v13: arms and paws are one shape
const WINAT=[830*.05,-54,.95]; // lifts the window, a touch smaller, so its sill clears the wall paneling
const V19={
 morning(p,c){const hz=596;wallFloor(p,c,-20,-20,1640,hz,920,{stripe:46,panel:140,tiles:c.tile2||mix(c.floor,c.cream,.75)});{let d='';for(let i=10;i<1600;i+=92)d+=R(i,hz-106,64,78,3);p.d(d,2.6,c.panel)}p.f(P([640,600],[1010,600],[1190,900],[640,900]),c.beam||'#fff6d8',{sh:0,a:.42,edge:12,nl:1,nr:1,tooth:0});
  p.at(...WINAT,()=>{WINDOWS[WALL.win][1](p,c);
  if(WALL.win)for(const[x,k,s]of[[646,'roses',.76],[738,'daffodils',.74],[926,'cyclamen',.74],[1016,'violet',.78]])p.at(x,488,s,()=>props[k](p))});
  SHELVES[WALL.shelf][1](p,c);
  p.at(306,548,1.06,()=>critter(p,'bear',{build:'dome',fur:'cream',apron:c.pink,arms:'wave',mark:c.cream}));counter(p,c,70,470,540,152,{kind:'tile',col:c.a});p.d(R(82,508,516,108,6),3,c.a);p.d('M66 486H614',2.4,c.woodL);
  p.at(150,468,.95,()=>props.machine(p,c.pink,{m:c.cream}));p.at(556,471,.8,()=>props.dome(p));
  PICS[WALL.pic][1](p,c);
  // window bench with cushions
  p.f(R(1130,470,440,150,26),c.a,{sh:14,x:[[stripes(1150,480,400,130,34),mix(c.a,c.cream,.35),1.2,.7]]});p.d(R(1140,480,420,130,20),3,c.a);p.at(1190,590,1,()=>props.cushion(p,c.pink,{heart:c.cream}));p.at(1520,590,1,()=>props.cushion(p,c.must,{check:c.cream}));p.f(R(1112,592,476,52,18),mix(c.a,c.cream,.25),{sh:8}).f(R(1130,640,440,40,6),c.wood,{sh:5});p.d('M1126 630H1574',2.6,c.a);p.d('M1140 668H1560',2.4,c.wood);
  p.at(1226,652,.96,()=>critter(p,'mouse',{build:'onepiece',sit:1,arms:'rest',top:c.must,eyes:'happy',shape:{bh:.92,bw:.97}}));p.at(1466,652,.96,()=>critter(p,'bunny',{build:'dome',sit:1,arms:'hold',bow:c.pink}));p.at(1356,752,1,()=>{shadow4(p,c,0,4,120,18);props.table(p,270,122,T(c),{cloth:c.cream,check:c.pink});p.at(-52,-112,.74,()=>props.shortcake(p));p.at(34,-110,.56,()=>props.creamSoda(p))});
  p.at(512,690,.92,()=>{shadow4(p,c,0,2,84,14);critter(p,'tiger',{build:'dome',scarf:c.red,arms:'rest'})});p.at(724,716,1,()=>{shadow4(p,c,0,4,92,16);critter(p,'bear',{build:'dome',fur:'honey',apron:c.cream,arms:'tray',eyes:'happy',mark:c.red})});
  p.at(300,846,1,()=>{shadow4(p,c,0,6,92,17);p.f('M-46 -60l-8 62h15l9 -60ZM46 -60l8 62h-15l-9 -60Z',c.wood,{sh:4});p.at(0,-46,.92,()=>critter(p,'hedgehog',{build:'onepiece',sit:1,arms:'book',shape:{bh:.93}}))});p.at(140,874,1,()=>{shadow4(p,c,0,2,84,14);props.table(p,180,104,T(c));p.at(0,-98,.78,()=>props.coffeeCup(p));props.steam(p,0,-160,34)});
  shadow4(p,c,880,874,230,28);p.at(1018,860,1.12,()=>CHAIRS[WALL.chair][1](p,c));p.at(850,872,1,()=>props.table(p,300,138,T(c),{cloth:c.pink,check:c.cream}));p.at(784,742,.82,()=>props.bottle(p));p.at(880,744,.62,()=>{p.f(P([-52,-74],[40,-84],[54,2],[-40,10]),c.cream,{sh:5});p.l('M-20 -38l50 -5M-16 -20l50 -5',mix(c.wood,c.cream,.2),4);p.f(heart(-2,-60,.7),c.red,{sh:0,nl:1})});
  shadow4(p,c,1500,884,120,16);p.at(1420,884,.8,()=>props.wateringCan(p,1));p.at(1530,890,1.3,()=>props.tulips(p));
  for(const x of[230,430])p.at(x,-10,1,()=>props.pendant(p,30,c.a,{tulip:1}));p.at(1330,-10,1.1,()=>props.pendant(p,30,c.a,{tulip:1}));
  p.glow(830,290,560,430,'#fff3cf',.12);p.finish({vig:.04,vc:'#c58f62',paper:.03*(window.GRAIN??.55)})}
};

function draw19(S=1){const c=TH.honey,p=new Painter(W,H,S,c.st);V19.morning(p,c);return p.cv}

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

// v36: the café window, matching the street outside. Blossom trees close to the glass, a plain town silhouette far behind
function vBlossom(p,c){const was=stTQ;stTQ={x:525,y:960,sx:1,sy:1,w:.92}; // picture coordinates, leaf edge a touch smaller than the street tree
  const dk=mix(mix(c.pink,c.red,.62),c.wood,.24),deep=mix(c.pink,c.red,.42),mid=mix(c.pink,c.red,.1),lt=mix(c.pink,WH,.42),hi=mix(mix(c.pink,WH,.72),c.cream,.35),bark=mix(c.wood,c.cream,.06),bk=mix(c.wood,c.dark||'#4a2b2a',.25);
  vSky(p,'#dcebe2','#fdeacb');p.f(E(862,206,30),'#fff3cf',{sh:0,edge:2});
  // the town: one flat shape per layer, no windows
  const far=mix(c.a,'#f7e6cb',.76),near=mix(c.a,'#f3e0c4',.54),
    house=(x,w,h,g)=>g?P([x,470],[x,430-h],[x+w/2,430-h-g],[x+w,430-h],[x+w,470]):P([x,470],[x,430-h],[x+w,430-h],[x+w,470]);
  p.f([[590,72,62,22],[652,54,70,20],[722,78,46,20],[768,50,76,20],[844,74,54,20],[898,54,72,20],[970,80,50,20],[1020,60,60,20]].map(a=>house(...a)).join(''),far,{sh:0,nr:1});
  p.f([[584,64,34,24],[648,70,20,24],[718,60,42,26],[778,36,104,44],[814,72,26,24],[886,54,48,26],[940,74,22,24],[1014,60,44,26]].map(a=>house(...a)).join('')+R(733,356,9,26,0)+R(866,384,9,24,0)+R(898,350,9,26,0)+R(990,390,9,22,0),near,{sh:0,nr:1});
  p.l('M796 284v-17',near,3);p.f(E(796,346,9.5),mix(near,'#fdf3dd',.7),{sh:0});
  // soft ground
  vHill(p,[[600,424],[720,412],[850,420],[960,410],[1070,424]],mix(c.green,'#f3e0b4',.5),{sh:3});vHill(p,[[600,462],[740,446],[880,458],[1070,440]],mix(c.green,'#ecd79a',.26),{sh:5});
  // the near tree, left, running off the glass
  stMass(p,81,[[700,250,74,46],[640,300,66,40],[770,160,90,56]],dk,[[690,276,80,18,mix(dk,c.wood,.35),14,.5]],{sh:4});
  p.f(C([[606,520],[622,440],[624,360],[612,250],[650,250],[662,330],[664,420],[682,520]],true,.6),bark,{sh:10});p.d('M640 372V432M650 446V486M631 430V470',2.2,bark);
  p.l('M652 306Q700 262 744 224T812 176',bk,13);p.l('M712 252Q744 250 768 232',bk,7);
  stMass(p,82,[[650,120,120,80],[768,100,92,56],[838,94,60,44],[800,146,56,34]],mid,[[730,184,130,22,deep,16,.8],[806,176,54,12,deep,10,.7],[660,104,78,38,lt,14,.92],[644,86,42,20,hi,10,.88],[786,110,62,30,lt,12,.92],[776,98,36,16,hi,9,.88],[846,96,28,18,lt,10,.85]]);
  stMass(p,83,[[626,218,72,50],[690,206,46,36]],mid,[[650,256,80,16,deep,14,.8],[634,204,46,26,lt,12,.95],[626,190,26,13,hi,8,.9]]);
  // the second tree leans in from the right
  stMass(p,84,[[996,206,56,46],[1034,270,50,44],[946,136,48,34]],dk,[[1026,296,50,14,mix(dk,c.wood,.35),12,.5]],{sh:4});
  stMass(p,85,[[1006,130,78,52],[944,96,54,36],[1034,204,52,44]],mid,[[996,172,70,14,deep,14,.8],[1034,238,44,12,deep,11,.7],[992,122,46,26,lt,12,.95],[980,112,26,13,hi,8,.9],[1030,190,26,19,lt,10,.92],[938,98,28,16,lt,10,.85]]);
  // flowers on the leaves, petals on the air
  for(const[x,y,r]of[[628,112,12],[706,132,12],[770,112,11],[838,112,10],[652,226,11],[700,196,10],[948,112,10],[1002,146,11],[1030,204,10]])petals(p,x,y,r,5,'#fff3e6',c.red,{m:.2,rot:x});
  let d='';for(const[x,y,a]of[[812,236,20],[866,268,-30],[742,322,40],[902,342,15],[948,300,-20],[836,392,30],[708,398,-35],[980,392,10],[770,442,-10],[914,446,35]]){const t=a*.01745,X=Math.cos(t)*6,Y=Math.sin(t)*6;d+=`M${f1(x-X)} ${f1(y-Y)}Q${f1(x+Y)} ${f1(y-X)} ${f1(x+X)} ${f1(y+Y)}Q${f1(x-Y*.8)} ${f1(y+X*.8)} ${f1(x-X)} ${f1(y-Y)}Z`}
  p.f(d,mix(c.pink,c.red,.12),{sh:0,edge:.5});stTQ=was}
VIEWS.push(['Blossom branches',vBlossom]);WALL0.view=WALL.view=VIEWS.length-1;
// the gallery wall as plain frames: same places and sizes, one flat color in each
WALLS.pic.push(['Plain color frames',(p,c)=>{const w=c.wood,g=c.must,a=c.a,soft=(k,t=.4)=>mix(k,c.cream,t);
  for(const[x,y,W,H,f,bg,oval]of[[1174,150,78,98,w,soft(c.pink,.2)],[1262,128,72,58,g,c.cream],[1262,204,70,70,a,soft(g),1],[1396,164,150,100,w,soft(a,.45)],[1172,254,72,72,g,soft(c.red,.3)],[1346,268,74,88,a,soft(c.pink,.5)],[1440,262,66,60,w,soft(g,.2)]])frameP(p,c,x,y,W,H,{f,bg,oval});clockAt(p,c,1262,290,.86)}]);WALL0.pic=WALL.pic=WALLS.pic.length-1;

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

// The café's colour scheme: twelve colours to choose, every lighter or darker shade is worked out from them.
const HC=TH.honey;
const PAL_KEYS=[['wall','Walls'],['panel','Wall panels'],['floor','Floor'],['wood','Dark wood'],['woodL','Light wood'],['cream','Cream and white'],['a','Counter, bench and lamps'],['pink','Cloths and chair'],['red','Mugs and hearts'],['must','Mustard'],['green','Plants'],['sky','Sky']];
const PAL0={wall:'#e6b27c',panel:'#a86440',floor:'#e8bb80',wood:'#8a4d31',woodL:'#f7dcae',cream:'#fcedcf',a:'#4f9a8e',pink:'#efaa9e',red:'#cf5d4a',must:'#e8b75c',green:'#8f9f5c',sky:'#f7e3bd'};
const scheme=(...v)=>Object.fromEntries(PAL_KEYS.map(([k],i)=>[k,'#'+v[i]]));
const SCHEMES=[['Light honey',PAL0],
 ['Strawberry milk',scheme('f4c6be','d98c86','f3d9b8','9a5a48','fbe6cf','fff4e6','86b39c','f3a0a2','d4575a','f0c36d','8fa86a','fde3dc')],
 ['Matcha garden',scheme('d5d9a8','7f9460','ead6a6','7d5537','f3e3b8','fdf5dc','6d8f5a','f2b8a0','cf6a4c','e6bc5a','7d9a4e','eaf0cf')],
 ['Blueberry',scheme('b9cfe0','5f7fa3','ecd3a8','7a5140','f6e2c0','fff6e4','4f78a8','f0aeb0','d8604f','efc264','86a06a','dcebf2')],
 ['Lavender',scheme('d9c6e3','9479ad','efd8bd','7d5560','f8e6d2','fff5ec','8c77b5','f0a9bd','cf5f7d','f0cb78','8fa777','f3e2ee')],
 ['Lemon',scheme('f8e08e','e0a548','f4dfb4','a0683a','fdeec6','fffaea','5fa79b','f6b39b','e06b4a','efb83f','93ae5c','e6f1ea')],
 ['Mint and peach',scheme('bfe0cf','e79f82','f6dcb9','94593f','fcebcd','fffaf0','5aa893','f7b39e','df6650','f2c565','7fa968','fdebd8')],
 ['Cocoa evening',scheme('8a5f4c','5c3a30','b98557','5f3a2b','e0b684','f7e3c0','3f7f78','dc958a','bd4f40','dfa848','7c8c52','f3c79a')]];
const HONEY={...HC},DET2=HC.st.det2;HC.st={...HC.st};
const asHex=v=>typeof v==='string'?v:'#'+v.map(n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,'0')).join(''),sh=(c,k)=>asHex(hex(c).map(v=>v*k)),mx=(a,b,t)=>asHex(mix(a,b,t));
// changes the shared colours in place, so the café, characters and pieces all follow
function setPalette(P){P={...PAL0,...P};const n=k=>P[k]!==PAL0[k];for(const k in HONEY)if(k!=='st')HC[k]=HONEY[k];HC.st.det2=DET2;
 for(const k in P)if(k!=='sky'&&n(k))HC[k]=P[k];
 if(n('wall')){HC.wallL=mx(P.wall,'#ffffff',.24);HC.wallD=sh(P.wall,.92)}if(n('panel'))HC.panelD=sh(P.panel,.8);
 if(n('floor')){HC.floorD=sh(P.floor,.82);HC.tile2=mx(P.floor,'#fff8e8',.6);HC.beam=mx(P.floor,'#fffbe0',.7)}
 if(n('wood'))HC.dark=sh(P.wood,.65);if(n('wood')||n('woodL'))HC.st.det2=mx(P.woodL,P.wood,.25);
 if(n('pink')||n('red'))HC.cush=mx(P.pink,P.red,.32);if(n('cream'))HC.frame=mx(P.cream,'#ffffff',.3);if(n('sky'))HC.sky=[P.sky,mx(P.sky,P.pink,.25)]}

// The individual pieces, each on its own see-through canvas.
const CAST=[
 {id:'barista',name:'Barista bear',kind:'bear',o:{build:'dome',fur:'cream',apron:'pink',arms:'wave',eyes:'dot'}},
 {id:'waiter',name:'Waiter bear',kind:'bear',o:{build:'dome',fur:'honey',apron:'cream',arms:'tray',eyes:'happy'}},
 {id:'baker',name:'Baker bear',kind:'bear',o:{build:'dome',fur:'bear',apron:'a',arms:'cake',eyes:'dot',hat:'chef'},shape:{bw:1.05}},
 {id:'sleepy',name:'Sleepy bear',kind:'bear',o:{build:'dome',sit:1,fur:'cocoa',top:'must',arms:'hold',eyes:'sleep'},shape:{bw:1.05}},
 {id:'hatbear',name:'Bear in a hat',kind:'bear',o:{build:'dome',fur:'honey',top:'pink',arms:'wave',eyes:'dot',hat:'knit'}},
 {id:'errand',name:'Bear with a bag',kind:'bear',o:{build:'dome',fur:'bear',top:'a',arms:'togo',eyes:'dot'},x:{bag:'must',freck:1}},
 {id:'tiger',name:'Tiger',kind:'tiger',o:{build:'dome',arms:'rest',eyes:'dot'},x:{scarf:'red'}},
 {id:'mouse',name:'Mouse',kind:'mouse',o:{build:'onepiece',top:'must',arms:'cake',eyes:'dot'},shape:{bh:.92,bw:.97}},
 {id:'bunny',name:'Bunny',kind:'bunny',o:{build:'dome',sit:1,arms:'hold',eyes:'dot'},x:{bow:'pink'}},
 {id:'flop',name:'Floppy bunny',kind:'bunny',o:{build:'dome',top:'pink',arms:'cake',eyes:'dot'},x:{flop:1}},
 {id:'hedgehog',name:'Hedgehog',kind:'hedgehog',o:{build:'onepiece',arms:'book',eyes:'dot'},shape:{bh:.93}},
 {id:'cat',name:'Cat',kind:'cat',o:{build:'dome',arms:'wave',eyes:'happy'},x:{bow:'red'}},
 {id:'fox',name:'Fox',kind:'fox',o:{build:'dome',top:'a',arms:'togo',eyes:'dot'}},
 {id:'squirrel',name:'Squirrel',kind:'squirrel',o:{build:'sitter',top:'red',arms:'hold',eyes:'dot'}},
 {id:'owl',name:'Owl',kind:'owl',o:{build:'dome',arms:'rest',eyes:'dot'},x:{scarf:'must'},shape:{bh:.93}},
 {id:'badger',name:'Badger',kind:'badger',o:{build:'dome',top:'red',arms:'lift',eyes:'dot'}}];
const BUILDS=[['dome','Dome'],['party','Party pose'],['sitter','Sitting'],['jowls','Big jowls'],['bean','Bean head'],['onepiece','One piece'],['walker','On the move'],['longarm','Long arms'],['classic','First version']];
function castOpts(q){const o=q.o,c=HC,A=o.arms,r={...q.x};for(const k of['bag','scarf','bow'])if(r[k])r[k]=c[r[k]];Object.assign(r,{build:o.build,sit:o.sit,fur:o.fur,eyes:o.eyes,open:o.eyes==='happy',arms:A,shape:q.shape||{}});if(o.apron){r.apron=c[o.apron];r.mark=o.apron==='cream'?c.red:c.cream}if(o.top){r.top=c[o.top];r.knit=1}
  if(o.hat==='chef')r.chef=1;if(o.hat==='knit')r.hat=c.red;if(o.top==='red'){r.boots=c.a}r.thing=o.top==='red'?c.a:c.red;
  if(o.build==='classic'){delete r.chef;const w={hold:()=>holdMug(r.thing),togo:()=>holdMug(r.thing),book:()=>holdBook(r.thing),cake:()=>holdFork(c),tray:()=>tray(c),lift:()=>holdFork(c)}[A];if(w)r.held=w()}return r}
function character(q,scale,S=2){const bun=q.kind==='bunny',tallK=q.o.arms==='lift'?(q.o.build==='bean'?404:bun?404:390):bun?352:q.o.hat?322:300,p=new Painter(Math.round(400*scale),Math.round(tallK*scale),S,HC.st);
  const N=['dome','party','jowls'].includes(q.o.build),sit=q.o.build==='sitter',bushy=['fox','squirrel'].includes(q.kind),side=q.o.build==='onepiece'||q.o.build==='walker',far=['tray','hold','book','cake','togo'].includes(q.o.arms),x=N?(q.o.arms==='tray'?164:q.o.arms==='lift'?200:q.o.arms==='book'||(q.o.sit&&far)?(bushy?224:200):far?(bushy?206:180):q.o.arms==='wave'?192:200):sit?(q.o.arms==='tray'?160:bushy?218:200):q.o.arms==='tray'?(side?160:158):side&&far?(['fox','squirrel'].includes(q.kind)?186:172):['fox','squirrel','cat'].includes(q.kind)?(side?224:184):200;
  p.at(x*scale,(tallK-20)*scale,scale,()=>{p.f(E(0,2,side?84:76,11),'#c98f55',{sh:0,a:.38,edge:1.4,nl:1,nr:1,tooth:0});critter(p,q.kind,castOpts(q))});return p.cv}
const PIECES1=[
 ['Drinks and food',[['coffee','Coffee',p=>{props.mug(p,HC.cream);props.steam(p,0,-44,34)}],['latte','Milky coffee',p=>props.mug(p,HC.a,{foam:1})],['matcha','Matcha',p=>props.mug(p,HC.pink,{drink:'#a9b86f',mark:HC.cream})],['red-mug','Red mug',p=>props.mug(p,HC.red,{mark:HC.cream})],['pink-cake','Pink cake',p=>props.cake(p,{ice:HC.pink})],['honey-cake','Honey cake',p=>props.cake(p,{ice:HC.must,c:HC.woodL})],['bun','Bun',p=>props.bun(p)],['dome','Buns under glass',p=>props.dome(p)],['honey-jar','Honey',p=>props.honey(p)],['cocoa-jar','Cocoa jar',p=>props.jar(p,'#7a4529',{lid:HC.a})],['jam-jar','Jam jar',p=>props.jar(p,HC.pink,{lid:HC.red})]]],
 ['Behind the counter',[['machine','Coffee machine',p=>props.machine(p,HC.pink,{m:HC.cream})],['kettle','Kettle',p=>props.kettle(p,HC.a)],['case','Pastry case',p=>props.case(p,300,140,{wood:HC.wood,in:HC.woodL,a:HC.pink})],['counter','Counter',p=>p.at(-270,-176,1,()=>{counter(p,HC,0,0,540,152,{kind:'tile',col:HC.a});p.d(R(12,38,516,108,6),3,HC.a);p.d('M-4 16H544',2.4,HC.woodL)})],['menu','Menu board',p=>p.at(0,-106,1,()=>props.menu(p,230,212,{frame:HC.wood,g:'#3f5a50',chalk:HC.cream,a:'#c98d58'}))]]],
 ['Tables and seats',[['pink-table','Pink gingham table',p=>props.table(p,300,138,T(HC),{cloth:HC.pink,check:HC.cream})],['round-table','Wooden table',p=>props.table(p,190,130,T(HC))],['chair','Heart chair',p=>props.chair(p,HC.wood,HC.cush)],['armchair','Armchair',p=>props.armchair(p,HC.a)],['bench','Window bench',p=>p.at(-1350,-680,1,()=>{const c=HC;p.f(R(1130,470,440,150,26),c.a,{sh:14,x:[[stripes(1150,480,400,130,34),mix(c.a,c.cream,.35),1.2,.7]]});p.d(R(1140,480,420,130,20),3,c.a);p.at(1190,590,1,()=>props.cushion(p,c.pink,{heart:c.cream}));p.at(1520,590,1,()=>props.cushion(p,c.must,{check:c.cream}));p.f(R(1112,592,476,52,18),mix(c.a,c.cream,.25),{sh:8}).f(R(1130,640,440,40,6),c.wood,{sh:5});p.d('M1126 630H1574',2.6,c.a);p.d('M1140 668H1560',2.4,c.wood)})],['heart-cushion','Heart cushion',p=>props.cushion(p,HC.pink,{heart:HC.cream})],['check-cushion','Checked cushion',p=>props.cushion(p,HC.must,{check:HC.cream})]]],
 ['Decorations',[['flowers','Potted flowers',p=>props.plant(p,HC.a,HC.green,{seed:3,fl:HC.pink})],['plant','Potted plant',p=>props.plant(p,HC.pink,HC.green,{seed:7})],['vine','Hanging vine',p=>p.at(0,-210,1,()=>props.vine(p,200,HC.green))],['pink-lamp','Pink lamp',p=>p.at(0,-90,1,()=>props.pendant(p,30,HC.pink,{tulip:1}))],['teal-lamp','Teal lamp',p=>p.at(0,-90,1,()=>props.pendant(p,30,HC.a,{tulip:1}))],['floor-lamp','Floor lamp',p=>props.floorLamp(p,190,HC.must)],['clock','Clock',p=>p.at(0,-40,1,()=>props.clock(p,F(HC)))],['flower-picture','Flower picture',p=>p.at(0,-54,1,()=>props.pic(p,86,100,F(HC),'flower'))],['cup-picture','Cup picture',p=>p.at(0,-46,1,()=>props.pic(p,104,84,{...F(HC),hot:HC.pink},'cup'))],['paw-picture','Paw picture',p=>p.at(0,-54,1,()=>props.pic(p,86,100,F(HC),'paw'))],['chalkboard','Chalkboard',p=>props.board(p,HC.wood)],['window','Arched window',p=>p.at(-220,-430,1,()=>{win(p,HC,0,0,440,390,{arch:1,cols:3,bar:.42,tree:.8,frame:HC.frame});p.d('M-12 390V154C-12 -56 452 -56 452 154V390',2.6,HC.frame)})]]]];
// the first set still draws with its own first versions of the props
const firstSet=fn=>p=>{const now={...props};Object.assign(props,OLD_PROPS);try{fn(p)}finally{Object.assign(props,now)}};for(const g of PIECES1)for(const q of g[1])q[2]=firstSet(q[2]);
const pc=L=>L.map(([id,n,f])=>[id,n,f||(p=>props[id](p))]),keep=(...ids)=>{const all=PIECES1.flatMap(g=>g[1]);return ids.map(i=>all.find(q=>q[0]===i))};
const PIECES=[
 ['Drinks',pc([['coffeeCup','Coffee'],['latteMug','Latte'],['teaCup','Tea'],['icedMatcha','Iced matcha latte'],['iceCoffee','Iced coffee'],['creamSoda','Melon cream soda'],['chocoFloat','Chocolate float'],['blueSoda','Blue soda']])],
 ['Desserts',pc([['shortcake','Fruit shortcake'],['pinkcake','Pink shortcake',p=>props.shortcake(p,{ice:mix(HC.pink,WH,.25),plain:1,plate:mix(HC.must,WH,.45)})],['rollcake','Matcha roll cake'],['pancakes','Pancake stack'],['pudding','Fruit pudding'],['parfait','Matcha parfait'],['fruitParfait','Fruit parfait'],['coffeeJelly','Coffee jelly'],['matchaJelly','Matcha jelly'],['creamBun','Cream bun'],['cookies','Cookies']])],
 ['Food',pc([['fruitSando','Fruit sandwiches'],['toast','Butter toast'],['omurice','Omelette rice'],['pasta','Tomato pasta'],['curry','Curry rice'],['steak','Sizzling steak'],['newcroissant','Croissant',p=>p.at(0,0,1.7,()=>props.croissant(p))],['newbun','Bun',p=>p.at(0,0,1.8,()=>props.bun(p))]])],
 ['Coffee tools',pc([['grinder','Coffee grinder'],['pourOver','Pour-over stand'],['gooseneck','Pouring kettle'],['teaKettle','Tea kettle'],['milkJug','Milk jug'],['sugarJar','Sugar jar'],['orderPad','Order pad']])],
 ['Flowers and plants',pc([['tulips','Tulips'],['roses','Roses'],['daffodils','Daffodils'],['cyclamen','Cyclamen'],['pansies','Pansies'],['violet','Violets'],['marigold','Marigolds'],['camellia','Camellia'],['primrose','Primroses'],['rapeseed','Yellow blossoms'],['quince','Red quince'],['daisies','Daisies'],['bottle','Daisies in a bottle'],['wateringCan','Watering can']])],
 ['Behind the counter',[...keep('machine'),...pc([['newdome','Pastries under glass',p=>props.dome(p)],['newcase','Dessert case',p=>props.case(p,300,150,{wood:HC.wood,in:HC.woodL})],['newmenu','Menu board',p=>p.at(0,-106,1,()=>props.menu(p,230,212,{frame:HC.wood,g:'#3f5a50',chalk:HC.cream}))]]),...keep('counter')]],
 PIECES1[2],
 ['Decorations',[...pc([['woodLamp','Wooden lamp',p=>p.at(0,-150,1,()=>props.woodLamp(p,44))]]),...keep('vine','pink-lamp','teal-lamp','floor-lamp','clock','flower-picture','cup-picture','paw-picture','chalkboard'),...pc([['newwindow','Arched window',p=>p.at(-220,-430,1,()=>win(p,HC,0,0,440,390,{arch:1,cols:3,bar:.42,tree:.8,frame:HC.frame}))]])]]];
function piece(fn,S=2){const p=new Painter(640,520,S,HC.st);p.at(320,496,1,()=>fn(p));const d=p.g.getImageData(0,0,p.cv.width,p.cv.height),w=d.width,h=d.height;let x0=w,y0=h,x1=0,y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d.data[(y*w+x)*4+3]>12){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  const c=document.createElement('canvas');x0=Math.max(0,x0-6);y0=Math.max(0,y0-6);c.width=Math.min(w,x1+7)-x0;c.height=Math.min(h,y1+7)-y0;c.getContext('2d').drawImage(p.cv,-x0,-y0);return c}
if(typeof window!=='undefined')window.Art={CAST,BUILDS,SHAPE,PIECES,PIECES1,character,piece,HC,FUR,PAL_KEYS,PAL0,SCHEMES,setPalette,WALLS,WALL0,setWall,wallThumb,WALLBOX,LIGHTS,lightEnv,STREETS:typeof STREETS==='undefined'?[]:STREETS,TREES,setTree(i){TREE=i},STVIEW,PETALS:typeof PETALS==='undefined'?[]:PETALS,petalEnv:()=>({leaf:TREES[TREE][2]||'o',pink:HC.pink,red:HC.red,cream:HC.cream}),street(i,S=1){const p=new Painter(W,H,S,HC.st);STREETS[i][2](p,HC);return p.cv},cafe:draw19};

var DOMEX;{
// Everything the game needs that the two scenes did not have yet, plus the scenes cut into layers.
const GS=1.5,c=HC,darkOf=()=>mix(HC.wood,HC.dark||'#4a2b2a',.62);let DARK=darkOf();const PAPER=.03*.55;
// hand lettering, drawn as pen strokes on a 100-high letter (baseline at 0)
const PEN2={l:[20,'M8 -100V-14Q8 0 18 -2'],o:[56,'M28 -58C-4 -58 -4 0 28 0S60 -58 28 -58Z'],v:[52,'M4 -58L26 -2L48 -58'],e:[56,'M6 -32H50C50 -66 4 -68 4 -29C4 6 40 6 50 -12'],f:[40,'M40 -94C24 -104 16 -92 16 -76V0M2 -56H34'],r:[40,'M8 -58V0M8 -32C12 -52 24 -60 38 -55'],m:[84,'M8 -58V0M8 -34C12 -64 42 -64 42 -34V0M42 -34C46 -64 76 -64 76 -34V0'],k:[50,'M8 -100V0M44 -56L10 -26M21 -34L46 0'],' ':[34,''],
 P:[62,'M10 0V-94H32C64 -94 64 -42 32 -42H10'],L:[56,'M10 -94V0H52'],A:[76,'M6 0L38 -94L70 0M18 -30H58'],Y:[68,'M6 -94L34 -46L62 -94M34 -46V0'],M:[92,'M10 0V-94L46 -36L82 -94V0'],E:[60,'M56 -94H10V0H57M10 -48H46'],N:[76,'M10 0V-94L66 0V-94'],U:[72,'M10 -94V-32C10 11 62 11 62 -32V-94']};
function pen(p,txt,x,y,h,col,lw,o={}){const s=h/100,gap=(o.gap??14),L=[...txt].map(k=>PEN2[k]),w=L.reduce((a,l)=>a+l[0]+gap,-gap)*s;let X=x-w/2;L.forEach((l,i)=>{const j=o.jit||0;if(l[1])p.at(X,y+[0,-3,2,-1,3][i%5]*j,s,()=>{if(o.sh)p.at(5,6,1,()=>p.l(l[1],o.sh,lw/s+1));p.l(l[1],col,lw/s)},[-1.5,1,-.6,2][i%4]*j);X+=(l[0]+gap)*s});return w}

// two new things for a bear's paws: an order pad with a pencil, and a big tray
DOMEX={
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
}})();
