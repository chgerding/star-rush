// STAR RUSH NEXT 7.1.0 — lightweight, data-driven boss behaviours.
// No geometry, audio or DOM dependencies. Exactly 30 distinct boss designs.
export const BOSS_DESIGNS=[
  {
    "name": "SANDWOLF",
    "phase1": "aim",
    "phase2": "rush",
    "phase3": null,
    "parts": 2,
    "partName": "KANONEN"
  },
  {
    "name": "BASTION",
    "phase1": "barrier",
    "phase2": "cannon",
    "phase3": null,
    "parts": 2,
    "partName": "KUEHLER"
  },
  {
    "name": "RAVAGER",
    "phase1": "debris",
    "phase2": "sweep",
    "phase3": null,
    "parts": 2,
    "partName": "SAEGEN"
  },
  {
    "name": "MIRAGE-X",
    "phase1": "mirage",
    "phase2": "blink",
    "phase3": null,
    "parts": 2,
    "partName": "PROJEKTOREN"
  },
  {
    "name": "SKORPION",
    "phase1": "stinger",
    "phase2": "claws",
    "phase3": null,
    "parts": 2,
    "partName": "SCHEREN"
  },
  {
    "name": "ROCKET LORD",
    "phase1": "missiles",
    "phase2": "salvo",
    "phase3": null,
    "parts": 2,
    "partName": "WERFER"
  },
  {
    "name": "DRILL TITAN",
    "phase1": "burrow",
    "phase2": "drill",
    "phase3": null,
    "parts": 2,
    "partName": "BOHRANTRIEB"
  },
  {
    "name": "DONNERSTUHL",
    "phase1": "tesla",
    "phase2": "pulse",
    "phase3": null,
    "parts": 2,
    "partName": "SPULEN"
  },
  {
    "name": "RAILFANG",
    "phase1": "rail",
    "phase2": "doubleRail",
    "phase3": null,
    "parts": 2,
    "partName": "ENERGIESPEICHER"
  },
  {
    "name": "WUeSTENKAISER",
    "phase1": "battery",
    "phase2": "crossfire",
    "phase3": "reactor",
    "parts": 4,
    "partName": "TURMGESCHUETZE"
  },
  {
    "name": "GRULTH",
    "phase1": "leap",
    "phase2": "quake",
    "phase3": null,
    "parts": 2,
    "partName": "GELENKE"
  },
  {
    "name": "VESPERA",
    "phase1": "web",
    "phase2": "spiders",
    "phase3": null,
    "parts": 2,
    "partName": "BRUTKAMMERN"
  },
  {
    "name": "NEXXOR",
    "phase1": "blink",
    "phase2": "tripwire",
    "phase3": null,
    "parts": 2,
    "partName": "TELEPORTKERNE"
  },
  {
    "name": "KNOCHENFRESSER",
    "phase1": "bone",
    "phase2": "bite",
    "phase3": null,
    "parts": 2,
    "partName": "KIEFERPANZER"
  },
  {
    "name": "KRAXX",
    "phase1": "hive",
    "phase2": "brood",
    "phase3": null,
    "parts": 3,
    "partName": "BRUTKAMMERN"
  },
  {
    "name": "BLUTMOND",
    "phase1": "dive",
    "phase2": "bloodmoon",
    "phase3": null,
    "parts": 2,
    "partName": "FLUEGEL"
  },
  {
    "name": "MORPHOS",
    "phase1": "morph",
    "phase2": "morphHeavy",
    "phase3": "morphWave",
    "parts": 2,
    "partName": "FORMKERNE"
  },
  {
    "name": "DIE LEERE",
    "phase1": "gravity",
    "phase2": "void",
    "phase3": null,
    "parts": 2,
    "partName": "ANZIEHUNGSKERNE"
  },
  {
    "name": "XANTHUL",
    "phase1": "arms",
    "phase2": "crossfire",
    "phase3": null,
    "parts": 4,
    "partName": "WAFFENARME"
  },
  {
    "name": "MOND-TYRANN",
    "phase1": "crystals",
    "phase2": "quake",
    "phase3": "reactor",
    "parts": 3,
    "partName": "SCHUTZKRISTALLE"
  },
  {
    "name": "GRABKRIECHER",
    "phase1": "burrow",
    "phase2": "hands",
    "phase3": null,
    "parts": 2,
    "partName": "GRABPANZER"
  },
  {
    "name": "FAULIGER HENKER",
    "phase1": "axe",
    "phase2": "tripleAxe",
    "phase3": null,
    "parts": 2,
    "partName": "AXTARME"
  },
  {
    "name": "KNOCHENBRECHER",
    "phase1": "bones",
    "phase2": "skeletons",
    "phase3": null,
    "parts": 2,
    "partName": "KNIEGELENKE"
  },
  {
    "name": "BLUTGRAeFIN",
    "phase1": "bats",
    "phase2": "drain",
    "phase3": null,
    "parts": 2,
    "partName": "BLUTKRISTALLE"
  },
  {
    "name": "VERLORENE MEUTE",
    "phase1": "pack",
    "phase2": "frenzy",
    "phase3": null,
    "parts": 3,
    "partName": "RUDELFUEHRER"
  },
  {
    "name": "NEBELWUeTER",
    "phase1": "fog",
    "phase2": "ghosts",
    "phase3": null,
    "parts": 2,
    "partName": "NEBELKERNE"
  },
  {
    "name": "FRIEDHOFSWAeCHTER",
    "phase1": "stones",
    "phase2": "spikes",
    "phase3": null,
    "parts": 2,
    "partName": "RUNEN"
  },
  {
    "name": "SEELENFRESSER",
    "phase1": "souls",
    "phase2": "seekers",
    "phase3": null,
    "parts": 3,
    "partName": "SEELENKUGELN"
  },
  {
    "name": "PESTKOeNIG",
    "phase1": "poison",
    "phase2": "plague",
    "phase3": null,
    "parts": 2,
    "partName": "GIFTQUELLEN"
  },
  {
    "name": "UNTOTENKAISER",
    "phase1": "sword",
    "phase2": "summon",
    "phase3": "final",
    "parts": 3,
    "partName": "SEELENKRISTALLE"
  }
];
export const bossDesign=level=>BOSS_DESIGNS[Math.max(0,Math.min(29,level))];
export function bossPhase(b){return b.hp/b.max<.25&&b.design.phase3?3:b.hp/b.max<.58?2:1}
export function attackFor(b){return b.phase===3?b.design.phase3:b.phase===2?b.design.phase2:b.design.phase1}
/* Calls 'emit(targetX,{speed,radius,slow,gravity,homing,damage,...})'.
   All patterns have telegraphs and safe lanes; the projectile cap is enforced by game.js.
   Destructible components visibly weaken the strength of the attack. */
