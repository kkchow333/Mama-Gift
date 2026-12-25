// The café's colour scheme: twelve colours to choose, every lighter or darker shade is worked out from them.
const HC=TH.honey;
const PAL_KEYS=[['wall','Walls'],['panel','Wall panels'],['floor','Floor'],['wood','Dark wood'],['woodL','Light wood'],['cream','Cream and white'],['a','Counter, bench and lamps'],['pink','Cloths and chair'],['red','Mugs and hearts'],['must','Mustard'],['green','Plants'],['sky','Sky']];
const PAL0={wall:'#e6b27c',panel:'#a86440',floor:'#e8bb80',wood:'#8a4d31',woodL:'#f7dcae',cream:'#fcedcf',a:'#4f9a8e',pink:'#efaa9e',red:'#cf5d4a',must:'#e8b75c',green:'#8f9f5c',sky:'#f7e3bd'};
const scheme=(...v)=>Object.fromEntries(PAL_KEYS.map(([k],i)=>[k,'#'+v[i]]));
const SCHEMES=[['Light honey',PAL0],
 ['Strawberry milk',scheme('f4c6be','d98c86','f3d9b8','9a5a48','fbe6cf','fff4e6','86b39c','f3a0a2','d4575a','f0c36d','8fa86a','fde3dc')],
 ['Matcha garden',scheme('d5d9a8','7f9460','ead6a6','7d5537','f3e3b8','fdf5dc','6d8f5a','f2b8a0','cf6a4c','e6bc5a','7d9a4e','eaf0cf')],
 ['Blueberry',scheme('b9cfe0','5f7fa3','ecd3a8','7a5140','f6e2c0','fff6e4','4f78a8','f0aeb0','d8604f','efc264','86a06a','dcebf2')],
 ['Lavender',scheme('d9c6e3','9479ad','efd8bd','7d5560','f8e6d2','fff5ec','8c77b5','f0a9bd','cf5f7d','f0cb78','8fa777','f3e2ee')],
 ['Lemon',scheme('f8e08e','e0a548','f4dfb4','a0683a','fdeec6','fffaea','5fa79b','f6b39b','e06b4a','efb83f','93ae5c','e6f1ea')],
 ['Mint and peach',scheme('bfe0cf','e79f82','f6dcb9','94593f','fcebcd','fffaf0','5aa893','f7b39e','df6650','f2c565','7fa968','fdebd8')],
 ['Cocoa evening',scheme('8a5f4c','5c3a30','b98557','5f3a2b','e0b684','f7e3c0','3f7f78','dc958a','bd4f40','dfa848','7c8c52','f3c79a')]];
const HONEY={...HC},DET2=HC.st.det2;HC.st={...HC.st};
const asHex=v=>typeof v==='string'?v:'#'+v.map(n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,'0')).join(''),sh=(c,k)=>asHex(hex(c).map(v=>v*k)),mx=(a,b,t)=>asHex(mix(a,b,t));
// changes the shared colours in place, so the café, characters and pieces all follow
function setPalette(P){P={...PAL0,...P};const n=k=>P[k]!==PAL0[k];for(const k in HONEY)if(k!=='st')HC[k]=HONEY[k];HC.st.det2=DET2;
 for(const k in P)if(k!=='sky'&&n(k))HC[k]=P[k];
 if(n('wall')){HC.wallL=mx(P.wall,'#ffffff',.24);HC.wallD=sh(P.wall,.92)}if(n('panel'))HC.panelD=sh(P.panel,.8);
 if(n('floor')){HC.floorD=sh(P.floor,.82);HC.tile2=mx(P.floor,'#fff8e8',.6);HC.beam=mx(P.floor,'#fffbe0',.7)}
 if(n('wood'))HC.dark=sh(P.wood,.65);if(n('wood')||n('woodL'))HC.st.det2=mx(P.woodL,P.wood,.25);
 if(n('pink')||n('red'))HC.cush=mx(P.pink,P.red,.32);if(n('cream'))HC.frame=mx(P.cream,'#ffffff',.3);if(n('sky'))HC.sky=[P.sky,mx(P.sky,P.pink,.25)]}
