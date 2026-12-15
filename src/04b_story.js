// ================= STORY: who people are and what has happened to them =================
// Everyone has a personality beyond traits (s.likes: two passions, one thing they can't stand, a favorite food,
// season and color), a lifelong dream with four steps (s.dream), and a life story (s.story) that remembers the
// moments that matter. The household learns about other people by talking to them (p.known).

// things people love or can't stand doing: ACTS ids done at home, and town places (POI kinds) for outings
const PASSIONS={
 cooking:{l:'cooking',acts:['cook','cookGroup','grill','watchCooking','readCooking'],trait:['foodie']},
 reading:{l:'reading',acts:['readNovel','readLogic','readGarden','readCooking'],trait:['bookworm'],out:['library']},
 tv:{l:'watching TV',acts:['watchTV','watchCooking','watchWorkout'],trait:['couch']},
 games:{l:'games',acts:['playGames','chess'],trait:['genius']},
 music:{l:'music',acts:['playGuitar','busk','dance','playPiano'],trait:['musical']},
 art:{l:'painting',acts:['paint'],trait:['artistic'],out:['museum']},
 exercise:{l:'working out',acts:['run','lift','watchWorkout'],trait:['athletic'],out:['gym']},
 gardening:{l:'gardening',acts:['plant','water','harvest'],trait:['green'],out:['market']},
 outdoors:{l:'the outdoors',acts:['stargaze','fish'],trait:[],out:['lake','park']},
 chores:{l:'tidying up',acts:['cleanAll','clean'],trait:['neat']},
 computers:{l:'computers',acts:['browse','chatOnline','freelance','study'],trait:['workaholic']},
};
const PASSION_IDS=Object.keys(PASSIONS);
const COLOR_NAMES=['Rust','Marigold','Leaf Green','Teal','Cornflower','Navy','Plum','Rose','Cream','Charcoal','Caramel','Sky Blue'];// one per TOP_COLS
const FOODS=RECIPES.concat(GRILL,[{id:'pizza',l:'Pizza'}]);
const SEASON_ICO=['flowers','sun','leaf','snow'];
const foodName=id=>(FOODS.find(f=>f.id===id)||{l:'Pancakes'}).l;
const colorName=c=>COLOR_NAMES[TOP_COLS.indexOf(c)]||'Teal';

