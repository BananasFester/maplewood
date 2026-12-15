"""Life stories: personality (passions and favorites), lifelong dreams, the story each person keeps, getting to know
neighbors by talking, keepsakes (wedding photo, mounted carp, dream trophy), save and load (including saves from
before any of this), moving house with keepsakes, and the personality choices in create-a-sim.
Phone (390x844) first, then landscape (844x390) and tablet (820x1180) screenshots of the Story tab."""
import asyncio, json
from playwright.async_api import async_playwright
from common import URL, SHOTS as S, launch_opts, pick_traits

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
        await ev("TUT.finish();G.speed=0;true")

        # 1. the Harts arrive with a past, a personality and a dream, and their wedding photo on the wall
        r = await ev("""(()=>{const[j,a]=household();const ph=G.objects.find(o=>o.type==='photo_wedding');
            return {jamie:{story:j.story.map(e=>storyDate(e.t)+': '+e.txt),bio:bioOf(j),food:foodName(j.likes.food),dream:DREAMS[j.dream.id].l},
             alex:{bio:bioOf(a),dream:DREAMS[a.dream.id].l,stories:a.story.length},
             photo:ph?{x:ph.x,y:ph.y,hangsOk:canPlace('photo_wedding',ph.x,ph.y,0,ph)===true,moods:j.moodlets.map(m=>m.id),memo:ph.state.memo}:null,
             neighborsSameEveryGame:neighbors().map(n=>n.first+': '+n.likes.loves.join('+')).slice(0,3)};})()""")
        print('harts', json.dumps(r, indent=1))
        await ev("UI.open=true;$('#sx').classList.remove('hidden');UI.tab='story';UI.dirty=true;UI.layout();true"); await pg.wait_for_timeout(400)
        await pg.screenshot(path=S+'ls1_story_tab.png')
        await ev("UI.tab='wishes';UI.dirty=true;true"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=S+'ls2_wishes_dream.png')

        # 2. getting to know a neighbor: talking about hobbies brings up what they love
        r = await ev("""(()=>{const j=household()[0],n=neighbors()[0];spawnVisitor(n);const seen=[];
            for(let i=0;i<9;i++){resolveSocial(j,n,'hobbies');}
            return {known:knownFacts(n).map(f=>factText(n,f)),tip:tipData('rel:'+n.id).x,rel:relLabel(rel(j,n)),story:j.story.slice(-3).map(e=>e.txt)};})()""")
        print('getting to know', json.dumps(r, indent=1))

        # 3. romance with a neighbor: memories for both, a wedding photo in the inventory, the spouse moves in
        r = await ev("""(()=>{const a=household()[1],n=neighbors()[2];spawnVisitor(n);const R=rel(a,n);R.met=true;R.f=60;R.r=80;
            const tries={};for(const k of['kiss','partner','propose'])for(let i=0;i<30;i++){const before=JSON.stringify(R);if(resolveSocial(a,n,k)&&(k!=='kiss'||R.kissed))break;tries[k]=(tries[k]||0)+1;}
            const inv=G.inv.filter(x=>x.kind==='keep').map(x=>x.type+': '+x.memo);
            return {married:R.married,spouseMovedIn:n.role,inv,alex:a.story.slice(-4).map(e=>e.txt),spouse:n.story.map(e=>e.txt),spouseKnowsAll:knownFacts(n).length};})()""")
        print('wedding', json.dumps(r, indent=1))
        # hang the new photo from the inventory, check its tooltip, and put it away again
        r = await ev("""(()=>{UI.setMode('buy');const it=G.inv.find(x=>x.kind==='keep');BB.startPlace(it.type,{inv:it});const p=BB.placing;BB.confirm();
            const o=G.objects.filter(o=>o.type==='photo_wedding').pop();const tip=worldTip(o.x*T+8,o.y*T-8);
            const placed={at:[o.x,o.y],inInv:G.inv.length,tip:tip&&tip.s};stowObject(o);removeObject(o);refreshWorld();placed.afterPutAway=G.inv.length;return placed;})()""")
        print('keepsake on the wall', json.dumps(r))
        await ev("BB.cat='inv';BB.renderBuy();true"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=S+'ls3_inventory_keepsake.png')
        await ev("UI.setMode('live');true")

        # 4. dreams: steps add up as things happen, and the last one leaves a trophy
        r = await ev("""(()=>{const j=household()[0];setDream(j,'chef');const log=[];const step=()=>{dreamCheck(j);log.push(j.dream.step);};
            step();j.skills.cooking=SKILL_XP[3];step();j.stats.amazing=1;step();j.stats.meal=19;step();j.stats.meal=20;step();j.skills.cooking=SKILL_XP[10];step();
            return {steps:log,done:!!j.dream.done,lhp:j.lhp,trophy:G.inv.some(x=>x.type==='trophy_dream'),modal:document.querySelector('#mcard').textContent.slice(0,80),
             story:j.story.filter(e=>e.txt.includes('Master Chef')).map(e=>e.txt)};})()""")
        print('dream', json.dumps(r, indent=1))
        await pg.wait_for_timeout(300); await pg.screenshot(path=S+'ls4_dream_done.png')
        await ev("UI.closeModal();true")
        # each dream's first step can be checked without errors
        print('every dream checks', await ev("(()=>{const j=household()[0];return DREAM_IDS.map(k=>{const D=DREAMS[k];return k+':'+D.steps.map(s=>s[1](j)?1:0).join('')+(D.steps.some(s=>s[2])?' prog '+D.steps.filter(s=>s[2]).map(s=>s[2](j).join('/')).join(','):'');});})()"))

        # 5. passions and favorites change how things feel
        r = await ev("""(()=>{const j=household()[0];const love=PASSIONS[j.likes.loves[0]].acts[0],hate=PASSIONS[j.likes.hate].acts[0];
            const fake=id=>({id,steps:[{el:30}]});passionEnd(j,fake(love));const a=j.moodlets.some(m=>m.id==='lovesIt');passionEnd(j,fake(hate));const b=j.moodlets.some(m=>m.id==='hatesIt');
            finishMeal(j,{meal:{recipe:j.likes.food,q:2,hunger:40}});const c=j.moodlets.some(m=>m.id==='favFood');
            j.app.top=j.likes.color;G.season=j.likes.season;refreshMoodlets(j);
            return {love,funLoved:funMul(j,{id:love}),hate,funHated:funMul(j,{id:hate}),lovesIt:a,hatesIt:b,favFood:c,favColor:j.moodlets.some(m=>m.id==='favColor'),favSeason:j.moodlets.some(m=>m.id==='favSeason')};})()""")
        print('passions', json.dumps(r))

        # 6. a Golden Carp on a fishing trip gets mounted
        r = await ev("""(()=>{const j=household()[0];const keep=Math.random;let n=0;Math.random=()=>{n++;return n%3===1?0.9999:0.5;};
            j.away={kind:'out',dest:'lake',until:G.time};try{finishOuting(j);}finally{Math.random=keep;}
            return {carp:j.stats.carp||0,kinds:Object.keys(j.stats.fishKinds||{}),mount:G.inv.some(x=>x.type==='fish_mount'),story:j.story.slice(-3).map(e=>e.txt)};})()""")
        print('fishing', json.dumps(r))

        # 7. save and load keep it all; a save from before stories loads with a personality filled in
        r = await ev("""(()=>{const j=household()[0];const before={story:j.story.length,dream:j.dream.id,likes:JSON.stringify(j.likes),known:neighbors()[0].known.length};
            const d=JSON.parse(JSON.stringify(serialize()));loadGame(d);const j2=household()[0];
            const after={story:j2.story.length,dream:j2.dream.id,likes:JSON.stringify(j2.likes)===before.likes,known:neighbors()[0].known.length};
            const old=JSON.parse(JSON.stringify(d));for(const p of old.people){delete p.likes;delete p.dream;delete p.story;delete p.known;}loadGame(old);const j3=household()[0];
            return {before,after,oldSave:{bio:bioOf(j3),dream:j3.dream.id,story:j3.story.length,tab:(UI.tab='story',UI.renderTab(),document.querySelector('#sbody').textContent.slice(0,60))}};})()""")
        print('save and load', json.dumps(r, indent=1))

        # 8. moving house keeps paintings and keepsakes (they used to be lost with the house)
        r = await ev("""(()=>{startSample();G.speed=0;G.money=90000;const before=G.objects.filter(o=>o.type==='photo_wedding').length;
            const l=TOWN.lots.find(l=>l.kind==='starter');moveHousehold(l,true);
            return {photoOnWallBefore:before,invAfterMove:G.inv.map(x=>x.type||x.kind),story:household()[0].story.slice(-1)[0].txt};})()""")
        print('moving', json.dumps(r))

        # 9. create-a-sim: personality and dream choices, carried into the new household
        await ev("UI.cas('new');true"); await pg.wait_for_timeout(300)
        await pick_traits(pg)
        await pg.locator('#cas [data-dr="angler"]').tap(); await pg.wait_for_timeout(100)
        await pg.locator('#cas [data-fd="chili"]').tap(); await pg.wait_for_timeout(100)
        await pg.locator('#cas [data-ss="3"]').tap(); await pg.wait_for_timeout(100)
        await pg.locator('#cas [data-dr="angler"]').scroll_into_view_if_needed(); await pg.wait_for_timeout(200)
        await pg.screenshot(path=S+'ls5_cas_personality.png')
        print('cas member', await ev("JSON.stringify({likes:UI.casSt.members[0].likes,dream:UI.casSt.members[0].dream,traits:UI.casSt.members[0].traits})"))
        await ev("$('#cas').classList.add('hidden');UI.casSt=null;true")

        # 10. Story tab at the other sizes
        await ev("startSample();G.speed=0;UI.open=true;$('#sx').classList.remove('hidden');UI.tab='story';UI.dirty=true;true")
        for name, w, h in [('landscape', 844, 390), ('tablet', 820, 1180)]:
            await pg.set_viewport_size({'width': w, 'height': h}); await pg.wait_for_timeout(500)
            await ev("UI.layout();UI.dirty=true;true"); await pg.wait_for_timeout(300)
            await pg.screenshot(path=S+f'ls6_story_{name}.png')

        print('errors', errs[:8])
        await b.close()

asyncio.run(main())
