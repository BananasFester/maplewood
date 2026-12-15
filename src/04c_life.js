// ================= LIFE: growing up, babies, school and growing old =================
// Everyone in the household has a life stage: baby, child, teen, adult or elder (s.age = {st, d}, d being the days
// spent in that stage). Townspeople don't age; they read as adults. The stage also sits in the look (s.app.st, unset for
// adults) so the sprite cache and create-a-sim see it. Birthdays come when a stage runs out, at a friendly hour.
// Babies live in a crib and are looked after by the family (careAct). Children and teens take the bus to school on
// weekdays and do homework. Elders, after a long life, pass away peacefully, and a memorial joins the keepsakes.
// G.settings.aging: 'normal', 'long' (two and a half times as long) or 'off'.

const STAGES=['baby','child','teen','adult','elder'];
const STAGE_L={baby:'Baby',child:'Child',teen:'Teen',adult:'Adult',elder:'Elder'};
const STAGE_DAYS={baby:2,child:6,teen:6,adult:42,elder:14};
const TRAIT_N={baby:1,child:2,teen:3,adult:3,elder:3};
const HH_MAX=8,PREG_DAYS=2;
const agingOn=()=>G.settings.aging!=='off';
const stageLen=st=>STAGE_DAYS[st]*(G.settings.aging==='long'?2.5:1);
function stageOf(s){return s&&s.age?s.age.st:(s&&s.app&&s.app.st)||'adult';}
const isBaby=s=>stageOf(s)==='baby';
const isGrown=s=>{const st=stageOf(s);return st==='adult'||st==='elder';};
const isYoung=s=>{const st=stageOf(s);return st==='baby'||st==='child'||st==='teen';};
const schoolAge=s=>{const st=stageOf(s);return st==='child'||st==='teen';};
// grey hair and bald heads are for grown-ups: a young person gets brown, short hair instead
function youngHair(app){if(app.st&&app.st!=='elder'){if(app.hairC==='#9a9aa5')app.hairC=HAIR_COLS[1];if(app.hair==='bald')app.hair='short';}return app;}
function setStage(s,st){s.age={st,d:0};if(st==='adult')delete s.app.st;else s.app.st=st;s.refreshApp();}

// ---------- family ----------
function isFamily(a,b){if(!a||!b)return false;const pa=a.parents||[],pb=b.parents||[];return pa.includes(b.id)||pb.includes(a.id)||pa.some(p=>pb.includes(p));}
function famLabel(a,b){if(!a||!b)return'';const f=bodyOf(b.app)==='f';if((a.parents||[]).includes(b.id))return f?'Mom':'Dad';if((b.parents||[]).includes(a.id))return f?'Daughter':'Son';
 if(isFamily(a,b))return f?'Sister':'Brother';return'';}

// ---------- what each age can do ----------
const YOUNG_NO={child:new Set(['cook','cookGroup','grill','coffee','freelance','findJob','busk','lift','run','speech','payBills','chatOnline','prepWork','globeBar']),teen:new Set(['findJob','prepWork','globeBar'])};
const YOUNG_ONLY=new Set(); // things only children do (toys, the play set)
// true, a reason it's off (shown greyed out), or 'hide' when it makes no sense for them at all
function ageOK(s,id){if(id==='homework')return schoolAge(s)||'hide';if(YOUNG_ONLY.has(id))return stageOf(s)==='child'||'hide';const st=stageOf(s),N=YOUNG_NO[st];if(N&&N.has(id))return st==='teen'?'Teens are busy with school':'Not for kids';return true;}
// romance is for grown-ups who aren't family; grown-ups are never mean to kids; babies are cared for, not talked to
function socialOK(a,b,key){const S=SOCIALS[key];if(!S||isBaby(a)||isBaby(b))return false;
 if((S.rom||S.special==='moveIn')&&(!isGrown(a)||!isGrown(b)||isFamily(a,b)))return false;
 if(S.mean&&isGrown(a)&&stageOf(b)==='child')return false;
 if(S.kid&&!S.kid(a,b))return false;return true;}

// ---------- birthdays ----------
function ageTick(h){if(!agingOn())return;
 for(const s of household()){s.age=s.age||{st:stageOf(s),d:4+(strSeed(s.id)%6)};const a=s.age;a.d+=1/24;
  if(a.st!=='elder'){if(a.d>=stageLen(a.st)&&!s.away&&s.onLot&&(a.st==='baby'||(h>=8&&h<=20)))birthday(s);continue;}
  // after a long life, one quiet night
  if(a.d>=stageLen('elder')+(strSeed(s.id)%5)&&h>=1&&h<=5&&chance(.35)){const others=household().filter(p=>p!==s);if(others.some(p=>!isYoung(p)||stageOf(p)==='teen'))passAway(s);}}}
