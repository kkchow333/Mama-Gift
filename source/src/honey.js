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
