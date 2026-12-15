// ================= FOLK: the people of the town and the lives they lead =================
// Every lived-in house (kind 'private') has a family, made from the lot's own seed (never genTown's RNG, so towns
// stay the same under old saves). A townsperson is a light record until they turn up somewhere (walking past, at the
// lake, at a party, when you visit): then folkSim() makes them a Sim with role 'neighbor' and p.folk set to their id.
// Generated people stay in the save only once the household has met them. Their lives go on every morning (folkDay):
// jobs, romances, weddings, moves and hobbies. What changes is kept in G.town.folk[id], the news in G.town.news, and
// the week's news is printed in the Gazette.

const FOLK_LASTS=['Novak','Okafor','Lindgren','Moreau','Castillo','Abernathy','Whitlock','Nakamura','Brennan','Duarte','Haddad','Ivanova','Quill','Rasmussen',
 'Sato','Thackeray','Underhill','Vasquez','Winslow','Yilmaz','Zhou','Achterberg','Beaumont','Carver','Dalton','Esposito','Fontaine','Gallagher','Hayward','Iqbal',
 'Jensen','Kowalski','Laurent','Mbeki','Nightingale','Oyelaran','Prescott','Quintero','Rosen','Silva','Tanaka','Ueda','Valdez','Westbrook','Xiong','Young',
 'Ziegler','Ashdown','Birch','Cole','Delacroix','Evers','Fairbanks','Greer','Hollis','Ibarra','Juniper','Kaur','Lowry','Mercer'];
const FOLK_F=['Ada','Bea','Cora','Daisy','Edie','Faye','Greta','Hana','Ines','Josie','Kit','Lena','Mabel','Nell','Olive','Poppy','Ruth','Sage','Tess','Una',
 'Vera','Wren','Yara','Zoe','Amara','Bonnie','Celia','Delia','Esme','Frida','Gloria','Hattie','Imani','Juno','Lila','Marisol','Noor','Opal','Priya','Rosalind'];
const FOLK_M=['Abe','Basil','Caleb','Dario','Eli','Finn','Grant','Hugo','Ike','Jasper','Kai','Linus','Marco','Ned','Omar','Percy','Ray','Sol','Tobias','Umar',
 'Victor','Wes','Xavier','Yusuf','Zane','Amos','Bram','Cyrus','Desmond','Emil','Ford','Gideon','Henrik','Idris','Joel','Kofi','Lionel','Mateo','Nikhil','Rafael'];

// ---------- who lives where ----------
// the family in one house: records with a stable id ('f' + lot id + '.' + n)
function lotFolk(l){if(!TOWN||!l||l.kind!=='private')return[];TOWN.folkLots=TOWN.folkLots||{};if(TOWN.folkLots[l.id])return TOWN.folkLots[l.id];
 const r=mulberry((l.seed^0x51f0c3)>>>0),pk=a=>a[Math.floor(r()*a.length)],L=[],last=pk(FOLK_LASTS);
 const n=[1,1,2,2,2,2,3,3,4][Math.floor(r()*9)],shape=n===1?'single':r()<.72?'couple':'roommates',married=r()<.7;
 for(let k=0;k<n;k++){let body=r()<.5?'f':'m';if(shape==='couple'&&k===1)body=r()<.88?(L[0].app.body==='f'?'m':'f'):L[0].app.body;
  let first=pk(body==='f'?FOLK_F:FOLK_M);for(let t=0;t<4&&L.some(x=>x.first===first);t++)first=pk(body==='f'?FOLK_F:FOLK_M);
  const app=randomLook(body,r),traits=randomTraits(r),job=r()<.82?{career:pk(Object.keys(CAREERS)),level:Math.floor(r()*3)}:null;
  L.push({id:`f${l.id}.${k}`,first,last:shape==='roommates'&&k>0?pk(FOLK_LASTS):last,app,traits,job,home:l.id,
   partner:shape==='couple'&&k<2?`f${l.id}.${1-k}`:null,married:shape==='couple'&&k<2&&married});}
 TOWN.folkLots[l.id]=L;return L;}
function allFolk(){if(!TOWN)return[];if(!TOWN.folkAll){TOWN.folkAll=[];for(const l of TOWN.lots)TOWN.folkAll.push(...lotFolk(l));}return TOWN.folkAll;}
function folkRec(id){return allFolk().find(x=>x.id===id)||null;}
// what has changed in someone's life since the town began (generated people and the classic neighbors alike)
function fst(id){G.town.folk=G.town.folk||{};return G.town.folk[id]||(G.town.folk[id]={});}
function fpeek(id){return(G.town.folk||{})[id]||null;}
const hasOwn=(o,k)=>o&&Object.prototype.hasOwnProperty.call(o,k);
// one person in town, whether or not they are a Sim right now
function castOf(rec,sim){const id=rec?rec.id:sim.id,st=fpeek(id);
 return{id,rec,sim:sim||G.people.find(p=>p.id===id)||null,first:rec?rec.first:sim.first,last:rec?rec.last:sim.last,
  get name(){return this.first+' '+this.last;},
  get job(){return hasOwn(st,'job')?st.job:rec?rec.job:(this.sim&&this.sim.job)||null;},
  get partner(){return hasOwn(st,'partner')?st.partner:rec?rec.partner:null;},
  get married(){return hasOwn(st,'married')?st.married:rec?rec.married:false;},
  get home(){return hasOwn(st,'home')?st.home:rec?rec.home:classicHome(sim);}};}
