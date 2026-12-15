"""Town life: every lived-in house has a family (the same in every game), their lives go on day by day (jobs, romance,
weddings, hobbies), the weekly Gazette prints the news, and the town map shows who lives where and lets you knock.
Trips: travel to the lake and the park, fish off the dock, meet townspeople there, save while out (the save keeps the
home lot), and go home to find the house as it was. Screenshots at 390x844, 844x390 and 820x1180."""
import asyncio, json
from playwright.async_api import async_playwright
from common import URL, SHOTS as S, launch_opts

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

        # 1. townsfolk: a family in each lived-in house, made from the lot seed so they are the same every game
        r = await ev("""(()=>{const lots=TOWN.lots.filter(l=>l.kind==='private'),F=allFolk(),l=lots[3];const a=JSON.stringify(lotFolk(l).map(x=>x.first+x.app.skin));
            TOWN.folkLots={};TOWN.folkAll=null;const b2=JSON.stringify(lotFolk(l).map(x=>x.first+x.app.skin));
            return {houses:lots.length,people:F.length,empty:lots.filter(l=>!lotFolk(l).length).length,sameAgain:a===b2,
             family:familyName(lotResidents(l)),members:lotResidents(l).map(c=>c.name+' · '+(c.job?jobTitle(c.job):'no job')),
             withJobs:F.filter(x=>x.job).length,couples:F.filter(x=>x.partner).length/2,peopleInSave:G.people.length};})()""")
        print('townsfolk', json.dumps(r, indent=1))
        assert r['sameAgain'] and r['empty'] == 0 and r['people'] > 100

        # 2. walkers are a mix of neighbors you know and townsfolk you haven't met; strangers aren't saved until met
        r = await ev("""(()=>{const seen=[];for(let i=0;i<80;i++){spawnTick(600);for(const p of G.people)if(p.onLot&&p.visit){seen.push(p.folk?'folk':'classic');p.onLot=false;p.visit=null;}}
            const before=serialize().people.length;const f=G.people.find(p=>p.folk);const j=household()[0];resolveSocial(j,f,'chat');const after=serialize().people.length;
            pruneFolk();return {walkers:seen.length,folk:seen.filter(x=>x==='folk').length,savedBefore:before,savedAfterMeeting:after,metKept:!!personById(f.id),tip:(tipData('rel:'+f.id)||{}).x};})()""")
        print('walkers', json.dumps(r, indent=1))
        assert r['folk'] > 0 and r['savedAfterMeeting'] == r['savedBefore']+1 and r['metKept']

        # 3. a week of town life, then the Gazette
        r = await ev("""(()=>{for(let d=0;d<7;d++){G.time+=1440;folkDay();}const j=household()[0];j.job=j.job||{career:'culinary',level:0,perf:90};
            townNews(`${j.name} was promoted to Line Cook.`,'trophy',1);return {news:G.town.news.length,sample:G.town.news.slice(-6).map(n=>n.txt)};})()""")
        print('town news', json.dumps(r, indent=1))
        assert r['news'] >= 10
        await ev("UI.gazette();true"); await pg.wait_for_timeout(400)
        await pg.screenshot(path=S+'tl1_gazette.png')
        await ev("UI.closeModal();true")

        # 4. the town map: a house card shows the family; knocking visits them and you meet everyone
        r = await ev("""(()=>{const l=TOWN.lots.find(l=>l.kind==='private'&&lotResidents(l).length>=2);TV.open('browse');TV.showLot(l);const card=$('#tcard').innerText;
            const j=household()[0];G.time=Math.floor(G.time/1440)*1440+11*60;const ok=goOut(j,'lot:'+l.id);return {lot:lotName(l),card:card.slice(0,240),visit:ok,dest:destName('lot:'+l.id)};})()""")
        print('knock', json.dumps(r, indent=1))
        await pg.wait_for_timeout(500)
        await pg.screenshot(path=S+'tl2_house_card.png')
        await ev("TV.close();true")
        r = await ev("""(()=>{const j=household()[0];for(let i=0;i<300&&j.away;i++)gameStep(1);for(let i=0;i<200&&!j.away;i++)gameStep(1);for(let i=0;i<300&&j.away;i++)gameStep(1);
            return {back:!j.away,story:j.story.slice(-3).map(e=>e.txt),friends:G.people.filter(p=>p.folk&&metByHousehold(p)).map(p=>p.name)};})()""")
        print('after the visit', json.dumps(r, indent=1))

        # 5. a trip to the lake: Jamie goes, Alex stays home
        await ev("""(()=>{G.party=null;G.time=Math.floor(G.time/1440)*1440+1440*((4-wday(G.time)+7)%7)+16*60;for(const p of household()){p.away=null;if(!p.onLot){p.onLot=true;p.place(12,15);}clearQueue(p,true);}
            G.objects.find(o=>o.type==='tv').state.mark=1;return true;})()""")
        r = await ev("""(()=>{const[j,a]=household(),lake=TOWN.pois.find(p=>p.kind==='lake');const objs=G.objects.length;window._home=objs;
            const ok=travelTo(lake,[j.id]);const spots=G.objects.filter(o=>o.type==='fish_spot');const D=distField(CURB.x,SIDEY);
            const unreachable=G.objects.filter(o=>o.def.acts&&!slotsFor(o,o.type==='fish_spot'?'pc':o.def.seat?'sit':o.type==='chess'?'chess':o.type==='toilet'?'in':'front').some(s=>D[I(s.ax,s.ay)]<1e6)).map(o=>o.type+'@'+o.x+','+o.y);
            return {ok,trip:G.trip&&G.trip.kind,objects:G.objects.length,spots:spots.length,unreachable,alex:a.away,townies:G.people.filter(p=>p.onLot&&p.visit).map(p=>p.name),
             homeKept:G.trip.home.objects.length===objs,moods:j.moodlets.map(m=>m.id)};})()""")
        print('at the lake', json.dumps(r, indent=1))
        assert r['ok'] and r['spots'] == 9 and not r['unreachable'] and r['alex']['kind'] == 'stay'
        await ev("G.speed=1;true"); await pg.wait_for_timeout(1200)
        await pg.screenshot(path=S+'tl3_lake.png')

        # 6. fishing: tap a spot, cast a line, catch fish over a couple of hours (derby day doubles the bites)
        r = await ev("""(()=>{const j=household()[0],o=G.objects.find(o=>o.type==='fish_spot'&&o.x===13);G.speed=0;enqueue(j,ACTS.fish.build(j,o));const f0=j.stats.fishCaught||0,xp0=j.skills.fishing||0;
            let posed=null;for(let i=0;i<150;i++){gameStep(1);if(j.anim.pose==='fish'&&!posed)posed={x:j.tx(),y:j.ty(),dir:j.dir};}
            return {posed,derby:!!eventNow('lake'),caught:(j.stats.fishCaught||0)-f0,fishXp:(j.skills.fishing||0)-xp0,bag:G.fish,story:j.story.slice(-2).map(e=>e.txt),act:j.act&&j.act.id};})()""")
        print('fishing', json.dumps(r, indent=1))
        assert r['posed'] and r['posed']['dir'] == 'up' and r['caught'] >= 1
        await ev("(()=>{const j=household()[0];window._z=R.Z;G.season=2;W.groundDirty=true;OBJ_SPR.clear();setZoom(R.Z*2.2);centerOn(j.x,j.y-10);return true;})()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path=S+'tl4_fishing.png')
        r = await ev("""(()=>{const j=household()[0],o=G.objects.find(o=>o.type==='fish_spot'&&o.x===11&&o.y===5);clearQueue(j,true);clearVisitors();for(const k of NEED_IDS)j.needs[k]=90;enqueue(j,ACTS.fish.build(j,o));for(let i=0;i<90&&j.anim.pose!=='fish';i++)gameStep(1);
            return {act:j.act&&j.act.id,pose:j.anim.pose,dir:j.dir,x:j.tx(),y:j.ty()};})()""")
        print('side spot', json.dumps(r))
        await ev("(()=>{const j=household()[0];centerOn(j.x,j.y-10);return true;})()"); await pg.wait_for_timeout(400)
        await pg.screenshot(path=S+'tl5_fishing_side.png')

        # 7. townspeople use the lake too
        r = await ev("""(()=>{for(let i=0;i<90;i++)gameStep(1);return G.people.filter(p=>p.onLot&&p.visit).map(p=>p.first+': '+(p.act?p.act.id:'idle'));})()""")
        print('townies at the lake', json.dumps(r))

        # 8. saving while out keeps the home lot; Alex at home looked after themselves
        r = await ev("""(()=>{const d=serialize(),a=household()[1];return {objects:d.objects.length,home:window._home,hasDock:d.map.f.includes('j'),alex:d.people.find(p=>p.id===a.id).away,alexNeeds:Math.round(a.needs.hunger),
            jamieAt:[d.people.find(p=>p.id===household()[0].id).tx,d.people.find(p=>p.id===household()[0].id).ty]};})()""")
        print('save while out', json.dumps(r))
        assert r['objects'] == r['home'] and not r['hasDock'] and r['alex'] is None
        await ev("UI.layout&&UI.layout();UI.dirty=true;true"); await pg.wait_for_timeout(300)
        btn = await pg.query_selector('#tripBtn:not(.hidden)')
        print('go home button', bool(btn), await btn.inner_text() if btn else '')

        # 9. Buy mode waits for home; the phone can't throw a party from the lake
        r = await ev("""(()=>{UI.setMode('buy');return G.mode;})()""")
        print('buy while out', r)

        # 10. the park: straight from the lake
        r = await ev("""(()=>{const park=TOWN.pois.find(p=>p.kind==='park');G.time=Math.floor(G.time/1440)*1440+1440*((6-wday(G.time)+7)%7)+12*60;const ok=travelTo(park,[household()[0].id]);
            const D=distField(CURB.x,SIDEY);const unreachable=G.objects.filter(o=>o.def.acts&&!slotsFor(o,o.def.seat?'sit':o.type==='chess'?'chess':o.type==='toilet'?'in':'front').some(s=>D[I(s.ax,s.ay)]<1e6)).map(o=>o.type+'@'+o.x+','+o.y);
            const j=household()[0],f=G.objects.find(o=>o.type==='fountain');enqueue(j,ACTS.wishCoin.build(j,f));for(let i=0;i<60;i++)gameStep(1);
            return {ok,kind:G.trip.kind,picnic:!!eventNow('park'),unreachable,townies:G.people.filter(p=>p.onLot&&p.visit).length,moods:j.moodlets.map(m=>m.id),homeStill:G.trip.home.objects.length===window._home};})()""")
        print('at the park', json.dumps(r, indent=1))
        assert r['ok'] and not r['unreachable'] and r['homeStill']
        await ev("(()=>{setZoom(window._z);centerOn(13*T,10*T);return true;})()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path=S+'tl6_park.png')

        # 11. go home: the house is as it was, Alex is back where they were, no townspeople left behind
        r = await ev("""(()=>{const[j,a]=household();goHome();return {trip:G.trip,objects:G.objects.length,home:window._home,tvMark:(G.objects.find(o=>o.type==='tv')||{state:{}}).state.mark,
            alex:{away:a.away,onLot:a.onLot},jamie:{onLot:j.onLot,at:[j.tx(),j.ty()]},visitors:G.people.filter(p=>p.onLot&&p.role!=='household').length,floorOk:!W.floor.includes('water')};})()""")
        print('home again', json.dumps(r, indent=1))
        assert r['trip'] is None and r['objects'] == r['home'] and r['tvMark'] == 1 and r['alex']['onLot'] and r['floorOk']

        # 12. a save made at the lake loads at home; the quick trip still works
        r = await ev("""(()=>{const lake=TOWN.pois.find(p=>p.kind==='lake');travelTo(lake,[household()[0].id]);const d=JSON.parse(JSON.stringify(serialize()));goHome();
            loadGame(d);return {trip:G.trip,objects:G.objects.length,everyoneHome:household().every(p=>p.onLot&&!p.away),water:W.floor.includes('water')};})()""")
        print('load a trip save', json.dumps(r))
        assert r['trip'] is None and r['everyoneHome'] and not r['water']
        r = await ev("""(()=>{const j=household()[0];G.time=Math.floor(G.time/1440)*1440+1440+10*60;const lake=TOWN.pois.find(p=>p.kind==='lake');const ok=goOut(j,lake.id);
            for(let i=0;i<400&&!(j.away&&j.away.kind==='out');i++)gameStep(1);for(let i=0;i<400&&j.away;i++)gameStep(1);return {ok,back:!j.away,fish:j.stats.fishCaught,xp:j.skills.fishing};})()""")
        print('quick trip', json.dumps(r))

        # 13. other sizes
        lake = "(()=>{const lake=TOWN.pois.find(p=>p.kind==='lake');if(!G.trip)travelTo(lake,[household()[0].id]);G.speed=1;centerOn(13*T,9*T);return true;})()"
        for (w, h, name) in [(844, 390, 'tl7_lake_land'), (820, 1180, 'tl8_lake_tablet')]:
            await pg.set_viewport_size({'width': w, 'height': h}); await pg.wait_for_timeout(500)
            await ev(lake); await pg.wait_for_timeout(900)
            await pg.screenshot(path=S+name+'.png')
        await ev("goHome();true")
        await pg.set_viewport_size({'width': 820, 'height': 1180}); await pg.wait_for_timeout(300)
        await ev("(()=>{const lake=TOWN.pois.find(p=>p.kind==='lake');TV.open('browse');TV.focusPoi(lake,.6);return true;})()"); await pg.wait_for_timeout(900)
        await pg.screenshot(path=S+'tl9_lake_card.png')
        await ev("TV.close();true")

        print('errors', errs)
        assert not [e for e in errs if 'PAGEERROR' in e]
        await b.close()

asyncio.run(main())
