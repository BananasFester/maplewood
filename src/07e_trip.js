// ================= TRIPS: spending time at the lake and the park =================
// Some of the household travel to a place in town and play there, the way you visit community lots in other life
// sims. The home lot waits untouched in G.trip.home while they are out, and whoever stayed behind looks after
// themselves (away kind 'stay'). Saving during a trip saves the home lot, so loading a save brings everyone home.
// Townspeople come and go (tripSpawn) and use the same objects, so the household meets new people there.

const TRIP_KINDS={lake:{l:'the lake',mood:'fishing'},park:{l:'the park',mood:'parkDay'}};
const canTrip=poi=>!!(poi&&TRIP_KINDS[poi.kind]);
const tripPoi=()=>G.trip&&TOWN?TOWN.pois.find(p=>p.id===G.trip.poi)||null:null;
const tripName=()=>{const p=tripPoi();return p?p.name:'town';};
// on the dock or the shore: a spot in the water and which way it faces the land (the angler stands there and looks out)
const LAKE_SPOTS=[[12,3,0],[13,3,0],[14,3,0],[11,5,3],[11,7,3],[15,5,2],[15,7,2],[5,9,0],[22,9,0]];
const HUT=['.#####','.#bbb#','.#bbb#','.#bbb#','.##D##'];
function hutInto(P,x0,y0){rowsInto(P,HUT.map(r=>' '.repeat(x0)+r.slice(1).replace(/\./g,' ')),y0);for(let dy=1;dy<4;dy++)for(let dx=1;dx<4;dx++)P.fl[I(x0+dx,y0+dy)]='white';
 P.objs.push(['toilet',x0+1,y0+1,{rot:0}],['sink_b',x0+3,y0+1,{rot:0}]);}
// the layout of each place, the same every visit
function tripPlan(kind){const P=blankPlan(),q='q'.repeat(MW),o=(t,x,y,rot)=>P.objs.push([t,x,y,{rot:rot||0}]);
 if(kind==='lake'){
  rowsInto(P,[q,q,q,q,'qqqqqqqqqqqqjjjqqqqqqqqqqqqq','qqqqqqqqqqqqjjjqqqqqqqqqqqqq','qqqqqqqqqqqqjjjqqqqqqqqqqqqq','qqqqqqqqqqqqjjjqqqqqqqqqqqqq','yqqqqqqqqqqqjjjqqqqqqqqqqqqy',
   'yyyqqqqqqqqqjjjqqqqqqqqqqyyy','yyyyyyyyyyyyjjjyyyyyyyyyyyyy','..yyyyyyyyyyypyyyyyyyyyyyy..'],0);
  for(let y=12;y<SIDEY;y++)P.fl[I(13,y)]='path';
  for(const[x,y,r]of LAKE_SPOTS)o('fish_spot',x,y,r);
  hutInto(P,1,14);
  o('bench',7,12,1);o('bench',18,12,1);o('grill',9,17);o('grill',19,17);o('snack_cart',21,15);o('lamp_post',12,13);o('lamp_post',14,13);
  for(const[x,y]of[[1,12],[26,12],[25,18],[9,19],[17,19],[23,13]])o('tree',x,y);
  for(const[x,y]of[[6,15],[7,15],[16,15],[24,15]])o('bush',x,y);for(const[x,y]of[[10,13],[11,13],[15,13],[16,13]])o('flowers',x,y);o('trash',11,18);}
 else{
  for(let y=0;y<SIDEY;y++){P.fl[I(13,y)]='path';P.fl[I(14,y)]='path';}
  for(let x=2;x<26;x++){P.fl[I(x,8)]='path';P.fl[I(x,9)]='path';}
  for(let y=6;y<12;y++)for(let x=10;x<18;x++)P.fl[I(x,y)]='path';
  for(const x of[11,12,15,16])P.fl[I(x,3)]='dirt';
  hutInto(P,1,13);
  o('fountain',13,8);o('bench',10,5);o('bench',16,5);o('bench',10,12,1);o('bench',16,12,1);
  o('chess',4,4);o('chess',7,4);o('chess',4,12);o('telescope',24,2);o('snack_cart',19,4);o('grill',20,15);o('grill',24,15);o('bench',21,17,1);
  o('lamp_post',9,6);o('lamp_post',18,6);o('lamp_post',9,11);o('lamp_post',18,11);
  for(const[x,y]of[[1,1],[5,1],[9,1],[18,1],[22,1],[26,1],[1,6],[26,6],[8,16],[18,18],[26,17],[11,18],[23,11]])o('tree',x,y);
  for(const x of[11,12,15,16])o('flowers',x,3);for(const[x,y]of[[2,10],[3,10],[24,10],[25,10],[16,16],[17,16]])o('bush',x,y);o('trash',12,16);}
 return P;}
