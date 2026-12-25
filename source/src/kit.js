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
