"""A second story: building upstairs on the Harts' house (and the rules that keep it on top of the house),
stairs, walking up and down, sleeping in a bed upstairs, the floor buttons, the three wall views with two floors,
saving and loading, and saves from before upstairs existed. Desktop (1366x768), then phone (390x844),
landscape (844x390) and tablet (820x1180) screenshots of the upstairs."""
import asyncio, json
from playwright.async_api import async_playwright
from common import URL, SHOTS as S, launch_opts

# build an upstairs room over the kitchen and the left of the living room, then stairs whose bottom step is
# reachable from the kitchen once they are in place
SETUP = """(()=>{TUT.finish();G.speed=0;startSample();G.money=50000;UI.setMode('build');setLevel(1,true);
 BB.tool='room';BB.floor='carpet';BB.down(6,4+UP);BB.move(13,12+UP);BB.up();UI.setMode('buy');
 let spot=null;for(const rot of[0,1,2,3])for(let y=10;y<14&&!spot;y++)for(let x=7;x<21&&!spot;x++){if(canPlace('stairs',x,y,rot)!==true)continue;
  const o=addObject('stairs',x,y,{rot});refreshWorld();const f=stairInfo(o).foot,ok=!!findPath(10,6,f[0],f[1])&&!!findPath(10,6,10,32);removeObject(o);refreshWorld();if(ok)spot=[x,y,rot];}
 BB.startPlace('stairs');Object.assign(BB.placing,{x:spot[0],y:spot[1],rot:spot[2]});BB.confirm();UI.setMode('live');setLevel(0,true);return spot;})()"""

