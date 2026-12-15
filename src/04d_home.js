// ================= HOME: how a room feels, better things feeling better, and what a career pays for =================
// Rooms: each room adds up the decor in it (03_world.js) against its size. roomLevel turns that into Plain, Cozy,
// Lovely or Stunning, and everyone in the room gets the matching mood. roomName guesses what a room is for.
// Quality: Luxury and Dream items leave a mood behind after a good while of use (homeTouch), skill items with xpq teach
// faster, comfy seats rest you faster, and q on showers, tubs, coffee and music makes them better.
// Careers pay far more near the top, and the fourth level of each career comes with a gift for the house (CAREER_GIFT).

// ---------- careers: a steeper ladder ----------
const PAY_STEP=[1,1.13,1.36,1.77,2.1];
for(const C of Object.values(CAREERS))C.lv.forEach((L,i)=>{L[1]=Math.round(L[1]*PAY_STEP[i]);});
function careerGift(s){const j=s.job;if(!j||j.level<3)return;const type=CAREER_GIFT[j.career];if(!type)return;s.stats=s.stats||{};const k='gift_'+j.career;if(s.stats[k])return;s.stats[k]=1;
 const C=CAREERS[j.career];keepsake(type,`A gift from work when ${s.first} became ${aOrAn(C.lv[j.level][0])} ${C.lv[j.level][0]}. ${storyDate(G.time)}.`,true);
 remember(s,`Was given the ${CATALOG[type].n} at work`,'gift','gift:'+j.career);
 UI.queueModal(()=>UI.careerGift(s,type));}

// ---------- rooms ----------
const ROOM_LV=['Plain','Cozy','Lovely','Stunning'];
function roomScore(r){return r?r.decor/(2+r.size/8):0;}
function roomLevel(r){const v=roomScore(r);return v>=3.6?3:v>=2.1?2:v>=1?1:0;}
function roomName(r){if(!r)return'Room';const ri=W.rooms.indexOf(r);let k={};for(const o of G.objects){if(o.def.wall||o.def.hang)continue;if(W.room[I(o.x,o.y)]!==ri)continue;const d=o.def;
  if(d.energy||d.crib)k.bed=1;if(d.stove||d.fridge)k.kitchen=1;if(d.acts&&(d.acts.includes('toilet')||d.acts.includes('shower')||d.acts.includes('bath')))k.bath=1;if(d.tv||d.c==='seating'&&d.comfort>=2)k.living=1;if(d.table)k.dining=1;if(d.pc||d.acts&&(d.acts.includes('prepWork')||d.acts.includes('readNovel')))k.study=1;if(d.acts&&(d.acts.includes('lift')||d.acts.includes('run')))k.gym=1;}
 return k.kitchen?'Kitchen':k.bed?(G.objects.some(o=>o.def.crib&&W.room[I(o.x,o.y)]===ri)?'Nursery':'Bedroom'):k.bath?'Bathroom':k.dining?'Dining Room':k.living?'Living Room':k.gym?'Home Gym':k.study?'Study':'Room';}
// after something is placed: say so when a room starts to feel nicer
function roomRise(before){if(!before)return;W.rooms.forEach((r,i)=>{const b=before[i],n=roomLevel(r);if(b!=null&&n>b&&n>=1){toast(`The ${roomName(r).toLowerCase()} feels ${ROOM_LV[n].toLowerCase()} now`,'home');sfx('wish');}});}
function bestRoom(){let b=null,bl=-1;for(const r of W.rooms){const l=roomLevel(r);if(l>bl){bl=l;b=r;}}return b;}

// ---------- quality ----------
// after a good long use of something fine: a mood that says so
function homeTouch(s,o,st){if(!o||s.role!=='household')return;const t=tierOf(o.def);if(t<3||st.el<12)return;addMood(s,t>=4?'pampered':'finerThings');}

