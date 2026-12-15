"""Growing the family: life stages and birthdays, trying for a baby, a birth (naming, crib, photo, news), caring for a
baby (by hand and by free will), growing up into a child, the school bus, homework and grades, what kids can and
can't do (no romance, no stove), teens, adulthood and a grown-up dream, adoption, an elder's peaceful passing and the
memorial, save and load (and saves from before ages), a new household with a child, and aging switched off.
Screenshots at 390x844, plus landscape (844x390) and tablet (820x1180)."""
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
        close = "(()=>{UI.mq=[];UI.closeModal();return true;})()"

        # 1. the Harts are adults; a baby is on the way
        r = await ev("""(()=>{const[j,a]=household();ageTick(10);let tries=0;while(!j.preg&&!a.preg&&tries<20){tries++;resolveSocial(j,a,'baby');}
            const m=j.preg?j:a.preg?a:null;return {stages:household().map(p=>p.first+': '+stageOf(p)+' '+(p.age&&p.age.d.toFixed(1))),tries,expecting:m&&m.first,body:m&&bodyOf(m.app),
             moods:m&&m.moodlets.map(x=>x.id),canAgain:canTryBaby(j,a),inMenu:Object.keys(SOCIALS).filter(k=>SOCIALS[k].cat==='Romantic'&&SOCIALS[k].req(rel(j,a),j,a)&&socialOK(j,a,k))};})()""")
        print('expecting', json.dumps(r))
        assert r['expecting']

        # 2. the birth: name the baby, a crib appears in the bedroom, a photo, memories and the news
        r = await ev("""(()=>{const m=household().find(p=>p.preg);G.time=m.preg.due+5;pregTick();return {open:!$('#modal').classList.contains('hidden'),title:$('#mcard h2')&&$('#mcard h2').innerText};})()""")
        print('birth modal', r)
        await pg.wait_for_timeout(300); await pg.screenshot(path=S+'fl1_new_baby.png')
        await ev("(()=>{const i=$('#bn0');i.value='Juniper';i.dispatchEvent(new Event('input'));$('#mx').click();return true;})()")
        r = await ev("""(()=>{const b=household().find(isBaby);const c=cribOf(b);return {baby:b&&b.name,stage:stageOf(b),parents:b.parents.map(id=>personById(id).first),traits:b.traits,dream:b.dream.id,
            crib:c&&[c.x,c.y],inCrib:!!(b.inObj&&b.inObj.o===c),photo:G.inv.filter(i=>i.type==='photo_baby').map(i=>i.memo),
            jamie:household()[0].story.slice(-2).map(e=>e.txt),babyStory:b.story.map(e=>e.txt),news:G.town.news.slice(-1).map(n=>n.txt),fam:famLabel(household()[0],b)+' / '+famLabel(b,household()[0])};})()""")
        print('baby home', json.dumps(r, indent=1))
        assert r['baby'].startswith('Juniper') and r['crib'] and r['photo']

        # 3. caring for the baby: the menu, then free will notices a hungry baby
        r = await ev("""(()=>{const b=household().find(isBaby),j=household()[0];for(let i=0;i<5;i++)gameStep(1);UI.simMenu(b,200,400);const menu=[...document.querySelectorAll('#ctx button')].map(x=>x.innerText.split('\\n')[0]);UI.ctxClose();
            b.needs.hunger=15;b.babySleep=0;for(const p of household())if(!isBaby(p)){clearQueue(p,true);p.autoAt=0;p.idleAt=-999;}let fed=null;
            for(let i=0;i<90&&!fed;i++){gameStep(1);const c=household().find(p=>p.act&&p.act.careK==='feed');if(c)fed=c.first;}for(let i=0;i<40;i++)gameStep(1);
            return {menu,pose:b.anim.pose,fedBy:fed,hunger:Math.round(b.needs.hunger),select:(selectSim(b),G.sel===b.id)};})()""")
        print('baby care', json.dumps(r))
        assert r['fedBy'] and not r['select']
        await ev("(()=>{const b=household().find(isBaby);b.needs.fun=10;b.babySleep=0;babyTick(b,1);const c=cribOf(b);window._z=R.Z;setZoom(R.Z*2);centerOn(c.x*T+8,c.y*T);return true;})()")
        await pg.wait_for_timeout(500); await pg.screenshot(path=S+'fl2_baby_crib.png')
        await ev("setZoom(window._z);true")

        # 4. a birthday: the baby grows into a child (shorter body, new trait, school)
        r = await ev("""(()=>{const b=household().find(isBaby);G.time=Math.floor(G.time/1440)*1440+1440+10*60;b.age.d=stageLen('baby');ageTick(10);
            return {stage:stageOf(b),traits:b.traits,school:b.school,h:simSprite(b,'down','idle',0,'happy').height,adultH:simSprite(household()[0],'down','idle',0,'happy').height,
             modal:$('#mcard h2')&&$('#mcard h2').innerText,trait:[...document.querySelectorAll('[data-tr]')].map(x=>x.innerText)};})()""")
        print('birthday', json.dumps(r))
        assert r['stage'] == 'child' and r['h'] < r['adultH']
        await pg.wait_for_timeout(300); await pg.screenshot(path=S+'fl3_birthday.png')
        await ev(close)

        # 5. what a child can and can't do
        r = await ev("""(()=>{const k=household().find(p=>stageOf(p)==='child'),j=household()[0];const fr=G.objects.find(o=>o.def.fridge);
            return {cook:ageOK(k,'cook'),snack:ageOK(k,'snack'),homeworkAdult:ageOK(j,'homework'),flirtKid:socialOK(j,k,'flirt'),insultKid:socialOK(j,k,'insult'),tickle:socialOK(j,k,'tickle'),
             story:socialOK(j,k,'story'),kidInsultsAdult:socialOK(k,j,'insult'),autoKey:[...Array(30)].map(()=>autoSocialKey(j,k)).filter((v,i,a)=>a.indexOf(v)===i),jobs:(UI.careers(k),!$('#modal').classList.contains('hidden'))};})()""")
        print('kid rules', json.dumps(r))
        assert r['cook'] != True and r['flirtKid'] is False and r['insultKid'] is False and r['tickle']

        # 6. school: the bus at 7:15 on a weekday, back at 3 with a grade; homework helps
        r = await ev("""(()=>{const k=household().find(p=>stageOf(p)==='child');let d=Math.floor(G.time/1440)+1;while(!SCHOOL.days.includes(d%7))d++;G.time=d*1440+7*60;
            for(const p of household()){p.away=null;p.onLot=true;}k.school.hw=true;const p0=k.school.perf;let rode=false,back=false,label='';
            for(let i=0;i<9*60&&!back;i++){gameStep(1);if(k.away&&k.away.kind==='school'&&!rode){rode=true;UI.dirty=true;label=k.away.until;}if(rode&&!k.away)back=true;}
            return {rode,back,perf:[p0,Math.round(k.school.perf)],grade:gradeOf(k.school.perf),hw:k.school.hw,time:clockStr(G.time)};})()""")
        print('school day', json.dumps(r))
        assert r['rode'] and r['back']
        r = await ev("""(()=>{const k=household().find(p=>stageOf(p)==='child');for(const p of household())clearQueue(p,true);const ch=G.objects.find(o=>o.type==='chair_dining');enqueue(k,homeworkAct(k,ch));
            let pose=null;for(let i=0;i<80&&!k.school.hw;i++){gameStep(1);if(!pose&&k.act&&k.act.id==='homework'&&k.anim.pose!=='walk')pose=k.anim.pose;}
            G.sel=k.id;const kidMenu=(UI.objMenu(G.objects.find(o=>o.def.stove)||ch,200,400),[...document.querySelectorAll('#ctx button')].map(x=>x.innerText.split(String.fromCharCode(10)).join(' ')));UI.ctxClose();
            return {pose,hw:k.school.hw,stat:k.stats.homework,kidStove:kidMenu,menu:(UI.objMenu(ch,200,400),[...document.querySelectorAll('#ctx button')].map(x=>x.innerText.split('\\n')[0]))};})()""")
        print('homework', json.dumps(r))
        await ev("UI.ctxClose();(()=>{const k=household().find(p=>stageOf(p)==='child');selectSim(k);UI.open=true;$('#sx').classList.remove('hidden');UI.tab='job';UI.dirty=true;UI.layout();return true;})()")
        await pg.wait_for_timeout(400); await pg.screenshot(path=S+'fl4_school_tab.png')
        await ev("UI.tab='story';UI.dirty=true;true"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=S+'fl5_kid_story.png')
        await ev("UI.open=false;$('#sx').classList.add('hidden');UI.dirty=true;true")

        # 7. teen, then grown up with a grown-up dream
        r = await ev("""(()=>{const k=household().find(p=>stageOf(p)==='child');const t0=k.traits.length;k.age.d=99;ageTick(11);const teen={stage:stageOf(k),traits:k.traits.length,h:simSprite(k,'down','idle',0,'happy').height};
            UI.mq=[];UI.closeModal();k.away=null;k.onLot=true;k.age.d=99;ageTick(11);UI.mq=[];UI.closeModal();return {teen,adult:stageOf(k),dream:k.dream.id,school:k.school,jobsOk:(UI.careers(k),!$('#modal').classList.contains('hidden'))};})()""")
        print('growing up', json.dumps(r))
        assert r['teen']['stage'] == 'teen' and r['adult'] == 'adult' and r['dream'] != 'student'
        await ev(close)

        # 8. adoption from the phone
        r = await ev("""(()=>{const j=household()[0];G.money+=2000;selectSim(j);UI.adoptPicker(j);const t=$('#mcard').innerText.slice(0,80);$('[data-st=\"child\"]').click();$('#ago').click();
            const k=household().find(p=>stageOf(p)==='child');const open=$('#mcard h2')&&$('#mcard h2').innerText;$('#mx')&&$('#mx').click();UI.mq=[];UI.closeModal();
            return {picker:t,arrival:open,kid:k&&k.name,parents:k&&k.parents.map(id=>personById(id).first),school:k&&k.school,story:k&&k.story.map(e=>e.txt)};})()""")
        print('adopt', json.dumps(r))
        assert r['kid']

        # 9. the family lined up: child, teen, adult, elder
        await ev("""(()=>{const[j,a]=household();setStage(a,'elder');const k=household().find(p=>stageOf(p)==='child');const t=makeBaby([j,a],'Hart','teen','m');t.place(15,15);G.people.push(t);
            const L=[k,t,j,a];G.speed=0;L.forEach((p,i)=>{clearQueue(p,true);p.away=null;p.onLot=true;p.place(5+i*2,18);p.dir='down';p.inObj=null;p.idleAt=G.time+999;p.autoAt=G.time+999;});window._z=R.Z;setZoom(R.Z*1.5);centerOn(8*T,16*T);return true;})()""")
        await pg.wait_for_timeout(500); await pg.screenshot(path=S+'fl6_ages.png')
        await ev("setZoom(window._z);true")

        await ev(close)
        # 10. an elder's last night: a peaceful passing, mourning, a memorial and the news
        r = await ev("""(()=>{const a=household()[1];a.age={st:'elder',d:999};G.time=Math.floor(G.time/1440)*1440+1440+3*60;let n=0;while(a.role==='household'&&n<80){ageTick(3);n++;}
            const j=household()[0];return {gone:a.role,nights:n,modal:$('#mcard h2')&&$('#mcard h2').innerText,memorial:G.inv.filter(i=>i.type==='memorial').map(i=>i.memo),mood:j.moodlets.some(m=>m.id==='mourning'),
             story:j.story.slice(-1).map(e=>e.txt),news:G.town.news.slice(-1).map(n=>n.txt),hh:household().map(p=>p.first),sel:personById(G.sel).first,people:(UI.tab='people',UI.open=true,UI.dirty=true,UI.renderTab&&UI.renderTab(),true)};})()""")
        print('passing', json.dumps(r))
        assert r['gone'] == 'gone' and r['memorial'] and r['mood']
        await pg.wait_for_timeout(300); await pg.screenshot(path=S+'fl7_goodbye.png')
        await ev(close); await ev("UI.open=false;true")

        # 11. save and load keeps ages, parents and school; old saves get adults
        r = await ev("""(()=>{const d=JSON.parse(JSON.stringify(serialize()));loadGame(d);const k=household().find(p=>stageOf(p)==='child');
            const old=JSON.parse(JSON.stringify(d));for(const p of old.people){delete p.age;delete p.parents;delete p.school;if(p.app)delete p.app.st;}loadGame(old);ageTick(9);
            loadGame(d);return {stages:household().map(p=>p.first+':'+stageOf(p)),kidParents:k&&k.parents.length,kidSchool:!!(k&&k.school),gone:G.people.filter(p=>p.role==='gone').map(p=>p.first)};})()""")
        print('save and load', json.dumps(r))

        # 12. a new household with a child; and aging off
        r = await ev("""(()=>{SLOT.hold=true;startHousehold([{first:'Rosa',last:'Vale',app:randomLook('f'),traits:['neat','cheerful','green']},{first:'Tim',last:'Vale',app:Object.assign(randomLook('m'),{st:'child'}),traits:['social','genius','athletic']}],8000,8*60,{lot:'cottage'});
            const[r0,t]=household();return {stages:household().map(p=>p.first+':'+stageOf(p)),parents:t.parents.map(id=>personById(id).first),school:!!t.school,dream:t.dream.id,married:!!rel(r0,t).married};})()""")
        print('new household', json.dumps(r))
        assert r['parents'] == ['Rosa'] and r['dream'] == 'student' and not r['married']
        r = await ev("""(()=>{G.settings.aging='off';const t=household()[1];const d0=t.age.d;for(let h=0;h<48;h++)ageTick(h%24);return {same:t.age.d===d0};})()""")
        print('aging off', r)
        await ev("G.settings.aging='normal';UI.menu();true"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=S+'fl8_menu.png')
        await ev("UI.closeModal();true")

        # 13. create-a-sim offers ages and kid dreams
        await ev("(()=>{UI.cas('new');const m=UI.casSt.members[0];m.app.st='child';m.dream='student';UI.renderCas();return true;})()"); await pg.wait_for_timeout(400)
        r = await ev("""(()=>({ages:[...document.querySelectorAll('[data-k=\"st\"]')].map(b=>b.innerText),dreams:[...document.querySelectorAll('[data-dr]')].map(b=>b.innerText)}))()""")
        print('cas', json.dumps(r))
        await pg.screenshot(path=S+'fl9_cas_child.png')
        await ev("$('#cas').classList.add('hidden');UI.casSt=null;true")

        # 14. other sizes: the family at home
        for (w, h, name) in [(844, 390, 'fl10_land'), (820, 1180, 'fl11_tablet')]:
            await pg.set_viewport_size({'width': w, 'height': h}); await pg.wait_for_timeout(500)
            await ev("(()=>{G.speed=1;centerOn(14*T,11*T);return true;})()"); await pg.wait_for_timeout(700)
            await pg.screenshot(path=S+name+'.png')

        print('errors', errs)
        assert not [e for e in errs if 'PAGEERROR' in e]
        await b.close()

asyncio.run(main())