function classicHome(sim){if(!sim||!TOWN)return null;const i=NEIGHBORS.findIndex(n=>n.first===sim.first&&n.last===sim.last);const l=TOWN.lots.find(x=>x.kind==='neighbor'&&x.owner===i);return l?l.id:null;}
// everyone in town who isn't in the household: the classic neighbors and every generated family
function townCast(){const out=[],hh=new Set(household().map(p=>p.id));
 for(const p of G.people)if(p.role==='neighbor'&&!p.folk)out.push(castOf(null,p));
 for(const rec of allFolk())if(!hh.has(rec.id)&&!(fpeek(rec.id)||{}).gone)out.push(castOf(rec));return out;}
function castById(id){const p=personById(id);if(p&&p.role==='household')return null;if(p&&!p.folk)return castOf(null,p);const rec=folkRec(id);return rec?castOf(rec):null;}
// the people living in a house now
function lotResidents(l){if(!l)return[];return townCast().filter(c=>c.home===l.id);}
function familyTitle(L){const ln=[...new Set(L.map(c=>c.last))];return ln.length===1?`The ${ln[0]} family`:L.map(c=>c.first).join(' and ');}
function familyName(L){if(!L.length)return'';const ln=[...new Set(L.map(c=>c.last))];return ln.length===1?`The ${ln[0]} home`:`Home of ${L.map(c=>c.first).join(' and ')}`;}

// a townsperson steps onto a lot: make them a Sim (or find the one they already are)
function folkSim(rec){let p=G.people.find(x=>x.id===rec.id);if(p)return p;
 const r=mulberry(strSeed(rec.id));p=new Sim({id:rec.id,first:rec.first,last:rec.last,app:rec.app,traits:rec.traits,role:'neighbor'});p.folk=rec.id;
 p.skills={charisma:Math.floor(r()*350)+50,[SKILL_IDS[Math.floor(r()*SKILL_IDS.length)]]:Math.floor(r()*900)+100};syncFolkSim(p);G.people.push(p);return p;}
function syncFolkSim(p){const c=castOf(p.folk?folkRec(p.folk):null,p);if(p.folk){const j=c.job;p.job=j?{career:j.career,level:j.level,perf:50}:null;}}
// did anyone in the household meet them?
function metByHousehold(p){return household().some(h=>{const r=relPeek(h,p);return r&&r.met;});}
function keepPerson(p){return!p.folk||p.role==='household'||metByHousehold(p)||!!fpeek(p.id)&&!!(fpeek(p.id).keep);}
// a few people from town the household hasn't met yet, as Sims ready to appear somewhere
function strangers(n,filter){const L=townCast().filter(c=>!(c.sim&&(c.sim.onLot||c.sim.away||metByHousehold(c.sim)))&&(!filter||filter(c)));const out=[];
 while(out.length<n&&L.length){const c=L.splice(Math.floor(rnd()*L.length),1)[0];out.push(c.sim||folkSim(c.rec));}return out;}
// someone from town to stroll past, at the park, or at the lake: mostly people the household knows, sometimes someone new
function townsperson(){const known=neighbors().filter(p=>!p.onLot&&!p.away&&(p.folk?metByHousehold(p):true));
 if(known.length&&chance(.55))return pick(known);return strangers(1)[0]||pick(known)||null;}
// forget the townspeople nobody has met (they can always be made again from their record)
function pruneFolk(){G.people=G.people.filter(p=>!p.folk||p.onLot||p.away||keepPerson(p));}
// a life partner in town (folk romances) or in the household's relationships
function partnerIn(p){const c=p.role==='household'?null:castById(p.id);return(c&&c.partner)||partnerOf(p);}

// ---------- the news ----------
function townNews(txt,ic,hh){if(!G.town)return;G.town.news=G.town.news||[];G.town.news.push({d:dayOf(G.time),txt,ic:ic||'star',hh:hh?1:0});if(G.town.news.length>80)G.town.news.splice(0,G.town.news.length-80);}
const jobTitle=j=>j?CAREERS[j.career].lv[Math.min(4,j.level)][0]:'';
const aOrAn=w=>/^[AEIOU]/i.test(w)?'an':'a';
// what people get up to in their spare time, by what they love
const HOBBY_NEWS={
 cooking:c=>`${c.name} won the bake-off at the town hall with their famous ${foodName(likesOf(c).food).toLowerCase()}.`,
 reading:c=>`${c.name} has read every mystery novel in the library. The librarians are ordering more.`,
 tv:c=>`${c.name} watched an entire twelve-season show in one very cozy weekend.`,
 games:c=>`${c.name} won the town chess tournament without losing a single game.`,
 music:c=>`${c.name} played to a packed crowd at the park bandstand.`,
 art:c=>`${c.name} sold a painting to the ${TOWN.name} Museum.`,
 exercise:c=>`${c.name} ran the ${TOWN.name} 10K in record time.`,
 gardening:c=>`${c.name} grew the biggest pumpkin anyone on ${(townLot(c.home)||{street:'the block'}).street} has ever seen.`,
 outdoors:c=>`${c.name} caught a nine-pound bass at ${(TOWN.pois.find(p=>p.kind==='lake')||{name:'the lake'}).name}.`,
 chores:c=>`${c.name}'s front yard was named the tidiest in ${TOWN.name}.`,
 computers:c=>`${c.name} built a little app for swapping garden seeds. Half the town is using it.`};
