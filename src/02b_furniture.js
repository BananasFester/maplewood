// ================= FURNITURE ART for the items added in 01b_shop.js =================
// Same rules as OA in 02_art.js: draw facing down from the tile's top-left corner, upward into negative y (ext says how
// far). Turned views come from autoTurn unless an entry draws its own; seats draw their back view in base/top (o.rot).
const GOLD='#c9a227',GOLDL='#e6c45a',GOLDD='#9a7a1a',MARB='#f2efea',MARBD='#d9d4cc',DKW='#5a3a24',DKWL='#7a5238',DKWD='#3e2818';
const fabOf=o=>(o.def.cols?o.def.cols[o.variant||0]:'#c95b7d');

// ---- seating ----
OA.sofa_futon=OA.chair_wing=OA.sofa_sectional=OA.sofa;
OA.chaise={ext:9,base(o){OA.sofa.base(o);const W2=o.def.w*16;if(!o.rot){F(GOLD,2,12,2,2);F(GOLD,W2-4,12,2,2);F(GOLDL,0,-8,W2,1);}},top(o){OA.sofa.top(o);},side(o){OA.sofa.side(o);F(GOLDL,9,-8,7,1);return true;},sideTop(o){return OA.sofa.sideTop(o);}};
OA.stool={ext:4,same:1,base(){F(WOODD,4,4,2,10);F(WOODD,10,4,2,10);F(WOODDD,5,9,6,1);F(WOOD,3,-1,10,5);F(WOODL,3,-1,10,1);F(WOODD,3,3,10,1);}};
OA.beanbag={ext:2,same:1,base(o){const c=fabOf(o),L=shade(c,.2),D=shade(c,-.22);F(D,2,4,12,10);F(c,1,1,14,11);F(c,3,-1,10,3);F(L,4,0,6,2);F(L,2,3,3,4);F(D,10,6,4,6);F(shade(c,-.1),5,8,6,3);}};
OA.chair_dining_lux={ext:12,
 base(o){const c=fabOf(o),L=shade(c,.2);OA.chair_dining.base(o);if(!o.rot){F(c,4,-10,8,9);F(L,4,-10,8,1);F(c,3,0,10,3);F(L,3,0,10,1);}else F(c,3,-3,10,3);},
 top(o){if(!o.rot)return;const c=fabOf(o);OA.chair_dining.top(o);F(c,3,3,10,6);F(shade(c,.2),3,3,10,1);},
 side(o){const c=fabOf(o);OA.chair_dining.side(o);F(c,2,0,9,3);F(shade(c,.2),2,0,9,1);F(c,11,-9,2,8);return true;}};

// ---- tables and desks ----
OA.table_coffee={ext:0,base(o){const W2=o.def.w*16;F(WOOD,0,3,W2,6);F(WOODL,0,3,W2,1);F(shade(WOOD,.08),2,5,W2-4,1);F(WOODD,0,9,W2,2);F(WOODDD,2,11,2,3);F(WOODDD,W2-4,11,2,3);
 F('#f2efe6',5,4,5,3);F('#e2453c',6,4,3,1);F('#4f7fd6',W2-9,4,4,2);}};
OA.table_bistro={ext:2,base(){F('#3b3f47',7,4,2,9);F('#3b3f47',4,12,8,2);F('#f2efea',1,-2,14,7);F('#ffffff',2,-2,12,1);F('#d9d4cc',1,4,14,1);F('#7fc4ef',7,-4,2,3);F('#e27aa6',7,-6,2,2);}};
OA.table_glass={ext:2,base(o){const W2=o.def.w*16;F('rgba(190,225,240,.75)',0,-2,W2,9);F('rgba(255,255,255,.85)',0,-2,W2,1);F('rgba(150,190,210,.9)',0,6,W2,1);F('#9aa6b2',3,7,2,7);F('#9aa6b2',W2-5,7,2,7);F('#b8c2cc',3,7,1,7);F('rgba(255,255,255,.6)',4,0,6,1);}};
OA.table_marble={ext:3,base(o){const W2=o.def.w*16;F(MARB,0,-3,W2,10);F('#ffffff',0,-3,W2,1);for(let i=0;i<W2;i+=5)F(MARBD,i+2,(i*7)%6-1,3,1);F(MARBD,0,6,W2,2);F(GOLD,0,7,W2,1);
 for(const x of[2,W2/2-2,W2-6]){F('#cfc8bc',x,8,4,6);F('#b5ad9f',x+3,8,1,6);F(GOLD,x,13,4,1);}F(GOLD,W2/2-1,-5,2,2);F('#e27aa6',W2/2-2,-7,4,2);}};
OA.desk={ext:6,base(){F(WOOD,0,-2,16,5);F(WOODL,0,-2,16,1);F(WOODD,0,3,16,2);F(WOODD,1,5,2,9);F(WOODD,13,5,2,9);F(WOOD,8,5,5,7);F(WOODL,8,5,5,1);F('#e9d9a8',10,8,1,1);
 F('#f7f4ee',3,-4,5,3);F('#3a3d44',4,-3,3,1);F(GOLD,11,-6,1,4);F('#2b2e35',10,-3,3,1);}};
OA.desk_exec={ext:7,base(o){const W2=o.def.w*16;F(DKW,0,-3,W2,6);F(DKWL,0,-3,W2,1);F(DKWD,0,3,W2,11);F(DKW,2,4,W2-4,9);F(DKWL,2,4,W2-4,1);F(GOLD,W2/2-4,8,2,1);F(GOLD,W2/2+2,8,2,1);F(DKWD,W2/2,4,1,9);
 F('#2f5a3a',4,-3,10,4);F('#3c7048',4,-3,10,1);F('#f7f4ee',6,-2,5,2);F(GOLD,W2-9,-7,1,4);F('#f7f4ee',W2-11,-8,5,2);F('#3b3f47',W2-6,-5,4,2);}};

