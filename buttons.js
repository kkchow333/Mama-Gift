// The café's buttons: Play on the street, and Order, Order again and Go outside inside.
// Each style has its colors in index.html, under data-buttons, and its Play button is drawn here.
window.Buttons=(()=>{
 const KEY='cafe-buttons-1',INK='#4b2a1e',CREAM='#fcedcf',SHADE='#b9764c',X=796,Y=828;
 const list=[
  {id:'line',name:'Thin line',about:'The same soft edge as Soft cream, with a fine brown line inside.',box:[676,782,240,92]},
  {id:'cream',name:'Soft cream',about:'Cream and round, like the settings and sound buttons.',box:[676,782,240,92]},
  {id:'round',name:'Round',about:'Play is one round button with an arrow. The rest are cream.',box:[736,768,120,120]},
  {id:'oat',name:'Oat',about:'Flat, warm beige with no shadow. The quietest one.',box:[684,786,224,84]},
  {id:'cocoa',name:'Cocoa',about:'Dark brown with cream letters, like the menu on the table.',box:[676,782,240,92]},
  {id:'sign',name:'Painted sign',about:'The green wooden sign the café had before.',box:[660,782,272,92]}];
 const find=id=>list.find(b=>b.id===id);
 let now=list[0],down=false;try{now=find(localStorage.getItem(KEY))||now}catch(e){}
 const slab=(g,x,y,w,h,r,fill)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill()};
 const arrow=(g,x,y,s,col)=>{g.beginPath();g.moveTo(x-s*.42,y-s*.5);g.lineTo(x+s*.5,y);g.lineTo(x-s*.42,y+s*.5);g.closePath();g.fillStyle=g.strokeStyle=col;g.lineJoin='round';g.lineWidth=s*.24;g.fill();g.stroke()};
 const word=(g,col)=>{arrow(g,X-58,Y,25,col);g.font="700 45px 'Baloo 2',ui-rounded,system-ui,sans-serif";g.textAlign='left';g.textBaseline='middle';g.fillStyle=col;g.fillText('Play',X-26,Y+4);g.textBaseline='alphabetic'};
 // draws the Play button of a style. Answers false for the painted sign, which is a picture
 function draw(g,id,k=1){if(id==='sign')return false;g.save();g.translate(X,Y);g.scale(k,k);g.translate(-X,-Y);
  if(id==='round'){for(const[y,c]of[[Y+7,SHADE],[Y,CREAM]]){g.beginPath();g.arc(X,y,56,0,7);g.fillStyle=c;g.fill()}arrow(g,X+3,Y,40,INK)}
  else if(id==='line'){slab(g,X-114,Y-35,228,82,20,SHADE);g.translate(0,down?5:0);slab(g,X-114,Y-41,228,82,20,CREAM);g.beginPath();g.roundRect(X-106,Y-33,212,66,14);g.lineWidth=2.6;g.strokeStyle='#8a5a40';g.stroke();word(g,INK)}
  else if(id==='oat'){slab(g,X-108,Y-39,216,78,39,'#ecd3a8');word(g,INK)}
  else{const dark=id==='cocoa';slab(g,X-112,Y-35,224,82,41,dark?'#33190f':SHADE);slab(g,X-112,Y-41,224,82,41,dark?'#5e3a2a':CREAM);word(g,dark?CREAM:INK)}
  g.restore();return true}
 const show=()=>document.querySelector('#stage').dataset.buttons=now.id;show();
 return{list,draw,set down(v){down=v},get now(){return now},use(id){now=find(id)||list[0];try{localStorage.setItem(KEY,now.id)}catch(e){}show()}}})();