// lifelong dreams: each step is [text, done check, optional progress [now, goal]]
const nst=(s,k)=>(s.stats&&s.stats[k])||0;
const skillsAt=(s,lv)=>SKILL_IDS.filter(k=>s.level(k)>=lv).length;
const spouseRel=s=>{const id=partnerOf(s),p=id&&personById(id);return p?rel(s,p):null;};
const DREAMS={
 chef:{l:'Master Chef',w:'becoming a master chef',ic:'cooking',trait:['foodie'],d:'Cook food the whole town talks about.',steps:[
  ['Reach Cooking level 3',s=>s.level('cooking')>=3],['Cook an amazing meal',s=>nst(s,'amazing')>=1],
  ['Cook 20 great meals',s=>nst(s,'meal')>=20,s=>[nst(s,'meal'),20]],['Reach Cooking level 10',s=>s.level('cooking')>=10]]},
 artist:{l:'Celebrated Artist',w:'being a celebrated artist',ic:'painting',trait:['artistic'],d:'Paint something that hangs in people\'s hearts.',steps:[
  ['Finish a painting',s=>nst(s,'painting')>=1],['Reach Painting level 5',s=>s.level('painting')>=5],
  ['Paint a masterpiece',s=>nst(s,'masterpiece')>=1],['Finish 15 paintings',s=>nst(s,'painting')>=15,s=>[nst(s,'painting'),15]]]},
 musician:{l:'Rock Star',w:'being a rock star',ic:'guitar',trait:['musical'],d:'From the living room to the big stage.',steps:[
  ['Reach Music level 3',s=>s.level('guitar')>=3],['Earn $100 busking',s=>nst(s,'tipsEarned')>=100,s=>[Math.round(nst(s,'tipsEarned')),100]],
  ['Reach Music level 7',s=>s.level('guitar')>=7],['Reach Music level 10',s=>s.level('guitar')>=10]]},
 soulmate:{l:'Soulmate',w:'finding a soulmate',ic:'heart',trait:['charmer'],d:'Find the one, and keep falling for them.',steps:[
  ['Start a romance',s=>!!partnerOf(s)],['Get married',s=>{const r=spouseRel(s);return!!(r&&r.married);}],
  ['Be head over heels (romance 90)',s=>{const r=spouseRel(s);return!!(r&&r.r>=90);}],
  ['Be married for four weeks',s=>{const r=spouseRel(s);if(!r||!r.married)return false;if(r.wed==null)r.wed=G.time;return G.time-r.wed>=28*1440;}]]},
 community:{l:'Pillar of the Community',w:'being a pillar of the community',ic:'people',trait:['social'],d:'Know everyone in town, and be loved by them.',steps:[
  ['Meet 5 neighbors',s=>metCount(s)>=5,s=>[metCount(s),5]],['Join 3 community events',s=>nst(s,'event')>=3,s=>[nst(s,'event'),3]],
  ['Have 4 good friends',s=>goodFriends(s)>=4,s=>[goodFriends(s),4]],['Throw a great party',s=>nst(s,'party')>=1]]},
 ladder:{l:'Top of the Ladder',w:'reaching the top of a career',ic:'job',trait:['workaholic'],d:'Climb all the way up, one promotion at a time.',steps:[
  ['Join a career',s=>nst(s,'peak')>=1||!!s.job],['Reach level 3 at work',s=>nst(s,'peak')>=3],['Reach level 4 at work',s=>nst(s,'peak')>=4],['Reach the top of a career',s=>nst(s,'peak')>=5]]},
 angler:{l:'Master Angler',w:'landing every fish in the lake',ic:'fish',trait:[],d:'Every kind of fish, and the stories to go with them.',steps:[
  ['Catch 10 fish',s=>nst(s,'fishCaught')>=10,s=>[nst(s,'fishCaught'),10]],['Catch 4 kinds of fish',s=>fishKinds(s)>=4,s=>[fishKinds(s),4]],
  ['Land a Golden Carp',s=>nst(s,'carp')>=1],['Catch 60 fish',s=>nst(s,'fishCaught')>=60,s=>[nst(s,'fishCaught'),60]]]},
 homestead:{l:'Homesteader',w:'living off the land',ic:'gardening',trait:['green'],d:'Grow it, cook it, share it.',steps:[
  ['Harvest 5 times',s=>nst(s,'harvest')>=5,s=>[nst(s,'harvest'),5]],['Reach Gardening level 5',s=>s.level('gardening')>=5],
  ['Grow a pumpkin',s=>nst(s,'pumpkin')>=1],['Harvest 40 times',s=>nst(s,'harvest')>=40,s=>[nst(s,'harvest'),40]]]},
 dreamhome:{l:'Dream Home',w:'building a dream home',ic:'home',trait:['neat'],d:'A house that feels like them, top to bottom.',steps:[
  ['Have 4 rooms at home',s=>W.rooms.length>=4,()=>[W.rooms.length,4]],['Make a room feel cozy',()=>W.rooms.some(r=>roomCozy(r))],
  ['Build a second story',()=>W.rooms.some(r=>lvOf((r.tiles[0]/MW)|0))],['Live in a home worth $40,000',()=>homeValue()>=40000,()=>[Math.round(homeValue()),40000]]]},
 athlete:{l:'Picture of Health',w:'being the picture of health',ic:'fitness',trait:['athletic'],d:'Strong body, sunny mood.',steps:[
  ['Reach Fitness level 3',s=>s.level('fitness')>=3],['Have 10 good workouts',s=>nst(s,'workout')>=10,s=>[nst(s,'workout'),10]],
  ['Reach Fitness level 7',s=>s.level('fitness')>=7],['Reach Fitness level 10',s=>s.level('fitness')>=10]]},
 student:{l:'Top of the Class',w:'getting top grades',ic:'book',trait:[],kid:1,d:'Homework done, hand up, straight As.',steps:[
  ['Do homework 3 times',s=>nst(s,'homework')>=3,s=>[nst(s,'homework'),3]],['Get a B at school',s=>!!s.school&&s.school.perf>=60],
  ['Reach Logic level 3',s=>s.level('logic')>=3],['Get an A at school',s=>!!s.school&&s.school.perf>=80]]},
 renaissance:{l:'Jack of All Trades',w:'being good at everything',ic:'star',trait:['genius','bookworm'],d:'Why pick one thing when there are eight?',steps:[
  ['Three skills at level 3',s=>skillsAt(s,3)>=3,s=>[skillsAt(s,3),3]],['Five skills at level 3',s=>skillsAt(s,3)>=5,s=>[skillsAt(s,3),5]],
  ['Three skills at level 6',s=>skillsAt(s,6)>=3,s=>[skillsAt(s,6),3]],['Master a skill',s=>skillsAt(s,10)>=1]]},
};
const DREAM_IDS=Object.keys(DREAMS);
const metCount=s=>G.people.filter(p=>p.role!=='household'&&(relPeek(s,p)||{}).met).length;
const goodFriends=s=>G.people.filter(p=>p!==s&&(relPeek(s,p)||{f:0}).f>=50).length;
const fishKinds=s=>Object.keys((s.stats&&s.stats.fishKinds)||{}).length;