// ---- storage ----
OA.toy_box={ext:3,base(){F('#e2a53a',1,-2,14,15);F('#f2c14e',1,-2,14,2);F('#c98a24',1,12,14,1);F('#e2453c',3,3,4,4);F('#4f7fd6',9,4,4,4);F('#6fa35a',6,8,3,3);F('#c98a24',1,1,14,1);F('#8e5ba8',6,-4,4,2);}};
OA.shelf_cube={ext:12,base(){F('#f2efe6',1,-11,14,25);F('#ffffff',1,-11,14,1);F('#d9d4cc',1,13,14,1);F('#d9d4cc',8,-10,1,23);F('#d9d4cc',2,1,12,1);
 F('#5a6a7a',2,-10,6,10);F('#c9b48d',9,-10,5,10);F('#4f9e45',10,-13,3,4);F('#c8693c',10,-10,3,3);F('#e2453c',3,3,2,8);F('#4f7fd6',5,4,2,7);F('#e2a53a',9,2,5,10);F('#f2efe6',10,4,3,3);}};
OA.dresser={ext:7,base(){F(WOODL,1,-6,14,20);F(shade(WOODL,.14),1,-6,14,1);F(WOOD,1,13,14,1);for(const y of[-3,3,9]){F(WOOD,2,y,12,1);F('#5a3a20',7,y-2,2,1);}F(WOODD,2,14,2,1);F(WOODD,12,14,2,1);
 F('#f7f4ee',3,-9,3,3);F('#c9a227',11,-9,2,3);}};
OA.wardrobe={ext:21,base(){F(WOOD,1,-20,14,34);F(WOODL,1,-20,14,2);F(WOODD,1,13,14,1);F(WOODD,8,-17,1,29);F(shade(WOOD,.08),2,-17,5,29);F(shade(WOOD,.08),9,-17,5,29);F(GOLD,6,-3,1,3);F(GOLD,10,-3,1,3);F(WOODDD,1,-20,1,34);F(WOODDD,14,-20,1,34);}};
OA.curio={ext:22,base(){F(DKW,1,-21,14,35);F(DKWL,1,-21,14,1);F(DKWD,1,13,14,1);F('rgba(200,230,245,.85)',3,-19,10,24);for(const y of[-12,-4])F(DKWL,3,y,10,1);
 F('#ffffff',4,-17,3,4);F('#7fc4ef',4,-15,3,1);F('#e27aa6',9,-16,2,3);F(GOLD,5,-8,2,3);F('#ffffff',9,-8,3,3);F('#4f7fd6',10,-7,1,1);F('#f2c14e',4,-1,4,4);F('#ffffff',9,-1,3,4);F(DKWD,3,6,10,6);F(GOLD,7,8,2,1);F('rgba(255,255,255,.6)',12,-18,1,8);}};
OA.armoire={ext:22,base(o){const W2=o.def.w*16;F(DKW,1,-19,W2-2,33);F(DKWL,1,-19,W2-2,2);F(DKWD,0,-22,W2,3);F(DKWL,0,-22,W2,1);F(DKWD,1,13,W2-2,1);
 F(DKWL,3,-15,W2/2-4,22);F(DKWL,W2/2+1,-15,W2/2-4,22);F(DKW,4,-14,W2/2-6,20);F(DKW,W2/2+2,-14,W2/2-6,20);F(GOLD,W2/2-2,-4,1,3);F(GOLD,W2/2+1,-4,1,3);F(DKWD,1,8,W2-2,1);F(GOLD,W2/2-1,10,2,1);}};

// ---- beds ----
OA.bed_cot={ext:3,base(o){F('#8a97a3',0,2,16,2);F('#8a97a3',0,27,16,2);F('#6d7882',1,29,2,2);F('#6d7882',13,29,2,2);F('#e7e2d8',1,3,14,25);F('#ffffff',3,4,10,4);F('#e6e2da',3,7,10,1);},
 top(o){const c=fabOf(o);F(c,1,11,14,16);F(shade(c,.22),1,11,14,2);F(shade(c,-.18),13,13,2,14);}};
OA.bed_canopy={ext:30,base(o){OA.bed.base(o);const W2=o.def.w*16;F(GOLDD,0,-28,2,32);F(GOLDD,W2-2,-28,2,32);F(GOLD,0,-28,1,32);F(GOLD,W2-2,-28,1,32);
 const c=fabOf(o);F(shade(c,-.1),2,-26,W2-4,20);F(c,2,-26,W2-4,2);for(let x=5;x<W2-4;x+=6)F(shade(c,-.22),x,-24,1,18);},
 top(o){OA.bed.top(o);const W2=o.def.w*16,c=fabOf(o);F(GOLDD,0,-30,2,60);F(GOLDD,W2-2,-30,2,60);F(GOLDL,0,-30,1,60);F(GOLDL,W2-2,-30,1,60);
 F(c,0,-30,W2,4);F(shade(c,.2),0,-30,W2,1);for(let x=0;x<W2;x+=4)F(shade(c,-.15),x+1,-26,2,2);F(c,2,-26,3,14);F(c,W2-5,-26,3,14);F(shade(c,-.2),4,-26,1,14);F(shade(c,-.2),W2-5,-26,1,14);F(GOLDL,W2/2-1,-31,2,2);}};

// ---- kitchen ----
OA.stove_hot={ext:4,base(){F('#efe3c8',1,-3,14,18);F('#e2d3b2',13,-1,2,16);F('#3a3d44',1,-3,14,5);for(const x of[3,9]){F('#5b606b',x,-2,4,2);F('#7a8290',x+1,-2,2,1);}F('#e2d3b2',1,-4,14,2);
 F('#d9c9a6',3,4,10,8);F('#4a4448',5,6,6,4);F('#9aa6b2',4,3,8,1);F('#555555',2,14,2,1);F('#555555',12,14,2,1);}};
OA.fridge_mini={ext:3,base(){F('#eef2f5',2,-2,12,16);F('#ffffff',2,-2,12,2);F('#cdd6de',12,0,2,14);F('#8c97a3',3,13,10,1);F('#9aa6b2',4,2,1,5);F('#f4d35e',8,3,2,2);F('#3a3d44',3,-6,10,4);F('#5a6a7a',4,-5,6,2);F('#6cbf4a',11,-5,1,1);}};
OA.counter_marble={ext:9,base(o){F(MARB,0,-4,16,7);F('#ffffff',0,-4,16,1);F(MARBD,3,-2,4,1);F(MARBD,9,0,5,1);F('#c9c3b6',0,3,16,1);
 F('#f4f1ec',0,4,16,10);F('#dcd6cc',0,4,16,1);F('#dcd6cc',8,5,1,8);F(GOLD,6,8,1,1);F(GOLD,10,8,1,1);F('#3a3d44',1,14,14,1);}};
