import {SceneEngine} from './engine.js?v=7.1.0';
import {bossDesign,bossPhase,attackFor,bossAttackPattern,bossTelegraph} from './boss-patterns.js?v=7.1.0';
import {VERSION,LEVELS,BOSS_NAMES,MOON_BOSS_NAMES,ZOMBIE_BOSS_NAMES,clamp,readLegacy,readPreview as readPreviewOnly,savePreview} from './config.js';
const SHIPS={
  viper:{name:'SAND VIPER',label:'SAND VIPER',desc:'Schmaler Renn-Pod mit schneller Impuls-Kanone.',weapon:'IMPULS-KANONE',variant:'pulse',mode:'single',cooldown:.26,damage:1.0,speed:74,special:'SOLARBLAST',charge:.14,specialDamage:5.6,specialSize:1.7},
  twin:{name:'TWIN SPEAR',label:'TWIN SPEAR',desc:'Doppelrumpf-Jäger mit zwei präzisen Energielanzen.',weapon:'DOPPEL-LANZEN',variant:'lance',mode:'double',cooldown:.31,damage:.82,speed:78,special:'DOPPEL-NOVA',charge:.12,specialDamage:6.2,specialSize:1.45},
  hammer:{name:'TITAN HAMMER',label:'TITAN HAMMER',desc:'Schwerer Gleiter mit großem Plasmawerfer.',weapon:'PLASMAWERFER',variant:'plasma',mode:'heavy',cooldown:.36,damage:1.45,speed:70,special:'MEGA-PLASMA',charge:.105,specialDamage:7.2,specialSize:1.95}
};
const SHIP_KEYS=Object.keys(SHIPS);
const $=id=>document.getElementById(id),panel=$('menu'),canvas=$('overlay'),ctx=canvas.getContext('2d');
function readPreview(){const v=readPreviewOnly();if(v)return v;const legacy=readLegacy();return legacy&&legacy.lv<10?{...legacy,quality:'ultra',ship:'viper'}:null}
let engine;try{engine=new SceneEngine($('viewport'));$('status').textContent='Grafik bereit · REAL MODUS';}catch(err){console.error(err);$('status').textContent='3D-Grafik konnte nicht geladen werden: '+err.message;$('start').disabled=true;throw err}
let mode='menu',quality='ultra',difficulty=1,steer=0,tiltEnabled=false,tiltBase=null,fire=false,boost=false,notice='',noticeUntil=0;
let level=0,coins=0,gun=1,motor=1,hp=5,travel=0,x=0,boss=null,bossTimer=0,spawnTimer=0,shotTimer=0,invuln=0,objects=[],shots=[],bullets=[],attackCount=0,weather='SUN',lastWeather='SUN',last=performance.now(),uid=1;
let ship='viper',specialCharge=0,boostEnergy=1,boostActive=false,boostWasPressed=false,shieldTime=0,shieldCooldown=0,shieldHP=0,homingTimer=0;
const weatherNames=['SUN','SUN','RAIN','FOG','SUN','DUST','SUN','HAIL','SUN','SNOW'];
const moonWeatherNames=['VACUUM','VACUUM','METEOR','VACUUM','LUNAR_DUST','VACUUM','VACUUM','METEOR','VACUUM','LUNAR_DUST'];
const zombie=()=>level>=20;
const lunar=()=>level>=10&&level<20;
const worldForLevel=()=>zombie()?'zombie':lunar()?'moon':'desert';
const currentBossName=()=>zombie()?ZOMBIE_BOSS_NAMES[(level-20)%10]:lunar()?MOON_BOSS_NAMES[(level-10)%10]:BOSS_NAMES[level];
const zombieWeatherNames=['HAUNTED','GRAVE_FOG','HAUNTED','BLOOD_RAIN','HAUNTED','GRAVE_FOG','ECLIPSE','HAUNTED','BLOOD_RAIN','GRAVE_FOG'];
const nextId=()=>uid++;
// Progressive challenge ramp over all 30 levels; bounded projectile counts keep mobile gameplay stable.
const dangerScale=()=>1.12+Math.min(29,level)*.008;
const maxEnemyShots=()=>Math.min(5,3+Math.floor(level/12));
// Every consecutive boss is distinctly tougher, including across world transitions.
const bossHealthScale=()=>1.12+.065*level+.0008*level*level;
const bossAggression=()=>1+.07*level;
const bossVolleyCount=()=>Math.min(5,1+Math.floor(level/6));
const maxBossProjectiles=36;
const maxBossSummons=3;
const shipCfg=()=>SHIPS[ship];
const weaponStage=()=>gun>=14?'ultimate':gun>=11?'homing':gun>=8?'pierce':gun>=5?'scatter':gun>=3?'double':'basic';
const weaponStageName=()=>({basic:'BASISLASER',double:'DOPPELFEUER',scatter:'STREUFEUER',pierce:'DURCHSCHLAGSLASER',homing:'ZIELRAKETEN',ultimate:'ULTIMATIVER PLASMABLITZ'})[weaponStage()];
const maxShots=34;
const boostDuration=()=>1.35+motor*.24;
const boostRecharge=()=>.24+motor*.012;
const shieldDuration=()=>.75+Math.max(0,motor-5)*.24;
const shieldMaxHP=()=>motor>=5?1+Math.floor((motor-5)/2):0;
const shieldCooldownMax=()=>Math.max(5,10-Math.max(0,motor-5)*.8);

function maxHp(){return LEVELS[difficulty].hp}
function showMessage(s,time=2){notice=s;noticeUntil=performance.now()+time*1000;$('banner').textContent=s;$('banner').style.opacity=1}
function specialVisible(){return gun>=3}
function specialReady(){return specialVisible()&&specialCharge>=1}
function syncUi(){if($('difficulty'))$('difficulty').value=String(difficulty);if($('continue'))$('continue').hidden=!readPreview();$('shipName').textContent=shipCfg().label;$('shipWeapon').textContent=shipCfg().weapon;$('superFire').hidden=!specialVisible();$('superFire').disabled=!specialReady()}
function setQuality(){quality='ultra';engine.setQuality('ultra');syncUi()}
function selectShip(key){if(!SHIPS[key]||ship===key)return;ship=key;engine.setPlayerVariant(ship);if(mode!=='menu')save();syncUi()}
$('difficulty').onchange=e=>difficulty=Number(e.target.value);
function buttonHold(id,setter){const b=$(id);b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(mode==='play')setter(true)};for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>setter(false));b.oncontextmenu=e=>e.preventDefault();b.ondragstart=e=>e.preventDefault()}
buttonHold('fire',v=>fire=v);buttonHold('boost',v=>boost=v);
$('superFire').addEventListener('pointerdown',e=>{if(mode!=='play'||!specialReady())return;e.preventDefault();triggerSpecial()});$('superFire').oncontextmenu=e=>e.preventDefault();$('superFire').ondragstart=e=>e.preventDefault();
let touchActive=false;const view=$('viewport');view.addEventListener('pointerdown',e=>{if(mode!=='play')return;touchActive=true;view.setPointerCapture(e.pointerId);control(e)});view.addEventListener('pointermove',e=>{if(touchActive&&mode==='play')control(e)});const stopTouch=()=>touchActive=false;view.addEventListener('pointerup',stopTouch);view.addEventListener('pointercancel',stopTouch);
function control(e){if(tiltEnabled)return;steer=clamp((e.clientX/innerWidth-.5)*2,-1,1)}
let tiltRequested=false;
function onOrientation(e){if(e.gamma===null||e.gamma===undefined)return;if(tiltBase===null)tiltBase=e.gamma;if(tiltEnabled&&mode==='play')steer=clamp((e.gamma-tiltBase)/22,-1,1)}
function enableTilt(){if(tiltEnabled)return;if(typeof DeviceOrientationEvent==='undefined')return;const activate=()=>{if(!tiltEnabled){window.addEventListener('deviceorientation',onOrientation);tiltEnabled=true;tiltBase=null}$('tilt').textContent='NEIGUNG AKTIV'};if(typeof DeviceOrientationEvent.requestPermission==='function'){if(tiltRequested)return;tiltRequested=true;try{DeviceOrientationEvent.requestPermission().then(v=>{if(v==='granted')activate();else{tiltRequested=false;$('tilt').textContent='NEIGUNG ERLAUBEN'}}).catch(()=>{tiltRequested=false})}catch(e){tiltRequested=false}}else activate()}
$('tilt').onclick=enableTilt;