// what the outside of the restroom hut looks like at each place
function tripExt(kind){const e=defaultExt();e.siding='#c9b28a';e.roof=kind==='lake'?'#5f7f99':'#6d8f55';e.door='#7a5238';return e;}

// ---------- the home lot, put away while the household is out ----------
function lotSnap(){return{map:{f:W.floor.map(f=>FCODE_R[f]||'.').join(''),w:Array.from(W.wt).join(''),p:W.wp.map(p=>String.fromCharCode(97+Math.max(0,WP_KEYS.indexOf(p)))).join('')},
 objects:G.objects.map(o=>({id:o.id,type:o.type,x:o.x,y:o.y,rot:o.rot,variant:o.variant,state:o.state,price:o.price,bought:o.bought})),items:G.items,ext:G.ext};}
function lotRestore(d){for(let i=0;i<N_ALL;i++){W.floor[i]=FCODE[d.map.f[i]]||(i<N_TILES?'grass':'air');W.wt[i]=+d.map.w[i]||0;W.wp[i]=WP_KEYS[(d.map.p.charCodeAt(i)||97)-97]||'cream';}
 G.objects=[];for(const o of d.objects){const n=addObject(o.type,o.x,o.y,{id:o.id,rot:o.rot,variant:o.variant,state:o.state||{},price:o.price});if(n&&o.bought)n.bought=1;}
 G.items=(d.items||[]).filter(i=>i&&i.kind);G.ext=Object.assign(defaultExt(),d.ext||{});refreshWorld();roomDecorAll();W.groundDirty=true;}
// the save while out: the home lot, everyone at home
function tripSave(d){const t=G.trip;if(!t)return d;Object.assign(d,t.home);d.party=null;
 d.people=d.people.map(p=>{if(p.role!=='household')return p;const st=t.stay.find(x=>x.id===p.id);if(p.away&&p.away.kind==='stay'){p.away=null;p.onLot=true;}
  if(st){p.tx=st.x;p.ty=st.y;}else if(p.onLot&&!p.away){p.tx=CURB.x;p.ty=SIDEY-1;}return p;});return d;}

// ---------- going and coming back ----------
function tripBlock(poi,ids){if(!poi||!canTrip(poi))return'Nothing to do here yet';if(G.trip&&G.trip.poi===poi.id)return'You are already here';
 if(G.party)return'Finish the party first';if(G.fresh)return'Move in first';if(!ids.length)return'Pick who is going';return'';}
function homeFolks(){return household().filter(p=>p.onLot&&!p.away);}
function clearVisitors(){for(const p of G.people)if(p.role!=='household'&&p.onLot){releaseAll(p);p.onLot=false;p.visit=null;p.act=null;p.queue.length=0;p.path=null;p.inObj=null;}}
function travelTo(poi,ids){const going=ids.map(personById).filter(p=>p&&p.role==='household'&&p.onLot&&!p.away);if(tripBlock(poi,going)||!going.length)return false;
 if(!G.trip){G.trip={home:lotSnap(),stay:[],lv:R.lv};
  for(const p of homeFolks())if(!going.includes(p)){clearQueue(p,true);G.trip.stay.push({id:p.id,x:p.tx(),y:p.ty()});p.onLot=false;p.away={kind:'stay',until:1e12};releaseAll(p);}
  // a neighbor dropping by, or a pizza, would find nobody home
  for(const t of G.timers)if(t.type==='pizza')G.money+=30;G.timers=G.timers.filter(t=>t.type!=='visit'&&t.type!=='pizza');}
 clearVisitors();for(const p of going){clearQueue(p,true);p.act=null;p.inObj=null;p.path=null;}
 G.items=[];G.cars=[];G.trip.poi=poi.id;G.trip.kind=poi.kind;G.trip.since=G.time;
 const P=tripPlan(poi.kind);applyPlan(P);G.objects=[];refreshWorld();for(const[t,x,y,o]of P.objs)addObject(t,x,y,Object.assign({},o||{}));G.ext=tripExt(poi.kind);refreshWorld();roomDecorAll();W.groundDirty=true;
 going.forEach((p,i)=>{p.place(CURB.x-1+i%3,SIDEY);p.dir='up';enqueue(p,A('arrive','Look around','walk',[{k:'walk',x:12+i%3,y:SIDEY-3-((i/3)|0)}]),true);p.queue[0].user=false;});
 // a few people are already here
 const ev=eventNow(poi.kind),n=ev?ri(5,7):ri(2,4);for(const p of strangers(Math.ceil(n/2)).concat(neighbors().filter(q=>!q.onLot&&!q.away&&metByHousehold(q)).sort(()=>rnd()-.5).slice(0,Math.floor(n/2))))tripArrive(p,true);
 const K=TRIP_KINDS[poi.kind];for(const p of going){addMood(p,K.mood);wishEvent(p,'outing');remember(p,`First trip to ${poi.name}`,poi.kind==='lake'?'fish':'tree','trip:'+poi.id);
  const pa=passionAt(p,poi.kind);if(pa>0)addMood(p,'lovesIt');else if(pa<0)addMood(p,'hatesIt');
  if(ev){addMood(p,ev.bonus.mood||'picnic');wishEvent(p,'event');remember(p,`Went to the ${ev.l.toLowerCase()} for the first time`,'star','ev:'+ev.id);}}
 if(G.sel&&!going.some(p=>p.id===G.sel))G.sel=going[0].id;setLevel(0,true);centerOn(13*T,12*T);syncFloors();UI.dirty=true;sfx('promo');
 toast(ev?`${ev.l} at ${poi.name}! ${poi.kind==='lake'?'Fish bite twice as often.':'Lots of neighbors to meet.'}`:`Welcome to ${poi.name}. ${poi.kind==='lake'?'Tap a fishing spot by the dock.':'Tap the fountain to make a wish.'}`,poi.kind==='lake'?'fish':'leaf');
 return true;}