OA.espresso={ext:12,base(o){OA.counter_marble.base(o);F('#9aa6b2',3,-12,10,9);F('#c9d1d8',3,-12,10,2);F('#2b2e35',5,-9,6,3);F(GOLD,4,-13,8,1);F('#3a3d44',6,-5,4,1);F('#ffffff',5,-4,2,2);F('#ffffff',9,-4,2,2);F('#5a3a22',5,-4,2,1);F('#ff4d4d',11,-11,1,1);F('#46e0ff',4,-11,1,1);}};

// ---- bathroom ----
OA.vanity_double={ext:13,base(o){const W2=o.def.w*16;F(GOLD,2,-13,W2-4,9);F('#a9d3e6',3,-12,W2-6,7);F('#d6ecf5',4,-11,3,3);F('#d6ecf5',W2/2+2,-11,3,3);
 F(DKW,1,-2,W2-2,16);F(MARB,0,-4,W2,4);F('#ffffff',0,-4,W2,1);F('#cfe3ee',4,-3,8,2);F('#cfe3ee',W2-12,-3,8,2);F(GOLD,7,-6,2,2);F(GOLD,W2-9,-6,2,2);
 F(DKWL,3,2,W2/2-5,9);F(DKWL,W2/2+2,2,W2/2-5,9);F(GOLD,W2/2-3,6,1,1);F(GOLD,W2/2+2,6,1,1);}};
OA.shower_spa={ext:18,same:1,base(){F('#6d6a66',0,-18,16,22);for(let y=-18;y<4;y+=5)F('#5d5a56',0,y,16,1);for(let x=0;x<16;x+=6)F('#7d7a75',x,-18,1,22);
 F('#8a8680',0,4,16,10);F('#5d5a56',0,13,16,1);F(GOLD,7,9,2,1);F(GOLD,4,-18,8,2);F(GOLDL,5,-17,6,1);for(const x of[5,7,9])F('#bfe0f2',x,-15,1,2);F('#4f9e45',12,-4,3,4);},
 top(){F('rgba(190,225,240,0.38)',1,-9,14,22);F(GOLD,0,-10,16,1);F(GOLD,0,-10,1,24);F(GOLD,15,-10,1,24);F(GOLD,0,13,16,1);F('rgba(255,255,255,0.7)',3,-7,1,6);F('rgba(255,255,255,0.5)',11,2,1,4);}};
OA.tub_marble={ext:8,base(){F(MARB,0,-5,32,17);F('#ffffff',0,-5,32,2);F('#bfe0f2',3,-2,26,8);F('#d6ecf5',5,-1,8,1);F(GOLD,14,-8,4,3);F(GOLDL,14,-8,4,1);},
 top(){F(MARB,0,5,32,8);F('#ffffff',0,5,32,1);F(MARBD,0,11,32,2);F(GOLD,0,12,32,1);for(let x=4;x<30;x+=7)F(MARBD,x,7,3,1);}};

// ---- electronics ----
OA.radio={ext:6,base(){F(WOOD,2,-1,12,14);F(WOODL,2,-1,12,1);F(WOODD,2,12,12,1);F('#e9d9a8',3,1,10,6);for(let x=4;x<12;x+=2)F('#c9b48d',x,1,1,6);F('#3a3d44',4,8,3,3);F('#3a3d44',9,8,3,3);F(GOLD,5,9,1,1);F(GOLD,10,9,1,1);F(WOODD,4,-5,1,4);F('#2b2e35',3,-6,3,1);}};
OA.tv_flat={ext:14,base(){F(WOOD,0,6,16,8);F(WOODL,0,6,16,1);F(WOODD,0,13,16,1);F('#2b2e35',7,3,2,3);F('#1b1d22',0,-13,16,16);F('#2c2f36',0,-13,16,1);F('#141a26',1,-12,14,13);F('#2a3550',2,-11,5,2);F('#3a3f49',6,4,4,1);}};
OA.jukebox={ext:16,base(){F('#7a2e3a',2,-14,12,28);F('#e2453c',2,-16,12,4);F('#ff8a7a',3,-16,10,1);F('#ffd34d',3,-12,10,7);F('#ff5fa8',4,-11,8,5);F('#46e0ff',5,-10,6,3);
 F('#2b2e35',3,-3,10,6);for(let x=4;x<12;x+=2)F('#c9a227',x,-2,1,4);F('#ffd34d',2,4,12,1);F('#46e0ff',2,8,12,1);F('#5a1f28',3,10,10,3);F('#7a2e3a',2,13,12,1);}};
OA.theater={ext:16,base(o){const W2=o.def.w*16;F(DKW,0,4,W2,10);F(DKWL,0,4,W2,1);F(DKWD,0,13,W2,1);F('#1b1d22',8,-15,W2-16,18);F('#2c2f36',8,-15,W2-16,1);F('#0f1520',9,-14,W2-18,15);F('#25304a',10,-13,8,3);
 for(const x of[1,W2-7]){F('#2b2e35',x,-14,6,26);F('#3a3d44',x,-14,6,1);F('#4a4f57',x+1,-11,4,4);F('#4a4f57',x+1,-4,4,4);F('#4a4f57',x+1,3,4,4);F('#2b2e35',x+2,-10,2,2);F('#2b2e35',x+2,-3,2,2);}
 F('#46e0ff',W2/2-1,7,2,1);F(DKWD,W2/2-10,6,1,7);F(DKWD,W2/2+9,6,1,7);}};

// ---- hobbies ----
OA.piano={ext:14,base(){F('#2b2228',0,-13,16,27);F('#3d3138',0,-13,16,2);F('#1d171b',0,12,16,2);F('#3d3138',1,-9,14,6);F(GOLD,6,-8,4,1);
 F('#f7f4ee',1,-2,14,3);for(let x=2;x<15;x+=2)F('#2b2228',x,-2,1,2);F('#1d171b',1,1,14,1);F('#3d3138',2,2,1,10);F('#3d3138',13,2,1,10);F(GOLD,6,11,4,1);}};
