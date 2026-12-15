"""Turning the view: the lot from all four sides (walls cutaway, down and up, with an upstairs and a bed), the turn
buttons and the Q and E keys, taps in a turned view landing on the real lot (a person, furniture, walking somewhere,
a door on a wall, placing a sofa), the camera staying on the same spot, saving the view, and no errors. Screenshots
`vt_*` at 390x844, then 844x390 and 820x1180."""
import asyncio, json
from playwright.async_api import async_playwright
from common import URL, SHOTS as S, launch_opts

# an upstairs room with stairs, as in second_story.py, plus a bath and a fireplace so the turned pictures show
SETUP = """(()=>{TUT.finish();G.speed=0;startSample();G.money=50000;UI.setMode('build');setLevel(1,true);
 BB.tool='room';BB.floor='carpet';BB.down(6,4+UP);BB.move(13,12+UP);BB.up();UI.setMode('buy');
 let spot=null;for(const rot of[0,1,2,3])for(let y=10;y<14&&!spot;y++)for(let x=7;x<21&&!spot;x++){if(canPlace('stairs',x,y,rot)!==true)continue;
  const o=addObject('stairs',x,y,{rot});refreshWorld();const f=stairInfo(o).foot,ok=!!findPath(10,6,f[0],f[1])&&!!findPath(10,6,10,32);removeObject(o);refreshWorld();if(ok)spot=[x,y,rot];}
 BB.startPlace('stairs');Object.assign(BB.placing,{x:spot[0],y:spot[1],rot:spot[2]});BB.confirm();
 const put=(t,x,y,r)=>{if(canPlace(t,x,y,r||0)===true){const o=addObject(t,x,y,{rot:r||0});o.price=CATALOG[t].p;return t;}return t+' no';};
 const done=[put('bed_single',7,5+UP),put('dresser',9,5+UP),put('fireplace',14,10),put('grill_pro',3,16)];refreshWorld();UI.setMode('live');setLevel(0,true);setWalls('cut');return {spot,done};})()"""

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
        print('setup', json.dumps(await ev(SETUP)))

        # 1. the turn works both ways for every tile and point, on both floors
        r = await ev("""(()=>{let bad=0,n=0;for(let k=0;k<4;k++)for(let y=0;y<MHA;y++)for(let x=0;x<MW;x++){if(y>=MH&&y<UP)continue;const[a,b]=VW.tile(x,y,k),[x2,y2]=VW.untile(a,b,k);n++;if(x2!==x||y2!==y)bad++;
             const q=VW.pt(x*T+5,y*T+9,k),q2=VW.unpt(q.x,q.y,k);if(Math.abs(q2.x-x*T-5)>.01||Math.abs(q2.y-y*T-9)>.01)bad++;}return {checked:n,bad};})()""")
        print('round trips', r)
        assert r['bad'] == 0

        # 2. all four sides, cutaway, at the phone size; the camera stays on the same spot of the lot
        await ev("(()=>{G.people.forEach((p,i)=>{p.place(9+i,8);clearQueue(p,true);});centerOn(14*T,10*T);G.time=Math.floor(G.time/1440)*1440+19*60;return true;})()")
        spots = []
        for k in range(4):
            await pg.wait_for_timeout(250)
            await pg.screenshot(path=S+f'vt_side{k}.png')
            spots.append(await ev("(()=>{const c=screenToWorld(innerWidth/2,innerHeight/2);return [Math.round(c.x),Math.round(c.y),VW.k];})()"))
            await pg.tap('#turn [data-t="1"]')
        print('centre of the screen on the real lot, each view', spots)
        assert all(abs(s[0]-spots[0][0]) <= 2 and abs(s[1]-spots[0][1]) <= 2 for s in spots)
        assert await ev("VW.k") == 0

        # 3. walls down and walls up from the back, and upstairs from the side
        await ev("VW.set(2,true);setWalls('down');true"); await pg.wait_for_timeout(300); await pg.screenshot(path=S+'vt_back_down.png')
        await ev("setWalls('up');true"); await pg.wait_for_timeout(300); await pg.screenshot(path=S+'vt_back_up.png')
        await ev("setWalls('cut');VW.set(1,true);setLevel(1,true);centerOn(10*T,(8+UP)*T);true"); await pg.wait_for_timeout(300); await pg.screenshot(path=S+'vt_side1_upstairs.png')
        await ev("setLevel(0,true);centerOn(14*T,10*T);true")

        # 4. a sleeper in a turned bed and two in the fireplace glow, from the left side
        await ev("""(()=>{const j=household()[0],bed=G.objects.find(o=>o.type==='bed_double'||o.type==='bed_single'&&o.y<UP);if(bed){clearQueue(j,true);enqueue(j,ACTS.sleep.build(j,bed));for(let i=0;i<60;i++)gameStep(1);}
            VW.set(3,true);centerOn((bed?bed.x:10)*T+8,(bed?bed.y:6)*T+8);setZoom(R.Z*1.5);G.time=Math.floor(G.time/1440)*1440+22*60;return true;})()""")
        await pg.wait_for_timeout(300); await pg.screenshot(path=S+'vt_bed_left.png')
        await ev("(()=>{setZoom(R.Z/1.5);for(const p of household())clearQueue(p,true);G.time=Math.floor(G.time/1440)*1440+19*60;return true;})()")

        # 5. taps in a turned view land on the real lot
        tap_at = """(()=>{const q=VW.pt(%s,%s);return [((q.x-R.camX)*R.Z+R.W/2)/R.dpr,((q.y-R.camY)*R.Z+R.H/2)/R.dpr];})()"""
        fr = await ev("(()=>{const o=G.objects.find(o=>o.type.startsWith('fridge'));return [o.x,o.y,o.def.w,o.def.h];})()")
        await ev(f"VW.set(1,true);centerOn({fr[0]}*T+8,{fr[1]}*T+8);UI.ctxClose();true"); await pg.wait_for_timeout(200)
        xy = await ev(tap_at % (f"{fr[0]}*T+8", f"{fr[1]}*T+6"))
        centerOk = await ev(f"(()=>{{const o=hitObject({fr[0]}*T+8,{fr[1]}*T+6,false);return o&&o.type;}})()")
        await pg.touchscreen.tap(xy[0], xy[1]); await pg.wait_for_timeout(300)
        menu = await ev("$('#ctx').classList.contains('hidden')?null:$('#ctx').innerText.split(String.fromCharCode(10)).slice(0,3)")
        print('tap the fridge from the side:', centerOk, menu)
        assert menu
        await ev("UI.ctxClose();true")
        sim = await ev("(()=>{const s=household()[1];centerOn(s.x,s.y);return [s.x,s.y,s.id];})()")
        # aim at the body, which stands up on screen whichever way the view is turned
        xy = await ev(f"(()=>{{const q=VW.pt({sim[0]},{sim[1]});return [((q.x-R.camX)*R.Z+R.W/2)/R.dpr,((q.y-12-R.camY)*R.Z+R.H/2)/R.dpr];}})()")
        await pg.touchscreen.tap(xy[0], xy[1]); await pg.wait_for_timeout(300)
        menu = await ev("$('#ctx').classList.contains('hidden')?null:$('#ctx').innerText.split(String.fromCharCode(10))[0]")
        name = await ev(f"personById('{sim[2]}').first")
        print('tap a person from the side opens their menu', menu)
        assert menu and name in menu
        await ev("UI.ctxClose();true")
        ft = await ev("(()=>{const t=nearestFree(17,11);for(const p of household())clearQueue(p,true);centerOn(t[0]*T+8,t[1]*T+8);return t;})()")
        xy = await ev(tap_at % (f"{ft[0]}*T+8", f"{ft[1]}*T+8"))
        await pg.touchscreen.tap(xy[0], xy[1]); await pg.wait_for_timeout(300)
        goto = await ev("(()=>{const s=selSim(),a=s.queue.find(a=>a.id==='goto');return a?a.steps[0].x+','+a.steps[0].y:(UI.ctxClose(),'menu');})()")
        print('tap the floor from the side at', ft, 'walks to', goto)
        assert goto == f'{ft[0]},{ft[1]}'

        # a door from behind, tapping the face of the wall as drawn
        await ev("VW.set(2,true);UI.setMode('build');BB.tool='door';BB.renderBuild();centerOn(15*T,9*T);true"); await pg.wait_for_timeout(250)
        wallv = await ev("""(()=>{VW.enter();const[a,b]=VW.tile(15,9),H=wallLift(a,b);VW.leave();const vx=a*T+8,vy=b*T-H+8;return [((vx-R.camX)*R.Z+R.W/2)/R.dpr,((vy-R.camY)*R.Z+R.H/2)/R.dpr];})()""")
        await pg.touchscreen.tap(wallv[0], wallv[1]); await pg.wait_for_timeout(300)
        print('door from behind lands on the tapped wall', await ev("W.wt[I(15,9)]"))
        await pg.screenshot(path=S+'vt_door_back.png')

        # a sofa placed from the right side
        await ev("UI.setMode('buy');BB.cat='seating';BB.renderBuy();VW.set(3,true);centerOn(10*T,10*T);true"); await pg.wait_for_timeout(200)
        await ev("BB.startPlace('sofa');true"); await pg.wait_for_timeout(200)
        xy = await ev(tap_at % ("9*T+8", "11*T+8"))
        await pg.touchscreen.tap(xy[0], xy[1]); await pg.wait_for_timeout(250)
        await pg.screenshot(path=S+'vt_place_right.png')
        print('the sofa ghost follows the tap to', await ev("BB.placing&&[BB.placing.x,BB.placing.y]"))
        await ev("BB.cancel();UI.setMode('live');true")

        # 6. keys, saving the view
        await ev("VW.set(0,true);true")
        await pg.keyboard.press('e'); await pg.keyboard.press('e'); await pg.wait_for_timeout(200)
        k = await ev("VW.k"); await pg.keyboard.press('q'); k2 = await ev("VW.k")
        print('E twice then Q', k, k2)
        r = await ev("(()=>{const d=JSON.parse(JSON.stringify(serialize()));VW.set(0,true);loadGame(d);return {view:VW.k,saved:d.settings&&d.settings.view};})()")
        print('saved view comes back', r)
        assert r['view'] == 1

        # 7. other sizes
        await ev("setWalls('cut');centerOn(14*T,10*T);true")
        for (w, h, name) in [(844, 390, 'vt_land'), (820, 1180, 'vt_tablet')]:
            await pg.set_viewport_size({'width': w, 'height': h}); await pg.wait_for_timeout(500)
            await ev("centerOn(14*T,10*T);true"); await pg.wait_for_timeout(300)
            await pg.screenshot(path=S+name+'.png')

        print('errors', errs)
        assert not [e for e in errs if 'PAGEERROR' in e]
        await b.close()

asyncio.run(main())
