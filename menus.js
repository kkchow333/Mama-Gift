// The menus. All of them offer the same food and drinks, each on its own sheet. Settings, under Menus, switches between them.
window.Menus=(()=>{
 // id, name, a short line about it, price
 const EATS=[['shortcake','Fruit shortcake','Soft and creamy',6],['rollcake','Matcha roll cake','Creamy swirl',6],['pudding','Fruit pudding','Caramel on top',7],['pancakes','Pancake stack','With blueberries',8],['jelly','Matcha jelly','Cool and wobbly',5],['sando','Fruit sandwich','Fruit and cream',6],
  ['omurice','Omelette rice','Tomato sauce',9],['curry','Curry rice','Mild and warm',9],['pasta','Tomato pasta','Fresh basil',8],['steak','Sizzling steak','Butter on top',12],['toast','Butter toast','Thick and soft',4],['croissant','Croissant','Warm and flaky',4]];
 const DRINKS=[['latte','Café latte','Foamy milk',5],['tea','Black tea','Warm and light',3],['matcha','Iced matcha','With cold milk',5],['coffee','Iced coffee','Nice and cold',4],['soda','Melon soda','With ice cream',6],['float','Cocoa float','With a cherry',6]];
 const INK='#4b2a1e',SOFT='#6d4636',LIGHT='#fffaf0',CHALK='#fdf3dc';
 // Where things sit on the 1600 by 900 stage. box: x, y, width, height · words: x, width, and the heights of the two lines
 // pic: for a plate, its middle and size. For a glass, or a dish seen from the side (side), the place where it stands and its size
 const grid=(n,cols,x,y,w,h,f)=>Array.from({length:n},(_,i)=>f(x+i%cols*w,y+(i/cols|0)*h,w,h));
 const eatAt=([x,y,w,h,z])=>({box:[x,y,w,h],pic:[x+w/2-3,y+h-130*(z+.3),z],words:[x+w/2-Math.min(98,w/2-9),Math.min(196,w-18),y+h-44,y+h-17]}),drinkAt=([x,y])=>({box:[x,y,274,80],pic:[x+40,y+75],words:[x+82,182,y+27,y+56]});
 const under=(z,k)=>(x,y,w,h)=>({box:[x+5,y+3,w-10,h-6],pic:[x+w/2,k?y+h-68:y+(h-62)/2+4,z],words:[x+14,w-28,y+h-52,y+h-24]});
 // on the shelves the pictures stand on the board, and the words are on the tag below
 const shelf=(z,dy)=>(x,y,w,h)=>({box:[x+8,y,w-16,h],pic:[x+w/2,y+h-dy,z],words:[x+(w>250?36:20),w-(w>250?72:40),y+h-41,y+h-17],side:1});
 // the other words: text, x, y, size, where it is held, color, and whether a small phone leaves it out
 return{EATS,DRINKS,NAME:Object.fromEntries([...DRINKS,...EATS]),INK,SOFT,list:[
  {id:'rows',name:'Printed menu in rows',about:'The printed paper, laid out like the chalkboard: food on top, drinks below.',card:'menu-rows',font:"Lora,'Times New Roman',serif",size:[22,17],ink:INK,soft:SOFT,mid:1,
   foods:grid(12,6,176,130,208,206,under(.6)),drinks:grid(6,6,170,584,210,224,under(.44,1)),words:[['Drinks',800,565,24,'center',LIGHT]]},
  {id:'sheet',name:'Printed menu',about:'Like a paper lunch menu, with the favorites in a box.',card:'card',font:"Lora,'Times New Roman',serif",size:[23,17],ink:INK,soft:SOFT,
   foods:[...[190,406,622].map(x=>[x,212,212,222,.7]),...[172,338].flatMap(y=>[868,1052,1236].map(x=>[x,y,182,164,.52])),...[190,406,622].map(x=>[x,548,212,222,.74])].map(eatAt),
   drinks:[[868,547],[1142,547],[868,636],[1142,636],[868,725],[1142,725]].map(drinkAt),
   words:[['‹ Sweet favorites ›',512,184,25,'center',INK],['✓',222,475,30,'center',LIGHT],['As many as you like',270,474,25,'left',INK],
    ['Drinks',1142,523,25,'center',LIGHT]]},
  {id:'chalk',name:'Chalkboard',about:'Handwritten on a dark board in a wooden frame.',card:'menu-chalk',font:"'Patrick Hand','Comic Sans MS',cursive",size:[26,20],ink:CHALK,soft:'#e6dcc0',mid:1,
   foods:grid(12,6,170,122,210,210,under(.6)),drinks:grid(6,6,170,586,210,228,under(.46,1)),
   words:[['Something to drink',800,561,31,'center',CHALK]]},
  {id:'book',name:'Picture book',about:'An open book, food on the left and drinks on the right.',card:'menu-book',font:"'Baloo 2',ui-rounded,system-ui,sans-serif",size:[21,16],ink:INK,soft:SOFT,
   foods:grid(12,3,180,180,200,157,(x,y,w,h)=>({box:[x+3,y+3,w-6,h-6],pic:[x+w/2,y+54,.48],words:[x+8,w-16,y+h-40,y+h-18]})),drinks:grid(6,2,820,186,292,208,(x,y,w,h)=>({box:[x+3,y+3,w-6,h-6],pic:[x+w/2,y+h-60,.45],words:[x+26,w-52,y+h-39,y+h-17]})),
   words:[['Something to eat',536,112,37,'center',INK],['Something to drink',1064,112,37,'center',INK],['As many as you like',536,148,20,'center',SOFT,1],['Hot ones and cold ones',1064,148,20,'center',SOFT,1]]},
  {id:'shelf',name:'Cake shelf',about:'Everything stands on wooden shelves with little name tags.',card:'menu-shelf',font:"'Baloo 2',ui-rounded,system-ui,sans-serif",size:[20,16],ink:INK,soft:SOFT,
   foods:grid(12,6,152,119,216,234,shelf(.56,72)),drinks:grid(6,6,152,587,216,234,shelf(.47,72)),words:[]}]}})();