OA.piano_grand={ext:12,base(){const b='#1f1a1e',l='#3a3238',m='#2c252a',k='#f7f4ee';
 // the curved body seen from the keyboard end: wide at the keys, narrowing toward the tail
 for(let y=-10;y<=17;y++){const t=(17-y)/27,R=Math.round(31-Math.pow(t,1.6)*13);F(b,1,y,R-1,1);F(l,R-1,y,1,1);}
 F(l,1,-10,18,1);F(l,1,-10,1,28);for(let y=-7;y<=14;y++){const t=(17-y)/27,R=Math.round(29-Math.pow(t,1.6)*13);F(m,4,y,R-5,1);}
 F(GOLDD,6,-5,12,17);F(GOLD,7,-4,10,1);for(let x=8;x<17;x+=2)F(GOLDL,x,-3,1,14);F(GOLD,18,0,6,1);F(GOLD,18,6,8,1);
 F(b,1,-14,3,6);F(l,1,-14,3,1);F(b,2,-20,1,7);
 F(b,1,17,30,3);F(k,2,19,28,4);for(let x=3;x<30;x+=2)F(b,x,19,1,3);F(b,1,23,30,2);F(l,1,23,30,1);
 F(b,3,25,2,6);F(b,27,25,2,6);F(GOLD,3,30,2,1);F(GOLD,27,30,2,1);F(b,13,27,6,2);F(GOLD,14,29,1,1);F(GOLD,17,29,1,1);}};
OA.easel_pro={ext:23,base(o){F(DKW,1,-6,2,20);F(DKW,13,-6,2,20);F(DKWD,7,-4,2,16);F(DKW,7,-22,2,3);F('#f7f4ee',0,-20,16,15);F('#e6e2da',0,-6,16,1);F(DKW,0,-5,16,2);F('#e2453c',2,-5,1,1);F('#4f86d6',5,-5,1,1);F('#f6d04a',8,-5,1,1);F('#6fa35a',11,-5,1,1);F(GOLD,7,-21,2,1);}};
OA.easel_gold={ext:23,base(o){F(GOLD,1,-6,2,20);F(GOLD,13,-6,2,20);F(GOLDD,7,-4,2,16);F(GOLD,7,-22,2,3);F('#f7f4ee',0,-20,16,15);F('#e6e2da',0,-6,16,1);F(GOLD,0,-5,16,2);F(GOLDL,0,-5,16,1);F('#e2453c',2,-5,1,1);F('#4f86d6',5,-5,1,1);F('#f6d04a',8,-5,1,1);}};
OA.bookshelf_lib={ext:22,base(o){const W2=o.def.w*16;F(DKW,0,-21,W2,35);F(DKWL,0,-21,W2,2);F(DKWD,2,-18,W2-4,30);for(const y of[-11,-3,5])F(DKW,2,y,W2-4,2);F(DKWD,0,13,W2,1);F(DKW,W2/2-1,-18,2,30);
 const bc=bookColors(hash(o.x,o.y,9)*1e9|0);for(const y0 of[-18,-9,-1,7]){for(const x0 of[2,W2/2+1]){let x=x0;while(x<x0+W2/2-3){const bw=1+(hash(x,y0,o.x)*2|0),bh=4+(hash(y0,x,o.y)*3|0);if(x+bw>x0+W2/2-3)break;F(bc(),x,y0+6-bh+(y0===7?-1:0),bw,Math.min(bh,y0===7?5:6));x+=bw;}}}
 F(GOLD,W2-6,-20,1,33);F(GOLD,W2-9,-20,1,33);for(let y=-17;y<12;y+=4)F(GOLD,W2-9,y,4,1);}};
OA.gym={ext:16,base(){const m='#3a3d44',l='#5b606b';F(m,1,-15,2,29);F(m,13,-15,2,29);F(l,1,-15,14,2);F('#2b2e35',4,-12,8,10);for(let y=-11;y<-2;y+=2)F(l,5,y,6,1);F('#9aa6b2',7,-13,2,15);
 F('#c95b7d',3,2,10,4);F(shade('#c95b7d',.2),3,2,10,1);F(m,4,6,2,7);F(m,10,6,2,7);F(m,1,12,14,2);F('#e2453c',13,-15,2,2);}};
OA.telescope_obs={ext:18,base(){F('#5b606b',6,2,4,11);F('#3b3f47',3,12,10,2);F('#e9eef2',2,-6,10,6);F('#e9eef2',8,-12,7,7);F('#ffffff',3,-6,8,1);F('#ffffff',9,-12,5,1);F('#9aa6b2',12,-15,4,4);F('#2b2e35',13,-14,2,2);F(GOLD,6,-1,4,2);F('#9aa6b2',1,-4,2,3);}};

// ---- lighting ----
OA.pendant={ext:32,noOut:1,base(o){const on=o._on;F('#3b3f47',7,-31,2,14);F('#2b2e35',3,-18,10,5);F('#3b3f47',3,-18,10,1);F(on?'#fff1bf':'#d9c9a0',5,-13,6,2);if(on)F('rgba(255,236,180,.25)',2,-11,12,6);}};
OA.chandelier={ext:34,noOut:1,base(o){const on=o._on,cr=on?'#fff6d6':'#e8eef4',cd=on?'#ffe9a8':'#c9d6e0';F(GOLDD,7,-33,2,8);F(GOLD,2,-25,12,2);F(GOLDL,2,-25,12,1);F(GOLD,4,-23,8,2);F(GOLD,6,-21,4,3);
 for(const x of[1,4,8,11,14]){F(cr,x,-27,1,2);F(on?'#ffd34d':'#e8d6ad',x,-29,1,2);}for(const x of[2,5,10,13]){F(cd,x,-23,1,3);F(cr,x,-20,1,1);}for(const x of[6,9]){F(cd,x,-18,1,3);F(cr,x,-15,1,1);}F(cr,7,-16,2,3);}};
OA.lamp_tiffany={ext:13,base(o){const on=o._on;F(DKW,2,0,12,13);F(DKWL,2,0,12,1);F(DKWD,2,12,12,1);F(GOLDD,7,-5,2,5);F(GOLD,5,-1,6,1);
 const g=on?['#ff8a5c','#ffd34d','#7fd18a','#5fb2ff']:['#a8543a','#b8962a','#4f8a5a','#3f6a9a'];F('#3a2a22',2,-12,12,7);for(let i=0;i<6;i++)F(g[i%4],3+i*2,-11+(i%2),2,4);F(g[1],5,-13,6,1);F('#3a2a22',2,-6,12,1);}};
