// ================= THE SHOP: more furniture, floors and wallpaper, quality tiers and career rewards =================
// Everything here adds to the tables in 01_core.js. Old saves keep working: new items only add keys, new wallpapers go
// on the end of WALLPAPERS (saves store a wallpaper's index) and new floors get letters FCODE hasn't used.
// Tiers: every item reads as Basic, Classic, Luxury or Dream from its price (tierOf), so the shop can sort, badge and
// filter it, and the best things feel better to use (see 04d_home.js).

CATS.splice(CATS.findIndex(c=>c[0]==='surfaces')+1,0,['storage','Storage']);
const TIERS=[null,{l:'Basic',c:'#7a8796'},{l:'Classic',c:'#3e9e9a'},{l:'Luxury',c:'#8e5ba8'},{l:'Dream',c:'#c9902a'}];
function tierOf(d){if(!d)return 1;if(d.t)return d.t;const p=d.p||0;return p>=4000?4:(p>=1500||d.lux)?3:p>=400?2:1;}

Object.assign(CATALOG,{
 // ---- seating ----
 stool:{n:'Kitchen Stool',c:'seating',p:45,w:1,h:1,turn:4,seat:1,acts:['sit']},
 beanbag:{n:'Bean Bag Chair',c:'seating',p:120,w:1,h:1,turn:4,comfort:2,seat:1,acts:['sit','doze'],cols:FAB},
 sofa_futon:{n:'Thrift Store Futon',c:'seating',p:280,w:2,h:1,turn:4,comfort:2,seat:1,acts:['sit','doze','homework'],cols:FAB},
 chair_dining_lux:{n:'Upholstered Dining Chair',c:'seating',p:320,w:1,h:1,turn:4,comfort:2,decor:1,seat:1,acts:['sit','homework'],cols:FAB},
 chair_wing:{n:'Wingback Chair',c:'seating',p:950,w:1,h:1,turn:4,comfort:4,decor:2,seat:1,lux:1,acts:['sit','doze','homework'],cols:FAB},
 sofa_sectional:{n:'Cloud Sectional',c:'seating',p:3400,w:3,h:1,turn:4,comfort:6,decor:3,seat:1,lux:1,acts:['sit','doze'],cols:FAB},
 chaise:{n:'Silk Chaise Longue',c:'seating',p:6200,w:2,h:1,turn:4,comfort:7,decor:5,seat:1,lux:1,acts:['sit','doze'],cols:FAB},
 // ---- surfaces ----
 table_coffee:{n:'Low Coffee Table',c:'surfaces',p:150,w:2,h:1,turn:4,decor:1,surf:1},
 table_bistro:{n:'Bistro Table',c:'surfaces',p:220,w:1,h:1,decor:1,surf:1,table:1},
 desk:{n:'Writing Desk',c:'surfaces',p:260,w:1,h:1,turn:4,surf:1,acts:['homework','write','prepWork']},
 table_glass:{n:'Glass Dining Table',c:'surfaces',p:1400,w:2,h:1,turn:4,decor:2,surf:1,table:1},
 desk_exec:{n:'Executive Desk',c:'surfaces',p:3600,w:2,h:1,turn:4,decor:3,surf:1,q:2,acts:['homework','write','prepWork']},
 table_marble:{n:'Marble Banquet Table',c:'surfaces',p:4800,w:3,h:1,turn:4,decor:4,surf:1,table:1},
 // ---- storage ----
 toy_box:{n:'Toy Chest',c:'storage',p:110,w:1,h:1,turn:4,decor:1,acts:['playToys']},
 shelf_cube:{n:'Cube Shelf',c:'storage',p:140,w:1,h:1,turn:4,decor:1},
 dresser:{n:'Pine Dresser',c:'storage',p:180,w:1,h:1,turn:4,decor:1,acts:['changeOutfit']},
 wardrobe:{n:'Tall Wardrobe',c:'storage',p:650,w:1,h:1,turn:4,decor:2,acts:['changeOutfit']},
 curio:{n:'Curio Cabinet',c:'storage',p:1800,w:1,h:1,turn:4,decor:4},
 armoire:{n:'Walnut Armoire',c:'storage',p:2600,w:2,h:1,turn:4,decor:4,acts:['changeOutfit']},
 // ---- beds ----
 bed_cot:{n:'Folding Cot',c:'beds',p:120,w:1,h:2,energy:8,comfort:1,acts:['sleep','nap','relax'],cols:FAB},
 bed_canopy:{n:'Royal Canopy Bed',c:'beds',p:7800,w:2,h:2,energy:16,comfort:7,decor:6,lux:1,acts:['sleep','nap','relax'],cols:FAB},
 // ---- kitchen ----
 stove_hot:{n:'Two-Burner Range',c:'kitchen',p:220,w:1,h:1,turn:4,stove:1,q:-1,acts:['cook']},
 fridge_mini:{n:'Compact Fridge',c:'kitchen',p:280,w:1,h:1,turn:4,fridge:1,q:-1,acts:['snack','cook','cookGroup']},
 counter_marble:{n:'Marble Counter',c:'kitchen',p:420,w:1,h:1,turn:4,decor:1,surf:1,counter:1},
 espresso:{n:'Espresso Bar',c:'kitchen',p:1600,w:1,h:1,turn:4,decor:2,q:2,acts:['coffee']},
 // ---- bathroom ----
 vanity_double:{n:'Double Marble Vanity',c:'bath',p:1500,w:2,h:1,turn:4,decor:3,bsink:1,acts:['washHands','brushTeeth']},
 shower_spa:{n:'Spa Steam Shower',c:'bath',p:2800,w:1,h:1,turn:4,decor:2,q:2,acts:['shower']},
 tub_marble:{n:'Marble Soaking Tub',c:'bath',p:6800,w:2,h:1,decor:5,q:2,bathtub:1,acts:['bath']},
 // ---- electronics ----
 radio:{n:'Vintage Radio',c:'electronics',p:180,w:1,h:1,stereo:1,decor:1,acts:['dance']},
 tv_flat:{n:'Slim Flat TV',c:'electronics',p:1150,w:1,h:1,turn:4,tv:1,fun:28,decor:1,acts:['watchTV','watchCooking','watchWorkout']},
 jukebox:{n:'Neon Jukebox',c:'electronics',p:3200,w:1,h:1,stereo:1,decor:3,q:2,acts:['dance']},
 theater:{n:'Home Theater Wall',c:'electronics',p:8800,w:3,h:1,turn:4,tv:1,fun:46,decor:4,acts:['watchTV','watchCooking','watchWorkout']},
 // ---- hobbies ----
 piano:{n:'Upright Piano',c:'hobbies',p:1800,w:1,h:1,turn:4,decor:2,acts:['playPiano']},
 easel_pro:{n:'Studio Easel',c:'hobbies',p:1600,w:1,h:1,turn:4,decor:1,q:1,xpq:1.4,acts:['paint']},
 bookshelf_lib:{n:'Library Bookcase',c:'hobbies',p:2200,w:2,h:1,turn:4,decor:3,xpq:1.5,acts:['readNovel','readCooking','readLogic','readGarden']},
 gym:{n:'Home Gym Station',c:'hobbies',p:2400,w:1,h:1,turn:4,xpq:1.5,acts:['lift']},
 telescope_obs:{n:'Observatory Telescope',c:'hobbies',p:4200,w:1,h:1,decor:2,xpq:1.6,acts:['stargaze']},
 piano_grand:{n:'Concert Grand Piano',c:'hobbies',p:12500,w:2,h:2,turn:4,decor:6,xpq:1.6,acts:['playPiano']},
 // ---- lighting ----
 pendant:{n:'Pendant Lamp',c:'lighting',p:240,w:1,h:1,hang:1,decor:1,light:{r:80,c:'warm',y:-26}},
 lamp_tiffany:{n:'Tiffany Table Lamp',c:'lighting',p:650,w:1,h:1,decor:2,light:{r:62,c:'warm',y:-8}},
 candelabra:{n:'Silver Candelabra',c:'lighting',p:1200,w:1,h:1,decor:3,light:{r:58,c:'warm',y:-12}},
 fireplace:{n:'Stone Fireplace',c:'lighting',p:3200,w:2,h:1,decor:4,fire:1,acts:['warmUp']},
 chandelier:{n:'Crystal Chandelier',c:'lighting',p:4200,w:1,h:1,hang:1,decor:5,light:{r:112,c:'warm',y:-28}},
 // ---- decor ----
 plant_cactus:{n:'Cactus Trio',c:'decor',p:35,w:1,h:1,decor:1},
 poster:{n:'Band Poster',c:'decor',p:25,w:1,h:1,wall:1,decor:1},
 curtain_cafe:{n:'Cafe Curtains',c:'decor',p:40,w:1,h:1,wall:1,curtain:1,decor:1},
 rug_rag:{n:'Rag Rug',c:'decor',p:60,w:2,h:1,turn:4,decor:1,rug:1,cols:FAB},
 vase:{n:'Flower Vase',c:'decor',p:75,w:1,h:1,decor:1},
 shelf_wall:{n:'Floating Shelf',c:'decor',p:90,w:1,h:1,wall:1,decor:1},
 curtain_linen:{n:'Linen Drapes',c:'decor',p:160,w:1,h:1,wall:1,curtain:1,decor:1,cols:FAB},
 mirror_wall:{n:'Round Wall Mirror',c:'decor',p:220,w:1,h:1,wall:1,decor:1},
 plant_palm:{n:'Potted Palm',c:'decor',p:340,w:1,h:1,decor:2},
 tapestry:{n:'Woven Tapestry',c:'decor',p:420,w:1,h:1,wall:1,decor:2},
 globe:{n:'Antique Globe',c:'decor',p:480,w:1,h:1,decor:2},
 art_abstract:{n:'Abstract Canvas',c:'decor',p:650,w:1,h:1,wall:1,decor:3},
 bonsai:{n:'Bonsai on a Stand',c:'decor',p:900,w:1,h:1,decor:3},
 curtain_velvet:{n:'Velvet Drapes',c:'decor',p:950,w:1,h:1,wall:1,curtain:1,decor:2,cols:FAB},
 sculpture_mod:{n:'Modern Sculpture',c:'decor',p:2200,w:1,h:1,decor:4,acts:['admireArt']},
 curtain_silk:{n:'Silk Swag Drapes',c:'decor',p:2400,w:1,h:1,wall:1,curtain:1,decor:3,cols:FAB},
 rug_persian:{n:'Persian Rug',c:'decor',p:2800,w:3,h:2,turn:4,decor:5,rug:1,lux:1,cols:FAB},
 tank_reef:{n:'Reef Aquarium',c:'decor',p:4600,w:3,h:1,turn:4,decor:5,acts:['watchFish']},
 sculpture:{n:'Marble Statue',c:'decor',p:7500,w:1,h:1,decor:7,acts:['admireArt']},
 art_master:{n:'Old Master Painting',c:'decor',p:9500,w:1,h:1,wall:1,decor:7},
 // ---- outdoor ----
 hedge:{n:'Boxwood Hedge',c:'outdoor',p:40,w:1,h:1,decor:1,out:1},
 birdbath:{n:'Stone Birdbath',c:'outdoor',p:260,w:1,h:1,decor:2,out:1},
 topiary:{n:'Spiral Topiary',c:'outdoor',p:480,w:1,h:1,decor:2,out:1},
 tree_cherry:{n:'Cherry Blossom Tree',c:'outdoor',p:650,w:1,h:1,decor:3,tree:1,out:1},
 play_set:{n:'Backyard Play Set',c:'outdoor',p:1200,w:2,h:2,decor:1,out:1,acts:['playSet']},
 grill_pro:{n:'Stainless Grill Station',c:'outdoor',p:2200,w:2,h:1,decor:2,grill:1,out:1,acts:['grill']},
 fountain_garden:{n:'Tiered Garden Fountain',c:'outdoor',p:3800,w:2,h:2,decor:5,out:1,acts:['wishCoin']},
 hot_tub:{n:'Cedar Hot Tub',c:'outdoor',p:9500,w:2,h:2,decor:4,acts:['soak']},
 // ---- career rewards: given at the fourth level of a career, kept for good (never sold) ----
 holo_desk:{n:'Hologram Workstation',c:null,p:0,w:1,h:1,turn:4,pc:1,fun:44,q:2,decor:3,keep:1,acts:['playGames','browse','chatOnline','freelance','study','findJob','prepWork']},
 stove_gold:{n:"Golden Chef's Range",c:null,p:0,w:1,h:1,turn:4,stove:1,q:3,decor:3,keep:1,acts:['cook']},
 globe_bar:{n:'Executive Globe Bar',c:null,p:0,w:1,h:1,decor:3,keep:1,acts:['globeBar']},
 trophy_case:{n:'Hall of Fame Case',c:null,p:0,w:1,h:1,turn:4,decor:5,keep:1,acts:['admireArt']},
 gold_record:{n:'Gold Record',c:null,p:0,w:1,h:1,wall:1,decor:4,keep:1},
 easel_gold:{n:'Golden Easel',c:null,p:0,w:1,h:1,turn:4,decor:3,q:2,xpq:1.6,keep:1,acts:['paint']},
});
// the old bathtub, and the old cushions: flags the new code reads instead of type names
CATALOG.tub.bathtub=1;
const CAREER_GIFT={tech:'holo_desk',culinary:'stove_gold',business:'globe_bar',sports:'trophy_case',music:'gold_record',arts:'easel_gold'};