WALK = """(()=>{const s=household()[0],t=nearestFree(%d,%d);G.people.forEach(p=>{forceEnd(p);p.queue=[];});
 enqueue(s,A('goto','Go Here','walk',[{k:'walk',x:t[0],y:t[1]}]));const seen=[];let onStairs=0;
 for(let i=0;i<3000&&!(s.tx()===t[0]&&s.ty()===t[1]);i++){gameStep(.05);const o=W.objAt[I(s.tx(),s.ty())];if(o&&o.def.stairs)onStairs++;const k=s.tx()+','+s.ty();if(seen[seen.length-1]!==k)seen.push(k);}
 return {arrived:s.tx()===t[0]&&s.ty()===t[1],floor:lvOf(s.ty())+1,onStairs:onStairs>0,trail:seen.join(' ')};})()"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_opts())
        errs = []
        def watch(pg):
            pg.on('console', lambda m: errs.append(m.type+': '+m.text) if m.type == 'error' else None)
            pg.on('pageerror', lambda e: errs.append('PAGEERROR: '+str(e)))
        ctx = await b.new_context(viewport={'width':1366,'height':768})
        pg = await ctx.new_page(); watch(pg)
        await pg.goto(URL); await pg.wait_for_timeout(1500)
        await pg.click('#wp'); await pg.wait_for_timeout(500)
        ev = lambda code: pg.evaluate("(c)=>__ML.ev(c)", code)
        await ev("TUT.finish();G.speed=0;startSample();centerHome();setZoom(3);G.money=50000;true")

        # 1. the floor buttons: hidden until there is an upstairs, shown in Build mode
        hid = "document.getElementById('floors').classList.contains('hidden')"
        print('floor buttons hidden in Live mode with one floor', await ev(hid))
        await pg.click('#modes [data-m="build"]'); await pg.wait_for_timeout(300)
        print('floor buttons shown in Build mode', not await ev(hid))
        await pg.click('#floors [data-fl="1"]'); await pg.wait_for_timeout(300)
        print('looking upstairs', await ev("R.lv"), '| build hint:', await ev("document.querySelector('#build .hint').textContent"))
        await pg.screenshot(path=S+'u1_build_upstairs_empty.png')

        # 2. building rules upstairs
        r = await ev("""(()=>{BB.tool='room';BB.floor='carpet';BB.down(6,4+UP);BB.move(13,12+UP);BB.up();const ok={hasUp:W.hasUp,upstairsRooms:W.rooms.filter(r=>r.tiles[0]>=N_TILES).length};
            const w0=W.wt.reduce((a,v)=>a+v,0);BB.down(20,4+UP);BB.move(26,9+UP);BB.up();ok.roomPastTheHouse=W.wt.reduce((a,v)=>a+v,0)===w0?'refused':'built';
            BB.tool='wall';BB.down(22,6+UP);BB.move(26,6+UP);BB.up();ok.wallsPastTheHouse=W.wt.reduce((a,v)=>a+v,0)===w0?'refused':'built';
            BB.tool='floor';BB.floor='path';BB.down(9,6+UP);BB.move(9,6+UP);BB.up();ok.outdoorFloorUpstairs=W.floor[I(9,6+UP)];
            UI.setMode('build');setLevel(0,true);BB.tool='remove';BB.down(6,8);BB.move(6,8);BB.up();ok.groundWallUnderUpstairs=(W.wt[I(6,8)]?'kept':'now '+W.floor[I(6,8)])+', still holding up: '+supported(6,8+UP);
            BB.tool='floor';BB.floor='path';BB.down(9,6);BB.move(9,6);BB.up();ok.pathUnderUpstairs=W.floor[I(9,6)];
            setLevel(1,true);BB.tool='floor';BB.floor='wood';BB.down(13,4+UP);BB.move(13,4+UP);BB.up();return ok;})()""")
        print('upstairs rules', json.dumps(r))
        await pg.screenshot(path=S+'u2_build_upstairs_room.png')

        # 3. stairs: must reach a floor upstairs, then placed somewhere reachable
        print('stairs where there is no floor at the top:', await ev("(()=>{for(let y=10;y<14;y++)for(let x=14;x<21;x++){const m=canPlace('stairs',x,y,0);if(typeof m==='string'&&m.includes('top step'))return m;}return 'no such spot'})()"))
        print('stairs placed upstairs:', await ev("canPlace('stairs',9,8+UP,0)"))
        spot = await ev("(()=>{G.objects.filter(o=>o.def.stairs).forEach(removeObject);refreshWorld();return 1})()")
        spot = await ev(SETUP)
        print('stairs at', spot, '| links', await ev("JSON.stringify([...W.portals.keys()].map(i=>[i%MW,(i/MW)|0]))"))
        await ev("centerHome();true"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=S+'u3_stairs_ground.png')
        await ev(f"centerOn({spot[0]}*T+8,{spot[1]}*T+16);setZoom(8);true"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=S+'u3b_stairs_close.png')
        for rot in [1, 2]:
            await ev(f"UI.setMode('buy');BB.startPlace('stairs');Object.assign(BB.placing,{{x:{spot[0]+3},y:11,rot:{rot}}});true"); await pg.wait_for_timeout(300)
            await pg.screenshot(path=S+f'u3c_stairs_turn{rot}.png')
            await ev("BB.cancel();UI.setMode('live');true")
        await ev("setZoom(3);true")

        # 4. walking up and down, and the camera following someone upstairs
        r = await ev(WALK % (10, 7+25)); print('walk upstairs', json.dumps(r))
        await ev("selectSim(household()[0],true);true"); await pg.wait_for_timeout(300)
        print('selecting someone upstairs shows the upstairs', await ev("R.lv"))
        await pg.screenshot(path=S+'u4_upstairs_cutaway.png')
        r = await ev(WALK % (16, 12)); print('walk back down', json.dumps(r))

        # 5. a bed upstairs gets used
        r = await ev("""(()=>{const bed=addObject('bed_single',11,5+UP,{});refreshWorld();const s=household()[1];G.people.forEach(p=>{forceEnd(p);p.queue=[];});
            enqueue(s,ACTS.sleep.build(s,bed));for(let i=0;i<3000&&!s.inObj;i++)gameStep(.05);return {inBed:!!(s.inObj&&s.inObj.o===bed),floor:lvOf(s.ty())+1,home:JSON.stringify(homeChecks().map(c=>c.ok))};})()""")
        print('sleeping upstairs', json.dumps(r))
        print('stairs can be sold while someone is upstairs:', await ev("(()=>{const o=G.objects.find(o=>o.def.stairs);const used=G.people.some(s=>s.onLot&&lvOf(s.ty()));return !used})()"))

        # 6. the three wall views with two floors, from each floor
        for lv in [0, 1]:
            for m in ['cut', 'up', 'down']:
                await ev(f"setWalls('{m}');setLevel({lv},true);centerOn(14*T,9*T+{lv}*LVD);document.getElementById('toasts').innerHTML='';true"); await pg.wait_for_timeout(300)
                await pg.screenshot(path=S+f'u5_floor{lv+1}_{m}.png')
        await ev("setWalls('cut');true")

        # 7. night upstairs
        await ev("G.time=Math.floor(G.time/1440)*1440+21*60+30;setLevel(1,true);centerOn(14*T,9*T+LVD);true"); await pg.wait_for_timeout(400)
        await pg.screenshot(path=S+'u6_upstairs_night.png')

        # 8. saving and loading, and a save from before upstairs existed
        r = await ev("""(()=>{const d=JSON.parse(JSON.stringify(serialize()));const up=()=>W.wt.reduce((a,v,i)=>a+(i>=N_TILES&&v?1:0),0),w=up();loadGame(d);const w2=up();
            const old=JSON.parse(JSON.stringify(d));for(const k of['f','w','p'])old.map[k]=old.map[k].slice(0,N_TILES);old.objects=old.objects.filter(o=>o.y<UP&&o.type!=='stairs');
            loadGame(old);const air=W.floor.slice(N_TILES).every(f=>f==='air'),hu=W.hasUp;const s=household()[0];
            loadGame(d);return {upstairsWalls:w,afterLoad:w2,stairLinks:W.portals.size,oldSaveAllAir:air,oldSaveHasUpstairs:hu,level:R.lv};})()""")
        print('save and load', json.dumps(r))
        await ctx.close()

        # 9. phone, landscape and tablet: the upstairs and the floor buttons
        for name, vp in [('phone', (390, 844)), ('landscape', (844, 390)), ('tablet', (820, 1180))]:
            ctx = await b.new_context(viewport={'width':vp[0],'height':vp[1]}, device_scale_factor=2, is_mobile=True, has_touch=True)
            pg = await ctx.new_page(); watch(pg)
            await pg.goto(URL); await pg.wait_for_timeout(1500)
            await pg.tap('#wp'); await pg.wait_for_timeout(500)
            ev = lambda code: pg.evaluate("(c)=>__ML.ev(c)", code)
            await ev(SETUP); await ev("centerHome();document.getElementById('toasts').innerHTML='';true"); await pg.wait_for_timeout(300)
            await pg.tap('#floors [data-fl="1"]'); await pg.wait_for_timeout(400)
            box = await pg.evaluate("()=>{const f=document.getElementById('floors').getBoundingClientRect(),z=document.getElementById('zoom').getBoundingClientRect(),s=document.getElementById('speed').getBoundingClientRect();return {floors:[Math.round(f.left),Math.round(f.top),Math.round(f.right),Math.round(f.bottom)],belowZoom:f.top>=z.bottom,clearOfSpeed:f.left>s.right||f.top>s.bottom,w:innerWidth}}")
            print(name, 'level', await ev("R.lv"), '| floor buttons', json.dumps(box))
            await ev("document.getElementById('toasts').innerHTML='';true"); await pg.wait_for_timeout(200)
            await pg.screenshot(path=S+f'u7_{name}_upstairs.png')
            await pg.tap('#modes [data-m="build"]'); await pg.wait_for_timeout(400)
            await pg.screenshot(path=S+f'u7_{name}_build_upstairs.png')
            await ctx.close()

        print('errors', errs)
        await b.close()

if __name__ == "__main__":
    asyncio.run(main())
