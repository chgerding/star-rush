export const VERSION='7.0.0.0.1';
export const OLD_SAVE='starRushCheckpoint5';
export const PREVIEW_SAVE='starRushNextWorld1Preview';
export const LEVELS=[{hp:8,heart:.21,attack:.67},{hp:5,heart:.13,attack:1},{hp:3,heart:.085,attack:1.2},{hp:2,heart:.06,attack:1.35}];
export const BOSS_NAMES=['STAHLWÜSTE','SANDVIPER','BOLLWERK','DONNERHAMMER','SKORPION','ATLAS-7','DÜNENREITER','SCHREDDER','TITAN-X','WÜSTENKAISER'];
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const rand=(n)=>{const a=Math.sin(n*127.1+78.233)*43758.5453;return a-Math.floor(a)};
export const worldLane=(x)=>x*4.8;
export function readLegacy(){try{const d=JSON.parse(localStorage.getItem(OLD_SAVE));return d&&Number.isFinite(d.lv)&&d.lv>=0?d:null}catch{return null}}
export function readPreview(){try{const d=JSON.parse(localStorage.getItem(PREVIEW_SAVE));return d&&Number.isFinite(d.lv)&&d.lv>=0&&d.lv<10?d:null}catch{return null}}
export function savePreview(state){try{localStorage.setItem(PREVIEW_SAVE,JSON.stringify({lv:state.lv,coins:state.coins,gun:state.gun,motor:state.motor,difficulty:state.difficulty,style:state.style,quality:state.quality,version:VERSION}))}catch(e){console.warn('Checkpoint speichern nicht möglich',e)}}