function goHome(){if(!G.trip)return;const t=G.trip,back=homeFolks(),name=tripName();clearVisitors();
 for(const p of back){clearQueue(p,true);p.act=null;p.inObj=null;p.path=null;}
 G.cars=[];lotRestore(t.home);
 back.forEach((p,i)=>{const[x,y]=nearestFree(CURB.x-1+i%3,SIDEY-1);p.place(x,y);});
 for(const st of t.stay){const p=personById(st.id);if(!p||!p.away||p.away.kind!=='stay')continue;p.away=null;p.onLot=true;const[x,y]=freeTile(st.x,st.y)?[st.x,st.y]:nearestFree(st.x,st.y);p.place(x,y);p.idleAt=G.time;p.autoAt=G.time+1;}
 for(const p of household())if(p.away&&p.away.kind==='stay'){p.away=null;p.onLot=true;const[x,y]=nearestFree(13,15);p.place(x,y);}
 const fish=back.reduce((a,p)=>a+((p._tripFish||0)),0);for(const p of back)p._tripFish=0;
 G.trip=null;setLevel(t.lv||0,true);centerHome();syncFloors();UI.dirty=true;sfx('click');toast(`Home from ${name}${fish?` with ${fish} fish`:''}`,'home');autosave(true);}
// people at home keep themselves fed and rested; a job still calls them away
function stayTick(s,dm){for(const k of NEED_IDS)s.needs[k]=clamp(s.needs[k]+(74-s.needs[k])*Math.min(1,dm/150),0,100);
 const j=s.job;if(!j)return;const{start,end}=shiftOf(s),C=CAREERS[j.career],d=dayOf(G.time),h=hourOf(G.time);
 if(C.days.includes(wday(G.time))&&j.day!==d&&h>=start-.5&&h<start+.5){j.day=d;j.pending=null;s.away={kind:'work',until:d*1440+end*60,start:G.time,evAt:G.time+ri(60,Math.max(90,(end-start)*60-60)),mood0:moodScore(s),stay:1};UI.dirty=true;}}
// back from work while the others are still out: home again, waiting
function backToStay(s){if(!G.trip)return false;const st=G.trip.stay.find(x=>x.id===s.id);if(!st)return false;s.onLot=false;s.away={kind:'stay',until:1e12};return true;}
function tripTick(){if(!G.trip)return;if(!household().some(p=>p.onLot)){goHome();return;}
 const tired=homeFolks().find(p=>p.needs.energy<12);if(tired)toastOnce(tired,`${tired.first} is worn out. Tap Go home to head back.`);}

// ---------- townspeople at the lake and the park ----------
function tripArrive(p,already){spawnVisitor(p,'visitor',ri(100,240));if(already){p.act=null;const L=[];for(let y=8;y<SIDEY-1;y++)for(let x=1;x<MW-1;x++)if(freeTile(x,y)&&W.floor[I(x,y)]!=='white')L.push([x,y]);const t=pick(L);if(t)p.place(t[0],t[1]);p.autoAt=G.time+ri(1,20);}}
function tripSpawn(h){if(h<6||h>=23)return;const ev=eventNow(G.trip.kind),cap=ev?10:6;if(G.people.filter(p=>p.onLot&&p.visit).length>=cap)return;
 if(chance(ev?.5:.3)){const p=townsperson();if(p)tripArrive(p);}}

