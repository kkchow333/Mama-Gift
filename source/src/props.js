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