// ---------- the new actions ----------
function noteFx(s,dm){if(chance(dm*.7))addParticle({type:'note',x:s.x+rnd()*10-5,y:s.y-26,vx:rnd()*10-5,vy:-14,life:1.6});}
const HOME_ACTS={
 playPiano:{l:'Play the Piano',i:'guitar',vis:1,adv:{fun:1.3},skill:'guitar',trait:{musical:1.4,artistic:.4},
  build:(s,o)=>useAct('playPiano',o,'front','type',{min:30,max:120,rates:{fun:14*(s.has('musical')?1.3:1)},xp:{guitar:55},tick:(s,a,st,dm)=>noteFx(s,dm),onEnd:(s,a,st)=>{if(st.el>=30){bump(s,'piano');if(s.level('guitar')>=5)addMood(s,'jamming');}}})},
 write:{l:'Write in a Journal',i:'book',adv:{fun:.7},skill:'charisma',trait:{bookworm:.6,charmer:.4},
  build:(s,o)=>A('write','Write in a Journal','book',[U(o,'pc','type',{min:30,max:60,rates:{fun:9},xp:{charisma:25},onEnd:(s,a,st)=>{if(st.el>=30){bump(s,'journal');if(chance(.25)&&s.story&&s.story.length)remember(s,'Filled another page of the journal','book','journal:'+dayOf(G.time));}}})],{obj:o})},
 prepWork:{l:'Prepare for Work',i:'job',avail:s=>!s.job?'Needs a job':s.job.prep===dayOf(G.time)?'Already ready for tomorrow':true,
  build:(s,o)=>A('prepWork','Prepare for Work','job',[U(o,'pc','type',{min:45,max:45,rates:{fun:-3},tick:(s,a,st,dm)=>{if(s.job)gainXP(s,CAREERS[s.job.career].skill,30*dm/60);},
   onEnd:(s,a,st)=>{if(st.el<40||!s.job)return;const g=2+(o.def.q||0)*2;s.job.prep=dayOf(G.time);s.job.perf=clamp(s.job.perf+g,0,100);toast(`${s.first} is ready for tomorrow: performance +${g}`,'job');}})],{obj:o})},
 changeOutfit:{l:'Change Outfit',i:'smile',build:(s,o)=>useAct('changeOutfit',o,'front','use',{min:3,max:3,onEnd:(s,a,st)=>{if(a.user&&s.role==='household'&&st.el>=2)setTimeout(()=>UI.cas('edit',s),60);}})},
 playToys:{l:'Play With Toys',i:'fun',adv:{fun:2},build:(s,o)=>useAct('playToys',o,'front','use',{fill:'fun',min:20,max:60,rates:{fun:24,social:4},xp:{logic:8}})},
 playSet:{l:'Play on the Play Set',i:'fun',vis:1,adv:{fun:2.1},build:(s,o)=>useAct('playSet',o,'front','dance',{fill:'fun',min:20,max:60,rates:{fun:26,energy:-4},xp:{fitness:15},onEnd:(s,a,st)=>{if(st.el>=20)addMood(s,'hadFun');}})},
 soak:{l:'Soak in the Hot Tub',i:'hygiene',vis:1,adv:{fun:1.3,hygiene:.6},trait:{couch:.4},
  build:(s,o)=>useAct('soak',o,'soak','sit',{min:30,max:90,rates:{fun:16,hygiene:12,energy:3},tick:(s,a,st,dm)=>{if(chance(dm*.8))addParticle({type:'steam',x:o.x*T+6+rnd()*20,y:o.y*T+8,vx:0,vy:-8,life:1.4});
   const o2=Object.values(o.users).map(personById).find(p=>p&&p!==s);if(o2){s.needs.social=clamp(s.needs.social+10*dm/60,0,100);const r=rel(s,o2);r.f=clamp(r.f+1.5*dm/60,-100,100);}},onEnd:(s,a,st)=>{if(st.el>=30)addMood(s,'hotTub');}})},
 admireArt:{l:'Admire',i:'smile',vis:1,adv:{fun:.6},trait:{artistic:.8,genius:.3},build:(s,o)=>useAct('admireArt',o,'front','idle',{min:10,max:20,rates:{fun:12},onEnd:(s,a,st)=>{if(st.el>=10)addMood(s,'inspired');}})},
 globeBar:{l:'Pour a Nightcap',i:'star',vis:1,adv:{fun:.8,social:.3},build:(s,o)=>useAct('globeBar',o,'front','drink',{min:10,max:20,rates:{fun:18},onEnd:(s,a,st)=>{if(st.el>=10)addMood(s,'confident');}})},
};
Object.assign(ACTS,HOME_ACTS);
for(const k of['playToys','playSet'])YOUNG_ONLY.add(k);