function birthday(s){const from=stageOf(s),to=STAGES[STAGES.indexOf(from)+1];if(!to)return;setStage(s,to);
 let added=null;if(s.traits.length<TRAIT_N[to]){const t=traitOptions(s,1)[0];if(t){s.traits.push(t);added=t;}}
 if(to==='child'){s.school={perf:55};s.babySleep=0;s.inObj=null;const[x,y]=nearestFree(s.tx(),s.ty()+1);s.place(x,y);}
 if(to==='adult'){s.school=null;if(!s.dream||DREAMS[s.dream.id].kid)s.dream={id:dreamFor(s.traits),step:0};}
 addMood(s,'birthday');s.wishes=[];s.wishCD=0;
 const what={child:'Grew up into a child',teen:'Became a teenager',adult:'Became an adult',elder:'Became an elder'}[to];
 remember(s,what,'star','age:'+to);for(const p of household())if(p!==s&&isFamily(p,s))remember(p,`${s.first} ${to==='teen'?'became a teenager':to==='child'?'grew up':'became '+(to==='adult'?'an adult':'an elder')}`,'star','age:'+to+':'+s.id);
 townNews(`${s.name} celebrated a birthday and ${to==='teen'?'became a teenager':'is now '+(to==='child'?'a child':to==='adult'?'an adult':'an elder')}.`,'star',1);
 sfx('promo');for(let i=0;i<8;i++)addParticle({type:'spark',x:s.x+rnd()*16-8,y:s.y-20-rnd()*10,vx:rnd()*20-10,vy:-20-rnd()*10,life:1.4});
 UI.dirty=true;UI.queueModal(()=>UI.birthday(s,to,added));}
// traits that fit with the ones they have: mostly from their parents
function traitOptions(s,n){const keys=Object.keys(TRAITS),ok=k=>!s.traits.includes(k)&&!s.traits.some(x=>TRAITS[x].opp===k||TRAITS[k].opp===x);
 const fromPar=(s.parents||[]).map(personById).filter(Boolean).flatMap(p=>p.traits).filter(ok),L=[];
 while(L.length<n&&fromPar.length){const k=fromPar.splice(Math.floor(rnd()*fromPar.length),1)[0];if(!L.includes(k))L.push(k);}
 const rest=keys.filter(k=>ok(k)&&!L.includes(k));while(L.length<n&&rest.length)L.push(rest.splice(Math.floor(rnd()*rest.length),1)[0]);return L;}

// ---------- babies ----------
// a crib for each baby (the first free one); without one the baby waits on a blanket
function cribOf(b){const C=G.objects.filter(o=>o.def.crib);let c=C.find(o=>o.state.baby===b.id);
 if(!c){c=C.find(o=>!o.state.baby||!personById(o.state.baby)||!isBaby(personById(o.state.baby))||personById(o.state.baby).role!=='household');if(c)c.state.baby=b.id;}return c||null;}
function babyTick(s,dm){const n=s.needs,h=dm/60;n.bladder=100;const c=cribOf(s);
 if(c){s.inObj={o:c,sl:null,baby:1};s.x=c.x*T+8;s.y=c.y*T+10;}else s.inObj=null;
 if(s.babySleep){n.energy=clamp(n.energy+15*h,0,100);if(n.energy>=97||(n.hunger<12&&n.energy>40))s.babySleep=0;}else{n.energy=clamp(n.energy-8*h,0,100);if(n.energy<10)s.babySleep=1;}
 const r=s.babySleep?.4:1;n.hunger=clamp(n.hunger-7*h*r,0,100);n.hygiene=clamp(n.hygiene-5*h*r,0,100);n.fun=clamp(n.fun-5*h*r,0,100);n.social=clamp(n.social-5*h*r,0,100);
 const low=['hunger','hygiene','social','fun','energy'].filter(k=>n[k]<25);s.anim.pose=s.babySleep?'babySleep':low.length?'babyCry':'baby';s.dir='down';
 if(low.length&&!s.babySleep&&chance(dm*.06)){think(s,low[0],'think',2400);for(const p of household())if(p!==s&&p.onLot&&!p.away&&!isBaby(p)&&Math.hypot(p.x-s.x,p.y-s.y)<T*9)addMood(p,'babyCrying');}}