OA.candelabra={ext:17,base(o){const on=o._on,sv='#c9d1d8',sd='#9aa6b2';F(DKW,2,4,12,10);F(DKWL,2,4,12,1);F(DKWD,3,6,1,8);F(DKWD,12,6,1,8);F(sd,5,1,6,3);F(sv,6,-4,4,6);F(sv,7,-9,2,6);
 F(sv,2,-7,12,2);F('#e4e9ed',2,-7,12,1);for(const x of[2,7,12]){F(sd,x-1,-9,4,2);F('#fff7e6',x,-15,2,6);F('#efe3c8',x+1,-15,1,6);if(on){F('#ffd34d',x,-17,2,2);F('#ff8a3d',x,-16,2,1);}else F('#3a3d44',x,-16,1,1);}}};
OA.fireplace={ext:20,base(o){const st='#9a958c',sd='#7a756d',sl='#b7b2a8';F(sd,0,-18,32,32);for(let y=-18;y<14;y+=5)for(let x=(y/5|0)%2?0:4;x<32;x+=8){F(st,x,y,7,4);F(sl,x,y,7,1);}
 F(DKW,0,-6,32,4);F(DKWL,0,-6,32,1);F('#1a1214',7,0,18,13);F('#2d2a2c',6,-1,20,1);F('#3d2a1a',9,10,14,2);F('#5a3a20',10,9,12,1);F(sd,4,13,24,1);F(GOLD,6,-9,3,3);F('#f7f4ee',22,-10,3,4);F('#c9a227',13,-9,6,3);}};
CATALOG.woodstove.fire=1;

// ---- decor ----
OA.plant_cactus={ext:6,base(){F('#c8693c',3,6,10,7);F('#d98252',2,5,12,2);F('#4f9e45',4,-2,3,8);F('#4f9e45',9,-5,3,11);F('#3f8a35',7,1,2,5);F('#6cbf4a',9,-5,1,9);F('#6cbf4a',4,-2,1,6);F('#e27aa6',10,-6,1,1);F('#ffd34d',5,-3,1,1);}};
OA.vase={ext:8,base(){F(WOODD,4,6,8,8);F(WOOD,3,5,10,2);F('#4f7fd6',6,-1,4,7);F('#6f9de6',6,-1,1,6);F('#3f6ab8',5,1,6,3);F('#3f8a35',7,-5,1,4);F('#3f8a35',9,-4,1,3);F('#e2453c',6,-7,2,2);F('#f6d04a',9,-6,2,2);F('#e27aa6',7,-4,2,1);}};
OA.plant_palm={ext:22,base(){F('#efe6d8',4,6,8,8);F('#ffffff',4,6,8,1);F('#d6cbb8',10,7,2,7);F('#8a6a3a',7,-8,2,14);for(let y=-8;y<5;y+=3)F('#6b4f2a',7,y,2,1);
 const g=['#3f8a35','#4f9e45','#6cbf4a'];[[-1,-18,9,2],[8,-19,9,2],[0,-14,7,2],[9,-14,8,2],[3,-21,4,3],[9,-22,4,3],[-1,-10,5,2],[11,-10,5,2]].forEach(([x,y,w,h],i)=>{F(g[i%3],x,y,w,h);F(g[(i+1)%3],x+1,y,w-2,1);});}};
OA.globe={ext:12,base(){F(WOODD,6,6,4,7);F(WOOD,3,12,10,2);F(GOLD,2,-11,2,17);F(GOLD,2,-11,7,1);F('#4f86d6',4,-10,10,10);F('#3f6ab8',4,-4,10,4);F('#6fa35a',6,-8,3,3);F('#6fa35a',10,-6,3,4);F('#c9b48d',8,-3,2,2);F('#8fb8ee',5,-9,2,2);}};
OA.bonsai={ext:12,base(){F(DKW,2,4,12,10);F(DKWL,2,4,12,1);F(DKWD,3,6,1,8);F(DKWD,12,6,1,8);F('#3a5a6a',4,0,8,4);F('#4a7080',4,0,8,1);F('#6b4423',7,-5,2,5);F('#6b4423',9,-7,3,2);F('#6b4423',4,-6,3,1);
 F('#3f8a35',1,-11,6,4);F('#4f9e45',2,-12,4,2);F('#3f8a35',9,-12,6,5);F('#4f9e45',10,-13,4,2);F('#3f8a35',5,-9,4,3);}};
OA.sculpture_mod={ext:20,base(){F('#2b2e35',3,6,10,8);F('#3a3d44',3,6,10,1);F('#e2453c',6,-6,4,12);F('#ff6b5a',6,-6,1,12);F('#4f7fd6',3,-14,6,6);F('#6f9de6',3,-14,6,1);F('#f6d04a',9,-19,4,9);F('#ffe78a',9,-19,1,9);}};
OA.sculpture={ext:24,base(){F(MARBD,3,6,10,8);F(MARB,2,5,12,2);F(GOLD,2,7,12,1);F(MARB,5,-12,6,17);F('#ffffff',5,-12,2,17);F(MARBD,10,-10,1,15);F(MARB,6,-20,4,8);F('#ffffff',6,-20,2,3);F(MARBD,9,-19,1,6);
 F(MARB,3,-11,3,6);F(MARB,10,-13,3,4);F(MARBD,7,-2,2,7);F(MARB,6,-22,4,2);}};
OA.tank_reef={ext:13,base(o){const W2=o.def.w*16;F(DKW,0,2,W2,12);F(DKWL,0,2,W2,1);F(DKWD,0,13,W2,1);F('#e8f6fb',1,-12,W2-2,14);F('#2f7fbf',2,-9,W2-4,10);F('#256aa6',2,-2,W2-4,1);F('#f2e2b0',2,-1,W2-4,2);F('#cfeaf5',2,-11,W2-4,2);
 const cor=['#ff7f6a','#ff5fa8','#ffd34d','#b07cff'];for(let i=0;i<6;i++){const x=4+i*(W2-8)/6|0;F(cor[i%4],x,-5+(i%2),2,4);F(cor[(i+1)%4],x+2,-3,1,2);}F('#ff8a3d',10,-7,3,2);F('#ffffff',11,-7,1,2);F('#ffd34d',W2-14,-6,3,2);F('#46e0ff',W2/2,-8,2,1);}};

