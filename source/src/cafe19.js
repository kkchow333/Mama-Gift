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