function shipArt(key){
 const color=key==='viper'?'#ffbf6a':key==='twin'?'#81e8ff':'#d9b8ff';
 const wings=key==='viper'
  ? '<path d="M142 22 L165 62 237 82 252 127 181 121 150 153 119 121 48 127 63 82 135 62 Z" fill="#728ba7" stroke="#d7efff" stroke-width="4"/>'
  :key==='twin'
  ? '<path d="M92 25 L122 39 134 121 120 148 76 129 62 80 Z M208 25 L178 39 166 121 180 148 224 129 238 80 Z M133 80 L167 80 178 113 122 113 Z" fill="#879abb" stroke="#e0f6ff" stroke-width="4"/>'
  : '<path d="M104 21 L196 21 234 76 262 108 216 145 84 145 38 108 66 76 Z" fill="#8d8ba9" stroke="#e7e5ff" stroke-width="4"/>';
 const engines=key==='hammer'?[80,220]:key==='twin'?[101,199]:[112,188];
 return '<svg viewBox="0 0 300 180" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'
  +'<ellipse cx="150" cy="155" rx="98" ry="12" fill="#091a2c" opacity=".6"/>'
  +wings
  +engines.map(x=>'<rect x="'+(x-18)+'" y="106" width="36" height="48" rx="12" fill="#314c70" stroke="#bbd7e8" stroke-width="3"/><ellipse cx="'+x+'" cy="152" rx="13" ry="9" fill="#73e8ff"/><path d="M'+(x-8)+' 152 L'+x+' 173 L'+(x+8)+' 152" fill="#48dcff" opacity=".7"/>').join('')
  +'<path d="M130 42 L170 42 184 97 150 124 116 97 Z" fill="#334866" stroke="'+color+'" stroke-width="5"/>'
  +'<path d="M139 46 L161 46 171 81 129 81 Z" fill="#9aebff" opacity=".9"/>'
  +'<path d="M118 103 L182 103" stroke="'+color+'" stroke-width="6" stroke-linecap="round"/>'
  +(key==='twin'?'<path d="M91 38 L91 13 M209 38 L209 13" stroke="#a9f5ff" stroke-width="8" stroke-linecap="round"/>':key==='hammer'?'<path d="M150 37 L150 2" stroke="#f6c6ff" stroke-width="12" stroke-linecap="round"/>':'<path d="M150 44 L150 10" stroke="#ffdfa2" stroke-width="6" stroke-linecap="round"/>')
  +'</svg>';
}
function carouselMarkup(){return '<div class="ship-carousel" id="shipCarousel" tabindex="0" role="group" aria-label="Fahrzeug wechseln: nach links oder rechts wischen">'
 +'<button class="ship-chevron left" type="button" aria-label="Vorheriges Fahrzeug">❮</button><div class="ship-slide" id="shipSlide"></div><button class="ship-chevron right" type="button" aria-label="Nächstes Fahrzeug">❯</button>'
 +'<div class="ship-dots" id="shipDots" aria-hidden="true"></div><div class="ship-swipe-hint">← WISCHEN, UM FAHRZEUG ZU WECHSELN →</div></div>'}