// ---- outdoor ----
OA.hedge={ext:4,base(){const s=G.season,c=[['#5fae48','#7fc85f'],['#3f8a35','#4f9e45'],['#5a7a35','#7a8a3a'],['#4a6040','#ffffff']][s];F(shade(c[0],-.2),0,1,16,13);F(c[0],0,-3,16,15);F(c[1],1,-3,14,3);for(let i=0;i<10;i++)F(c[1],(i*5)%15,(i*7)%12-2,2,1);}};
OA.birdbath={ext:6,base(){const st='#b7b2a8',sd='#8f8a80';F(sd,6,2,4,11);F(st,6,2,2,11);F(sd,3,12,10,2);F(st,1,-3,14,5);F('#d6d1c6',1,-3,14,1);F('#58a3df',3,-2,10,2);F('#9fd0f2',4,-2,3,1);F('#8a6a50',10,-6,3,3);F('#e2732b',13,-5,1,1);}};
OA.topiary={ext:20,base(){F('#c8693c',4,7,8,7);F('#d98252',3,6,10,2);F('#6b4423',7,1,2,6);const g='#3f8a35',l='#5fae48';[[3,-3,10,4],[4,-9,8,4],[5,-14,6,4],[6,-19,4,4]].forEach(([x,y,w,h])=>{F(g,x,y,w,h);F(l,x+1,y,w-2,1);});}};
OA.tree_cherry={ext:44,pad:12,base(o){OA.tree.base(o);},top(o){const s=G.season,seed=hash(o.x,o.y,5);const pal=[['#ffc7dd','#f59bc0','#ffe3ee','#ffffff'],['#4f9e45','#3f8a35','#6fbd52','#f59bc0'],['#e2732b','#c9472a','#f2b33d','#a8331f'],['#8a6a50','#6e5038','#a88a70','#ffffff']][s];
 if(s===3){F('#6e5038',7,-30,2,22);F('#6e5038',2,-24,6,1);F('#6e5038',9,-27,7,1);F('#6e5038',3,-34,2,6);F('#6e5038',12,-36,2,9);F('#ffffff',2,-25,6,1);F('#ffffff',9,-28,7,1);return;}
 const blobs=[[8,-26,11],[1,-21,7],[15,-21,7],[5,-32,7],[12,-31,7]];
 blobs.forEach(([x,y,r])=>{for(let yy=-r;yy<=r;yy++){const w=Math.floor(Math.sqrt(r*r-yy*yy));F(pal[1],x-w,y+yy,w*2+1,1);}});
 blobs.forEach(([x,y,r])=>{for(let yy=-r;yy<=r-2;yy++){const w=Math.floor(Math.sqrt((r-2)*(r-2)-yy*yy));if(w>0)F(pal[0],x-w-1,y+yy-1,w*2,1);}});
 for(let i=0;i<30;i++){const x=Math.floor(hash(i,7,seed*1e6|0)*28)-6,y=Math.floor(hash(i,9,seed*1e6|0)*28)-38;F(i%3?pal[2]:pal[3],x,y,1,1);}}};
OA.play_set={ext:24,base(){const r='#e2453c',b='#4f7fd6',y='#f6d04a';F(r,0,-22,3,38);F(r,29,-22,3,38);F(r,0,-23,32,3);F(shade(r,.2),0,-23,32,1);
 F('#3a3d44',8,-20,1,22);F('#3a3d44',13,-20,1,22);F(b,6,2,10,3);F('#3a3d44',20,-20,1,18);F('#3a3d44',25,-20,1,18);F(y,18,-2,10,3);F('#6fa35a',2,24,28,4);F('#e9d9a8',4,22,6,2);}};
OA.grill_pro={ext:12,base(o){const W2=o.def.w*16;F('#9aa6b2',0,-2,W2,16);F('#c9d1d8',0,-2,W2,2);F('#7d8994',0,13,W2,1);F('#7d8994',W2/2,0,1,13);F('#b8c2cc',3,2,W2/2-6,9);F('#b8c2cc',W2/2+3,2,W2/2-6,9);F('#3a3d44',6,6,4,1);F('#3a3d44',W2-10,6,4,1);
 F('#3a3d44',2,-10,W2/2+4,8);F('#5b606b',3,-11,W2/2+2,2);F('#9aa6b2',4,-12,W2/2,1);F('#c9d1d8',W2/2+8,-4,6,2);F('#e2453c',W2-6,-6,2,2);}};
OA.fountain_garden=OA.fountain;
OA.hot_tub={ext:4,base(){const cw='#8a5a36',cl='#a8743f',cd='#6b4423';F(cd,0,-3,32,35);F(cw,0,-3,32,3);F(cl,0,-3,32,1);F('#2f8fc0',3,1,26,26);F('#58b3e0',3,1,26,2);for(let i=0;i<10;i++)F('#bfe8fa',4+(i*7)%24,4+(i*5)%20,2,1);},
 top(){const cw='#8a5a36',cl='#a8743f',cd='#6b4423';F(cw,0,24,32,8);F(cl,0,24,32,1);for(let x=2;x<32;x+=5)F(cd,x,25,1,7);F(cd,0,-3,3,30);F(cd,29,-3,3,30);F(cw,0,-3,2,28);F(cw,30,-3,2,28);F('rgba(88,179,224,.55)',3,17,26,7);F('rgba(191,232,250,.8)',5,18,6,1);F('rgba(191,232,250,.8)',18,20,7,1);}};

// ---- career rewards ----
OA.holo_desk={ext:16,base(){F('#3a3d44',0,-1,16,4);F('#5b606b',0,-1,16,1);F('#2b2e35',0,3,16,3);F('#2b2e35',1,6,2,8);F('#2b2e35',13,6,2,8);F('#46e0ff',5,-1,6,1);
 F('rgba(70,224,255,.35)',1,-15,14,13);F('rgba(150,240,255,.85)',1,-15,14,1);F('rgba(150,240,255,.85)',1,-3,14,1);F('#bff6ff',3,-12,4,1);F('#bff6ff',3,-10,7,1);F('#ff5fa8',10,-12,3,3);F('#bff6ff',3,-7,9,1);}};