// ---------- making a personality ----------
function strSeed(str){let h=2166136261;for(const ch of String(str)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
// grown-up dreams (the list a neighbor's dream is drawn from, so it stays the same every game) and the one for kids
const ADULT_DREAMS=DREAM_IDS.filter(k=>!DREAMS[k].kid);
function dreamFor(traits,r){r=r||rnd;const fit=ADULT_DREAMS.filter(k=>DREAMS[k].trait.some(t=>traits.includes(t)));const L=fit.length?fit:ADULT_DREAMS;return L[Math.floor(r()*L.length)];}
function makeLikes(traits,r){r=r||rnd;const pk=a=>a[Math.floor(r()*a.length)],loves=[];
 const fit=PASSION_IDS.filter(k=>PASSIONS[k].trait.some(t=>traits.includes(t)));
 while(loves.length<2&&fit.length){const k=fit.splice(Math.floor(r()*fit.length),1)[0];loves.push(k);}
 while(loves.length<2){const k=pk(PASSION_IDS);if(!loves.includes(k))loves.push(k);}
 const ok=PASSION_IDS.filter(k=>!loves.includes(k)&&!PASSIONS[k].trait.some(t=>traits.includes(t)));let hate=null;
 for(const[t,k]of[['couch','exercise'],['slob','chores'],['athletic','tv'],['loner','outdoors']])if(traits.includes(t)&&ok.includes(k)&&r()<.7)hate=k;
 return{loves,hate:hate||pk(ok),food:pk(FOODS).id,season:Math.floor(r()*4),color:pk(TOP_COLS)};}
// fills in what an older save or a townsperson doesn't have yet; neighbors get the same personality in every game
function ensurePersona(s){const r=mulberry(strSeed(s.first+' '+s.last+(s.role==='household'?'':'|n')));
 // the Harts from a save made before personalities get the ones written for them
 const hart=s.role==='household'&&SAMPLE.find(x=>x.first===s.first&&x.last===s.last);
 if(!s.likes||!s.likes.loves)s.likes=hart?JSON.parse(JSON.stringify(hart.likes)):makeLikes(s.traits,r);
 if(!s.dream||!DREAMS[s.dream.id])s.dream=hart?Object.assign({},hart.dream):{id:dreamFor(s.traits,r),step:0};
 if(isYoung(s)&&s.role==='household'&&!DREAMS[s.dream.id].kid)s.dream={id:'student',step:0};else if(!isYoung(s)&&DREAMS[s.dream.id].kid)s.dream={id:dreamFor(s.traits,r),step:0};
 if(!Array.isArray(s.story))s.story=[];if(!Array.isArray(s.known))s.known=[];}
// +1 when they love doing this, -1 when they can't stand it, 0 otherwise
function passionFor(s,actId){const L=s.likes;if(!L||!actId)return 0;if(L.loves.some(k=>PASSIONS[k].acts.includes(actId)))return 1;if(L.hate&&PASSIONS[L.hate].acts.includes(actId))return -1;return 0;}
function passionAt(s,poi){const L=s.likes;if(!L)return 0;if(L.loves.some(k=>(PASSIONS[k].out||[]).includes(poi)))return 1;if(L.hate&&(PASSIONS[L.hate].out||[]).includes(poi))return -1;return 0;}
// how much more (or less) fun an activity is for them
function funMul(s,a){const p=s.role==='household'?passionFor(s,a&&a.id):0;return p>0?1.35:p<0?.6:1;}
// after doing something for a while, they feel it
function passionEnd(s,a){if(s.role!=='household'||!a)return;const p=passionFor(s,a.id);if(!p)return;const el=a.steps.reduce((m,st)=>Math.max(m,st.el||0),0);if(el<10)return;
 if(p>0)addMood(s,'lovesIt');else addMood(s,'hatesIt');}
function bioOf(s){const L=s.likes;if(!L)return'';const lv=L.loves.map(k=>PASSIONS[k].l);
 return`Loves ${lv.join(' and ')}. Can't stand ${PASSIONS[L.hate].l}.`;}

// ---------- the story ----------
// t below zero marks things from before they came to town (the order among them is kept)
function remember(s,txt,ic,key){if(!s||s.role!=='household')return false;ensurePersona(s);if(key&&s.story.some(e=>e.k===key))return false;
 const e={t:G.time,txt,ic:ic||'star'};if(key)e.k=key;s.story.push(e);
 if(s.story.length>160){const i=s.story.findIndex(x=>x.t>=0);s.story.splice(i<0?0:i,1);}UI.dirty=true;return true;}
function seasonAt(t){return(G.seasonStart+Math.floor(dayOf(t)/7))%4;}
function storyDate(t){if(t<0)return`Before ${TOWN?TOWN.name:'Maplewood'}`;const d=dayOf(t),sa=G.seasonStart+Math.floor(d/7),yr=Math.floor(sa/4)-Math.floor(G.seasonStart/4)+1;
 return`${SEASONS[sa%4]}, day ${(d%7)+1}${yr>1?', year '+yr:''}`;}
// a stat that dreams and the story count, kept per person
function bump(s,k,n){if(!s||s.role!=='household')return;s.stats[k]=(s.stats[k]||0)+(n==null?1:n);}
// friendship moments, checked after a relationship changes (before is the friendship it had before)
function relMoments(a,b,before){const r=relPeek(a,b);if(!r)return;const f=r.f,up=(v)=>before<v&&f>=v,down=(v)=>before>v&&f<=v;
 for(const[x,y]of[[a,b],[b,a]]){if(x.role!=='household')continue;
  if(up(25))remember(x,`Became friends with ${y.name}`,'people','friend:'+y.id);
  if(up(80))remember(x,`${y.first} became ${x.first}'s best friend`,'heart','bff:'+y.id);
  if(down(-40))remember(x,`Fell out with ${y.name}`,'frown','enemy:'+y.id);}}

// ---------- dreams ----------
function dreamCheck(s){if(!s||s.role!=='household')return;ensurePersona(s);const dr=s.dream,D=DREAMS[dr.id];if(!D||dr.done)return;if(G.trip&&dr.id==='dreamhome')return;let moved=false;
 while(dr.step<D.steps.length&&D.steps[dr.step][1](s)){const txt=D.steps[dr.step][0];dr.step++;moved=true;
  if(dr.step>=D.steps.length){dr.done=G.time||1;s.lhp+=5000;addMood(s,'dreamDone');remember(s,`Lived the dream: ${D.l}`,'trophy');
   keepsake('trophy_dream',`${s.name}, ${D.l}. ${storyDate(G.time)}.`,true);townNews(`${s.name}'s lifelong dream came true: ${D.l}.`,'trophy',1);
   UI.queueModal(()=>UI.dreamDone(s,D));}
  else{const pts=500*dr.step;s.lhp+=pts;addMood(s,'dreamStep');remember(s,`${D.l}: ${txt}`,D.ic);
   toast(`${s.first} is a step closer to their dream: ${txt} (+${pts.toLocaleString()} happiness)`,'star');}}
 if(moved){sfx('wish');UI.dirty=true;}}
function setDream(s,id){s.dream={id,step:0};remember(s,`Started dreaming of ${DREAMS[id].w}`,DREAMS[id].ic);dreamCheck(s);UI.dirty=true;}

// ---------- getting to know someone ----------
// facts about a person, in the order they come up in conversation
const FACTS=['love0','food','love1','season','hate','color','dream'];
function factText(p,f){const L=p.likes;if(!L)return'';
 return{love0:`Loves ${PASSIONS[L.loves[0]].l}`,love1:`Loves ${PASSIONS[L.loves[1]].l}`,hate:`Can't stand ${PASSIONS[L.hate].l}`,food:`Favorite food: ${foodName(L.food)}`,
  season:`Favorite season: ${SEASONS[L.season]}`,color:`Favorite color: ${colorName(L.color)}`,dream:`Dreams of ${DREAMS[p.dream.id].w}`}[f]||'';}
// what the household knows about someone (everything, for their own family)
function knownFacts(p){ensurePersona(p);return p.role==='household'?FACTS.slice():FACTS.filter(f=>p.known.includes(f));}
// a good conversation can bring up something new about the other person
function learnAbout(a,b,key){if(a.role!=='household'||b.role==='household')return;ensurePersona(b);
 const p={hobbies:1,chat:.35,joke:.2,compliment:.2}[key]||0;if(!chance(p))return;const f=FACTS.find(x=>!b.known.includes(x));if(!f)return;b.known.push(f);
 const shared=(f==='love0'||f==='love1')&&a.likes&&a.likes.loves.includes(b.likes.loves[f==='love0'?0:1]);
 if(shared){const r=rel(a,b),bf=r.f;r.f=clamp(r.f+4,-100,100);relMoments(a,b,bf);toast(`${a.first} and ${b.first} both love ${PASSIONS[b.likes.loves[f==='love0'?0:1]].l}!`,'heart');}
 else toast(`${a.first} learned something about ${b.first}. ${factText(b,f)}.`,'people');UI.dirty=true;}

// ---------- keepsakes ----------
function keepsake(type,memo,quiet){G.inv.push({id:uid('v'),kind:'keep',type,memo});if(!quiet)toast(`${CATALOG[type].n} added to your inventory. Find it in Buy mode.`,'gift');UI.dirty=true;}
// put something that was on the lot back in the inventory (paintings and keepsakes are never just thrown away)
function stowObject(o){if(o.type==='painting')G.inv.push({id:uid('v'),kind:'painting',title:o.state.title||'Painting',art:o.state.art,value:o.state.value||100});
 else if(o.def.keep)G.inv.push({id:uid('v'),kind:'keep',type:o.type,memo:(o.state&&o.state.memo)||''});else return false;return true;}

// ---------- the Harts' life before the game ----------
const HART_STORY={
 Jamie:[['Grew up in the kitchen of a busy family diner','cooking'],['Met Alex at a cooking class, and burned the risotto','heart'],['Married Alex under the maple trees','heart']],
 Alex:[['Learned guitar from old library books','guitar'],['Met Jamie at a cooking class, and ate the burnt risotto anyway','heart'],['Married Jamie under the maple trees','heart']]};