// ---- floors: new letters for saves, a pattern each, and prices from budget vinyl to onyx ----
Object.assign(FLOORS,{
 vinyl:{l:'Sheet Vinyl',p:2,pat:'tile',c:['#d9cdb8','#cbbfa8']},
 pine:{l:'Pine Planks',p:5,pat:'planks',c:['#dcb47e','#d0a66f','#e6c08c']},
 terra:{l:'Terracotta Tile',p:7,pat:'tile',c:['#c9744a','#b5633c']},
 plush:{l:'Cream Plush Carpet',p:9,pat:'carpet',c:['#e9dcc4']},
 slate:{l:'Slate Tile',p:10,pat:'tile',c:['#5d6670','#4e565f']},
 hex:{l:'Hex Mosaic',p:11,pat:'hex',c:['#f2f2ee','#c9d6d8']},
 parquet:{l:'Herringbone Parquet',p:14,pat:'herring',c:['#b98552','#a07040','#cf9a64']},
 onyx:{l:'Black Onyx',p:26,pat:'marble',c:['#2e2b30','#4a4650','#c9a227']},
});
Object.assign(FCODE,{a:'vinyl',e:'pine',f:'terra',g:'plush',h:'slate',i:'hex',l:'parquet',t:'onyx'});
for(const[k,v]of Object.entries(FCODE))FCODE_R[v]=k;