function paintCarousel(root=document){
 const slide=root.querySelector('#shipSlide'),dots=root.querySelector('#shipDots');
 if(!slide||!dots)return;
 const cfg=shipCfg(),idx=SHIP_KEYS.indexOf(ship);
 slide.innerHTML='<div class="ship-visual">'+shipArt(ship)+'</div><div class="ship-model-name">'+cfg.name+'</div><div class="ship-model-weapon">'+cfg.weapon+'</div><div class="ship-model-info">'+cfg.desc+'</div>';
 dots.innerHTML=SHIP_KEYS.map((key,i)=>'<span class="'+(i===idx?'active':'')+'"></span>').join('');
}
function stepCarousel(dir){
 const idx=SHIP_KEYS.indexOf(ship);selectShip(SHIP_KEYS[(idx+dir+SHIP_KEYS.length)%SHIP_KEYS.length]);
 paintCarousel(panel);
 if(mode==='shop'){const label=panel.querySelector('#shopVehicleLabel');if(label)label.textContent=shipCfg().name+' · '+shipCfg().weapon}
}
function bindCarousel(root=document){
 const el=root.querySelector('#shipCarousel');if(!el)return;
 // Rebinding can occur on menu restoration or after entering the hangar.
 // Never stack duplicate swipe handlers.
 if(!el.dataset.carouselReady){
  el.dataset.carouselReady='true';
  let origin=null;
  el.addEventListener('pointerdown',e=>{if(e.target.closest?.('.ship-chevron'))return;origin={x:e.clientX,y:e.clientY}});
  el.addEventListener('pointerup',e=>{
   if(!origin)return;
   const dx=e.clientX-origin.x,dy=e.clientY-origin.y;origin=null;
   if(Math.abs(dx)>=38&&Math.abs(dx)>Math.abs(dy)*1.1)stepCarousel(dx<0?1:-1)
  });
  el.addEventListener('pointercancel',()=>origin=null);
  el.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();stepCarousel(e.key==='ArrowRight'?1:-1)}});
  el.querySelector('.ship-chevron.left')?.addEventListener('click',e=>{e.preventDefault();stepCarousel(-1)});
  el.querySelector('.ship-chevron.right')?.addEventListener('click',e=>{e.preventDefault();stepCarousel(1)});
 }
 paintCarousel(root);
}
const originalHTML=panel.innerHTML;
function makeCheckpoint(){return {lv:level,coins,gun,motor,difficulty,quality,ship}}
function save(){savePreview(makeCheckpoint())}
function resetRun(prev){document.body.classList.remove('boss-fight');level=prev?.lv??0;coins=prev?.coins??0;gun=prev?.gun??1;motor=prev?.motor??1;difficulty=prev?.difficulty??difficulty;quality='ultra';ship=prev?.ship??ship;engine.world.setWorldMode(worldForLevel());document.body.classList.toggle('moon-world',lunar());document.body.classList.toggle('zombie-world',zombie());hp=maxHp();travel=0;x=steer=0;boss=null;attackCount=0;bossTimer=0;objects=[];shots=[];bullets=[];spawnTimer=.36;shotTimer=0;invuln=0;fire=boost=false;weather='SUN';lastWeather='SUN';specialCharge=specialVisible()?1:0;boostEnergy=1;boostActive=false;boostWasPressed=false;shieldTime=0;shieldCooldown=0;shieldHP=0;homingTimer=0;engine.loadBoss(-1);engine.setPlayerVariant(ship);setQuality(quality);syncUi()}
function start(resume=false){enableTilt();const prev=resume?readPreview():null;resetRun(prev);mode='play';panel.hidden=true;$('bossHud').hidden=true;save();showMessage(zombie()?'WELT 3 · NACHT DER UNTOTEN':lunar()?'MOND · LANDUNG BESTÄTIGT':'WÜSTENAUTOBAHN',1.8)}
$('start').onclick=()=>{if(readPreview()&&!confirm('Neues Spiel starten? Der Vorschauspielstand wird überschrieben.'))return;start(false)};$('continue').onclick=()=>start(true);
function menuButtons(content){panel.hidden=false;panel.innerHTML=`<div class="menu-content"><div class="eyebrow">STAR RUSH · NEXT-GEN PREVIEW</div>${content}<div class="version">VERSION ${VERSION} · DREI WELTEN PREVIEW</div></div>`}
function rebindMenu(){bindCarousel(panel);$('difficulty').onchange=e=>difficulty=Number(e.target.value);$('start').onclick=()=>{if(readPreview()&&!confirm('Neues Spiel starten?'))return;start(false)};$('continue').onclick=()=>start(true);$('tilt').onclick=enableTilt;syncUi()}
function home(){document.body.classList.remove('boss-fight');mode='menu';fire=boost=boostActive=false;shieldTime=0;shieldHP=0;boss=null;engine.loadBoss(-1);engine.world.setWorldMode('desert');document.body.classList.remove('moon-world','zombie-world');panel.hidden=false;panel.innerHTML=originalHTML;rebindMenu()}
function pause(){if(mode!=='play')return;mode='pause';fire=boost=boostActive=false;menuButtons(`<h1>PAUSE</h1><p class="desc">Deine Mission ist angehalten.</p><button id="resume" class="primary">WEITERFAHREN</button><button id="retry" class="secondary">RETRY · CHECKPOINT</button><button id="hangar" class="secondary">HANGAR</button><button id="mainmenu" class="secondary">HAUPTMENÜ</button>`);$('resume').onclick=()=>{panel.hidden=true;mode='play'};$('retry').onclick=()=>start(true);$('hangar').onclick=shop;$('mainmenu').onclick=home}
$('pause').onclick=pause;
function shop(){mode='shop';fire=boost=boostActive=false;menuButtons(`<h1>HANGAR</h1><p class="desc">Deine Kristalle: ◆ ${coins}<br><strong id="shopVehicleLabel">${shipCfg().name} · ${shipCfg().weapon}</strong></p><div class="picklabel">FAHRZEUGWAHL</div>${carouselMarkup()}<div class="upgrade-detail"><strong>WAFFE MK ${gun} · ${weaponStageName()}</strong><small>MK 3: Doppelfeuer · MK 5: Streufeuer · MK 8: Durchschlag · MK 11: Zielraketen · MK 14: Ultimative Energie</small></div><button id="weapon" class="secondary">WAFFE MK ${Math.min(16,gun+1)} · ${gun*40} ◆</button><div class="upgrade-detail"><strong>ANTRIEB MK ${motor}</strong><small>Agilere Steuerung, mehr Boost und Energie · MK 5: Schutzschild · MK 10: Ausweich-Dash</small></div><button id="drive" class="secondary">ANTRIEB MK ${Math.min(11,motor+1)} · ${motor*50} ◆</button><p class="desc">Spezialangriff ab Waffenstufe 3. Jede weitere Stufe erhöht Schaden, Schussgeschwindigkeit und Energie.</p><button id="resume" class="primary">MISSION FORTSETZEN</button><button id="mainmenu" class="secondary">HAUPTMENÜ</button>`);bindCarousel(panel);$('weapon').disabled=gun>=16||coins<gun*40;$('drive').disabled=motor>=11||coins<motor*50;$('weapon').onclick=()=>{if(gun<16&&coins>=gun*40){coins-=gun*40;gun++;if(gun===3)specialCharge=1;save();shop()}};$('drive').onclick=()=>{if(motor<11&&coins>=motor*50){coins-=motor*50;motor++;boostEnergy=1;save();shop()}};$('resume').onclick=()=>{panel.hidden=true;mode='play';syncUi()};$('mainmenu').onclick=home}
function gameOver(win=false){document.body.classList.remove('boss-fight');mode='over';fire=boost=false;menuButtons(`<div class="eyebrow">${win?'30 LEVELS BEZWUNGEN':'MISSION GESCHEITERT'}</div><h1>${win?'SIEG!':'GAME OVER'}</h1><p class="desc">Level ${Math.min(20,level+1)} · Kristalle ◆ ${coins}<br>${win?'Premium-Welt 1 geschafft.':'Lade den letzten Checkpoint und versuche es erneut.'}</p><button id="retry" class="primary">${win?'ERNEUT SPIELEN':'RETRY · CHECKPOINT'}</button><button id="mainmenu" class="secondary">HAUPTMENÜ</button>`);$('retry').onclick=()=>start(win?false:!!readPreview());$('mainmenu').onclick=home}
function showCredits(){document.body.classList.remove('boss-fight');mode='credits';fire=boost=false;engine.loadBoss(-1);$('bossHud').hidden=true;panel.hidden=false;panel.innerHTML="<div class=\"final-screen future-ending funny-ending\"><div class=\"credits-top future-sky\"><div class=\"sun tech-orb\"></div><div class=\"star star-a\"></div><div class=\"star star-b\"></div><div class=\"futuristic-citadel\"><div class=\"citadel-core\"></div><div class=\"citadel-spire left\"></div><div class=\"citadel-spire right\"></div><div class=\"citadel-bridge\"></div><div class=\"citadel-gate\"></div><div class=\"citadel-light l1\"></div><div class=\"citadel-light l2\"></div><div class=\"citadel-light l3\"></div></div><div class=\"landing-ground\"></div><div class=\"hero-ship hero-ship-landing\"><div class=\"cockpit\"></div><div class=\"engine engine-l\"></div><div class=\"engine engine-r\"></div><div class=\"thruster thruster-l\"></div><div class=\"thruster thruster-r\"></div></div><svg class=\"rescue-princess-svg\" viewBox=\"0 0 124 200\" role=\"img\" aria-label=\"Lächelnde Prinzessin mit futuristischem Kleid und Krone\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"princessDress\" x1=\"0\" x2=\"1\" y1=\"0\" y2=\"1\"><stop stop-color=\"#fff5fa\"/><stop offset=\".48\" stop-color=\"#f3a5db\"/><stop offset=\"1\" stop-color=\"#8279cc\"/></linearGradient><linearGradient id=\"princessHair\" x1=\"0\" x2=\"1\" y1=\"0\" y2=\"1\"><stop stop-color=\"#fff3b5\"/><stop offset=\".62\" stop-color=\"#daa86c\"/><stop offset=\"1\" stop-color=\"#b9785b\"/></linearGradient></defs><ellipse cx=\"62\" cy=\"191\" rx=\"39\" ry=\"7\" fill=\"#15243c\" opacity=\".27\"/><path d=\"M37 145L33 186Q60 199 92 185L86 145Z\" fill=\"#6c5aab\"/><path d=\"M48 174L42 191L57 191L64 169M74 174L74 191L90 191L87 173\" fill=\"#a9eeff\" stroke=\"#f2ffff\" stroke-width=\"2\"/><path d=\"M44 94Q25 119 23 173Q62 195 103 170Q99 120 79 94Z\" fill=\"url(#princessDress)\" stroke=\"#ffedf7\" stroke-width=\"3\"/><path d=\"M42 110Q62 125 82 110M32 148Q62 163 94 148\" fill=\"none\" stroke=\"#96eaff\" stroke-width=\"3\" opacity=\".8\"/><path d=\"M43 93L30 122Q26 131 34 134Q40 137 44 131L51 113M80 95L95 123Q100 130 93 136Q88 139 83 132L73 115\" stroke=\"#f6c6a9\" stroke-width=\"10\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M40 43Q24 66 27 105L42 113L47 88L79 85L85 112L100 105Q100 54 84 40Z\" fill=\"url(#princessHair)\"/><ellipse cx=\"62\" cy=\"70\" rx=\"30\" ry=\"35\" fill=\"#f3c7aa\" stroke=\"#dfa987\" stroke-width=\"2\"/><path d=\"M31 65Q31 28 59 32Q92 27 96 65Q85 48 73 47Q51 59 31 65\" fill=\"url(#princessHair)\"/><path d=\"M39 32L47 17L60 28L73 10L84 29L94 19L91 40Q62 48 37 40Z\" fill=\"#ffe2a1\" stroke=\"#fff9df\" stroke-width=\"3\"/><ellipse cx=\"73\" cy=\"28\" rx=\"6\" ry=\"7\" fill=\"#a5f2ff\" stroke=\"#e9ffff\" stroke-width=\"2\"/><path d=\"M42 69Q49 63 55 69M68 69Q75 63 82 69\" fill=\"none\" stroke=\"#694c57\" stroke-width=\"2\"/><ellipse cx=\"49\" cy=\"71\" rx=\"4\" ry=\"5\" fill=\"#2b5a85\"/><ellipse cx=\"75\" cy=\"71\" rx=\"4\" ry=\"5\" fill=\"#2b5a85\"/><circle cx=\"50\" cy=\"69\" r=\"1.5\" fill=\"#fff\"/><circle cx=\"76\" cy=\"69\" r=\"1.5\" fill=\"#fff\"/><ellipse cx=\"39\" cy=\"81\" rx=\"7\" ry=\"3\" fill=\"#f39aa6\" opacity=\".5\"/><ellipse cx=\"84\" cy=\"81\" rx=\"7\" ry=\"3\" fill=\"#f39aa6\" opacity=\".5\"/><path d=\"M53 88Q62 99 72 88\" fill=\"none\" stroke=\"#c66d79\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M49 105Q62 118 77 105L81 124L62 133L44 125Z\" fill=\"#d7faff\" opacity=\".85\"/></svg><svg class=\"rescue-heart-graphic\" viewBox=\"0 0 110 100\" role=\"img\" aria-label=\"Leuchtendes holografisches Herz\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"rescueHeartFill\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#fff1fd\"/><stop offset=\".48\" stop-color=\"#ff75b9\"/><stop offset=\"1\" stop-color=\"#a866ff\"/></linearGradient></defs><path d=\"M55 89C28 70 4 52 6 29C8 7 37 3 55 24C73 3 102 7 104 29C106 52 82 70 55 89Z\" fill=\"url(#rescueHeartFill)\" stroke=\"#fff6ff\" stroke-width=\"4\"/><path d=\"M24 28Q36 15 45 26\" fill=\"none\" stroke=\"#fff\" stroke-width=\"6\" stroke-linecap=\"round\" opacity=\".75\"/><path d=\"M55 89C28 70 4 52 6 29C8 7 37 3 55 24C73 3 102 7 104 29C106 52 82 70 55 89Z\" fill=\"none\" stroke=\"#79f6ff\" stroke-width=\"2\" opacity=\".8\"/></svg><div class=\"service-robot\" aria-label=\"Kleiner freundlicher Service-Roboter\"><div class=\"robot-antenna\"></div><div class=\"robot-head\"><span class=\"robot-eye\"></span><span class=\"robot-eye\"></span><span class=\"robot-smile\"></span></div><div class=\"robot-body\"><span class=\"robot-core\"></span></div><div class=\"robot-feet\"></div><div class=\"robot-sign\">HELD<br>DES TAGES!<span>★</span></div></div><div class=\"scene-caption fun-caption\">PRINZESSIN GERETTET! · ROBOTER SCHON IM FANCLUB</div></div><div class=\"credits-scroll funny-credits\"><div class=\"credits-content\"><div class=\"eyebrow\">STAR RUSH · WELT 1 GESCHAFFT</div><h1>MISSION GESCHAFFT!</h1><p>Der Wüstenkaiser ist besiegt. Die Prinzessin ist gerettet. Und der kleine Service-Roboter hat offensichtlich schon Fanartikel bestellt.</p><h3>PRODUCER</h3><p><strong>Christoph Gerding</strong><br>Hat alles unter Kontrolle. Meistens.</p><h3>URSPRÜNGLICHE SPIELIDEE</h3><p><strong>Markus Verloh</strong><br>Hatte die Idee. Jetzt fliegen hier überall Feuerbälle herum.</p><h3>SPIELETESTER & TIPPGEBER</h3><p><strong>Matthias Micheel</strong><br>Hat bestimmt wieder irgendwo einen Bug gefunden.</p><h3>MISSIONSPROTOKOLL</h3><p>Prinzessin eingesammelt: ✓<br>Bosse fachgerecht zerlegt: ✓<br>Parkticket für den Gleiter: leider vergessen.</p><h3>DANKE FÜRS SPIELEN!</h3><p>Die Prinzessin ist gerettet. Die nächste Werkstattrechnung leider nicht.</p><div class=\"version\">VERSION %%VERSION%% · WELT 1 PREVIEW</div></div></div><div class=\"credits-actions\"><button id=\"creditsAgain\" class=\"primary\">NOCHMAL SPIELEN</button><button id=\"creditsHome\" class=\"secondary\">HAUPTMENÜ</button></div></div>".replace('%%VERSION%%',VERSION);$('creditsAgain').onclick=()=>start(false);$('creditsHome').onclick=home;
 const next=document.createElement('button');next.id='creditsNext';next.className='primary';next.textContent='WEITER';panel.querySelector('.credits-actions').prepend(next);next.onclick=showWorldQuestion;
 window.setTimeout(()=>{if(mode==='credits'&&level===10)showWorldQuestion()},24000);
}
function showWorldQuestion(){
 if(mode!=='credits')return;mode='question';
 const princess=panel.querySelector('.rescue-princess-svg')?.outerHTML||'';
 panel.innerHTML=`<div class="world-question"><div class="question-stars"></div><div class="question-princess">${princess}</div><div class="question-bubble"><span class="question-label">DIE PRINZESSIN</span><h2>Willst du wirklich schon aufhören?</h2><p>Ich habe gehört, auf dem Mond soll es ziemlich gruselige Aliens geben ...</p></div><div class="question-buttons"><button id="worldStop" class="secondary">JA, AUFHÖREN</button><button id="worldMoon" class="primary">NEIN, ZUM MOND!</button></div></div>`;
 $('worldStop').onclick=home;
 $('worldMoon').onclick=()=>{level=10;resetRun(makeCheckpoint());level=10;engine.world.setWorldMode('moon');document.body.classList.add('moon-world');mode='play';panel.hidden=true;$('bossHud').hidden=true;save();showMessage('WELT 2 · MONDMISSION',2.2)};
}
function showFinalVictory(){
 mode='victory';fire=boost=false;engine.loadBoss(-1);$('bossHud').hidden=true;panel.hidden=false;
 panel.innerHTML="<div class=\"final-screen future-ending funny-ending alien-finale alien-intro\">\n<div class=\"credits-top future-sky alien-sky\">\n<div class=\"question-stars\"></div>\n<div class=\"alien-planet alien-planet-a\"></div><div class=\"alien-planet alien-planet-b\"></div>\n<div class=\"futuristic-citadel alien-citadel\"><div class=\"citadel-core\"></div><div class=\"citadel-spire left\"></div><div class=\"citadel-spire right\"></div><div class=\"citadel-bridge\"></div><div class=\"citadel-gate\"></div><div class=\"citadel-light l1\"></div><div class=\"citadel-light l2\"></div><div class=\"citadel-light l3\"></div></div>\n<div class=\"landing-ground alien-landing\"></div>\n<div class=\"hero-ship hero-ship-landing\"><div class=\"cockpit\"></div><div class=\"engine engine-l\"></div><div class=\"engine engine-r\"></div><div class=\"thruster thruster-l\"></div><div class=\"thruster thruster-r\"></div></div>\n<svg class=\"alien-princess-svg\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 170 240\" role=\"img\" aria-label=\"Elegante Alienprinzessin mit violetter Haut, großen leuchtenden Augen, Krone und glitzerndem Weltraumkleid\">\n<defs><linearGradient id=\"alienDress\" x1=\"0\" x2=\"1\" y1=\"0\" y2=\"1\"><stop stop-color=\"#f1ffff\"/><stop offset=\".45\" stop-color=\"#7cffe1\"/><stop offset=\"1\" stop-color=\"#5a55aa\"/></linearGradient><linearGradient id=\"alienSkin\" x1=\"0\" x2=\"1\" y1=\"0\" y2=\"1\"><stop stop-color=\"#e1beff\"/><stop offset=\"1\" stop-color=\"#8f78cb\"/></linearGradient><linearGradient id=\"alienHair\" x1=\"0\" x2=\"1\" y1=\"0\" y2=\"1\"><stop stop-color=\"#eafcff\"/><stop offset=\".6\" stop-color=\"#b5ecff\"/><stop offset=\"1\" stop-color=\"#5aa3d8\"/></linearGradient></defs>\n<ellipse cx=\"87\" cy=\"229\" rx=\"54\" ry=\"7\" fill=\"#060f27\" opacity=\".55\"/>\n<path d=\"M56 152L47 216Q85 237 128 216L116 150Z\" fill=\"#343a80\"/><path d=\"M56 209L47 231L69 231L83 210M103 209L108 232L131 231L121 207\" fill=\"#d2fff5\" stroke=\"#90d5ff\" stroke-width=\"2\"/>\n<path d=\"M52 119Q28 151 25 218Q82 241 142 216Q132 152 114 119Z\" fill=\"url(#alienDress)\" stroke=\"#d3fff2\" stroke-width=\"4\"/><path d=\"M42 179Q83 193 129 179M53 149Q84 164 116 149\" fill=\"none\" stroke=\"#d9eaff\" stroke-width=\"3\"/><path d=\"M68 134L65 224M101 134L108 224\" stroke=\"#befff4\" stroke-width=\"2\" opacity=\".7\"/>\n<path d=\"M52 123L31 160Q27 171 36 173Q44 176 50 165L65 144M113 126L141 150Q151 158 145 167Q139 173 132 165L101 142\" fill=\"none\" stroke=\"#bca5eb\" stroke-width=\"11\" stroke-linecap=\"round\"/>\n<path d=\"M56 66Q30 84 39 150L57 146L63 112L107 110L120 151L140 148Q137 86 113 68Z\" fill=\"url(#alienHair)\"/>\n<path d=\"M47 64Q34 79 46 107Q56 123 82 128Q111 126 124 105Q137 75 119 61Q107 44 82 45Q61 45 47 64Z\" fill=\"url(#alienSkin)\" stroke=\"#e1cfff\" stroke-width=\"3\"/>\n<path d=\"M45 79Q27 72 26 86Q24 104 48 109M124 78Q145 72 144 87Q146 106 122 108\" fill=\"url(#alienSkin)\" stroke=\"#dfcaff\" stroke-width=\"3\"/>\n<path d=\"M45 65Q52 32 84 37Q120 28 130 67Q113 58 100 59Q74 76 45 65Z\" fill=\"url(#alienHair)\"/>\n<path d=\"M50 44L58 23L72 38L84 10L98 38L116 18L125 43Q87 55 50 44Z\" fill=\"#a2efff\" stroke=\"#e8ffff\" stroke-width=\"3\"/><path d=\"M84 23L92 36L84 46L76 36Z\" fill=\"#f3a5ff\" stroke=\"#fff\" stroke-width=\"2\"/>\n<ellipse cx=\"64\" cy=\"88\" rx=\"14\" ry=\"13\" fill=\"#f7ffff\"/><ellipse cx=\"104\" cy=\"88\" rx=\"14\" ry=\"13\" fill=\"#f7ffff\"/><ellipse cx=\"66\" cy=\"90\" rx=\"9\" ry=\"10\" fill=\"#45d9ca\"/><ellipse cx=\"102\" cy=\"90\" rx=\"9\" ry=\"10\" fill=\"#45d9ca\"/><ellipse cx=\"67\" cy=\"89\" rx=\"4\" ry=\"7\" fill=\"#1a2457\"/><ellipse cx=\"103\" cy=\"89\" rx=\"4\" ry=\"7\" fill=\"#1a2457\"/><circle cx=\"69\" cy=\"85\" r=\"3\" fill=\"#fff\"/><circle cx=\"105\" cy=\"85\" r=\"3\" fill=\"#fff\"/>\n<path d=\"M71 112Q85 123 98 111\" stroke=\"#754d99\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"45\" cy=\"104\" r=\"3\" fill=\"#89efff\"/><circle cx=\"125\" cy=\"103\" r=\"3\" fill=\"#89efff\"/>\n<path d=\"M64 127Q85 146 108 126L113 147L84 161L58 146Z\" fill=\"#c6faff\" opacity=\".85\"/>\n<circle cx=\"52\" cy=\"198\" r=\"3\" fill=\"#fff\"/><circle cx=\"115\" cy=\"184\" r=\"3\" fill=\"#fff\"/><circle cx=\"85\" cy=\"214\" r=\"3\" fill=\"#b0ffff\"/>\n</svg><svg class=\"alien-rescue-heart\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 110 100\" role=\"img\" aria-label=\"Leuchtendes außerirdisches Energieherz\"><defs><linearGradient id=\"aHeart\" x1=\"0\" x2=\"1\" y1=\"0\" y2=\"1\"><stop stop-color=\"#f5ffff\"/><stop offset=\".5\" stop-color=\"#8bffe3\"/><stop offset=\"1\" stop-color=\"#a57cff\"/></linearGradient></defs><path d=\"M55 89C24 69 5 51 6 29C8 8 37 2 55 24C73 2 102 8 104 29C105 51 86 69 55 89Z\" fill=\"url(#aHeart)\" stroke=\"#ecffff\" stroke-width=\"4\"/><path d=\"M23 27Q35 16 44 26\" stroke=\"#fff\" stroke-width=\"6\" stroke-linecap=\"round\" fill=\"none\"/><circle cx=\"55\" cy=\"56\" r=\"11\" fill=\"#f6ffff\" opacity=\".25\"/></svg>\n<div class=\"alien-helper\"><div class=\"alien-helper-antenna\"></div><div class=\"alien-helper-head\"><i></i><i></i><i></i></div><div class=\"alien-helper-body\"></div><div class=\"alien-helper-sign\">ERDENHELD<br>DES MONATS!<span>★</span></div></div>\n<div class=\"scene-caption alien-caption\">ALIENPRINZESSIN GERETTET · INTERGALAKTISCHER HELD</div>\n</div>\n<div class=\"credits-scroll funny-credits alien-credits\"><div class=\"credits-content\">\n<div class=\"eyebrow\">STAR RUSH · WELT 2 FINALE</div><h1>MONDMISSION GESCHAFFT!</h1>\n<p>20 Level gemeistert. Zehn Alien-Bosse vertrieben. Eine außerirdische Prinzessin gerettet. Und kein einziges Parkticket auf dem Mond!</p>\n<h3>PRODUCER</h3><p><strong>Christoph Gerding</strong><br>Held auf zwei Planeten. Muss trotzdem den Müll rausbringen.</p>\n<h3>URSPRÜNGLICHE SPIELIDEE</h3><p><strong>Markus Verloh</strong><br>Wollte eigentlich nur eine kleine Spritztour.</p>\n<h3>SPIELETESTER & TIPPGEBER</h3><p><strong>Matthias Micheel</strong><br>Hat jetzt auch im Weltall die Bugs im Blick.</p>\n<h3>MISSIONSBERICHT</h3><p>Alienprinzessin gerettet: ✓<br>Monster verjagt: ✓<br>Mondkrater vermessen: eher unfreiwillig.</p>\n<h3>GALAKTISCHES DANKESCHÖN!</h3><p>Die Alienprinzessin ist gerettet. Die Tankrechnung kommt per Lichtgeschwindigkeit.</p>\n<div class=\"version\">VERSION %%VERSION%% · WELT 2</div>\n</div></div>\n<div class=\"credits-actions\"><button id=\"alienCreditsAgain\" class=\"primary\">NOCHMAL SPIELEN</button><button id=\"alienCreditsHome\" class=\"secondary\">HAUPTMENÜ</button></div>\n</div>".replace('%%VERSION%%',VERSION);
 $('alienCreditsAgain').onclick=()=>start(false);$('alienCreditsHome').onclick=home;
 const continueButton=document.createElement('button');continueButton.id='alienCreditsNext';continueButton.className='primary';continueButton.textContent='WELT 3 · ZOMBIES';
 panel.querySelector('.credits-actions')?.append(continueButton);
 continueButton.onclick=showZombieQuestion;
 window.setTimeout(()=>{if(mode==='victory'&&level===20)showZombieQuestion()},33000);
 // A standalone rescue stage is shown first; only afterwards does the credit roll begin.
 const finale=panel.querySelector('.alien-finale');
 window.setTimeout(()=>{if(mode==='victory'&&panel.querySelector('.alien-finale')===finale)finale?.classList.remove('alien-intro')},4900);
}
function showZombieQuestion(){
 if(mode!=='victory'||level!==20)return;
 mode='zombie-question';
 const princess=panel.querySelector('.alien-princess-svg')?.outerHTML||'';
 panel.innerHTML=`<div class="world-question zombie-question"><div class="question-stars"></div><div class="question-princess">${princess}</div><div class="question-bubble"><span class="question-label">DIE ALIENPRINZESSIN</span><h2>Willst du wirklich schon nach Hause?</h2><p>Auf einem verlassenen Planeten warten zehn Zombie-Bosse. Und angeblich eine Zombieprinzessin! Traust du dich?</p></div><div class="question-buttons"><button id="zombieStop" class="secondary">JA, GENUG GRUSEL</button><button id="zombieGo" class="primary">NEIN, WELT 3!</button></div></div>`;
 $('zombieStop').onclick=home;
 $('zombieGo').onclick=()=>{resetRun({...makeCheckpoint(),lv:20});mode='play';panel.hidden=true;$('bossHud').hidden=true;save();showMessage('WELT 3 · NACHT DER UNTOTEN!',2.5)};
}
function showZombieFinale(){
 mode='zombie-victory';fire=boost=false;engine.loadBoss(-1);$('bossHud').hidden=true;panel.hidden=false;
 panel.innerHTML="<div class=\"final-screen future-ending funny-ending zombie-finale zombie-intro\">\n<div class=\"credits-top zombie-sky\">\n<div class=\"question-stars\"></div>\n<div class=\"zombie-moon\"></div><div class=\"zombie-bat bat-left\"></div><div class=\"zombie-bat bat-right\"></div>\n<div class=\"futuristic-citadel zombie-castle\"><div class=\"citadel-core\"></div><div class=\"citadel-spire left\"></div><div class=\"citadel-spire right\"></div><div class=\"citadel-bridge\"></div><div class=\"citadel-gate\"></div><div class=\"citadel-light l1\"></div><div class=\"citadel-light l2\"></div><div class=\"citadel-light l3\"></div></div>\n<div class=\"landing-ground zombie-landing\"></div>\n<div class=\"hero-ship hero-ship-landing\"><div class=\"cockpit\"></div><div class=\"engine engine-l\"></div><div class=\"engine engine-r\"></div><div class=\"thruster thruster-l\"></div><div class=\"thruster thruster-r\"></div></div>\n<svg class=\"zombie-princess-svg\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 170 244\" role=\"img\" aria-label=\"Charmante Zombieprinzessin mit grüner Haut, funkelnder Krone, violettem Haar und elegantem dunklem Kleid\">\n<defs><linearGradient id=\"zSkin\" x1=\"0\" x2=\"1\" y1=\"0\" y2=\"1\"><stop stop-color=\"#cdf5b3\"/><stop offset=\"1\" stop-color=\"#7dba86\"/></linearGradient><linearGradient id=\"zDress\" x1=\"0\" x2=\"1\" y1=\"0\" y2=\"1\"><stop stop-color=\"#d9ffe3\"/><stop offset=\".35\" stop-color=\"#677e67\"/><stop offset=\"1\" stop-color=\"#472a53\"/></linearGradient><linearGradient id=\"zHair\" x1=\"0\" x2=\"1\" y1=\"0\" y2=\"1\"><stop stop-color=\"#e1b5ed\"/><stop offset=\"1\" stop-color=\"#6b478d\"/></linearGradient></defs>\n<ellipse cx=\"85\" cy=\"228\" rx=\"52\" ry=\"7\" fill=\"#030707\" opacity=\".6\"/>\n<path d=\"M56 155L47 216Q85 235 127 218L116 155Z\" fill=\"#35443a\"/><path d=\"M59 211L50 234L71 233L84 209M101 209L106 234L128 233L117 208\" fill=\"#a2c6a9\" stroke=\"#bedeb6\" stroke-width=\"2\"/>\n<path d=\"M50 125Q30 155 26 218Q80 239 142 218Q135 160 119 122Z\" fill=\"url(#zDress)\" stroke=\"#bce6c5\" stroke-width=\"4\"/><path d=\"M34 198Q86 206 130 195M48 167Q86 178 121 165\" fill=\"none\" stroke=\"#93c394\" stroke-width=\"3\"/><path d=\"M84 135L75 226M98 150L112 221\" stroke=\"#ddf4b4\" stroke-width=\"2\" opacity=\".7\"/>\n<path d=\"M48 129L30 162Q24 173 35 175Q44 178 49 164L62 145M120 129L142 157Q150 166 144 174Q136 180 130 167L104 148\" fill=\"none\" stroke=\"url(#zSkin)\" stroke-width=\"11\" stroke-linecap=\"round\"/>\n<path d=\"M50 61Q33 74 40 136L55 138L59 107L110 103L122 139L139 134Q136 78 119 60Z\" fill=\"url(#zHair)\"/>\n<path d=\"M46 66Q33 83 48 110Q62 129 84 127Q113 125 127 101Q137 72 117 58Q82 35 46 66Z\" fill=\"url(#zSkin)\" stroke=\"#e0e9c2\" stroke-width=\"3\"/>\n<path d=\"M48 66Q51 38 86 41Q119 37 129 65Q101 58 86 64Q61 76 48 66\" fill=\"url(#zHair)\"/>\n<path d=\"M52 48L59 25L73 41L86 13L99 41L115 24L124 48Q87 59 52 48Z\" fill=\"#dbe8a8\" stroke=\"#f9ffd5\" stroke-width=\"3\"/><path d=\"M85 28L93 40L85 49L77 40Z\" fill=\"#93fa85\" stroke=\"#fff\" stroke-width=\"2\"/>\n<path d=\"M52 83Q64 75 78 84M92 84Q104 76 118 82\" fill=\"none\" stroke=\"#506c5a\" stroke-width=\"2\"/>\n<ellipse cx=\"65\" cy=\"91\" rx=\"13\" ry=\"12\" fill=\"#f3f6cc\"/><ellipse cx=\"104\" cy=\"90\" rx=\"13\" ry=\"12\" fill=\"#f3f6cc\"/><ellipse cx=\"66\" cy=\"93\" rx=\"7\" ry=\"8\" fill=\"#aaff7d\"/><ellipse cx=\"103\" cy=\"92\" rx=\"7\" ry=\"8\" fill=\"#aaff7d\"/><ellipse cx=\"67\" cy=\"92\" rx=\"3.5\" ry=\"5\" fill=\"#274737\"/><ellipse cx=\"103\" cy=\"91\" rx=\"3.5\" ry=\"5\" fill=\"#274737\"/><circle cx=\"69\" cy=\"88\" r=\"2\" fill=\"#fff\"/><circle cx=\"105\" cy=\"87\" r=\"2\" fill=\"#fff\"/>\n<path d=\"M72 112Q84 122 98 110\" stroke=\"#4d6550\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M81 117L84 122L87 115\" fill=\"#fffbd6\"/><path d=\"M48 105L56 103\" stroke=\"#50775b\" stroke-width=\"2\"/><path d=\"M115 103L123 105\" stroke=\"#50775b\" stroke-width=\"2\"/>\n<path d=\"M61 132Q85 145 109 131L113 147L85 160L56 148Z\" fill=\"#bdebc3\" opacity=\".87\"/>\n<circle cx=\"65\" cy=\"176\" r=\"3\" fill=\"#d6ffb5\"/><circle cx=\"104\" cy=\"201\" r=\"3\" fill=\"#a7e4c9\"/>\n</svg><svg class=\"zombie-rescue-heart\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 110 100\" role=\"img\" aria-label=\"Leuchtendes grünes Herz\"><defs><linearGradient id=\"zHeart\" x1=\"0\" x2=\"1\" y1=\"0\" y2=\"1\"><stop stop-color=\"#f6ffbc\"/><stop offset=\".5\" stop-color=\"#8eff94\"/><stop offset=\"1\" stop-color=\"#7ccfbd\"/></linearGradient></defs><path d=\"M55 89C26 70 5 52 6 29C8 8 37 4 55 24C73 4 102 8 104 29C105 52 85 70 55 89Z\" fill=\"url(#zHeart)\" stroke=\"#f1ffe2\" stroke-width=\"4\"/><path d=\"M22 30Q34 16 45 26\" stroke=\"#fff\" stroke-width=\"6\" fill=\"none\" stroke-linecap=\"round\"/></svg>\n<div class=\"zombie-helper\"><div class=\"zombie-helper-head\"><i></i><i></i></div><div class=\"zombie-helper-body\"></div><div class=\"zombie-helper-sign\">ICH BIN<br>HIN UND WEG!<span>☠</span></div></div>\n<div class=\"scene-caption zombie-caption\">ZOMBIEPRINZESSIN GERETTET · ALLES NOCH MAL GUT GEGANGEN!</div>\n</div>\n<div class=\"credits-scroll funny-credits zombie-credits\"><div class=\"credits-content\">\n<div class=\"eyebrow\">STAR RUSH · WELT 3 FINALE</div><h1>30 LEVEL GESCHAFFT!</h1>\n<p>Eine Zombieapokalypse gestoppt, zehn Untoten-Bosse besiegt und die Zombieprinzessin gerettet. Das muss dir erst mal einer nachmachen!</p>\n<h3>PRODUCER</h3><p><strong>Christoph Gerding</strong><br>Spielt sogar auf dem Friedhof nicht nach den Regeln.</p>\n<h3>URSPRÜNGLICHE SPIELIDEE</h3><p><strong>Markus Verloh</strong><br>Hat sich die Sache vermutlich weniger bissig vorgestellt.</p>\n<h3>SPIELETESTER & TIPPGEBER</h3><p><strong>Matthias Micheel</strong><br>Findet Bugs. Sogar unter Grabsteinen.</p>\n<h3>ZOMBIE-WITZ DES TAGES</h3><p>Warum sind Zombies so schlechte Geheimnisträger?<br><strong>Weil sie immer alles ausplaudern – sobald man ihnen auf den Zahn fühlt!</strong></p>\n<h3>MISSION ERFÜLLT</h3><p>Zombieprinzessin gerettet: ✓<br>Friedhof aufgeräumt: ✓<br>Lebend zurückgekehrt: knapp!</p>\n<h3>DANKE FÜRS SPIELEN!</h3><p>Die Zombieprinzessin ist gerettet. Jetzt wird erst mal ausgeschlafen. Wenn uns die Untoten lassen.</p>\n<div class=\"version\">VERSION %%VERSION%% · WELT 3</div>\n</div></div>\n<div class=\"credits-actions\"><button id=\"zombieCreditsAgain\" class=\"primary\">NOCHMAL SPIELEN</button><button id=\"zombieCreditsHome\" class=\"secondary\">HAUPTMENÜ</button></div>\n</div>".replace('%%VERSION%%',VERSION);
 $('zombieCreditsAgain').onclick=()=>start(false);
 $('zombieCreditsHome').onclick=home;
 const finale=panel.querySelector('.zombie-finale');
 window.setTimeout(()=>{if(mode==='zombie-victory'&&panel.querySelector('.zombie-finale')===finale)finale?.classList.remove('zombie-intro')},5200);
}
function damage(){
 if(shieldTime>0&&shieldHP>0){
  shieldHP--;invuln=Math.max(invuln,.18);
  if(shieldHP===0)shieldTime=0;
  showMessage(shieldHP?'SCHILD ABSORBIERT TREFFER!':'SCHILDBRUCH!',.52);
  return;
 }
 if(invuln>0)return;
 hp--;invuln=1.03;showMessage('TREFFER!',.5);if(hp<=0)gameOver(false)
}
function makeObject(type){const lanes=[-4.24,-2.12,0,2.12,4.24],id=nextId(),x=lanes[Math.floor(Math.random()*lanes.length)],phase=Math.random()*6.28;if(type==='heart'||type==='gem'||type==='crate'||type==='car')return {id,type,x,z:-120,rot:0,spin:type==='car'?0.2:0,phase};const obj={id,type,x,z:-94-Math.random()*12,phase,enemy:true,aim:0,shootCd:2.0+Math.random()*1.7,shoot:type==='zombieGhost'?true:type==='enemyDrone'||type==='moonWraith'?Math.random()<.68:type==='enemyBuggy'||type==='moonCrawler'?Math.random()<.42:Math.random()<.26};if(type==='zombieWalker'){obj.speed=54+Math.random()*7;obj.weave=.13;obj.shoot=Math.random()<.2}else if(type==='zombieRunner'){obj.speed=78+Math.random()*10;obj.weave=.42;obj.shoot=Math.random()<.30}else if(type==='zombieCrawler'){obj.speed=69+Math.random()*8;obj.weave=.3;obj.shoot=Math.random()<.18}else if(type==='zombieGhost'){obj.speed=59+Math.random()*8;obj.weave=.4;obj.hover=true;obj.shoot=true}else if(type==='moonMite'){obj.speed=70+Math.random()*12;obj.weave=.2+Math.random()*.4;obj.hover=false}else if(type==='moonCrawler'){obj.speed=59+Math.random()*9;obj.weave=.18+Math.random()*.3}else if(type==='moonWraith'){obj.speed=55+Math.random()*8;obj.hover=true;obj.shoot=true}else if(type==='enemyBike'){obj.speed=64+Math.random()*9;obj.weave=(Math.random()>.5?1:-1)*(0.3+Math.random()*0.3)}else if(type==='enemyBuggy'){obj.speed=60+Math.random()*9;obj.weave=(Math.random()>.5?1:-1)*(0.15+Math.random()*0.24)}else{obj.speed=58+Math.random()*9;obj.hover=true;obj.shoot=true;}return obj}
function spawnObject(){const r=Math.random();let types=[];if(r<LEVELS[difficulty].heart)types=['heart'];else if(r<.39)types=['gem'];else if(r<.47)types=['crate'];else if(r<.53)types=['car'];else if(zombie()){if(r<.68)types=['zombieWalker'];else if(r<.79)types=['zombieRunner'];else if(r<.89)types=['zombieCrawler'];else types=['zombieGhost']}else if(lunar()){if(r<.68)types=['moonCrawler'];else if(r<.87)types=['moonWraith'];else types=['moonMite']}else{if(r<.69)types=['enemyBike'];else if(r<.89)types=['enemyBuggy'];else types=['enemyDrone']}types.forEach(t=>objects.push(makeObject(t)));if(Math.random()>.83&&!boss){const squad=zombie()?['zombieRunner','zombieGhost']:lunar()?['moonMite','moonWraith']:Math.random()>.5?['enemyBike','enemyBike']:['enemyBuggy','enemyDrone'];squad.forEach(t=>objects.push(makeObject(t)))}}
function bossStart(){document.body.classList.add('boss-fight');const bossHp=Math.round((110+level*17)*LEVELS[difficulty].attack*(1+Math.max(0,gun-1)*.12)*bossHealthScale());const design=bossDesign(level),total=design.parts;
 const partHp=Math.max(12,Math.round(bossHp*(total>=4?.075:.11)));
 boss={kind:level,x:0,z:-125,hp:bossHp,max:bossHp,clock:0,attack:1.0/bossAggression(),telegraph:0,pattern:null,burst:null,approaching:true,design,phase:1,parts:Array.from({length:total},(_,i)=>({hp:partHp,max:partHp,offset:(i-(total-1)/2)*1.32})),phaseFlash:0};engine.loadBoss(level);$('bossHud').hidden=false;showMessage(currentBossName(),1.7)}