OA.stove_gold={ext:6,base(){F(GOLD,1,-5,14,20);F(GOLDD,13,-3,2,18);F('#2b2e35',1,-5,14,7);for(const[x,y]of[[2,-4],[6,-4],[10,-4],[2,-1],[6,-1],[10,-1]])F('#5b606b',x,y,3,2);F(GOLDL,1,-6,14,2);F('#2b2d33',4,6,8,4);F(GOLDL,3,3,10,1);F('#1a1a1a',2,14,2,1);F('#1a1a1a',12,14,2,1);}};
OA.globe_bar={ext:12,base(){F(DKW,3,6,10,8);F(DKWL,3,6,10,1);F(GOLD,2,-11,12,2);F('#c9b48d',3,-10,10,12);F('#e9d9a8',3,-10,10,4);F('#8a6a3a',6,-8,3,3);F('#8a6a3a',9,-4,3,3);F('#6b4423',3,-4,10,1);
 F('#7a2e3a',5,-7,2,4);F('#3f8a35',8,-7,2,4);F('#c9a227',11,-6,1,3);F(GOLD,2,1,12,1);}};
OA.trophy_case={ext:22,base(){F(DKW,1,-21,14,35);F(DKWL,1,-21,14,1);F('rgba(200,230,245,.85)',3,-19,10,26);for(const y of[-11,-3])F(DKWL,3,y,10,1);
 F(GOLD,5,-17,4,4);F(GOLDL,5,-17,4,1);F(GOLD,6,-13,2,2);F('#b8c2cc',9,-16,3,3);F(GOLD,4,-9,3,4);F('#e2453c',8,-8,3,3);F(GOLD,9,-6,1,3);F(GOLD,4,-1,7,4);F(GOLDL,4,-1,7,1);F(DKWD,1,13,14,1);F(DKWD,3,8,10,4);F(GOLD,7,9,2,1);}};

// ---- wall pieces: drawn into a 14x12 box on the wall (px,py is its corner) ----
const WALL_ART={
 poster:(o,px,py)=>{F('#2f3e5c',px+3,py,8,11);F('#f6d04a',px+4,py+1,6,2);F('#e2453c',px+5,py+4,4,4);F('#ffffff',px+6,py+5,2,2);F('#e27aa6',px+4,py+9,6,1);},
 shelf_wall:(o,px,py)=>{F(WOOD,px+1,py+7,12,2);F(WOODL,px+1,py+7,12,1);F('#e2453c',px+2,py+3,2,4);F('#4f7fd6',px+4,py+4,2,3);F('#4f9e45',px+8,py+3,3,2);F('#c8693c',px+8,py+5,3,2);F('#f2efe6',px+11,py+5,1,2);},
 mirror_wall:(o,px,py)=>{F(GOLD,px+3,py,8,10);F(GOLD,px+2,py+2,10,6);F('#a9d3e6',px+4,py+1,6,8);F('#a9d3e6',px+3,py+3,8,4);F('#d6ecf5',px+5,py+2,2,3);},
 tapestry:(o,px,py)=>{F('#6b4423',px+1,py,12,1);F('#b5633c',px+2,py+1,10,10);F('#e9d9a8',px+3,py+2,8,8);F('#3e9e9a',px+5,py+4,4,4);F('#e2453c',px+6,py+5,2,2);for(let i=0;i<5;i++)F('#e9d9a8',px+3+i*2,py+11,1,1);},
 art_abstract:(o,px,py)=>{F('#f7f4ee',px+1,py,12,10);F('#2b2e35',px+1,py,12,1);F('#e2453c',px+2,py+2,5,5);F('#4f7fd6',px+6,py+4,5,5);F('#f6d04a',px+9,py+1,3,3);F('#2b2e35',px+2,py+8,9,1);},
 art_master:(o,px,py)=>{F(GOLDD,px,py-1,14,12);F(GOLD,px+1,py,12,10);F(GOLDL,px+1,py,12,1);F('#3a2a22',px+2,py+1,10,8);F('#6b4a33',px+3,py+2,8,6);F('#e9c9a0',px+6,py+3,3,3);F('#2a1f1a',px+5,py+2,5,2);F('#7a2e3a',px+5,py+6,5,2);F('#c9a227',px+4,py+7,1,1);},
 gold_record:(o,px,py)=>{F(DKW,px+1,py,12,10);F(DKWL,px+1,py,12,1);F('#f7f4ee',px+2,py+1,10,8);F(GOLD,px+4,py+2,6,6);F(GOLD,px+3,py+3,8,4);F(GOLDL,px+5,py+3,2,1);F('#2b2e35',px+6,py+4,2,2);F('#2b2e35',px+3,py+8,8,1);},
};
// curtains hang on windows: drawn by wallPieces over the window, in place of the plain pink ones
function drawCurtain(o,fy){const d=o.def,c=d.cols?d.cols[o.variant||0]:'#f2efe6',L=shade(c,.2),D=shade(c,-.22);
 if(o.type==='curtain_cafe'){F('#ffffff',3,fy+5,10,5);F('#e6e2da',3,fy+9,10,1);for(let x=4;x<13;x+=3)F('#e27aa6',x,fy+6,1,1);F('#c9b9a2',2,fy+4,12,1);return;}
 if(o.type==='curtain_silk'){F(GOLD,1,fy-2,14,2);F(c,2,fy,12,3);F(L,2,fy,12,1);for(let x=3;x<13;x+=3)F(D,x,fy+2,2,2);F(c,2,fy,3,13);F(c,11,fy,3,13);F(D,4,fy+1,1,12);F(D,11,fy+1,1,12);F(GOLD,2,fy+7,3,1);F(GOLD,11,fy+7,3,1);return;}
 const heavy=o.type==='curtain_velvet';F(heavy?GOLD:'#8a6a50',1,fy-2,14,1);F(c,2,fy-1,heavy?4:3,14);F(c,heavy?10:11,fy-1,heavy?4:3,14);F(L,2,fy-1,1,14);F(L,heavy?10:11,fy-1,1,14);F(D,heavy?5:4,fy,1,13);F(D,heavy?10:11,fy,1,13);
 if(heavy){F(GOLD,2,fy+8,4,1);F(GOLD,10,fy+8,4,1);}}