// ---- wallpaper: appended (saves store the index), each with its own price per wall ----
for(const k in WALLPAPERS)if(WALLPAPERS[k].p==null)WALLPAPERS[k].p=BUILD_COST.wallpaper;
Object.assign(WALLPAPERS,{
 linen:{l:'Linen White',c:'#f4efe6',c2:'#e9e2d6',pat:'plain',p:2},
 mint:{l:'Mint Stripe',c:'#bfe3d0',c2:'#a9d4be',pat:'stripe',p:4},
 blush:{l:'Blush Pink',c:'#f0c8c8',c2:'#e4b5b5',pat:'plain',p:4},
 charcoal:{l:'Charcoal',c:'#4a4b52',c2:'#3d3e44',pat:'plain',p:5},
 forest:{l:'Forest Wainscot',c:'#3f6b4f',c2:'#e8dcc4',pat:'wains',p:9},
 diamond:{l:'Harlequin',c:'#e9d7b5',c2:'#c9a97a',pat:'diamond',p:10},
 regal:{l:'Royal Damask',c:'#6b1f2e',c2:'#c9a227',pat:'damask',p:16},
 gilded:{l:'Gilded Panels',c:'#f3ead6',c2:'#c9a227',pat:'gild',p:22},
});
const wpCost=k=>(WALLPAPERS[k]&&WALLPAPERS[k].p)||BUILD_COST.wallpaper;
