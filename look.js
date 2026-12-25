// The café's look: colors, back wall, chair, tree, petals and light, chosen in Settings under Assets.
// The look it opens with uses the ready pictures in img/. Anything else is painted here with art.js,
// one picture at a time, and kept in this browser so that the next visit opens quickly.
window.Look=(()=>{
 const KEY='cafe-game-look-1',FIRST={pal:{wall:'#e6b27c',panel:'#a86440',floor:'#e8bb80',wood:'#8a4d31',woodL:'#f7dcae',cream:'#fcedcf',a:'#4f9a8e',pink:'#efaa9e',red:'#cf5d4a',must:'#e8b75c',green:'#8f9f5c',sky:'#f7e3bd'},wall:{shelf:1,win:0,pic:6,view:12,chair:3},tree:5,petal:1,light:0};
 const num=(x,d,n)=>Number.isInteger(x)&&x>=0&&x<n?x:d;
 // only known keys, real colors and small whole numbers get through
 const clean=o=>{const l=JSON.parse(JSON.stringify(FIRST));if(!o||typeof o!=='object')return l;for(const k in l.pal)if(/^#[0-9a-f]{6}$/i.test(o.pal?.[k]))l.pal[k]=o.pal[k].toLowerCase();for(const k in l.wall)l.wall[k]=num(o.wall?.[k],l.wall[k],40);l.tree=num(o.tree,5,6);l.petal=num(o.petal,1,4);l.light=num(o.light,0,6);return l};
 // ---- going back. The picks of the assets panel sit in these places in the browser. A copy of them is kept before every change
 const KEEP=[KEY,'cafe-game-colors-1','cafe-game-wall-2','cafe-game-light-1','cafe-game-petals-1','cafe-game-tree-3'],PAST='cafe-game-look-past',ONCE='cafe-game-look-back-1';
 const past=()=>{try{const l=JSON.parse(localStorage.getItem(PAST));return Array.isArray(l)?l:[]}catch(e){return[]}},copy=()=>{try{return Object.fromEntries(KEEP.map(k=>[k,localStorage.getItem(k)]))}catch(e){return{}}};
 const remember=c=>{try{localStorage.setItem(PAST,JSON.stringify([...past(),c].slice(-20)))}catch(e){}},put=c=>{try{for(const k of KEEP)typeof c[k]==='string'?localStorage.setItem(k,c[k]):localStorage.removeItem(k)}catch(e){}};
 const read=()=>{try{return clean(JSON.parse(localStorage.getItem(KEY)))}catch(e){return clean()}};
 // The look from before the last save comes back. Once in each browser. Undo brings the saved one back
 try{if(!localStorage.getItem(ONCE)){localStorage.setItem(ONCE,'1');if(JSON.stringify(read())!==JSON.stringify(clean())){remember(copy());put({})}}}catch(e){}
 let look=read();
 const J=JSON.stringify,needs=(n,l)=>n==='back'?[l.pal,l.wall.shelf,l.wall.win,l.wall.win?0:l.wall.view,l.wall.pic]:n==='chair'?[l.pal,l.wall.chair]:n==='out'||n.startsWith('win-')?[l.pal,l.tree]:[l.pal];
 // raise ART whenever the drawings change, so that no old picture is kept
 const ART=14,id=(n,l)=>ART+n+J(needs(n,l)),same=(a,b)=>J(a)===J(b);
 // ---- a small shelf in the browser for painted pictures. Works without it too, only slower
 const db=new Promise(ok=>{try{const r=indexedDB.open('cafe-game',1);r.onupgradeneeded=()=>r.result.createObjectStore('pics');r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)}catch(e){ok(null)}setTimeout(()=>ok(null),1500)});
 const shelf=async(mode,f)=>{const d=await db;if(!d)return;return new Promise(ok=>{try{const t=d.transaction('pics',mode),r=f(t.objectStore('pics'));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>ok()}catch(e){ok()}})};
 const tidy=keep=>shelf('readwrite',s=>{const r=s.getAllKeys();r.onsuccess=()=>r.result.forEach(k=>{if(!keep.has(k))s.delete(k)})});
 let art;const loadArt=()=>art||(art=new Promise((ok,no)=>{const s=document.createElement('script');s.src='art.js';s.onload=ok;s.onerror=()=>{art=null;no(Error('art.js'))};document.head.append(s)}));
 const picture=url=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(Error('picture'));i.src=url});
 const rest=()=>new Promise(r=>setTimeout(r,0));
 const first={...window.BOXES},shown={};
 // brings IMG and BOXES up to date with the look. step(done,all) is called after each picture
 async function paint(IMG,step=()=>{}){const l=clean(look),names=Object.keys(first),todo=names.filter(n=>shown[n]!==id(n,l));let d=0;
  if(!same(l,clean())){await loadArt();Game.look(l)}
  const one=async n=>{const k=id(n,l);let url='img/'+n+'.webp',box=first[n];if(k!==id(n,FIRST)){let r=await shelf('readonly',s=>s.get(k));if(!r){r=Game.bake(n);shelf('readwrite',s=>s.put(r,k));await rest()}url=r.url;box=r.box}IMG[n]=await picture(url);BOXES[n]=box;shown[n]=k;step(++d,todo.length)};
  const ready=todo.filter(n=>id(n,l)===id(n,FIRST));await Promise.all(ready.map(one));for(const n of todo)if(!ready.includes(n))await one(n);
  if(todo.length)tidy(new Set(names.map(n=>id(n,l))));
  return{petals:Live.petals[l.petal-1],petalEnv:l.tree===5&&same(l.pal,FIRST.pal)?Live.petalEnv:(Art.setTree(l.tree),Art.petalEnv()),light:l.light?Art.LIGHTS[l.light-1]:null,lightEnv:l.light?Art.lightEnv():null,wall:l.pal.wall,floor:l.pal.floor,wood:l.pal.wood}}
 return{paint,peek:c=>{try{return clean(JSON.parse(c[KEY]))}catch(e){return clean()}},restore(c){remember(copy());put(c);look=read()},get look(){return look},set(o){look=clean(o);try{localStorage.setItem(KEY,J(look))}catch(e){}},copy,remember,past,undo(){const l=past(),c=l.pop();if(!c)return;put(c);try{localStorage.setItem(PAST,J(l))}catch(e){}look=read()},original(){remember(copy());put({});look=clean()},isFirst:()=>same(look,clean()),changed:()=>Object.keys(first).some(n=>shown[n]!==id(n,look)),sig:()=>J(look)}})();
