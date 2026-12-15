"""Home design: the bigger catalog (every item draws in every turn), tiers and the shop (sorting, the can-afford filter,
tier badges, home value), new floors and wallpaper with their own prices, curtains on windows and hanging lights,
room levels (Plain to Stunning, the moods and the toast), better things feeling better (luxury moods, faster skills,
espresso), the new actions (piano, hot tub for two, desk, toy chest), a steeper career ladder and the career gift.
Builds a showroom on the Harts' lot and photographs it with walls down, cutaway and up at 390x844, 844x390, 820x1180."""
import asyncio, json
from playwright.async_api import async_playwright
from common import URL, SHOTS as S, launch_opts

# the showroom: a living room and a bedroom suite with a garden in front (x, y, rot)
SHOWROOM = r"""(()=>{G.objects=G.objects.filter(o=>o.def.fixed);for(let y=0;y<LOTH;y++)for(let x=0;x<MW;x++){const i=I(x,y);W.wt[i]=0;W.wp[i]='cream';if(!['side','road'].includes(W.floor[i]))W.floor[i]='grass';}
 const room=(x0,y0,x1,y1,fl,wp)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=I(x,y),edge=x===x0||x===x1||y===y0||y===y1;if(edge)W.wt[i]=1;else W.floor[i]=fl;W.wp[i]=wp;}};
 room(2,3,15,12,'parquet','regal');room(15,3,25,12,'plush','gilded');
 for(const[x,y,t]of[[5,3,3],[11,3,3],[19,3,3],[23,3,3],[9,12,2],[15,8,2],[2,7,3]])W.wt[I(x,y)]=t;
 for(let y=13;y<=19;y++)W.floor[I(9,y)]='path';refreshWorld();
 const L=[['fireplace',7,4],['piano_grand',3,4],['bookshelf_lib',12,4],['sculpture',14,4],['rug_persian',6,6],['chandelier',8,7],['sofa_sectional',6,9,1],['chaise',3,8,3],['lamp_tiffany',10,9],['plant_palm',3,11],['bonsai',14,11],['candelabra',14,6],['table_coffee',7,8],
  ['curtain_velvet',5,3],['curtain_silk',11,3],['art_master',9,3],['tapestry',13,3],['mirror_wall',4,3],
  ['bed_canopy',17,4],['wardrobe',21,4],['vanity_double',22,4],['shower_spa',24,4],['tub_marble',23,10],['dresser',16,10],['curtain_linen',19,3],['curtain_cafe',23,3],['pendant',20,8],['rug_rag',18,9],['chair_wing',20,6,2],['lamp_table',16,4],
  ['hot_tub',3,15],['fountain_garden',6,15],['tree_cherry',12,16],['play_set',17,15],['grill_pro',21,15],['topiary',24,17],['birdbath',11,18],['hedge',2,18],['hedge',3,18],['hedge',4,18],['flowers',13,13],['flowers',14,13]];
 const bad=[];for(const[t,x,y,r]of L){const v=canPlace(t,x,y,r||0);if(v!==true){bad.push(t+': '+v);continue;}const o=addObject(t,x,y,{rot:r||0,variant:t.startsWith('curtain')?2:t==='rug_persian'?0:1});o.price=CATALOG[t].p;}
 refreshWorld();return bad;})()"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_opts())
        errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, device_scale_factor=2)
        pg = await ctx.new_page()
        pg.on('console', lambda m: errs.append(m.type+': '+m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR: '+str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1500)
        await pg.tap('#wp'); await pg.wait_for_timeout(700)
        ev = lambda code: pg.evaluate("(c)=>__ML.ev(c)", code)
        await ev("TUT.finish();G.speed=0;G.money=80000;true")

        # 1. the catalog: every item draws facing every way, tiers by price, categories filled out
        r = await ev("""(()=>{const bad=[];for(const[k,d]of Object.entries(CATALOG)){try{catalogThumb(k,0);for(const rot of(d.turn&&!d.wall&&!d.rug?[0,1,2,3]:[0])){if(d.wall||d.rug)continue;objSprites({type:k,def:defFor(k,rot),x:4,y:4,rot,variant:0,state:{},users:{}});}}catch(e){bad.push(k+': '+e.message);}}
            const n={};for(const d of Object.values(CATALOG))if(d.c)n[d.c]=(n[d.c]||0)+1;const tiers=[0,0,0,0,0];for(const d of Object.values(CATALOG))if(d.c)tiers[tierOf(d)]++;
            return {bad,total:Object.values(CATALOG).filter(d=>d.c).length,n,tiers:tiers.slice(1),priciest:Object.values(CATALOG).filter(d=>d.c).sort((a,b)=>b.p-a.p).slice(0,4).map(d=>d.n+' '+d.p),floors:Object.values(FLOORS).filter(f=>f.l).length,papers:Object.keys(WALLPAPERS).length};})()""")
        print('catalog', json.dumps(r))
        assert not r['bad'] and r['total'] >= 120

        # 2. careers pay far more near the top
        r = await ev("Object.fromEntries(Object.entries(CAREERS).map(([k,C])=>[k,C.lv.map(l=>l[1]).join('/')]))")
        print('pay', r)
        assert r['tech'].endswith('/200')

        # 2b. doors go where the wall is drawn: tap the raised top of a side wall and the face of a back wall
        await ev("UI.setMode('build');BB.tool='door';BB.renderBuild();setWalls('cut');window._z0=R.Z;setZoom(R.Z*1.6);true")
        got = {}
        for name, (x, y), (wx, wy) in [('side', (12, 7), (12*16+8, 7*16-14)), ('back', (15, 9), (15*16+8, 9*16-6))]:
            await ev(f"centerOn({x}*T+8,{y}*T+8);true"); await pg.wait_for_timeout(200)
            sp = await ev(f"(()=>{{const s=worldToScreen({wx},{wy});return [s.x/R.dpr,s.y/R.dpr];}})()")
            await pg.touchscreen.tap(sp[0], sp[1]); await pg.wait_for_timeout(250)
            got[name] = await ev(f"W.wt[I({x},{y})]")
        print('doors where tapped', got)
        assert got == {'side': 2, 'back': 2}
        await ev("UI.setMode('live');setZoom(window._z0);true")

        # 3. the showroom: placement rules for curtains, wall art and hanging lights
        bad = await ev(SHOWROOM)
        print('showroom misses', bad)
        assert not bad
        r = await ev("""(()=>{return {artOnWindow:canPlace('art_wall',5,3,0),curtainOnWall:canPlace('curtain_linen',6,3,0),chandOutside:canPlace('chandelier',5,17,0),chandOverRug:canPlace('pendant',7,7,0),
            walkUnderChandelier:!W.block[I(8,7)]||!!W.objAt[I(8,7)],rooms:W.rooms.map(r=>roomName(r)+': '+ROOM_LV[roomLevel(r)]+' ('+roomScore(r).toFixed(1)+')'),value:homeValue()};})()""")
        print('rules and rooms', json.dumps(r))
        assert r['artOnWindow'] != True and r['curtainOnWall'] != True and r['chandOutside'] != True

        # 4. walls down, cutaway and up, at the phone size
        await ev("(()=>{G.people.forEach((p,i)=>{p.place(8+i,10);clearQueue(p,true);});UI.setMode('live');window._z=R.Z;setZoom(R.Z*0.7);centerOn(14*T,11*T);G.time=Math.floor(G.time/1440)*1440+20*60;return true;})()")
        for w in ['cut', 'down', 'up']:
            await ev(f"setWalls('{w}');true"); await pg.wait_for_timeout(500)
            await pg.screenshot(path=S+f'hd_walls_{w}.png')
        await ev("setWalls('cut');setZoom(window._z*1.1);centerOn(8*T,8*T);G.time=Math.floor(G.time/1440)*1440+21*60;true"); await pg.wait_for_timeout(500)
        await pg.screenshot(path=S+'hd_living.png')
        await ev("centerOn(20*T,8*T);true"); await pg.wait_for_timeout(400)
        await pg.screenshot(path=S+'hd_suite.png')
        await ev("centerOn(13*T,16*T);G.time=Math.floor(G.time/1440)*1440+13*60;true"); await pg.wait_for_timeout(400)
        await pg.screenshot(path=S+'hd_garden.png')
        await ev("setZoom(window._z);true")

        # 5. moods from the room, and the toast when a room gets nicer
        r = await ev("""(()=>{const j=household()[0];clearQueue(j,true);j.place(8,10);G.freeWill='off';for(let i=0;i<15;i++)gameStep(1);const m=j.moodlets.map(x=>x.id).filter(x=>['cozy','lovely','stunning'].includes(x));
            const ri=W.room[I(17,10)];const kept=G.objects.filter(o=>o.def.decor&&!o.def.wall&&!o.def.energy&&W.room[I(o.x,o.y+o.def.h-1)]===ri);G.objects=G.objects.filter(o=>!kept.includes(o));refreshWorld();const lv0=roomLevel(W.rooms[ri]);
            UI.setMode('buy');BB.startPlace('sculpture');BB.placing.x=21;BB.placing.y=11;BB.confirm();if(BB.placing){BB.placing=null;$('#place').classList.add('hidden');}const lv1=roomLevel(W.rooms[ri]);const toasts=[...document.querySelectorAll('.toast')].map(t=>t.innerText).slice(-3);
            G.objects.push(...kept);refreshWorld();UI.setMode('live');G.freeWill='full';
            return {livingMood:m,suite:roomName(W.rooms[ri])+': '+ROOM_LV[lv0]+' to '+ROOM_LV[lv1],toasts};})()""")
        print('room moods', json.dumps(r))

        # 6. better things feel better: piano with xpq, espresso, the hot tub for two, luxury moods
        r = await ev("""(()=>{const[j,a]=household();for(const p of[j,a]){clearQueue(p,true);p.needs.fun=30;p.needs.energy=40;}const pg=G.objects.find(o=>o.type==='piano_grand');
            const x0=j.skills.guitar||0;enqueue(j,ACTS.playPiano.build(j,pg));let pose=null;for(let i=0;i<70;i++){gameStep(1);if(!pose&&j.act&&j.act.id==='playPiano'&&j.anim.pose!=='walk')pose=j.anim.pose;}
            const gained=(j.skills.guitar||0)-x0;clearQueue(j,true);
            const ht=G.objects.find(o=>o.type==='hot_tub');enqueue(j,ACTS.soak.build(j,ht));enqueue(a,ACTS.soak.build(a,ht));let both=0,inTub=0;for(let i=0;i<150;i++){gameStep(1);const u=Object.keys(ht.users).length;both=Math.max(both,u);if(j.inObj&&j.inObj.o===ht)inTub=1;}
            return {pianoPose:pose,musicXP:Math.round(gained),label:SKILLS.guitar.l,hotTubAtOnce:both,inTub,moods:j.moodlets.map(m=>m.id).filter(x=>['hotTub','finerThings','pampered','jamming','stunning','lovely'].includes(x)),rel:Math.round(rel(j,a).f)};})()""")
        print('quality', json.dumps(r))
        assert r['hotTubAtOnce'] == 2
        await ev("(()=>{const ht=G.objects.find(o=>o.type==='hot_tub');const[j,a]=household();clearQueue(j,true);clearQueue(a,true);enqueue(j,ACTS.soak.build(j,ht));enqueue(a,ACTS.soak.build(a,ht));for(let i=0;i<25;i++)gameStep(1);window._z=R.Z;setZoom(R.Z*2.4);centerOn(4*T,15*T);return true;})()")
        await pg.wait_for_timeout(500); await pg.screenshot(path=S+'hd_hottub.png')
        await ev("(()=>{for(const p of household())clearQueue(p,true);setZoom(window._z);return true;})()")

        # 7. a desk for work, a toy chest for kids
        r = await ev("""(()=>{const j=household()[0];clearQueue(j,true);j.job={career:'tech',level:1,perf:40,days:2};const d=addObject('desk_exec',10,6,{rot:0});refreshWorld();
            enqueue(j,ACTS.prepWork.build(j,d));for(let i=0;i<80;i++)gameStep(1);const again=ACTS.prepWork.avail(j),ready=JSON.stringify(j.job.prep);
            const p0=j.job.perf;j.onLot=false;j.away={kind:'work',until:G.time,mood0:moodScore(j)};finishWork(j);const said=[...document.querySelectorAll('.toast')].map(t=>t.innerText).find(t=>t.includes('home from work'));
            const tb=addObject('toy_box',13,9,{rot:0});refreshWorld();const kid=makeBaby([j],'Hart','child','f');kid.place(12,10);G.people.push(kid);
            const kidSees=ageOK(kid,'playToys'),grownSees=ageOK(j,'playToys');G.people=G.people.filter(p=>p!==kid);removeObject(tb);removeObject(d);refreshWorld();
            return {ready,perf:[p0,j.job.perf],said,again,kidSees,grownSees,pcPrep:CATALOG.pc.acts.includes('prepWork')};})()""")
        print('desk and toys', json.dumps(r))

        assert 'prepared' in (r['said'] or '')

        # 8. the career gift at the fourth level
        r = await ev("""(()=>{const j=household()[0];j.job={career:'tech',level:2,perf:100,days:20};j.skills.logic=SKILL_XP[8];j.onLot=false;j.away={kind:'work',until:G.time,mood0:60};finishWork(j);
            const gift=G.inv.find(i=>i.type==='holo_desk');return {level:j.job.level,title:CAREERS.tech.lv[j.job.level][0],gift:gift&&gift.memo,modal:$('#mcard h2')&&$('#mcard h2').innerText,story:j.story.slice(-2).map(e=>e.txt)};})()""")
        print('career gift', json.dumps(r))
        assert r['gift']
        await pg.wait_for_timeout(300); await pg.screenshot(path=S+'hd_gift.png')
        await ev("UI.mq=[];UI.closeModal();true")

        # 7b. the pace of a career: slow when coasting, quick with effort (workdays to each promotion, averaged)
        r = await ev("""(()=>{MOODLETS._t={l:'t',v:0};const out={};const s=household()[0];const keep=JSON.stringify(s.job);
            for(const[name,m,prep,ahead]of[['coasting',15,0,0],['hard worker',50,3,2]]){const runs=[];for(let r=0;r<25;r++){s.job={career:'tech',level:0,perf:40,days:0};const per=[];let n=0;
             while(s.job.level<4&&n<300){n++;for(const k of NEED_IDS)s.needs[k]=80;s.moodlets=[{id:'_t',until:0}];MOODLETS._t.v=m;s.skills.logic=SKILL_XP[Math.min(10,PROMO[Math.min(4,s.job.level+1)]+ahead)];
              if(prep)s.job.prep={d:dayOf(G.time),g:prep};if(Math.random()<.45)applyWorkChoice(s,WORK_EVENTS[Math.floor(Math.random()*WORK_EVENTS.length)].a);
              const lv=s.job.level;s.onLot=false;s.away={kind:'work',until:G.time,mood0:m};finishWork(s);if(s.job.level>lv)per.push(n);}runs.push(per);}
             out[name]=[0,1,2,3].map(i=>Math.round(runs.reduce((a,p)=>a+(p[i]||300),0)/runs.length));}
            s.job=JSON.parse(keep);s.moodlets=[];delete MOODLETS._t;UI.mq=[];UI.closeModal();return out;})()""")
        print('career pace (workdays to levels 2, 3, 4, 5)', json.dumps(r))
        assert r['hard worker'][3] <= 30 < r['coasting'][3] and r['coasting'][0] >= 7

        await ev("(()=>{const j=household()[0];j.job={career:'tech',level:1,perf:62,days:6,prep:{d:dayOf(G.time),g:3}};selectSim(j);UI.open=true;$('#sx').classList.remove('hidden');UI.tab='job';UI.dirty=true;UI.layout();return true;})()")
        await pg.wait_for_timeout(500); await pg.screenshot(path=S+'hd_career.png')
        await ev("UI.open=false;$('#sx').classList.add('hidden');UI.dirty=true;UI.layout();true")

        # 9. the shop: sort, filter, badges, home value; wallpaper prices
        await ev("(()=>{G.money=1500;UI.setMode('buy');BB.cat='seating';BB.sort='high';BB.afford=false;BB.renderBuy();return true;})()"); await pg.wait_for_timeout(500)
        r = await ev("""(()=>({cards:[...document.querySelectorAll('#bitems .item')].slice(0,4).map(b=>b.innerText.split(String.fromCharCode(10)).join(' / ')),dim:document.querySelectorAll('#bitems .item.dim').length,bar:$('.shopbar').innerText}))()""")
        print('shop high', json.dumps(r))
        await pg.screenshot(path=S+'hd_shop.png')
        r = await ev("""(()=>{BB.afford=true;BB.sort='low';BB.cat='decor';BB.renderBuy();const L=[...document.querySelectorAll('#bitems .item span')].map(s=>+s.innerText.replace(/[^0-9]/g,''));
            UI.setMode('build');BB.tool='paper';BB.renderBuild();const btn=[...document.querySelectorAll('[data-w]')].map(b=>b.innerText).slice(-3);UI.setMode('live');return {decorUnder:Math.max(...L)<=G.money,n:L.length,papers:btn};})()""")
        print('shop filter', json.dumps(r))
        assert r['decorUnder']

        # 10. save and load keeps the new floors, wallpapers, curtains and lights
        r = await ev("""(()=>{const d=JSON.parse(JSON.stringify(serialize()));loadGame(d);return {parquet:W.floor[I(5,6)],paper:W.wp[I(5,3)],curtain:(G.objects.find(o=>o.type==='curtain_silk')||{}).x,chand:!!G.objects.find(o=>o.type==='chandelier'),gift:!!G.inv.find(i=>i.type==='holo_desk')};})()""")
        print('save and load', json.dumps(r))
        assert r['parquet'] == 'parquet' and r['paper'] == 'regal'

        # 11. other sizes
        await ev("UI.setMode('live');setWalls('cut');true")
        for (w, h, name) in [(844, 390, 'hd_land'), (820, 1180, 'hd_tablet')]:
            await pg.set_viewport_size({'width': w, 'height': h}); await pg.wait_for_timeout(500)
            await ev("(()=>{centerOn(13*T,9*T);return true;})()"); await pg.wait_for_timeout(500)
            await pg.screenshot(path=S+name+'.png')
            await ev("(()=>{UI.setMode('buy');BB.cat='lighting';BB.afford=false;BB.renderBuy();return true;})()"); await pg.wait_for_timeout(400)
            await pg.screenshot(path=S+name+'_shop.png')
            await ev("UI.setMode('live');true")

        print('errors', errs)
        assert not [e for e in errs if 'PAGEERROR' in e]
        await b.close()

asyncio.run(main())