function curtainThumb(g,o){_g=g;F('#f4efe6',2,1,10,11);F('#a9d3e6',3,2,8,9);F('#f4efe6',6,2,2,9);F('#f4efe6',3,6,8,1);drawCurtain(o,1);}
// the hanging lights: drawn high above the floor, never in anyone's way

// ---- the new floor and wallpaper patterns ----
function floorPat(P,x,y,px,py){const C=P.c;
 if(P.pat==='planks'){for(let r=0;r<4;r++){const R=y*4+r,off=hash(R,1,7)*24|0;for(let i=0;i<16;i++){const wx=px+i,pid=Math.floor((wx+off)/24);_g.fillStyle=C[(hash(pid,R,2)*C.length)|0];_g.fillRect(wx,py+r*4,1,3);if((wx+off)%24===0)F(shade(C[0],-.3),wx,py+r*4,1,3);}F(shade(C[0],-.22),px,py+r*4+3,16,1);}return;}
 if(P.pat==='tile'){F(C[0],px,py,16,16);F(shade(C[0],.08),px+1,py+1,6,1);F(shade(C[0],.08),px+9,py+9,6,1);F(C[1],px,py,16,1);F(C[1],px,py+8,16,1);F(C[1],px,py,1,16);F(C[1],px+8,py,1,16);return;}
 if(P.pat==='carpet'){const c=C[0];F(c,px,py,16,16);for(let i=0;i<24;i++)F(hash(x,y,i)<.5?shade(c,.07):shade(c,-.07),px+(hash(x,y,i+9)*16|0),py+(hash(x,y,i+19)*16|0),1,1);return;}
 if(P.pat==='hex'){F(C[1],px,py,16,16);for(let r=0;r<4;r++){const off=(y*4+r)%2?2:0;for(let k=-1;k<4;k++){const tx=px+k*4+off;const x0=Math.max(px,tx),x1=Math.min(px+16,tx+3);if(x1>x0)F(C[0],x0,py+r*4,x1-x0,3);}}return;}
 if(P.pat==='herring'){for(let cy=0;cy<4;cy++)for(let cx=0;cx<4;cx++){const v=((x*4+cx)+(y*4+cy))%2,c=C[(hash(x*4+cx,y*4+cy,3)*C.length)|0],X0=px+cx*4,Y0=py+cy*4;F(c,X0,Y0,4,4);if(v){F(shade(c,-.25),X0,Y0+3,4,1);F(shade(c,.12),X0,Y0,4,1);}else{F(shade(c,-.25),X0+3,Y0,1,4);F(shade(c,.12),X0,Y0,1,4);}}return;}
 if(P.pat==='marble'){F(C[0],px,py,16,16);F(shade(C[0],.12),px,py,16,1);F(shade(C[0],.12),px,py,1,16);const s=hash(x,y,1)*16|0;for(let i=0;i<16;i++)if(hash(x,i,y)<.6)F(C[1],px+((s+i)%16),py+i,1,1);if(C[2]&&hash(x,y,4)<.5)F(C[2],px+(hash(x,y,5)*14|0),py+(hash(x,y,6)*14|0),1,1);return;}
 F(C[0],px,py,16,16);}
function wallPat(P,wx,x0,y0,w,h){
 if(P.pat==='wains'){const wy=y0+Math.round(h*.52);F(P.c2,x0,wy,w,y0+h-wy);F(shade(P.c2,.15),x0,wy,w,1);F(shade(P.c2,-.25),x0,wy+1,w,1);for(let i=0;i<w;i++)if((wx+i)%8===0)F(shade(P.c2,-.12),x0+i,wy+2,1,y0+h-wy-2);}
 if(P.pat==='diamond'){for(let i=0;i<w;i++)for(let j=0;j<h;j++){const X=wx+i,Y=j;if((X+Y)%8===0||(X-Y+64)%8===0)F(P.c2,x0+i,y0+j,1,1);}}
 if(P.pat==='gild'){for(let i=0;i<w;i++)if((wx+i)%8===0)F(P.c2,x0+i,y0,1,h);for(let j=3;j<h;j+=9)F(P.c2,x0,y0+j,w,1);F(shade(P.c,-.08),x0,y0+h-3,w,3);}
}
// side views for the wide pieces that never turn, so a turned view (VW_SIDE in 06c_view.js) can show them from the side.
// The footprint is one tile across and two deep, and the front faces left.
OA.fireplace.side=function(o){const st='#9a958c',sd='#7a756d',sl='#b7b2a8';F(sd,2,-18,14,48);for(let y=-18;y<30;y+=5)for(let x=(y/5|0)%2?2:6;x<16;x+=8){F(st,x,y,Math.min(7,16-x),4);F(sl,x,y,Math.min(7,16-x),1);}
 F(shade(sd,-.2),2,-18,2,48);F(DKW,0,-6,5,36);F(DKWL,0,-6,5,1);F(DKWD,0,-6,1,36);F('#1a1214',0,2,3,24);F('#ff8a3d',0,10,2,8);F('#ffd34d',0,12,1,4);F(sd,0,29,5,1);};
OA.grill_pro.side=function(o){F('#9aa6b2',2,-2,13,32);F('#c9d1d8',2,-2,13,2);F('#7d8994',2,29,13,1);F('#b8c2cc',0,2,3,24);F('#7d8994',0,13,3,1);F('#3a3d44',2,-10,12,8);F('#5b606b',2,-11,12,2);F('#9aa6b2',3,-12,10,1);F('#e2453c',0,-6,2,2);F('#c9d1d8',13,-4,2,2);};
OA.snack_cart.side=function(o){const r='#e2453c',w='#fffaf1',m='#7a8794';F('#2b2e35',5,13,6,6);F('#4a4f57',7,15,2,2);F('#2b2e35',5,27,6,6);F('#4a4f57',7,29,2,2);
 F('#e9d9b8',2,2,12,26);F('#c9b48d',2,26,12,2);F(r,2,5,12,3);F(w,2,8,12,1);F('#f2c14e',0,4,3,6);F(m,7,-14,2,16);for(let i=0;i<4;i++)F(i%2?w:r,i*4,-20,4,5);F(r,0,-21,16,1);F(w,2,-22,12,1);F('#2b2e35',7,-23,2,1);};
