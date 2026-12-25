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
