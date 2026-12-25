// Every sound is made in the browser. There are five sets to choose from in Settings under Sounds.
// A set has its own door bell, little noises and music. Nothing plays before the first click.
window.Sound=(()=>{let ac,out,wet,on=true,room=false,set='cozy',timer,sample=0;const KEY='cafe-sound-1',VOL=.7,R=Math.random;
 try{set=localStorage.getItem(KEY)||set}catch(e){}
 // ---- the instruments. `at` is counted in seconds from now
 const wire=(ctx,level)=>{ac=ctx;out=ac.createGain();out.gain.value=level;const safe=ac.createDynamicsCompressor();safe.threshold.value=-10;safe.ratio.value=5;
  // everything passes through this: a little more of the low, round tones and none of the sharp ones
  const low=ac.createBiquadFilter(),top=ac.createBiquadFilter();low.type='lowshelf';low.frequency.value=260;low.gain.value=3;top.type='lowpass';top.frequency.value=3200;top.Q.value=.4;out.connect(low).connect(top).connect(safe).connect(ac.destination);
  // a small warm room around the music
  const n=ac.sampleRate*1.7|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){l+=((R()*2-1)-l)*.3;d[i]=l*(1-i/n)**3.2}}wet=ac.createConvolver();wet.buffer=b;const g=ac.createGain();g.gain.value=.55;wet.connect(g).connect(out)};
 const start=()=>{if(ac)return ac.resume();try{wire(new(window.AudioContext||window.webkitAudioContext)(),on?VOL:0)}catch(e){ac=null}};
 const env=(t,len,vol,rise=.014)=>{const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+rise);g.gain.exponentialRampToValueAtTime(.0004,t+len);return g};
 const tone=(f,at=0,len=.5,vol=.15,type='sine',to,echo)=>{if(!ac)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=env(t,len,vol);o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);o.connect(g).connect(out);if(echo)g.connect(wet);o.start(t);o.stop(t+len+.05)};
 const noise=(sec,brown)=>{const n=ac.sampleRate*sec|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){const w=R()*2-1;l=brown?(l+.02*w)/1.02:w;d[i]=brown?l*3.2:w}return b};
 const brush=(len,f,vol,at=0,q=.8,type='bandpass')=>{if(!ac)return;const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+at;s.buffer=noise(len);b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+len*.25);g.gain.linearRampToValueAtTime(0,t+len);s.connect(b).connect(g).connect(out);s.start(t)};
 const hz=m=>440*2**((m-69)/12);
 const box=(m,at,vol=.1)=>{const f=hz(m);tone(f,at,1.9,vol,'sine',0,1);tone(f*3,at,.5,vol*.09,'sine',0,1);tone(f*6.2,at,.1,vol*.025)}; // music box
 // a nylon string: a short burst of noise that goes round and round and gets softer
 const strings={};const string=m=>{const k=m+'/'+ac.sampleRate;if(strings[k])return strings[k];const sr=ac.sampleRate,f=hz(m),N=Math.round(sr/f-.5),n=sr*2.4|0,b=ac.createBuffer(1,n,sr),d=b.getChannelData(0);let l=0;for(let i=0;i<N;i++){l+=((R()*2-1)-l)*.2;d[i]=l}const keep=.9965-Math.max(0,m-60)*.00005;for(let i=N;i<n;i++)d[i]=keep*.5*(d[i-N]+d[Math.max(0,i-N-1)]);let top=0;for(let i=0;i<N*4;i++)top=Math.max(top,Math.abs(d[i]));for(let i=0;i<n;i++)d[i]*=Math.min(1,i/40)*Math.min(1,(n-i)/3000)/top;return strings[k]=b};
 const pluck=(m,at,vol=.2,len=2.2)=>{if(!ac)return;const t=ac.currentTime+at,s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=string(m);{const sr=ac.sampleRate,f=hz(m);s.playbackRate.value=f*(Math.round(sr/f-.5)+.5)/sr}q.type='lowpass';q.frequency.value=950;g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol,t+len*.6);g.gain.linearRampToValueAtTime(0,t+len);s.connect(q).connect(g).connect(out);g.connect(wet);s.start(t);s.stop(t+len+.05)};
 // a piano with felt on its hammers: two strings a hair apart, a soft start and few overtones
 const felt=(m,at=0,vol=.12,len=2.4)=>{const f=hz(m);tone(f*.9988,at,len,vol*.6,'sine',0,1);tone(f*1.0012,at,len*.9,vol*.5,'sine',0,1);tone(f*2,at,len*.45,vol*.2,'sine',0,1);tone(f*3,at,len*.2,vol*.06)};
 // a round tap on a wooden bar
 const wood=(m,at=0,vol=.14)=>{const f=hz(m);tone(f,at,.42,vol,'sine',0,1);tone(f*2,at,.14,vol*.2);tone(f*3.9,at,.05,vol*.08)};
 const clink=(at=0,k=1)=>{const f=1250+R()*450;tone(f,at,.22,.018*k);tone(f*1.51,at+.01,.16,.01*k)};
 const steam=at=>{brush(1.7,2200,.05,at,.5);brush(1,1400,.035,at+.4,.6)};
 const bird=at=>{const f=1750+R()*350,n=2+(R()*3|0);for(let i=0;i<n;i++)tone(f*(1+.08*(i%2)),at+i*.16,.12,.03,'sine',f*1.22,1)};
 // the soft sound of a room full of people, as one long loop
 let bed;const hum=(vol,f=280)=>{const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise(6,true);s.loop=true;q.type='bandpass';q.frequency.value=f;q.Q.value=.6;g.gain.value=0;g.gain.linearRampToValueAtTime(vol,ac.currentTime+2.5);s.connect(q).connect(g).connect(out);s.start();bed={g,s}};

 // ---- the music. Each has its bars written out, and a few quiet bars before it comes around again
 const CH={F:[53,[60,65]],Dm:[50,[57,65]],Bb:[46,[58,65]],C:[48,[58,64]],Am:[57,[60,64]]};
 const WALTZ=[['F','81@0 84@2'],['Dm','86@0 84@1 81@2'],['Bb','82@0 86@2'],['C','84@0 79@1.5'],['F','81@0 84@2'],['Am','88@0 84@1 81@2'],['Bb','82@0 81@1 77@2'],['C','79@0'],
  ['Dm','77@0 81@1 86@2'],['Bb','86@0 82@1.5'],['F','84@0 81@1 77@2'],['C','79@0 84@1.5'],['Bb','82@0 81@1 79@2'],['C','79@0 76@1 79@2'],['F','77@0'],['F','84@1 89@2']];
 const STRUM={F:[41,[57,60,64]],Em:[40,[55,59,62]],Dm:[50,[57,60,65]],C:[48,[55,59,64]],Am:[45,[55,60,64]],G:[43,[53,59,64]]};
 const BOSSA=[['F','76@1.5 79@2.5'],['Em','74@1'],['Dm','72@1.5 77@2.5 76@3'],['C','71@1 67@2.5'],['F','69@.5 72@1.5 76@2.5'],['Em','74@.5 71@2'],['Am','72@1 69@2.5'],['G','71@1'],
  ['F','76@1.5 81@2.5'],['Em','79@1 74@2.5'],['Dm','77@1.5 76@2.5'],['C','74@.5 71@2'],['F','69@1 72@2'],['G','71@1 74@2.5'],['C','72@1 76@2.5'],['C','79@0']];
 // slow and easy, with room between the notes
 const EVENING=[['C','76@0 79@2'],['Am','76@1'],['F','72@0 74@1 76@2'],['G','74@0'],['C','72@0 76@2'],['Em','79@1 76@3'],['F','77@0 76@1 72@2'],['G','74@0'],
  ['Am','72@0 76@2'],['Em','74@0 71@2'],['F','72@0 69@2'],['C','67@1 72@3'],['Dm','74@0 77@2'],['G','74@0 71@2'],['C','72@0'],['C','']];
 const notes=s=>s.split(' ').filter(Boolean).map(q=>q.split('@').map(Number));
 const MUSIC={
  piano:{beat:.86,beats:4,rest:4,L:EVENING,bar([ch,mel],t,b){const[lo,up]=STRUM[ch];felt(lo+(lo<48?12:0),t,.085,3.2);up.forEach((m,i)=>felt(m,t+(i+1)*b+R()*.02,.036,2));for(const[m,q]of notes(mel))felt(m,t+q*b+R()*.015,.085,2.8)}},
  box:{beat:.8,beats:3,rest:4,L:WALTZ,bar([ch,mel],t,b){const[lo,up]=CH[ch];box(lo+12,t,.055);box(up[0]+(up[0]<60?12:0),t+b,.036);box(up[1],t+2*b,.036);for(const[m,q]of notes(mel))box(m,t+q*b+R()*.012,.1)}},
  guitar:{beat:.7,beats:4,rest:2,L:BOSSA,bar([ch,mel],t,b){const[lo,up]=STRUM[ch];pluck(lo,t,.2);pluck(lo+(lo<45?7:-5),t+2*b,.15);for(const q of[1,2.5,3.5])up.forEach((m,i)=>pluck(m,t+q*b+i*.014,q===1?.085:.065,1.1));for(const[m,q]of notes(mel))pluck(m,t+q*b+R()*.012,.15);for(let i=0;i<8;i++)brush(.1,3000,i%2?.009:.005,t+i*b/2,.5)}}};
 // plays the bars one after the other, each a little before it is due. `next` is the time of the next bar
 const play=(name,much)=>{const M=MUSIC[name];if(!M)return;let i=0,next=ac.currentTime+(much?.05:1.2);const len=M.beat*M.beats,go=()=>{if(next<ac.currentTime-.2)next=ac.currentTime+.1;while(next<ac.currentTime+(much||len+.3)){const l=M.L[i++%(M.L.length+M.rest)];if(l)M.bar(l,next-ac.currentTime,M.beat);next+=len}if(!much)timer=setTimeout(go,len*400)};go()};

 // ---- the five sets
 const SETS={
  cozy:{name:'Warm and cozy',about:'A slow, soft piano, low voices, and round wooden taps when you click.',hum:.09,music:'piano',life:[[at=>clink(at,.7),12,14]],
   bell(){[67,72,76].forEach((m,i)=>felt(m,i*.17,.1,2.2))},creak(){brush(.6,240,.05)},scrape(){brush(.35,360,.08)},step(){tone(125,0,.13,.12,'sine',72)},pop(){wood([60,64,67,69,72][R()*5|0],0,.2)},page(){brush(.32,1300,.06)},write(){brush(.15,1500,.03)},plate(){wood(55,0,.12);tone(130,0,.14,.1,'sine',80);clink(.03,.8)},yay(){[60,64,67,72,76].forEach((m,i)=>felt(m,i*.12,.085,2.4))},bite(){brush(.11,850,.13);brush(.09,1150,.07,.08);wood(57,0,.05)},sip(){brush(.36,750,.07,0,2);felt(67,.16,.035,.9)}},
  now:{name:'Soft voices',about:'A soft hum of voices, a cup now and then, no music.',hum:.12,life:[[clink,3.5,7]],
   bell(){felt(76,0,.13,1.8);felt(72,.24,.13,2.2)},creak(){brush(.7,420,.05)},scrape(){brush(.35,700,.07)},step(){tone(150,0,.11,.12,'sine',75)},pop(){tone(330,0,.15,.12,'sine',440)},page(){brush(.3,1400,.06)},write(){brush(.15,1600,.03)},plate(){tone(880,0,.3,.05);tone(1320,.012,.2,.02);tone(150,0,.13,.1,'sine',85)},yay(){[67,71,74,79].forEach((m,i)=>felt(m,i*.12,.1,1.8))},bite(){brush(.11,900,.13);brush(.09,1250,.07,.08)},sip(){brush(.34,800,.07,0,2)}},
  box:{name:'Music box',about:'A slow little waltz on a music box. Clicks and bells chime along with it.',hum:.05,music:'box',life:[[clink,9,12]],
   bell(){[77,81,84].forEach((m,i)=>box(m,i*.16,.09))},creak(){brush(.6,380,.03)},scrape(){brush(.3,600,.05)},step(){tone(120,0,.12,.1,'sine',70)},pop(){box([65,69,72,74,77][R()*5|0],0,.09)},page(){brush(.3,1400,.05);box(84,.05,.02)},write(){brush(.15,1600,.026)},plate(){box(72,0,.07);tone(160,0,.1,.07,'sine',90)},yay(){[65,69,72,77,81].forEach((m,i)=>box(m,i*.14,.08))},bite(){brush(.11,850,.11);box(69,.02,.035)},sip(){brush(.34,800,.055,0,2);box(65,.14,.03)}},
  guitar:{name:'Sunday guitar',about:'A gentle nylon guitar with a soft shaker. Clicks sound like little taps on wood.',hum:.07,music:'guitar',life:[[clink,8,10]],
   bell(){[64,67,72].forEach((m,i)=>pluck(m,i*.15,.24))},creak(){brush(.7,300,.06)},scrape(){brush(.35,520,.08)},step(){tone(190,0,.08,.12,'triangle',95);brush(.05,900,.03)},pop(){wood(64,0,.15)},page(){brush(.3,1300,.06)},write(){brush(.15,1500,.03)},plate(){wood(67,0,.06);tone(210,0,.12,.1,'triangle',110)},yay(){[60,64,67,71,76].forEach((m,i)=>pluck(m,i*.1,.2))},bite(){brush(.11,900,.13);tone(220,0,.09,.07,'triangle',150)},sip(){brush(.34,800,.07,0,2)}},
  room:{name:'Quiet morning',about:'No music. Birds outside, a coffee machine, cups and soft voices, and a jingly shop bell.',hum:.22,life:[[at=>clink(at,2.2),3,5],[bird,6,9],[steam,14,16]],
   bell(){for(let i=0;i<6;i++){const k=.07*(1-i/8),t=[0,.09,.2,.33,.48,.66][i];tone(1175*(i%2?1.06:1),t,.8,k,'sine',0,1);tone(1960*(i%2?1.05:1),t,.45,k*.3)}},creak(){brush(.35,340,.06);brush(.4,480,.05,.3)},scrape(){brush(.4,620,.09)},step(){tone(130,0,.1,.12,'sine',70);brush(.06,700,.04)},pop(){tone(330,0,.12,.12,'sine',250)},page(){brush(.34,1500,.07);brush(.18,1000,.035,.12)},write(){brush(.13,1700,.034);brush(.12,1500,.028,.13)},plate(){tone(980,0,.24,.05);tone(1470,.008,.16,.02);tone(150,0,.1,.09,'sine',80);clink(.16)},yay(){clink(0,2.4);clink(.18,2);bird(.4)},bite(){brush(.1,950,.14);brush(.1,1300,.08,.08);brush(.08,800,.05,.17)},sip(){brush(.38,850,.075,0,2);clink(.45)}}};
 const S=()=>SETS[set]||SETS.cozy;
 // the sound of the room, until hush
 const murmur=()=>{if(!ac||room)return;room=true;const s=S(),me=room={t:[]};hum(s.hum);play(s.music);for(const[f,a,b]of s.life){const again=()=>{if(room!==me)return;f(0);me.t.push(setTimeout(again,(a+R()*b)*1000))};me.t.push(setTimeout(again,(1.5+R()*a)*1000))}};
 // the music that is already on its way fades out with the rest
 const hush=(soft=.4)=>{if(!room)return;room.t.forEach(clearTimeout);room=false;clearTimeout(timer);const b=bed,o=out;b.g.gain.setTargetAtTime(0,ac.currentTime,soft);b.s.stop(ac.currentTime+4);wire2(o,ac.currentTime,soft)};
 // everything that was playing goes quiet on the old output, while new sounds use a fresh one
 const wire2=(o,t,soft)=>{const ctx=ac;o.gain.cancelScheduledValues(t);o.gain.setTargetAtTime(0,t,soft);setTimeout(()=>o.disconnect(),5000);wire(ctx,on?VOL:0)};
 // a short taste of a set: the door bell, its music or room, a click, the plate and the note
 const taste=(s,sec)=>{s.bell();s.creak();hum(s.hum);if(s.music)play(s.music,sec);else s.life.forEach(([f],i)=>{f(1.6+i*1.5);f(5.5+i*1.7)});for(const[q,at]of[['pop',3],['plate',sec-3.4],['yay',sec-2.6]])later(at,()=>s[q]())};
 let later=(at,f)=>{const m=sample;setTimeout(()=>m===sample&&f(),at*1000)};
 const api={start,murmur,hush,
  set(v){on=v;if(out)out.gain.setTargetAtTime(v?VOL:0,ac.currentTime,.05)},get on(){return on},
  sets:Object.entries(SETS).map(([id,s])=>({id,name:s.name,about:s.about})),get choice(){return SETS[set]?set:'cozy'},
  // picks a set and plays a taste of it
  choose(id){start();if(!ac)return;api.stop();set=id;try{localStorage.setItem(KEY,id)}catch(e){}sample++;room={t:[]};const m=sample;taste(S(),11);later(11,()=>m===sample&&api.stop())},
  // takes a set without playing it
  pick(id){if(!SETS[id])return;const was=!!room;api.stop();set=id;try{localStorage.setItem(KEY,id)}catch(e){}if(was)murmur()},
  stop(){sample++;if(room)hush(.25)},
  // writes a set into a sound buffer, to check it without speakers
  async render(id,sec=12,one){const old=[ac,out,wet,later,bed];wire(new OfflineAudioContext(1,44100*sec,44100),VOL);const wait=[];const c=ac,base=0;later=(at,f)=>wait.push([at,f]);one?SETS[id][one]():taste(SETS[id],sec);for(const[at,f]of wait)c.suspend(Math.round(at*44100/128)*128/44100).then(()=>{const now=[ac,out,wet];[ac,out,wet]=c.kept;f();[ac,out,wet]=now;c.resume()});c.kept=[ac,out,wet];const p=c.startRendering();[ac,out,wet,later,bed]=old;return(await p).getChannelData(0)}};
 for(const k of['bell','creak','scrape','step','pop','page','write','plate','yay','bite','sip'])api[k]=(...a)=>{if(ac)S()[k](...a)};
 return api})();
