// ================= VIEW: turning the camera around the lot =================
// The camera looks at the lot from one of four sides, VW.k: 0 from the street, 1 turned right, 2 from behind,
// 3 turned left. The game itself always works on the real lot. To draw a turned view, VW.enter() swaps in a turned
// copy: the grid globals (MW, MH, LOTH, UP...), W's arrays, and stand-ins for the objects, people, items and cars with
// their positions and facings turned. The usual drawing code runs on that copy, then VW.leave() puts everything back.
// Each floor is turned as a whole (the ground floor with its street), and the upstairs turns with it so it still sits
// over the house. The camera (R.camX, R.camY) is in view coordinates; screenToWorld and worldToScreen convert.
// Things that never turn are drawn three ways: round or upright ones look the same from every side, flat ones
// (beds, tubs, garden plots) turn as a picture (VW_FLAT), and a few wide upright ones have side views (VW_SIDE).
const VW_FLAT=new Set(['bed_single','bed_double','bed_lux','bed_cot','bed_canopy','crib','tub','tub_marble','hot_tub','plot','chess','string_lights','table_bistro']);
const VW_SIDE=new Set(['fireplace','grill_pro','snack_cart']);
const VW_DIRS=['down','up','left','right'];
const VW={k:0,inside:false,gen:0,save:null,grounds:{},
 real:{MW,MH,LOTH,SIDEY,UP,MHA,N_TILES,N_ALL,LVD},
 // the grid of the turned view: a quarter turn swaps width and depth. Both floors get the same depth so they line up.
 dims(k){const r=this.real,odd=k&1,mw=odd?r.MH:r.MW,lh=odd?r.MW:r.MH,up=lh+1;
  return k?{MW:mw,MH:lh,LOTH:lh,SIDEY:lh,UP:up,MHA:up+lh,N_TILES:mw*lh,N_ALL:mw*(up+lh),LVD:up*T+HT}:r;},
 // a direction (rot index: 0 down, 1 up, 2 left, 3 right) as it looks from view k
 rot(r,k){k=k==null?this.k:k;if(!k)return r||0;let[vx,vy]=FVEC[r||0];for(let i=0;i<k;i++)[vx,vy]=[-vy,vx];return FVEC.findIndex(v=>v[0]===vx&&v[1]===vy);},
 // a real tile to its tile in view k, and back
 tile(x,y,k){k=k==null?this.k:k;if(!k)return[x,y];const r=this.real,L=y>=r.UP?1:0,yl=y-L*r.UP,up=this.dims(k).UP;
  const[a,b]=k===1?[r.MH-1-yl,x]:k===2?[r.MW-1-x,r.MH-1-yl]:[yl,r.MW-1-x];return[a,b+L*up];},
 untile(a,b,k){k=k==null?this.k:k;if(!k)return[a,b];const r=this.real,up=this.dims(k).UP,L=b>=up?1:0,bl=b-L*up;
  const[x,yl]=k===1?[bl,r.MH-1-a]:k===2?[r.MW-1-a,r.MH-1-bl]:[r.MW-1-bl,a];return[x,yl+L*r.UP];},
 // a real point (in pixels) to view k, and back
 pt(px,py,k){k=k==null?this.k:k;if(!k)return{x:px,y:py};const r=this.real,L=py>=r.UP*T-8?1:0,yl=py-L*r.UP*T,up=this.dims(k).UP,H=r.MH*T,Wd=r.MW*T;
  const[a,b]=k===1?[H-yl,px]:k===2?[Wd-px,H-yl]:[yl,Wd-px];return{x:a,y:b+L*up*T};},
 unpt(a,b,k){k=k==null?this.k:k;if(!k)return{x:a,y:b};const r=this.real,up=this.dims(k).UP,L=b>=up*T-8?1:0,bl=b-L*up*T,H=r.MH*T,Wd=r.MW*T;
  const[x,yl]=k===1?[bl,H-a]:k===2?[Wd-a,H-bl]:[Wd-bl,a];return{x,y:yl+L*r.UP*T};},
 // a stand-in for an object as it looks from view k
 obj(o,k){k=k==null?this.k:k;const d0=o.def,cd=CATALOG[o.type]||d0,p=Object.create(o);p._real=o;
  const[ax,ay]=this.tile(o.x,o.y,k),[bx,by]=this.tile(o.x+d0.w-1,o.y+d0.h-1,k);p.x=Math.min(ax,bx);p.y=Math.min(ay,by);
  if(turnsOf(cd)){p.rot=this.rot(o.rot||0,k);p.def=defFor(o.type,p.rot);}
  else if(VW_SIDE.has(o.type)){p.rot=this.rot(0,k);p.def=this.sideDef(o.type,p.rot);}
  else{p.rot=0;p.def=(k&1)&&d0.w!==d0.h?this.swapDef(o.type):d0;if(VW_FLAT.has(o.type)&&k)p._vimg=k;}
  return p;},
 _sw:{},swapDef(t){return this._sw[t]||(this._sw[t]=Object.assign({},CATALOG[t],{w:CATALOG[t].h,h:CATALOG[t].w}));},
 _sd:{},sideDef(t,r){const k=t+r;if(this._sd[k])return this._sd[k];const d=CATALOG[t];return this._sd[k]=Object.assign({},d,{turn:4},r>=2?{w:d.h,h:d.w,sideways:1}:{});},
 // ---- entering and leaving the turned copy ----
 enter(){if(!this.k||this.inside)return false;const k=this.k,dm=this.dims(k),r=this.real;
  this.save={W:{},G:{objects:G.objects,people:G.people,items:G.items,cars:G.cars},parts:PARTS.slice(),texts:TEXTS.slice(),amb:{flies:AMB.flies,bugs:AMB.bugs},marker:R.marker};
  const F=['floor','wt','wp','tall','cut','open','block','objAt','decor','room','rooms','ground','ground2','groundDirty','hasUp'];for(const f of F)this.save.W[f]=W[f];
  const N=dm.N_ALL,wt=new Uint8Array(N),fl=new Array(N),wp=new Array(N).fill('cream'),room=new Int16Array(N).fill(-1),objAt=new Array(N).fill(null);
  for(let i=0;i<dm.MW*dm.MH;i++)fl[i]='grass';for(let i=dm.MW*dm.MH;i<N;i++)fl[i]='air';
  const map=new Map(),objs=[];for(const o of G.objects){const p=this.obj(o,k);map.set(o,p);if(!o.def.wall)objs.push(p);}
  for(let y=0;y<r.MHA;y++)for(let x=0;x<r.MW;x++){const i=x+y*r.MW,[a,b]=this.tile(x,y,k),j=a+b*dm.MW;if(a<0||b<0||a>=dm.MW||j>=N)continue;
   wt[j]=W.wt[i];fl[j]=W.floor[i];wp[j]=W.wp[i];room[j]=W.room[i];const oa=W.objAt[i];objAt[j]=oa?map.get(oa)||null:null;}
  const rooms=W.rooms.map(rm=>Object.assign(Object.create(rm),{tiles:rm.tiles.map(t=>{const[a,b]=this.tile(t%r.MW,(t/r.MW)|0,k);return a+b*dm.MW;})}));
  const people=G.people.map(s=>{const p=Object.create(s),q=this.pt(s.x,s.y,k);p._real=s;p.x=q.x;p.y=q.y;const di=VW_DIRS.indexOf(s.dir);if(di>=0)p.dir=VW_DIRS[this.rot(di,k)];
   if(s.inObj){const io=map.get(s.inObj.o);p.inObj=Object.assign({},s.inObj,{o:io||s.inObj.o});if(io&&io._vimg)p._vimg=k;}return p;});
  const items=G.items.map(it=>{const p=Object.create(it),[a,b]=this.tile(it.x,it.y,k);p.x=a;p.y=b;return p;});
  const cars=G.cars.map(c=>{const p=Object.create(c),q=this.pt(c.x,c.y+10,k);p._rc=c;p.x=q.x;p.y=q.y-10;if(k===2)p.dir=-c.dir;if(k&1){p._vr=k;p.dir=0;}return p;});
  const tp=a=>a.map(e=>{const q=this.pt(e.x,e.y,k);return Object.assign(Object.create(e),{x:q.x,y:q.y});});
  const parts=tp(this.save.parts),texts=tp(this.save.texts),flies=tp(AMB.flies),bugs=tp(AMB.bugs);
  const mk=R.marker?(()=>{const[a,b]=this.tile(R.marker.x,R.marker.y,k);return Object.assign({},R.marker,{x:a,y:b});})():null;
  this.swapGeo(dm);this.inside=true;
  Object.assign(W,{floor:fl,wt,wp,tall:new Uint8Array(N),cut:new Uint8Array(N),open:new Uint8Array(N),block:new Uint8Array(N),objAt,decor:new Array(N).fill(null),room,rooms});
  G.objects=objs;G.people=people;G.items=items;G.cars=cars;AMB.flies=flies;AMB.bugs=bugs;R.marker=mk;PARTS.length=0;PARTS.push(...parts);TEXTS.length=0;TEXTS.push(...texts);
  computeTall();
  // the turned ground is drawn once and kept until the real one changes
  const gk=this.gen+'|'+k+'|'+(R.walls||'cut'),gc=this.grounds[k];if(gc&&gc.key===gk){W.ground=gc.ground;W.ground2=gc.ground2;W.groundDirty=false;}else{W.groundDirty=true;W.ground=null;W.ground2=null;}
  this._gk=gk;return true;},
 leave(){if(!this.inside)return;const k=this.k;if(!W.groundDirty&&W.ground)this.grounds[k]={key:this._gk,ground:W.ground,ground2:W.ground2};
  this.swapGeo(this.real);for(const f in this.save.W)W[f]=this.save.W[f];Object.assign(G,this.save.G);AMB.flies=this.save.amb.flies;AMB.bugs=this.save.amb.bugs;R.marker=this.save.marker;
  PARTS.length=0;PARTS.push(...this.save.parts);TEXTS.length=0;TEXTS.push(...this.save.texts);this.save=null;this.inside=false;},
 swapGeo(d){MW=d.MW;MH=d.MH;LOTH=d.LOTH;SIDEY=d.SIDEY;UP=d.UP;MHA=d.MHA;N_TILES=d.N_TILES;N_ALL=d.N_ALL;LVD=d.LVD;},
 // run a lookup (what is under this point?) in the turned copy and hand back real things
 hit(fn,wx,wy,...a){const q=this.pt(wx,wy);this.enter();let r;try{r=fn(q.x,q.y,...a);}finally{this.leave();}
  if(Array.isArray(r))return this.untile(r[0],r[1]);return r&&r._real?r._real:r;},
 // a sprite for things drawn as a turned picture
 _rs:new Map(),spr(o){if(!o._vimg)return objSprites(o);const k=o._vimg,o0=Object.create(o);o0.def=CATALOG[o.type];o0.rot=0;o0.x=o._real.x;o0.y=o._real.y;
  const sp=objSprites(o0);if(!sp)return null;let c=this._rs.get(sp);if(c&&c.k===k)return c.r;
  const d=CATALOG[o.type],cx=-sp.base.ox+d.w*T/2,cy=-sp.base.oy+d.h*T/2,turn=s=>{if(!s)return null;const odd=k&1,w=odd?s.c.height:s.c.width,h=odd?s.c.width:s.c.height,[c2,g]=mkc(w,h);
   g.translate(w/2,h/2);g.rotate(k*Math.PI/2);g.drawImage(s.c,-s.c.width/2,-s.c.height/2);
   // where the footprint's centre lands in the turned picture
   const dx=cx-s.c.width/2,dy=cy-s.c.height/2,[rx,ry]=k===1?[-dy,dx]:k===2?[-dx,-dy]:[dy,-dx];const fw=(odd?d.h:d.w)*T,fh=(odd?d.w:d.h)*T;
   return{c:c2,ox:fw/2-(w/2+rx),oy:fh/2-(h/2+ry)};};
  const r={base:turn(sp.base),top:turn(sp.top)};if(this._rs.size>200)this._rs.clear();this._rs.set(sp,{k,r});return r;},
 // ---- turning ----
 set(k,quiet){k=((k%4)+4)%4;if(k===this.k)return;const c=this.unpt(R.camX,R.camY);if(this.inside)this.leave();this.k=k;G.settings.view=k;
  const q=this.pt(c.x,c.y);R.camX=q.x;R.camY=q.y;clampCam();if(BB.drag)BB.cancelDrag();
  const b=document.getElementById('turn');if(b)b.classList.toggle('on',!!k);UI.dirty=true;if(!quiet)toast(VIEW_NAME[k],'home');},
 turn(d){this.set(this.k+d);sfx('click');}};
// a picture turned to match the view, centred where its real centre lands
function drawTurned(b,img,cx,cy,k){const q=VW.pt(cx,cy);b.save();b.translate(Math.round(q.x),Math.round(q.y));b.rotate(k*Math.PI/2);b.drawImage(img,-img.width/2|0,-img.height/2|0);b.restore();}
function drawCarTurned(b,c){const rc=c._rc,spr=carSprite(rc.col,rc.dir);drawTurned(b,spr,rc.x-19+spr.width/2,rc.y+spr.height/2,c._vr);}
function drawLyingTurned(b,s,spr){const rs=s._real;drawTurned(b,spr,Math.round(rs.x)-9+spr.width/2,Math.round(rs.y)-16+spr.height/2,s._vimg);}
const VIEW_NAME=['Looking from the street','Looking from the left side','Looking from the back','Looking from the right side'];