const CARE={feed:{l:'Feed',i:'food',need:'hunger',amt:85,min:15,grown:1},change:{l:'Change Diaper',i:'hygiene',need:'hygiene',amt:100,min:8,grown:1},
 rock:{l:'Rock to Sleep',i:'zzz',need:'energy',min:12,grown:1},play:{l:'Play With',i:'fun',need:'fun',amt:45,min:15}};
const canCare=(s,k)=>!isBaby(s)&&(!CARE[k].grown||stageOf(s)!=='child');
function careAct(s,b,k){const C=CARE[k];const a=A('care',`${C.l} ${b.first}`,C.i,[{k:'approach',target:b},{k:'wait',pose:k==='play'?'talk':'use',min:C.min,max:C.min,face:b,
  onEnd:(s,a,st)=>{if(st.el<C.min*.8||!b.onLot)return;if(C.amt)b.needs[C.need]=clamp(b.needs[C.need]+C.amt,0,100);
   if(k==='rock'){b.babySleep=1;b.needs.energy=Math.max(b.needs.energy,20);}if(k==='play'||k==='feed'){b.needs.social=clamp(b.needs.social+35,0,100);}
   s.needs.social=clamp(s.needs.social+8,0,100);const r=rel(s,b);r.met=true;r.f=clamp(r.f+3,-100,100);r.last=G.time;addMood(s,'babyLove');
   if(k==='play')remember(s,`Made ${b.first} laugh for the first time`,'heart','laugh:'+b.id);bump(s,'babyCare');}}],{target:b});a.careK=k;return a;}
// grown-ups notice what the baby needs (free will)
function babyChores(s,D,C){if(s.role!=='household'||isBaby(s))return;
 for(const b of household()){if(!isBaby(b)||!b.onLot||b.away)continue;for(const k in CARE){if(!canCare(s,k))continue;const C2=CARE[k],v=b.needs[C2.need];
  if(k==='rock'?(b.babySleep||v>30):v>55)continue;if(G.people.some(p=>p!==s&&p.act&&p.act.careK===k&&p.act.target===b))continue;
  const dd=D[I(b.tx(),b.ty())];C.push({sc:2.4*urge(v)+.4+((b.parents||[]).includes(s.id)?.3:0)-Math.min(dd||0,40)*.01,go:()=>careAct(s,b,k)});}}}

// ---------- a new arrival ----------
function canTryBaby(a,b){return stageOf(a)==='adult'&&stageOf(b)==='adult'&&a.role==='household'&&b.role==='household'&&!a.preg&&!b.preg&&!G.trip&&!isFamily(a,b)
 &&(bodyOf(a.app)==='f'||bodyOf(b.app)==='f')&&household().length<HH_MAX;}
function tryForBaby(a,b){const L=[a,b].filter(p=>bodyOf(p.app)==='f'),m=L[Math.floor(rnd()*L.length)],o=m===a?b:a;
 if(!chance(.65)){toast(`No baby on the way yet. ${a.first} and ${b.first} can try again another day.`,'heart');return;}
 m.preg={due:G.time+1440*PREG_DAYS,with:o.id};for(const p of[a,b]){addMood(p,'expecting');remember(p,'Found out a baby is on the way','heart','preg:'+m.preg.due);}
 toast(`${m.first} is expecting a baby!`,'heart');sfx('promo');UI.dirty=true;}
function pregTick(){for(const s of household()){const p=s.preg;if(!p)continue;if(G.time<p.due){if(!s.moodlets.some(x=>x.id==='expecting'))addMood(s,'expecting');continue;}
  if(!s.onLot||s.away||G.trip)continue;s.preg=null;const o=personById(p.with);const twins=chance(.06)&&household().length+2<=HH_MAX;
  const kids=[makeBaby([s,o].filter(Boolean),s.last)];if(twins)kids.push(makeBaby([s,o].filter(Boolean),s.last));welcome(kids,[s,o].filter(Boolean));}}
// a baby that takes after their parents
function makeBaby(par,last,stage,body){body=body||(rnd()<.5?'f':'m');const app=randomLook(body);const p0=par[0],p1=par[1]||par[0];
 if(p0&&p0.role==='household'&&par.length){app.skin=(rnd()<.5?p0:p1).app.skin;app.hairC=(rnd()<.5?p0:p1).app.hairC;}
 const st=stage||'baby';if(st!=='adult')app.st=st;youngHair(app);const traits=[];const t0=traitOptions({traits:[],parents:par.map(p=>p.id)},1)[0];if(t0)traits.push(t0);
 const s=new Sim({first:pick(body==='f'?FIRSTS_F:FIRSTS_M),last,app,traits,role:'household',onLot:true,age:{st,d:0},parents:par.map(p=>p.id),autoName:1});
 while(s.traits.length<TRAIT_N[st]){const t=traitOptions(s,1)[0];if(!t)break;s.traits.push(t);}
 if(schoolAge(s))s.school={perf:55};for(const k of NEED_IDS)s.needs[k]=90;ensurePersona(s);s.known=FACTS.slice();return s;}
