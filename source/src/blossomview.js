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