function likesOf(c){if(c.sim){ensurePersona(c.sim);return c.sim.likes;}return makeLikes(c.rec.traits,mulberry(strSeed(c.first+' '+c.last+'|n')));}
function setJob(c,job){fst(c.id).job=job;if(c.sim){c.sim.job=job?{career:job.career,level:job.level,perf:50}:null;}}
// two people in one breath: 'Tobias and Cora Quintero' when they share a name
const pairName=(a,b)=>a.last===b.last?`${a.first} and ${b.first} ${a.last}`:`${a.name} and ${b.name}`;
const single=c=>!c.partner&&!(c.sim&&partnerOf(c.sim));
// each morning a few things happen around town
const LIFE=[
 [5,cast=>{const c=pick(cast.filter(c=>c.job&&c.job.level<4));if(!c)return;const j={career:c.job.career,level:c.job.level+1};setJob(c,j);townNews(`${c.name} was promoted to ${jobTitle(j)}.`,'trophy');}],
 [2,cast=>{const c=pick(cast.filter(c=>!c.job));if(!c)return;const k=pick(Object.keys(CAREERS)),j={career:k,level:0};setJob(c,j);townNews(`${c.name} started work as ${aOrAn(jobTitle(j))} ${jobTitle(j)}.`,'job');}],
 [2.2,cast=>{const S=cast.filter(single);if(S.length<2)return;const a=pick(S),b=pick(S.filter(x=>x!==a&&x.home!==a.home&&x.last!==a.last));if(!b)return;
  fst(a.id).partner=b.id;fst(b.id).partner=a.id;fst(a.id).married=fst(b.id).married=false;fst(a.id).since=fst(b.id).since=dayOf(G.time);townNews(`${pairName(a,b)} are dating.`,'heart');}],
 [1.4,cast=>{const c=pick(cast.filter(c=>c.partner&&!c.married&&dayOf(G.time)-((fpeek(c.id)||{}).since||-99)>=4));if(!c)return;const o=castById(c.partner);if(!o||o.married)return;
  fst(c.id).married=fst(o.id).married=true;let move='';
  if(c.home!==o.home&&o.home){const to=townLot(o.home);fst(c.id).home=o.home;move=to?` ${c.first} is moving to ${lotName(to)}.`:'';}
  townNews(`${pairName(c,o)} got married!${move}`,'heart');}],
 [.5,cast=>{const c=pick(cast.filter(c=>c.partner&&!c.married));if(!c)return;const o=castById(c.partner);fst(c.id).partner=null;if(o)fst(o.id).partner=null;townNews(`${c.first} and ${o?o.first:'their sweetheart'} have gone their separate ways.`,'heartbreak');}],
 [4,cast=>{const c=pick(cast);if(!c)return;const L=likesOf(c),k=pick(L.loves);townNews(HOBBY_NEWS[k](c),{cooking:'cooking',reading:'book',tv:'smile',games:'logic',music:'guitar',art:'painting',exercise:'fitness',gardening:'gardening',outdoors:'fish',chores:'home',computers:'logic'}[k]);}],
];
function folkDay(){if(!TOWN||!G.town)return;const cast=townCast();if(cast.length<4)return;const tot=LIFE.reduce((a,e)=>a+e[0],0),n=2+Math.floor(rnd()*2);
 for(let i=0;i<n;i++){let r=rnd()*tot;for(const[w,f]of LIFE){r-=w;if(r<=0){f(cast);break;}}}
 for(const p of G.people)if(p.folk)syncFolkSim(p);}
// a line about someone's life for tooltips and cards: work and love
function lifeLine(p){const c=castById(p.id);if(!c)return'';const bits=[];const j=c.job;if(j)bits.push(`Works as ${aOrAn(jobTitle(j))} ${jobTitle(j)}.`);
 const pid=c.partner,o=pid&&castById(pid)||(pid&&personById(pid));if(o)bits.push(`${c.married?'Married to':'Dating'} ${o.first} ${o.last}.`);return bits.join(' ');}

// ---------- the weekly paper ----------
function gazetteName(){return`The ${TOWN?TOWN.name:'Maplewood'} Gazette`;}
function gazetteDue(){if(!G.town)return;const d=dayOf(G.time);if(wday(G.time)!==0||G.town.paper===d)return;G.town.paper=d;if(!(G.town.news||[]).some(n=>d-n.d<7))return;
 toast(`${gazetteName()} is here. Tap to read it.`,'book',()=>UI.gazette());sfx('pop');}