export function bossAttackPattern(b,type,round,playerX,emit,summon){
 const phase=b.phase,active=b.parts.filter(p=>p.hp>0).length;
 const strength=.65+.35*active/Math.max(1,b.parts.length);
 const target=Math.max(-4.9,Math.min(4.9,playerX));
 const s=(tx,options={})=>emit(Math.max(-5.4,Math.min(5.4,tx)),{speed:1,damage:1,...options});
 const fan=(count,gap=0,opts={})=>{for(let i=0;i<count;i++){const t=-4.8+i*9.6/Math.max(1,count-1);if(Math.abs(t-gap)>1.3)s(t,opts)}};
 const volley=(n,opts={})=>{for(let i=0;i<n;i++)s(target+(i-(n-1)/2)*1.5,opts)};
 const wave=()=>{for(const t of [-4.6,-2.3,0,2.3,4.6])if(Math.abs(t-(round%2?2.3:-2.3))>1.3)s(t,{radius:.35,slow:true})};
 const lane=()=>{s(target,{radius:.45,speed:1.55,warning:'laser'})};
 switch(type){
  case 'aim':volley(2);break;
  case 'rush':volley(3,{speed:1.25});break;
  case 'barrier':fan(4,target,{speed:.9});break;
  case 'cannon':lane();break;
  case 'debris':fan(5,target,{slow:true,radius:.4});break;
  case 'sweep':wave();break;
  case 'mirage':s(target+2.6,{slow:true});s(target-2.6,{slow:true});break;
  case 'blink':b.x=Math.sin(b.clock*3.1)*3;volley(2,{speed:1.1});break;
  case 'stinger':s(target,{homing:true,speed:1.12});break;
  case 'claws':fan(6,target,{radius:.38});break;
  case 'missiles':volley(2,{homing:true,slow:true});break;
  case 'salvo':fan(5,target,{homing:true,slow:true});break;
  case 'burrow':b.x=Math.sin(b.clock*4)*3.3;wave();break;
  case 'drill':volley(3,{speed:1.65,radius:.36});break;
  case 'tesla':fan(5,target,{gravity:true});break;
  case 'pulse':wave();s(target,{gravity:true});break;
  case 'rail':lane();break;
  case 'doubleRail':s(target-1.6,{speed:1.8,radius:.43});s(target+1.6,{speed:1.8,radius:.43});break;
  case 'battery':fan(5,target);break;
  case 'crossfire':s(-4.5,{speed:1.3});s(4.5,{speed:1.3});volley(2);break;
  case 'reactor':fan(7,target,{radius:.31});lane();break;
  case 'leap':b.x=Math.sin(b.clock*2)*3;volley(2,{speed:1.3});break;
  case 'quake':wave();break;
  case 'web':fan(4,target,{slow:true});break;
  case 'spiders':summon('moonMite',2);fan(3,target,{slow:true});break;
  case 'tripwire':s(-4,{gravity:true});s(0,{gravity:true});s(4,{gravity:true});break;
  case 'bone':fan(4,target,{radius:.4});break;
  case 'bite':volley(3,{speed:1.5});break;
  case 'hive':summon('moonMite',1);s(target,{slow:true});break;
  case 'brood':summon('moonCrawler',2);fan(4,target);break;
  case 'dive':b.x=Math.sin(b.clock*2.7)*3.5;lane();break;
  case 'bloodmoon':wave();volley(2,{speed:1.1});break;
  case 'morph':volley(3);break;
  case 'morphHeavy':fan(6,target,{radius:.4});break;
  case 'morphWave':wave();s(target,{homing:true});break;
  case 'gravity':s(-3.8,{gravity:true,slow:true});s(3.8,{gravity:true,slow:true});break;
  case 'void':fan(5,target,{gravity:true});break;
  case 'arms':fan(5,target);break;
  case 'crystals':fan(6,target,{gravity:true});break;
  case 'hands':wave();break;
  case 'axe':lane();break;
  case 'tripleAxe':s(target-2,{speed:1.5});s(target,{speed:1.5});s(target+2,{speed:1.5});break;
  case 'bones':fan(5,target,{slow:true});break;
  case 'skeletons':summon('zombieWalker',2);fan(3,target);break;
  case 'bats':volley(3,{homing:true});break;
  case 'drain':volley(2,{homing:true,drain:true});break;
  case 'pack':summon('zombieRunner',2);volley(2);break;
  case 'frenzy':summon('zombieRunner',2);fan(5,target,{speed:1.3});break;
  case 'fog':s(target-2,{slow:true});s(target+2,{slow:true});break;
  case 'ghosts':summon('zombieGhost',2);fan(3,target,{homing:true});break;
  case 'stones':fan(5,target,{slow:true,radius:.43});break;
  case 'spikes':wave();break;
  case 'souls':fan(6,target,{homing:true,slow:true});break;
  case 'seekers':volley(3,{homing:true});break;
  case 'poison':fan(5,target,{slow:true,poison:true});break;
  case 'plague':summon('zombieWalker',2);fan(4,target,{poison:true,slow:true});break;
  case 'sword':wave();break;
  case 'summon':summon('zombieGhost',2);fan(5,target);break;
  case 'final':fan(6,target,{homing:true});volley(2,{speed:1.55});break;
  default:volley(2);break;
 }
 // Fewer intact parts = fewer additional missiles. Crucial risk/reward mechanic.
 if(active>1&&phase>1&&round%2===0&&strength>.75&&type!=='reactor'&&type!=='final')s(target+(round%2?2:-2),{speed:1.1,radius:.26});
}
export function bossTelegraph(type){
 const names={aim:'ZIELSCHUSS',rush:'RAMMANGRIFF',barrier:'PANZERPLATTEN',cannon:'HAUPTKANONE',debris:'TRUEMMER',sweep:'SAEGE',mirage:'HOLOGRAMME',blink:'TELEPORT',stinger:'STACHEL',claws:'SCHEREN',missiles:'LENKRAKETEN',salvo:'RAKETENSALVE',burrow:'BODENANGRIFF',drill:'BOHRER',tesla:'BLITZFELD',pulse:'ELEKTROSCHOCK',rail:'RAILGUN',doubleRail:'DOPPEL-RAILGUN',battery:'GESCHUETZE',crossfire:'KREUZFEUER',reactor:'REAKTORLASER',leap:'SPRUNG',quake:'SCHOCKWELLE',web:'SPINNENNETZ',spiders:'ALIENSPINNEN',tripwire:'ENERGIEGITTER',bone:'KNOCHEN',bite:'KIEFERANGRIFF',hive:'BRUTKAMMER',brood:'ALIENSCHWARM',dive:'STURZFLUG',bloodmoon:'BLUTMOND',morph:'GESTALTWANDEL',morphHeavy:'PANZERFORM',morphWave:'ENERGIEFORM',gravity:'SCHWERKRAFT',void:'SCHWARZES LOCH',arms:'WAFFENARME',crystals:'ENERGIEKRISTALLE',hands:'GRABHAENDE',axe:'HENKERAXT',tripleAxe:'DREIFACHAXT',bones:'KNOCHENHAGEL',skeletons:'SKELETTSCHWARM',bats:'FLEDERMAEUSE',drain:'BLUTSAUGER',pack:'VERLORENE MEUTE',frenzy:'RASENDES RUDEL',fog:'GRABNEBEL',ghosts:'GEISTER',stones:'GRABSTEINE',spikes:'STEINSPIESS',souls:'SEELENKUGELN',seekers:'SEELENJAEGER',poison:'GIFTWOLKEN',plague:'PESTZOMBIES',sword:'KAISERSCHWERT',summon:'ELITE-UNTOTE',final:'FINALE ENERGIE'};
 return names[type]||'BOSSANGRIFF';
}