function shootBoss(b){
 const type=attackFor(b);
 b.pattern={type,time:Math.max(.55,.95/Math.sqrt(bossAggression()))};
 $('telegraph').textContent=bossTelegraph(type)+' · AUSWEICHEN!';
 $('telegraph').style.color='#ffe68b';
}
function bossVolley(b,p,round=0){
 if(!p||b.approaching)return;
 const speed=33*LEVELS[difficulty].attack*dangerScale()*(1+.024*level);
 const emit=(tx,options={})=>{
  if(bullets.length>=maxBossProjectiles)return;
  const v=speed*(options.speed||1),dist=Math.max(26,3.8-b.z);
  bullets.push({id:nextId(),x:b.x,z:b.z+.8,vx:(tx-b.x)/dist*v,vz:v,r:options.radius||.29,
   special:!!(options.homing||options.gravity||options.poison||options.slow),
   alien:lunar(),zombie:zombie(),homing:!!options.homing,gravity:!!options.gravity,
   slow:!!options.slow,poison:!!options.poison,drain:!!options.drain,tag:p.type});
 };
 const summon=(type,count)=>{
  if(objects.filter(o=>o.bossSummon&&!o.dead).length>=maxBossSummons)return;
  for(let i=0;i<count&&objects.filter(o=>o.bossSummon&&!o.dead).length<maxBossSummons;i++){
   const o=makeObject(type);o.z=-67-i*6;o.x=clamp(b.x+(i===0?-2:2),-4.8,4.8);
   o.shoot=false;o.bossSummon=true;o.speed=Math.min(75,o.speed||64);objects.push(o);
  }
 };
 bossAttackPattern(b,p.type,round,x,emit,summon);
}
function bossFire(b){
 const p=b.pattern;if(!p)return;
 bossVolley(b,p,0);
 const extra=Math.min(2,Math.max(0,bossVolleyCount()-1));
 b.burst=extra?{pattern:{...p},remaining:extra,timer:.28,round:0}:null;
 b.pattern=null;$('telegraph').textContent='';
}
function bossHit(b,s){
 const living=b.parts.filter(p=>p.hp>0);
 const part=living.find(p=>Math.abs(s.x-(b.x+p.offset))<.64);
 const damage=s.damage*(s.pierce?1.23:1);
 if(part){
  part.hp=Math.max(0,part.hp-damage*1.35);
  b.hp-=damage*1.14;
  if(part.hp===0){b.hp-=b.max*.025;showMessage(b.design.partName+' ZERSTOERT!',.7)}
 }else b.hp-=damage*(living.length?.82:1.18);
 s.dead=true;
 engine.flash(new engine.player.group.position.constructor(s.x,1.5,b.z),
   part?0xffdc87:s.ultimate?0xb6fff9:s.variant==='lance'?0x75e3ff:s.variant==='plasma'?0xff9f4c:0x65ffe3);
}
function enemyFire(o){const tx=clamp(x+(Math.random()-.5)*2.1,-5.6,5.6),dist=Math.max(10,Math.abs(3.8-o.z)),speed=(o.type==='zombieGhost'?27:o.type==='enemyDrone'||o.type==='moonWraith'?25:21)*dangerScale();bullets.push({id:nextId(),x:o.x,z:o.z+.4,vx:(tx-o.x)/dist*speed,vz:speed,r:o.type==='enemyDrone'?.27:.24,enemy:true,alien:lunar(),zombie:zombie()});o.shootCd=((o.type==='enemyDrone'||o.type==='moonWraith'||o.type==='zombieGhost')?2.75:3.4)/dangerScale()+Math.random()*1.4}
function completeBoss(){document.body.classList.remove('boss-fight');coins+=100+level*24;level++;hp=Math.min(maxHp(),hp+1);engine.loadBoss(-1);boss=null;bullets=[];shots=[];$('bossHud').hidden=true;save();if(level===10){showCredits()}else if(level===20){showFinalVictory()}else if(level>=30){showZombieFinale()}else{showMessage('CHECKPOINT GESPEICHERT',1.4);shop()}}
function hitObject(o,s){
 if(o.dead||s.dead)return;
 if(s.pierce){
  if(!s.hitIds)s.hitIds=new Set();
  if(s.hitIds.has(o.id))return;
  s.hitIds.add(o.id);s.pierces=(s.pierces||1)-1;
  if(s.pierces<=0)s.dead=true
 }else s.dead=true;
 o.dead=true;coins+=o.enemy?6:3;
 engine.explodeAt({x:o.x,y:o.type==='enemyDrone'?1.25:.8,z:o.z},false,s.ultimate?0x73ffea:o.type==='enemyDrone'?0x7be8ff:0xff7a24);
 if(s.splash){
  let splashed=0;for(const other of objects){
   if(other===o||other.dead||!other.enemy)continue;
   if(Math.hypot(other.x-o.x,(other.z-o.z)*.35)<=s.splash){
    other.dead=true;coins+=6;engine.explodeAt({x:other.x,y:.8,z:other.z},false,0x93f6ec);if(++splashed>=3)break;
   }
  }
 }
}
function createWeaponShot(sx,heading,damage,spd,variant,extra={}){
 if(shots.length>=maxShots)return;
 shots.push({id:nextId(),x:sx,z:.65,v:spd,vx:heading,damage,size:extra.size||1.02,variant,charge:false,...extra});
}
function spawnPrimaryShots(){
 const cfg=shipCfg(),stage=weaponStage(),power=cfg.damage*(1+Math.max(0,gun-1)*.31),spd=cfg.speed+gun*2.7;
 if(stage==='basic'){
  if(cfg.mode==='double'){for(const dx of [-.42,.42])createWeaponShot(x+dx,0,power*.78,spd,cfg.variant,{size:.9})}
  else createWeaponShot(x,0,power,spd,cfg.variant,{size:cfg.mode==='heavy'?1.2:1.04});
 }else if(stage==='double'){
  for(const dx of [-.47,.47])createWeaponShot(x+dx,0,power*.78,spd,cfg.variant,{size:.94+gun*.012});
 }else if(stage==='scatter'){
  const spread=[-.045,0,.045];
  for(let i=0;i<spread.length;i++)createWeaponShot(x+spread[i]*3,spread[i],power*(i===1?1.12:.83),spd,'scatter',{size:1+gun*.018});
 }else if(stage==='pierce'){
  for(const dx of [-.34,.34]){
   createWeaponShot(x+dx,0,power*1.14,spd*1.18,'pierce',{size:1.16+gun*.015,pierce:true,pierces:3});
  }
 }else if(stage==='homing'){
  for(const dx of [-.44,.44])createWeaponShot(x+dx,0,power*.96,spd*1.13,'pierce',{size:1.16,pierce:true,pierces:2});
  if(homingTimer<=0){createWeaponShot(x,0,power*1.45,spd*.85,'homing',{size:1.34,homing:true,splash:1.8});homingTimer=.72-(gun-11)*.08}
 }else{
  for(const dx of [-.6,0,.6])createWeaponShot(x+dx,dx*.033,power*.86,spd*1.16,'ultimate',{size:1.42+gun*.018,ultimate:true,pierce:true,pierces:3,splash:2.1});
  if(homingTimer<=0){createWeaponShot(x,0,power*1.8,spd*.85,'homing',{size:1.4,homing:true,splash:2.1});homingTimer=.68}
 }
}
function triggerSpecial(){
 if(mode!=='play'||!specialReady())return;
 const cfg=shipCfg(),dmg=cfg.specialDamage+gun*1.95,size=cfg.specialSize+(gun-3)*.10;
 specialCharge=0;
 const variant=gun>=14?'ultimate':'nova',splash=gun>=8?2.25:0;
 if(ship==='twin'){for(const sx of [x-.62,x+.62])createWeaponShot(sx,0,dmg*.85,88,variant,{size,charge:true,big:true,splash,ultimate:gun>=14})}
 else if(ship==='hammer')createWeaponShot(x,0,dmg*1.2,82,variant,{size:size*1.1,charge:true,big:true,splash,ultimate:gun>=14});
 else createWeaponShot(x,0,dmg,86,variant,{size,charge:true,big:true,splash,ultimate:gun>=14});
 showMessage(cfg.special+' ABGEFEUERT!',.55);syncUi()
}
function update(dt){if(mode!=='play')return;shieldCooldown=Math.max(0,shieldCooldown-dt);shieldTime=Math.max(0,shieldTime-dt);if(shieldTime<=0)shieldHP=0;homingTimer=Math.max(0,homingTimer-dt);
 const initialBoost=boost&&!boostWasPressed&&boostEnergy>.08;
 if(initialBoost&&motor>=5&&shieldCooldown<=0){
  shieldTime=shieldDuration();shieldCooldown=shieldCooldownMax();shieldHP=shieldMaxHP();invuln=Math.max(invuln,.18);
  if(motor>=10){x=clamp(x+(steer*4.5-x)*.64,-5.7,5.7);showMessage('HYPER-DASH + SCHUTZSCHILD',.7)}
  else showMessage('BOOST-SCHUTZSCHILD AKTIV',.7)
 }
 boostWasPressed=boost;
 boostActive=boost&&boostEnergy>.005;
 if(boostActive)boostEnergy=Math.max(0,boostEnergy-dt/boostDuration());
 else boostEnergy=Math.min(1,boostEnergy+dt*boostRecharge());
 const speed=(boostActive?(1.55+motor*.065):1)*(1+motor*.024),run=dt*speed;travel+=run;weather=(zombie()?zombieWeatherNames:lunar()?moonWeatherNames:weatherNames)[Math.floor(travel/19+level*.45)%weatherNames.length];if(weather!==lastWeather){if(weather==='DUST')showMessage('SANDSTURM – SICHT EINGESCHRÄNKT!',1.4);if(weather==='METEOR')showMessage('METEORITEN IN SICHT!',1.1);if(weather==='LUNAR_DUST')showMessage('MONDSTAUB-WIRBEL!',1.1);if(weather==='GRAVE_FOG')showMessage('GRABNEBEL ZIEHT AUF!',1.1);if(weather==='BLOOD_RAIN')showMessage('BLUTREGEN!',1.1);if(weather==='ECLIPSE')showMessage('DIE SONNE VERDUNKELT SICH!',1.1);lastWeather=weather}if(specialVisible())specialCharge=Math.min(1,specialCharge+dt*(shipCfg().charge+Math.max(0,gun-3)*.025));x+=(steer*4.5-x)*Math.min(1,dt*(8+motor*1.45));invuln=Math.max(0,invuln-dt);spawnTimer-=run;shotTimer-=dt;if(!boss){bossTimer+=run;if(bossTimer>=18){bossTimer=0;bossStart()}else if(spawnTimer<=0){spawnObject();spawnTimer=.74/dangerScale()}}if(fire&&shotTimer<=0){spawnPrimaryShots();shotTimer=shipCfg().cooldown/Math.sqrt(1+Math.max(0,gun-1)*.28)}
for(const o of objects){if(o.enemy){o.z+=dt*(o.speed||60)*speed*dangerScale();o.aim=clamp(Math.atan2((x-o.x),Math.max(1,3.8-o.z)),-.26,.26);if(['enemyBike','enemyBuggy','moonCrawler','moonMite','zombieWalker','zombieRunner','zombieCrawler'].includes(o.type))o.x=clamp(o.x+Math.sin(travel*8+o.phase)*o.weave*dt,-5.5,5.5);if(o.type==='enemyDrone'||o.type==='moonWraith'||o.type==='zombieGhost')o.x=clamp(o.x+Math.sin(travel*5+o.phase)*.9*dt,-5.7,5.7);o.shootCd-=dt;if(o.shoot&&o.z>-58&&o.z<-20&&o.shootCd<=0&&bullets.filter(b=>b.enemy&&!b.dead).length<maxEnemyShots())enemyFire(o)}else o.z+=dt*31*speed;if(o.z>1.8&&o.z<5.8&&Math.abs(o.x-x)<(o.enemy?1.18:1.08)){o.dead=true;if(o.type==='heart')hp=Math.min(maxHp(),hp+1);else if(o.type==='gem')coins+=5;else if(o.enemy){engine.explodeAt({x:o.x,y:o.type==='enemyDrone'?1.2:.8,z:o.z},false,o.type==='enemyDrone'?0x7be8ff:0xff6f2b);damage()}else damage()}}
for(const s of shots){const oldZ=s.z;s.z-=dt*s.v;if(s.vx)s.x+=s.vx*dt*s.v;if(s.homing){const targets=objects.filter(o=>o.enemy&&!o.dead&&o.z<s.z).sort((a,b)=>Math.hypot(a.x-s.x,(a.z-s.z)*.2)-Math.hypot(b.x-s.x,(b.z-s.z)*.2));const target=boss?boss:targets[0];if(target)s.x+=clamp(target.x-s.x,-dt*(6+gun*.4),dt*(6+gun*.4))}for(const o of objects){if(s.dead)break;if(!o.dead&&o.type!=='gem'&&o.type!=='heart'&&(!s.hitIds||!s.hitIds.has(o.id))&&o.z>=s.z-1.6&&o.z<=oldZ+1.6&&Math.abs(s.x-o.x)<1.25+(s.size-.9)*.6)hitObject(o,s)}if(boss&&!s.dead&&oldZ>=boss.z-5&&s.z<=boss.z+2&&Math.abs(s.x-boss.x)<2.2+level*.018+(s.charge?.4:0)){bossHit(boss,s);if(boss.hp<=0){mode='explosion';fire=boost=false;bullets=[];shots=[];$('bossHud').hidden=true;const duration=engine.explodeBoss(boss.kind,boss.x,boss.z);showMessage([9,19,29].includes(boss.kind)?'FINALER BOSS ZERSTÖRT!':'BOSS ZERSTÖRT!',1.35);window.setTimeout(()=>{if(mode==='explosion')completeBoss()},Math.ceil(Math.min(duration,3.25)*1000));break}}if(s.z<-132)s.dead=true}
if(boss){
 boss.clock+=dt;
 if(boss.approaching){
  boss.z=Math.min(-48,boss.z+dt*(26+motor*.8));
  if(boss.z>=-48){boss.z=-48;boss.approaching=false;boss.attack=Math.max(boss.attack,.35)}
 }else{
  const k=boss.kind;
  const tempo=[3,6,12,16,20,23,25].includes(k)?1.65:1;
  boss.x=Math.sin(boss.clock*(.70+level*.038)*tempo)*3.2;
 }
 const nextPhase=bossPhase(boss);
 if(nextPhase!==boss.phase){
  boss.phase=nextPhase;boss.pattern=null;boss.burst=null;
  boss.attack=.9;bullets=bullets.filter(q=>q.enemy);
  showMessage('BOSS PHASE '+boss.phase+' · '+bossTelegraph(attackFor(boss)),1.0);
 }
 boss.attack-=dt;
 if(!boss.approaching&&boss.burst){
  boss.burst.timer-=dt;
  if(boss.burst.timer<=0){
   const burst=boss.burst;
   burst.round++;bossVolley(boss,burst.pattern,burst.round);
   burst.remaining--;
   if(burst.remaining<=0)boss.burst=null;
   else burst.timer=.22/Math.sqrt(bossAggression());
  }
 }
 if(!boss.approaching&&boss.pattern){boss.pattern.time-=dt;if(boss.pattern.time<=0)bossFire(boss)}
 else if(!boss.approaching&&!boss.burst&&boss.attack<=0){
  shootBoss(boss);
  boss.attack=(boss.phase>=2?2.45:3.05)/(LEVELS[difficulty].attack*(zombie()?1.12:lunar()?1.08:1)*dangerScale()*Math.sqrt(bossAggression()));
 }
}
for(const b of bullets){
 if(b.homing){const d=clamp(x-b.x,-dt*2.7,dt*2.7);b.x+=d}
 if(b.gravity&&b.z>-17&&b.z<7){x=clamp(x+clamp(b.x-x,-1,1)*dt*.6,-4.7,4.7)}
 b.x+=b.vx*dt;b.z+=b.vz*(b.slow?.72:1)*dt;if(b.z>1.8&&b.z<5.8&&Math.abs(b.x-x)<(1.0+b.r)){b.dead=true;engine.explodeAt({x:b.x,y:.95,z:b.z},false,b.special?0xc571ff:b.enemy?0x76d8ff:0xff9150);damage();if(b.drain&&boss)boss.hp=Math.min(boss.max*.55,boss.hp+boss.max*.0015)}if(b.z>17)b.dead=true}
objects=objects.filter(o=>!o.dead&&o.z<18);shots=shots.filter(s=>!s.dead);bullets=bullets.filter(b=>!b.dead);if(boss){$('bossBar').style.width=100*clamp(boss.hp/boss.max,0,1)+'%';$('bossPercent').textContent=Math.round(100*clamp(boss.hp/boss.max,0,1))+'%';$('bossName').textContent=currentBossName()+' · '+(level+1)+'/30';$('bossMechanic').textContent='PHASE '+boss.phase+(boss.design.phase3?' / 3':' / 2')+' · '+boss.design.partName+': '+boss.parts.filter(p=>p.hp>0).length+'/'+boss.parts.length}}
function drawOverlay(){$('devSkip').hidden=!['menu','play','pause','shop'].includes(mode);ctx.clearRect(0,0,390,844);if(notice&&performance.now()>noticeUntil){$('banner').style.opacity=0;notice=''}$('healthNum').textContent=hp+'/'+maxHp();$('healthBar').style.width=100*clamp(hp/maxHp(),0,1)+'%';$('healthBar').style.background=hp/maxHp()<.34?'#ff536e':'linear-gradient(90deg,#23bd91,#86ffd1)';$('money').textContent='◆ '+coins;$('level').textContent='WELT '+(zombie()?3:lunar()?2:1)+' · LEVEL '+Math.min(30,level+1)+'/30';$('shipName').textContent=shipCfg().label;$('shipWeapon').textContent=shipCfg().weapon;const weatherTag=$('weatherTag');if(mode==='play'&&weather!=='SUN'&&weather!=='VACUUM'&&weather!=='HAUNTED'){weatherTag.hidden=false;weatherTag.textContent=weather==='GRAVE_FOG'?'GRABNEBEL':weather==='BLOOD_RAIN'?'BLUTREGEN':weather==='ECLIPSE'?'FINSTERNIS':weather==='METEOR'?'METEORITEN':weather==='LUNAR_DUST'?'MONDSTAUB':weather==='DUST'?'SANDSTURM · SICHT SCHLECHT':weather==='RAIN'?'REGEN':weather==='FOG'?'NEBEL':weather==='HAIL'?'HAGEL':'SCHNEE';}else weatherTag.hidden=true;const driveTag=$('upgradeStatus');if(driveTag){driveTag.hidden=mode!=='play';driveTag.textContent='WAFFE MK '+gun+' · '+weaponStageName()}
 const meter=$('driveMeters');if(meter){
  meter.hidden=mode!=='play';
  $('boostMeter').style.width=Math.round(boostEnergy*100)+'%';
  $('boostMeterText').textContent=Math.round(boostEnergy*100)+'%';
  const shieldReady=motor>=5&&(shieldTime>0||shieldCooldown<=0);
  const shieldPct=motor<5?0:shieldTime>0?100*shieldTime/shieldDuration():100*(1-shieldCooldown/shieldCooldownMax());
  $('shieldMeter').style.width=Math.round(clamp(shieldPct,0,100))+'%';
  $('shieldMeterText').textContent=motor<5?'AB MK 5':shieldTime>0?shieldHP+'/'+shieldMaxHP()+' TREFFER':shieldReady?'BEREIT':Math.ceil(shieldCooldown)+'s';
  meter.classList.toggle('shield-on',shieldTime>0);
 }const sf=$('superFire');sf.hidden=!specialVisible();if(specialVisible()){sf.disabled=!specialReady();const pct=Math.round(specialCharge*100);sf.innerHTML=specialReady()?`✹ ${shipCfg().special}`:`✹ AUFLADEN ${pct}%`;}}
