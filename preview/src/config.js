export const VERSION='7.0.0.3.4';
export const OLD_SAVE='starRushCheckpoint5';
export const PREVIEW_SAVE='starRushNextWorld1Preview';
export const LEVELS=[
  {hp:8,heart:.18,attack:.72},
  {hp:5,heart:.11,attack:1},
  {hp:3,heart:.08,attack:1.24},
  {hp:2,heart:.05,attack:1.42}
];
export const ZOMBIE_BOSS_NAMES=['GRABKRIECHER','DER FAULIGE HENKER','KNOCHENBRECHER','BLUTGRÄFIN','DIE VERLORENE MEUTE','NEBELWÜTER','FRIEDHOFSWÄCHTER','SEELENFRESSER','DER PESTKÖNIG','DER UNTOTENKAISER'];
export const MOON_BOSS_NAMES=['GRULTH DER BLEICHE','VESPERA DIE WIDOW','NEXXOR','KNOCHENFRESSER','KRAXX DIE BRUT','BLUTMOND-SCHRECK','MORPHOS','DIE LEERE','XANTHUL','DER MOND-TYRANN'];
export const BOSS_NAMES=['SANDWOLF','BASTION','RAVAGER','MIRAGE-X','SKORPION','ROCKET LORD','DRILL TITAN','DONNERSTUHL','RAILFANG','WÜSTENKAISER'];
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const rand=(n)=>{const a=Math.sin(n*127.1+78.233)*43758.5453;return a-Math.floor(a)};
export function readLegacy(){try{const d=JSON.parse(localStorage.getItem(OLD_SAVE));return d&&Number.isFinite(d.lv)&&d.lv>=0?d:null}catch{return null}}
export function readPreview(){try{const d=JSON.parse(localStorage.getItem(PREVIEW_SAVE));return d&&Number.isFinite(d.lv)&&d.lv>=0&&d.lv<30?d:null}catch{return null}}
export function savePreview(state){try{localStorage.setItem(PREVIEW_SAVE,JSON.stringify({lv:state.lv,coins:state.coins,gun:state.gun,motor:state.motor,difficulty:state.difficulty,quality:state.quality,ship:state.ship,version:VERSION}))}catch(e){console.warn('Checkpoint speichern nicht möglich',e)}}