// ---------- fishing ----------
// one fish: rarer ones come easier with skill. Townspeople fish too, but only the household's catch is kept.
function catchFish(s,where,mult){const lv=s.level?s.level('fishing'):0,W2=Object.entries(FISH).map(([k,f])=>[k,f.w*(f.sell>=24?1+lv*.22:1)]);
 const tot=W2.reduce((a,e)=>a+e[1],0);let r=rnd()*tot,key='sunfish';for(const[k,w]of W2){r-=w;if(r<=0){key=k;break;}}
 if(s.role!=='household')return key;
 G.fish[key]=(G.fish[key]||0)+1;bump(s,'fishCaught');s.stats.fishKinds=s.stats.fishKinds||{};const first=!s.stats.fishKinds[key];s.stats.fishKinds[key]=1;gainXP(s,'fishing',20);wishEvent(s,'fish');
 if(key==='carp'){addMood(s,'bigCatch');sfx('promo');bump(s,'carp');remember(s,`Landed a Golden Carp at ${where}`,'fish');townNews(`${s.name} landed a Golden Carp at ${where}! Only a handful are caught each year.`,'fish',1);keepsake('fish_mount',`Caught by ${s.first} at ${where}. ${storyDate(G.time)}.`);}
 else if(first)remember(s,`Caught a first ${FISH[key].l.toLowerCase()}`,'fish','fish:'+key);
 return key;}
function fishTick(s,o,st,dm){if(st.el<5)return;const lv=s.level('fishing'),ev=eventNow('lake'),rate=(ev?2:1)*(G.season===3?.6:1)/Math.max(9,30-lv*2);if(!chance(rate*dm))return;
 const key=catchFish(s,tripName());st.n=(st.n||0)+1;if(s.role!=='household')return;s._tripFish=(s._tripFish||0)+1;
 fxText(s.x,s.y-30,FISH[key].l,key==='carp'?'#ffd84a':'#bfe6ff');sfx(key==='carp'?'promo':'pop');
 if(key==='carp')toast(`${s.first} landed a Golden Carp! There is a keepsake in your inventory.`,'fish');else if(s.stats.fishCaught===1)toast(`${s.first} caught a first fish, a ${FISH[key].l.toLowerCase()}! Sell fish from the phone.`,'fish');}

// ---------- the Go home button ----------
// a round button in the column on the right, where Buy and Build usually are (there is no building away from home)
function tripHud(){let b=$('#tripBtn');const on=!!G.trip;document.body.classList.toggle('trip',on);
 if(!b){b=document.createElement('button');b.id='tripBtn';b.className='round hidden';b.dataset.tip='trip';b.setAttribute('aria-label','Go home');b.onclick=()=>{AU.init();sfx('click');goHome();};$('#modes').insertBefore(b,$('#phoneBtn'));}
 b.classList.toggle('hidden',!on);if(on&&!b.firstChild)b.innerHTML=`${ico('home',26)}<span class="tag">Go home</span>`;}
// pick who goes
function tripPicker(poi){const L=homeFolks().filter(p=>!isBaby(p)),sel=new Set(L.map(p=>p.id));if(G.trip)return travelTo(poi,L.map(p=>p.id))&&TV.close();
 const draw=()=>{const why=tripBlock(poi,[...sel]);UI.modal(`<h2>Go to ${esc(poi.name)}</h2><p class="small">Who's going? Everyone else stays home and looks after the house.</p>
  <div class="who">${L.map(p=>`<button class="chip ${sel.has(p.id)?'on':''}" data-w="${p.id}" aria-pressed="${sel.has(p.id)}"><img class="ico pp" src="${pcanvas(p).toDataURL()}" width="28" height="28" alt="">${esc(p.first)}</button>`).join('')||'<p class="small">Nobody is home right now.</p>'}</div>
  ${why?`<p class="small tp">${esc(why)}</p>`:''}<div class="actions"><button class="btn" id="mx">Cancel</button><button class="btn primary" id="tgo" ${why?'disabled':''}>Let's go</button></div>`);
  $('#mcard').onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;sfx('click');const id=b.dataset.w;if(sel.has(id))sel.delete(id);else sel.add(id);draw();};
  $('#mx').onclick=()=>UI.closeModal();$('#tgo').onclick=()=>{UI.closeModal();TV.close();travelTo(poi,[...sel]);};};
 if(!L.length){toast('Everyone is out right now','home');return;}draw();}
