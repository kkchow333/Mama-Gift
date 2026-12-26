// The mouse cursors, drawn here in the colors of the buttons. Settings, under Cursors, switches between them.
// Each has a second drawing for when it is over something you can click. Screens that are touched never show them.
window.Cursors=(()=>{
 const KEY='cafe-cursor-1',INK='#4b2a1e',LINE='#8a5a40',CREAM='#fcedcf',LIGHT='#fffaf0',SHADE='#b9764c',SIZE=40;
 // tip: the point that clicks, on a 40 by 40 picture
 const list=[
  {id:'paw',name:'Bear paw',about:'A little cream paw. It spreads its toes over things you can click.',tip:[14,4]},
  {id:'bear',name:'Little bear',about:'A cream bear on a small pointer. It smiles over things you can click.',tip:[4,4]},
  {id:'arrow',name:'Soft arrow',about:'A round, cream arrow with a brown line, like the buttons. It turns light brown over things you can click.',tip:[6,4]},
  {id:'plain',name:'Normal cursor',about:'The one your computer always uses.'}];
 const find=id=>list.find(c=>c.id===id);
 let now=list[0];try{now=find(localStorage.getItem(KEY))||now}catch(e){}
 const oval=(g,x,y,a,b=a,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()};
 // a shape with the brown line around it and the caramel edge under it, the way the buttons have it. `shape` fills every part once
 const solid=(g,shape,fill=CREAM)=>{const grown=(w,c,dy)=>{g.save();g.translate(0,dy);g.fillStyle=g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';shape((...p)=>{g.beginPath();g.ellipse(...p,0,7);g.fill();g.stroke()},p=>{g.fill(p);g.stroke(p)});g.restore()};
  grown(4,SHADE,1.8);grown(4,LINE,0);g.fillStyle=fill;shape((...p)=>{g.beginPath();g.ellipse(...p,0,7);g.fill()},p=>g.fill(p))};
 const DRAW={
  paw(g,over){const s=over?1.4:0,toes=[[7.6-s,14.6,3.5,4.3,-.45],[14,8.6-s*.5,3.7,4.7,-.12],[22.6,8.8-s*.5,3.7,4.7,.16],[29+s,15,3.5,4.3,.48]];
   solid(g,(e,p)=>{for(const t of toes)e(...t);p(new Path2D('M18.3 15.6C24.6 15.6 29.6 20.6 29.8 26C30 31.6 25 33.4 18.3 33.4S6.6 31.6 6.8 26C7 20.6 12 15.6 18.3 15.6Z'))});
   g.fillStyle=over?SHADE:LINE;for(const[x,y,a,b,r]of toes)oval(g,x,y+.4,a*.5,b*.52,r);g.fill(new Path2D('M18.3 20.6C21.8 20.6 24.8 23.8 24.8 26.8C24.8 29.6 21.4 29.6 18.3 29.6S11.8 29.6 11.8 26.8C11.8 23.8 14.8 20.6 18.3 20.6Z'))},
  bear(g,over){solid(g,(e,p)=>{p(new Path2D('M4 4L14.5 7.6L7.6 14.5Z'));e(15.2,15,3.9,3.9,0);e(30.2,14.6,3.9,3.9,0);e(22.3,23.4,12.4,10.8,0)});
   g.fillStyle='#e9c79a';oval(g,15,14.8,1.9);oval(g,30.4,14.4,1.9);g.fillStyle=CREAM;oval(g,22.3,23.4,12,10.4);g.fillStyle='#efaa9e99';oval(g,14.6,26.4,2.5,1.8);oval(g,30,26.4,2.5,1.8);
   g.fillStyle=LIGHT;oval(g,22.3,27,4.6,3.6);g.fillStyle=g.strokeStyle=INK;g.lineWidth=1.7;g.lineCap='round';oval(g,22.3,25.3,2,1.4);
   if(over){for(const x of[17,27.6]){g.beginPath();g.arc(x,23.2,1.9,Math.PI*1.08,-Math.PI*.08);g.stroke()}g.lineWidth=1.3;g.beginPath();g.arc(22.3,26.9,1.9,.35,Math.PI-.35);g.stroke()}else{oval(g,17,22.4,1.5,1.7);oval(g,27.6,22.4,1.5,1.7)}},
  arrow(g,over){const d=new Path2D('M6 4L29.4 17.2C30.6 18 30.2 19.4 28.8 19.6L20.4 21.2L25.6 29.6C26.2 30.8 25.8 31.6 25 32.1L21.4 34.2C20.4 34.7 19.6 34.4 19 33.4L14.2 25L8.4 31.2C7.4 32.2 6.2 31.8 6 30.4Z');solid(g,(e,p)=>p(d),over?'#ecd3a8':CREAM);
   g.strokeStyle=over?LIGHT:'#e6c08e';g.lineWidth=1.8;g.lineCap='round';g.beginPath();g.moveTo(9.6,10.6);g.lineTo(9.6,23.4);g.stroke()}};
 // paints a cursor, `size` wide, at x, y of a canvas
 const draw=(g,id,over,x=0,y=0,size=SIZE)=>{if(!DRAW[id])return false;g.save();g.translate(x,y);g.scale(size/SIZE,size/SIZE);DRAW[id](g,over);g.restore();return true};
 const kept={},picture=(id,over,k)=>kept[id+over+k]??=(()=>{const c=document.createElement('canvas');c.width=c.height=SIZE*k;draw(c.getContext('2d'),id,over,0,0,SIZE*k);return`url(${c.toDataURL()})`})();
 // the plain picture first, then a sharper one for browsers that take it
 const rule=(id,over)=>{const c=find(id),end=over?'pointer':'default';if(!DRAW[id])return`cursor:${end}`;const at=c.tip.join(' ')+','+end,one=picture(id,over,1);return`cursor:${one} ${at};cursor:image-set(${one} 1x,${picture(id,over,2)} 2x) ${at}`};
 const HAND='button:enabled,a,summary,label,select,[role=button],.hand',css=(id,box='')=>`${box||'html'},${box} *{${rule(id,false)}}${HAND.split(',').map(h=>`${box} ${h},${box} ${h} *`).join()}{${rule(id,true)}}${box} input:not([type=range],[type=color],[type=checkbox]){cursor:text}`;
 const sheet=document.createElement('style');document.head.append(sheet);
 // the assets panel is a page of its own, and gets the same cursor where the browser allows it
 const reach=f=>{try{const d=f.contentDocument;if(!d||!d.head)return;let s=d.querySelector('#cafeCursor');if(!s){s=d.createElement('style');s.id='cafeCursor';d.head.append(s)}s.textContent=now.id==='plain'?'':css(now.id)}catch(e){}};
 const show=()=>{sheet.textContent=css(now.id)+list.map(c=>`#cursors [data-id=${c.id}],#cursors [data-id=${c.id}] *{${rule(c.id,false)}}#cursors [data-id=${c.id}] .try,#cursors [data-id=${c.id}] .try *{${rule(c.id,true)}}`).join('');for(const f of document.querySelectorAll('iframe'))reach(f)};show();
 return{list,draw,reach,SIZE,get now(){return now},use(id){now=find(id)||list[0];try{localStorage.setItem(KEY,now.id)}catch(e){}show()}}})();