// bring them home: a crib if there's none, a photo, the family's memories and the news
function welcome(kids,par,adopted){const sp=par[0];for(const b of kids){const[x,y]=nearestFree(sp?sp.tx():13,sp?sp.ty()+1:15);b.place(x,y);G.people.push(b);
  for(const p of household())if(p!==b){const r=rel(p,b);r.met=true;r.f=(b.parents||[]).includes(p.id)?65:40;r.last=G.time;addMood(p,'newBaby');wishEvent(p,'baby');}}
 const babies=kids.filter(isBaby);if(babies.length)ensureCrib(babies.length);
 sfx('promo');UI.dirty=true;let told=false;UI.queueModal(()=>UI.newArrival(kids,adopted,()=>{if(!told){told=true;announce(kids,par,adopted);}}));}
// once they have a name: the memories, a photo and the news
function announce(kids,par,adopted){for(const b of kids){remember(b,adopted?`Joined the ${b.last} family`:`Born in ${TOWN?TOWN.name:'Maplewood'}`,'heart','born');
  for(const p of household())if(p!==b&&!kids.includes(p))remember(p,adopted?`Welcomed ${b.first} into the family`:`Welcomed baby ${b.first}`,'heart','baby:'+b.id);}
 keepsake('photo_baby',`${kids.map(b=>b.first).join(' and ')}, ${adopted?'the day they came home':'just born'}. ${storyDate(G.time)}.`,true);
 townNews(adopted?`The ${par[0].last} household welcomed ${kids.map(b=>b.first).join(' and ')} into the family.`:`The ${par[0].last} household welcomed ${kids.length>1?'twins, '+kids.map(b=>b.first).join(' and '):'baby '+kids[0].first}.`,'heart',1);UI.dirty=true;}
// the neighbors chip in for a crib, set up in a bedroom if there's room
function ensureCrib(n){let have=G.objects.filter(o=>o.def.crib).length;const need=household().filter(isBaby).length;if(have>=need)return;
 const beds=G.objects.filter(o=>o.def.energy).map(o=>roomAt(o.x,o.y)),spots=[];
 for(let y=0;y<MHA;y++)for(let x=0;x<MW;x++){if(!isInt(x,y)||canPlace('crib',x,y,0)!==true)continue;spots.push([x,y,beds.includes(roomAt(x,y))?0:1]);}
 spots.sort((a,b)=>a[2]-b[2]);let placed=0;
 while(have<need&&spots.length){const[x,y]=spots.shift();if(canPlace('crib',x,y,0)!==true)continue;addObject('crib',x,y,{bought:1});refreshWorld();have++;placed++;}
 if(placed)toast(`The neighbors chipped in for a crib. It's set up ${spots.length&&placed?'in the house':'inside'}.`,'gift');
 else if(have<need)toast('The baby needs a crib. Find one in Buy mode under Beds.','gift');}
function adoptCost(st){return st==='baby'?900:700;}
function adopt(s,st,body){const par=[s];const pid=partnerOf(s),p=pid&&personById(pid);if(p&&p.role==='household'&&isGrown(p))par.push(p);
 const cost=adoptCost(st);if(G.money<cost){toast('Not enough money to adopt right now','coin');return false;}pay(cost,s);
 const kid=makeBaby(par,s.last,st,body);welcome([kid],par,true);return true;}

// ---------- school ----------
const SCHOOL={days:[0,1,2,3,4],start:8,end:15};
const GRADES=['F','D','C','B','A'];
const gradeOf=p=>GRADES[clamp(Math.floor(p/20),0,4)];
function schoolTick(m){const d=dayOf(m),wd=d%7,h=(m%1440)/60;
 for(const s of household()){if(!schoolAge(s))continue;const sc=s.school||(s.school={perf:55});if(!SCHOOL.days.includes(wd)||sc.day===d)continue;
  if(s.away&&s.away.kind==='stay'){if(h>=SCHOOL.start-.5&&h<SCHOOL.start+.5){sc.day=d;s.away={kind:'school',until:d*1440+SCHOOL.end*60,mood0:moodScore(s),stay:1};}continue;}
  if(s.onLot&&!s.away&&sc.pending!==d&&h>=SCHOOL.start-.75&&h<SCHOOL.start+.25){sc.pending=d;callBus(s);}
  if(sc.pending===d&&!s.away&&h>=SCHOOL.start+1){sc.pending=null;sc.day=d;sc.perf=clamp(sc.perf-12,0,100);addMood(s,'missedBus');toast(`${s.first} missed the school bus. Grades will slip.`,'book');sfx('bad');carLeave(s.id);}}}