function loop(t){const dt=Math.min(.04,(t-last)/1000||.016);last=t;update(dt);engine.render({playing:mode==='play',x,travel,steer,boost:boostActive,shield:shieldTime>0,boss:mode==='explosion'?null:boss,objects,shots,bullets,weather,onQualityDrop:()=>{quality='performance';showMessage('GRAFIK AUTOMATISCH ANGEPASST',1.7)}},dt);drawOverlay();requestAnimationFrame(loop)}

function skipNineLevels(){
 if(!['menu','play','pause','shop'].includes(mode))return;
 if(!confirm('ENTWICKLER: 9 Level überspringen und direkt zum nächsten Endboss springen?'))return;
 if(mode==='menu')start(false);
 const end=level>=20?29:level>=10?19:9;
 level=Math.min(end,level+9);
 // Developer progression: grant power appropriate to the target level, never downgrade earned upgrades.
 gun=Math.max(gun,Math.min(16,1+Math.floor(level/2)));
 motor=Math.max(motor,Math.min(11,1+Math.floor(level/3)));
 hp=maxHp();invuln=2;specialCharge=1;shotTimer=0;attackCount=0;boostEnergy=1;boostActive=false;boostWasPressed=false;shieldTime=0;shieldCooldown=0;shieldHP=0;homingTimer=0;
 engine.loadBoss(-1);boss=null;objects=[];shots=[];bullets=[];
 document.body.classList.remove('boss-fight');
 mode='play';panel.hidden=true;travel=0;bossTimer=0;spawnTimer=.36;
 engine.world.setWorldMode(worldForLevel());document.body.classList.toggle('moon-world',lunar());document.body.classList.toggle('zombie-world',zombie());
 save();bossStart();syncUi();showMessage('DEV · LEVEL '+(level+1)+' / 30 · WAFFE MK '+gun+' · ANTRIEB MK '+motor,2.4);
}
$('devSkip').onclick=skipNineLevels;
syncUi();bindCarousel(panel);requestAnimationFrame(loop);window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(mode==='play')pause();return}if(e.key==='ArrowLeft'||e.key==='a')steer=-1;else if(e.key==='ArrowRight'||e.key==='d')steer=1;else if(e.key===' ')fire=true;else if(e.key==='Shift')boost=true;else if(e.key.toLowerCase()==='e')triggerSpecial()});window.addEventListener('keyup',e=>{if(['ArrowLeft','ArrowRight','a','d'].includes(e.key))steer=0;if(e.key===' ')fire=false;if(e.key==='Shift')boost=false});