function callBus(s){spawnCar('carpool',s.id);toast(`The school bus is here for ${s.first}`,'book');sfx('pop');if(s.act)s.act.cancel=true;
 const a=A('school','Go to School','book',[{k:'walk',x:CURB.x,y:SIDEY},{k:'fn',fn:s=>boardBus(s)}]);a.user=true;s.queue.unshift(a);UI.dirty=true;}
function boardBus(s){const d=dayOf(G.time);s.school.day=d;s.school.pending=null;goOffLot(s,'school',0);s.away={kind:'school',until:d*1440+SCHOOL.end*60,mood0:moodScore(s)};carDepart(s.id);if(G.sel===s.id)selectNextSim();UI.dirty=true;}
function schoolAwayTick(s,dm){decayNeeds(s,dm*.8);s.needs.social=clamp(s.needs.social+10*dm/60,0,100);s.needs.fun=clamp(s.needs.fun-2*dm/60,0,100);gainXP(s,'logic',8*dm/60);if(G.time>=s.away.until)finishSchool(s);}
function finishSchool(s){const a=s.away,sc=s.school,g0=gradeOf(sc.perf),m=(moodScore(s)+(a.mood0||0))/2;
 sc.perf=clamp(sc.perf+2+m/12+(sc.hw?7:-5),0,100);sc.hw=false;const g1=gradeOf(sc.perf);returnToLot(s,CURB.x,SIDEY);spawnCar('dropoff',s.id);
 if(g1!==g0){const up=GRADES.indexOf(g1)>GRADES.indexOf(g0);toast(`${s.first} is home from school. ${up?'Grades went up':'Grades slipped'} to ${aOrAn(g1)} ${g1}.`,'book');
  if(up&&g1==='A'){remember(s,'Got straight As at school','trophy','gradeA');for(const p of household())if((s.parents||[]).includes(p.id))addMood(p,'proudParent');}}
 else toast(`${s.first} is home from school`,'book');
 if(a.stay)backToStay(s);UI.dirty=true;}
// grown-ups help with homework; kids do it after school (once a day it counts)
function homeworkAct(s,o){if(!o.def.seat)return A('homework','Do Homework','book',[U(o,'pc','type',{min:40,max:40,rates:{fun:-4},xp:{logic:46},onEnd:(s,a,st)=>{if(st.el>=36&&s.school){s.school.hw=true;bump(s,'homework');wishEvent(s,'homework');toast(`${s.first} finished their homework`,'book');}}})],{obj:o});
 return useAct('homework',o,'sit','read',{min:40,max:40,rates:{fun:-4},xp:{logic:40},onEnd:(s,a,st)=>{if(st.el>=36&&s.school){s.school.hw=true;bump(s,'homework');wishEvent(s,'homework');toast(`${s.first} finished their homework`,'book');}}});}

// ---------- a long life ----------
function lifeSpan(s){const t=(s.story||[]).find(e=>e.k==='born');return t?`${storyDate(t.t)} to ${storyDate(G.time)}`:storyDate(G.time);}
function passAway(s){const others=household().filter(p=>p!==s);clearQueue(s,true);releaseAll(s);
 for(const o of others){const r=relPeek(o,s);if(isFamily(o,s)||(r&&(r.f>=20||r.partner)))addMood(o,'mourning');remember(o,`Said goodbye to ${s.first}`,'heart','gone:'+s.id);
  if(r&&(r.partner||r.married)){r.partner=false;r.married=false;r.late=1;}}
 remember(s,'Passed away peacefully, surrounded by family','heart','gone');
 s.role='gone';s.gone=G.time;s.onLot=false;s.away=null;s.inObj=null;s.queue.length=0;
 keepsake('memorial',`In loving memory of ${s.name}. ${lifeSpan(s)}.`,true);
 townNews(`${s.name} passed away peacefully. ${s.first} will be dearly missed.`,'heart',1);
 if(G.sel===s.id){const n=others.find(p=>p.onLot&&!p.away&&!isBaby(p))||others.find(p=>!isBaby(p))||others[0];if(n)G.sel=n.id;}
 sfx('pop');UI.dirty=true;UI.queueModal(()=>UI.passed(s));}
