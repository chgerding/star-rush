import {SceneEngine} from './engine.js';
import {VERSION,LEVELS,BOSS_NAMES,clamp,readLegacy,readPreview as readPreviewOnly,savePreview} from './config.js';
const $=id=>document.getElementById(id),panel=$('menu'),canvas=$('overlay'),ctx=canvas.getContext('2d');
function readPreview(){const v=readPreviewOnly();if(v)return v;const legacy=readLegacy();return legacy&&legacy.lv<10?{...legacy,style:legacy.comic?'comic':'real',quality:'balanced'}:null}
let engine;try{engine=new SceneEngine($('viewport'));$('status').textContent='Grafik bereit · REAL / COMIC verfügbar';}catch(err){console.error(err);$('status').textContent='3D-Grafik konnte nicht geladen werden: '+err.message;$('start').disabled=true;throw err}
let mode='menu',style='real',quality='balanced',difficulty=1,steer=0,tiltEnabled=false,tiltBase=null,fire=false,boost=false,notice='',noticeUntil=0;
let level=0,coins=0,gun=1,motor=1,hp=5,travel=0,x=0,boss=null,bossTimer=0,spawnTimer=0,shotTimer=0,invuln=0,objects=[],shots=[],bullets=[],attackCount=0,weather='SUN',lastWeather='SUN',last=performance.now(),uid=1;
const weatherNames=['SUN','SUN','RAIN','FOG','SUN','SUN','SUN','HAIL','SUN','SNOW'];
const nextId=()=>uid++;
function maxHp(){return LEVELS[difficulty].hp}
function showMessage(s,time=2){notice=s;noticeUntil=performance.now()+time*1000;$('banner').textContent=s;$('banner').style.opacity=1}
function syncUi(){document.querySelectorAll('[data-quality]').forEach(b=>b.classList.toggle('selected',b.dataset.quality===quality));$('real').classList.toggle('selected',style==='real');$('comic').classList.toggle('selected',style==='comic');$('difficulty').value=String(difficulty);$('continue').hidden=!readPreview()}
function setStyle(s){style=s;engine.setStyle(s);syncUi()} function setQuality(q){quality=q;engine.setQuality(q);syncUi()}
$('real').onclick=()=>setStyle('real'); $('comic').onclick=()=>setStyle('comic'); document.querySelectorAll('[data-quality]').forEach(b=>b.onclick=()=>setQuality(b.dataset.quality)); $('difficulty').onchange=e=>difficulty=Number(e.target.value);
function buttonHold(id,setter){const b=$(id);b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(mode==='play')setter(true)};for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>setter(false));b.oncontextmenu=e=>e.preventDefault();b.ondragstart=e=>e.preventDefault()}
buttonHold('fire',v=>fire=v); buttonHold('boost',v=>boost=v);
let touchActive=false; const view=$('viewport'); view.addEventListener('pointerdown',e=>{if(mode!=='play')return;touchActive=true;view.setPointerCapture(e.pointerId);control(e)}); view.addEventListener('pointermove',e=>{if(touchActive&&mode==='play')control(e)}); const stopTouch=()=>touchActive=false; view.addEventListener('pointerup',stopTouch); view.addEventListener('pointercancel',stopTouch);
function control(e){if(tiltEnabled)return;steer=clamp((e.clientX/innerWidth-.5)*2,-1,1)}
let tiltRequested=false,tiltAvailable=false;
function onOrientation(e){if(e.gamma===null||e.gamma===undefined)return;tiltAvailable=true;if(tiltBase===null)tiltBase=e.gamma;if(tiltEnabled&&mode==='play')steer=clamp((e.gamma-tiltBase)/22,-1,1)}
function enableTilt(){if(tiltEnabled)return;if(typeof DeviceOrientationEvent==='undefined')return;
 const activate=()=>{if(!tiltEnabled){window.addEventListener('deviceorientation',onOrientation);tiltEnabled=true;tiltBase=null}if($('tilt'))$('tilt').textContent='NEIGUNG AKTIV'};
 // Apple Safari requires this request to happen directly inside a user gesture.
 if(typeof DeviceOrientationEvent.requestPermission==='function'){
   if(tiltRequested)return;tiltRequested=true;
   try{DeviceOrientationEvent.requestPermission().then(v=>{if(v==='granted')activate();else{tiltRequested=false;if($('tilt'))$('tilt').textContent='NEIGUNG ERLAUBEN'}}).catch(()=>{tiltRequested=false})}catch(e){tiltRequested=false}
 }else activate();
}
$('tilt').onclick=enableTilt;
const originalHTML=panel.innerHTML;
function makeCheckpoint(){return {lv:level,coins,gun,motor,difficulty,style,quality}}
function save(){savePreview(makeCheckpoint())}
function start(resume=false){enableTilt();const prev=resume?readPreview():null;level=prev?.lv??0;coins=prev?.coins??0;gun=prev?.gun??1;motor=prev?.motor??1;difficulty=prev?.difficulty??difficulty;hp=maxHp();travel=0;x=steer=0;boss=null;attackCount=0;bossTimer=0;objects=[];shots=[];bullets=[];spawnTimer=.36;shotTimer=0;invuln=0;fire=boost=false;weather='SUN';lastWeather='SUN';mode='play';panel.hidden=true;engine.loadBoss(-1);$('bossHud').hidden=true;setStyle(prev?.style??style);setQuality(prev?.quality??quality);save();showMessage('WÜSTENAUTOBAHN',1.8)}
$('start').onclick=()=>{if(readPreview()&&!confirm('Neues Spiel starten? Der Vorschauspielstand wird überschrieben.'))return;start(false)}; $('continue').onclick=()=>start(true);
function menuButtons(content){panel.hidden=false;panel.innerHTML=`<div class="menu-content"><div class="eyebrow">STAR RUSH · NEXT-GEN PREVIEW</div>${content}<div class="version">VERSION ${VERSION} · WORLD 1 PREVIEW</div></div>`}
function rebindMenu(){document.querySelector('#real')?.addEventListener('click',()=>setStyle('real'));document.querySelector('#comic')?.addEventListener('click',()=>setStyle('comic'));document.querySelectorAll('[data-quality]').forEach(b=>b.onclick=()=>setQuality(b.dataset.quality));$('difficulty').onchange=e=>difficulty=Number(e.target.value);$('start').onclick=()=>{if(readPreview()&&!confirm('Neues Spiel starten?'))return;start(false)};$('continue').onclick=()=>start(true);$('tilt').onclick=enableTilt;syncUi()}
function home(){mode='menu';fire=boost=false;boss=null;engine.loadBoss(-1);panel.hidden=false;panel.innerHTML=originalHTML;rebindMenu()}
function pause(){if(mode!=='play')return;mode='pause';fire=boost=false;menuButtons('<h1>PAUSE</h1><p class="desc">Deine Mission ist angehalten.</p><button id="resume" class="primary">WEITERFAHREN</button><button id="retry" class="secondary">RETRY · CHECKPOINT</button><button id="hangar" class="secondary">HANGAR</button><button id="mainmenu" class="secondary">HAUPTMENÜ</button>');$('resume').onclick=()=>{panel.hidden=true;mode='play'};$('retry').onclick=()=>start(true);$('hangar').onclick=shop;$('mainmenu').onclick=home}
$('pause').onclick=pause;
function shop(){mode='shop';fire=boost=false;menuButtons(`<h1>HANGAR</h1><p class="desc">Deine Kristalle: ◆ ${coins}</p><button id="weapon" class="secondary">FEUERBALL MK ${gun+1} · ${gun*40} ◆</button><button id="drive" class="secondary">ANTRIEB MK ${motor+1} · ${motor*50} ◆</button><button id="resume" class="primary">MISSION FORTSETZEN</button><button id="mainmenu" class="secondary">HAUPTMENÜ</button>`);$('weapon').onclick=()=>{if(coins>=gun*40){coins-=gun*40;gun++;save();shop()}};$('drive').onclick=()=>{if(coins>=motor*50){coins-=motor*50;motor++;save();shop()}};$('resume').onclick=()=>{panel.hidden=true;mode='play'};$('mainmenu').onclick=home}
function gameOver(win=false){mode='over';fire=boost=false;menuButtons(`<div class="eyebrow">${win?'10 LEVELS BEZWUNGEN':'MISSION GESCHEITERT'}</div><h1>${win?'SIEG!':'GAME OVER'}</h1><p class="desc">Level ${Math.min(10,level+1)} · Kristalle ◆ ${coins}<br>${win?'Premium-Welt 1 geschafft.':'Lade den letzten Checkpoint und versuche es erneut.'}</p><button id="retry" class="primary">${win?'ERNEUT SPIELEN':'RETRY · CHECKPOINT'}</button><button id="mainmenu" class="secondary">HAUPTMENÜ</button>`);$('retry').onclick=()=>start(win?false:!!readPreview());$('mainmenu').onclick=home}
function showCredits(){mode='credits';fire=boost=false;engine.loadBoss(-1);$('bossHud').hidden=true;panel.hidden=false;
panel.innerHTML=`<div class="final-screen refined-ending future-ending">
 <div class="rescue-sky future-sky">
   <div class="future-stars"></div><div class="future-planet"></div>
   <div class="future-fortress"><div class="future-spire future-spire-left"></div><div class="future-spire future-spire-right"></div><div class="future-core"><div class="future-crest">✦</div><div class="future-portal"></div><div class="future-window fw1"></div><div class="future-window fw2"></div><div class="future-window fw3"></div></div><div class="future-bridge"></div></div>
   <div class="future-landing"></div><div class="future-runway"></div>
   <div class="future-ship"><div class="ship-wing ship-wing-left"></div><div class="ship-wing ship-wing-right"></div><div class="ship-body"></div><div class="ship-cockpit"></div><div class="ship-thruster st-left"></div><div class="ship-thruster st-right"></div><div class="ship-light"></div></div>
   <svg class="future-princess" viewBox="0 0 94 156" xmlns="http://www.w3.org/2000/svg" aria-label="Gerettete Prinzessin in futuristischer Rüstung">
     <ellipse cx="46" cy="146" rx="33" ry="7" fill="#060d2a" opacity=".36"/>
     <path d="M25 92 L69 92 L80 143 L14 143 Z" fill="#e1a5d8" stroke="#92e7ff" stroke-width="4"/>
     <path d="M31 94 L22 125 M62 94 L72 125" stroke="#fff0d4" stroke-width="9" stroke-linecap="round"/>
     <path d="M28 103 L66 103 L71 131 L23 131 Z" fill="#7f9ec9" opacity=".53"/>
     <path d="M34 95 L61 95 L58 114 L38 114 Z" fill="#b1f5ff" opacity=".9"/>
     <ellipse cx="47" cy="62" rx="23" ry="28" fill="#f3c9a7"/>
     <path d="M22 64 Q17 23 46 27 Q76 25 72 67 L66 83 L64 52 Q49 38 29 54 L29 82 Z" fill="#d0a6ff"/>
     <path d="M25 43 L30 21 L43 33 L53 16 L65 30 L72 43 Z" fill="#a5eaff" stroke="#ffffff" stroke-width="3"/>
     <path d="M36 64 L40 64 M54 64 L58 64" stroke="#234064" stroke-width="4" stroke-linecap="round"/>
     <path d="M42 77 Q48 82 54 77" stroke="#b46f88" stroke-width="2" fill="none"/>
     <path d="M23 104 L12 117 M70 104 L83 94" stroke="#ffd8b9" stroke-width="9" stroke-linecap="round"/>
     <circle cx="47" cy="34" r="5" fill="#e6fdff"/>
   </svg>
   <div class="future-rescue-message">PRINZESSIN GERETTET · MISSION ERFOLGREICH</div>
 </div>
 <div class="credits-scroll refined-credits future-credits"><div class="credits-content"><div class="eyebrow">STAR RUSH · WELT 1 FINALE</div><h1>MISSION ERFOLGREICH</h1><p>Die Wüstenfestung ist besiegt. Dein Gleiter erreicht die futuristische Zitadelle und bringt die Prinzessin in Sicherheit.</p><h3>PRODUCER</h3><p><strong>Christoph Gerding</strong></p><h3>URSPRÜNGLICHE SPIELIDEE</h3><p><strong>Markus Verloh</strong></p><h3>SPIELETESTER</h3><p><strong>Matthias Micheel</strong></p><h3>DANKE FÜRS SPIELEN!</h3><p>Die Reise geht weiter ...</p><div class="version">VERSION ${VERSION}</div></div></div>
 <div class="credits-actions"><button id="creditsAgain" class="primary">NOCHMAL SPIELEN</button><button id="creditsHome" class="secondary">HAUPTMENÜ</button></div>
</div>`;$('creditsAgain').onclick=()=>start(false);$('creditsHome').onclick=home}
function damage(){if(invuln>0)return;hp--;invuln=1.15;showMessage('TREFFER!',.5);if(hp<=0)gameOver(false)}
function makeObject(type){const lanes=[-4.24,-2.12,0,2.12,4.24],id=nextId(),x=lanes[Math.floor(Math.random()*lanes.length)],phase=Math.random()*6.28; if(type==='heart'||type==='gem'||type==='crate'||type==='car') return {id,type,x,z:-120,rot:0,spin:type==='car'?0.2:0,phase}; const obj={id,type,x,z:-107-Math.random()*13,phase,enemy:true,aim:0,shootCd:3.3+Math.random()*2.2,shoot:type==='enemyDrone'?Math.random()<.38:type==='enemyBuggy'?Math.random()<.20:Math.random()<.08}; if(type==='enemyBike'){obj.speed=58+Math.random()*9;obj.weave=(Math.random()>.5?1:-1)*(0.3+Math.random()*0.3)} else if(type==='enemyBuggy'){obj.speed=54+Math.random()*9;obj.weave=(Math.random()>.5?1:-1)*(0.15+Math.random()*0.24)} else {obj.speed=51+Math.random()*8;obj.hover=true;obj.shoot=true;} return obj}
function spawnObject(){const r=Math.random(); let types=[]; if(r<LEVELS[difficulty].heart) types=['heart']; else if(r<.18) types=['gem']; else if(r<.30) types=['crate']; else if(r<.40) types=['car']; else if(r<.61) types=['enemyBike']; else if(r<.85) types=['enemyBuggy']; else types=['enemyDrone']; types.forEach(t=>objects.push(makeObject(t))); if(Math.random()>.90&&!boss){const squad=Math.random()>.5?['enemyBike','enemyBike']:['enemyBuggy','enemyDrone']; squad.forEach(t=>objects.push(makeObject(t)))} }
function bossStart(){objects=[];bullets=[];shots=[];const weaponScale=1+Math.max(0,gun-1)*.86;const driveScale=1+Math.max(0,motor-1)*.075;const bossHp=Math.round((82+level*22)*LEVELS[difficulty].attack*weaponScale*driveScale);boss={kind:level,x:0,z:-48,hp:bossHp,max:bossHp,clock:0,attack:1.15,telegraph:0,pattern:null};engine.loadBoss(level);$('bossHud').hidden=false;showMessage(BOSS_NAMES[level],1.7)}
function shootBoss(b){const next=attackCount++%3;if(next===0){b.pattern={type:'target',time:.74};$('telegraph').textContent='ZIELSCHUSS · AUSWEICHEN!'} else if(next===1){const side=(attackCount%2?1:-1),gap=clamp(x+side*2.8,-3.8,3.8);b.pattern={type:'fan',gap,time:.92};$('telegraph').textContent='FÄCHERANGRIFF · LÜCKE SUCHEN!'} else {const gap=clamp(x+(attackCount%2?2.7:-2.7),-3.8,3.8);b.pattern={type:'special',gap,time:1.22};$('telegraph').textContent='SPEZIALANGRIFF · AUSWEICHEN!'} $('telegraph').style.color='#ffe68b'}
function bossFire(b){const p=b.pattern;if(!p)return;
 const dist=55,v=35*LEVELS[difficulty].attack;
 if(p.type==='target'){
  const aimX=x;
  for(const dx of [-1.2,0,1.2]){
   const startX=b.x+dx*.15,tx=clamp(aimX+dx,-5.3,5.3);
   bullets.push({id:nextId(),x:startX,z:-48,vx:(tx-startX)/dist*v,vz:v,r:.39});
  }
 }else{
  const spread=[-5.9,-4.45,-3.0,-1.55,-.1,1.35,2.8,4.25,5.7];
  for(const tx of spread){
   if(Math.abs(tx-p.gap)<2.15)continue;
   bullets.push({id:nextId(),x:b.x,z:-48,vx:(tx-b.x)/dist*v,vz:v,r:p.type==='special'?.62:.35,special:p.type==='special'});
  }
 }
 b.pattern=null;$('telegraph').textContent='';}
function enemyFire(o){const tx=clamp(x+(Math.random()-.5)*2.1,-5.6,5.6),dist=Math.max(10,Math.abs(8-o.z)),speed=o.type==='enemyDrone'?23:21; bullets.push({id:nextId(),x:o.x,z:o.z+.4,vx:(tx-o.x)/dist*speed,vz:speed,r:o.type==='enemyDrone'?.27:.24,enemy:true}); o.shootCd=(o.type==='enemyDrone'?3.4:4.2)+Math.random()*2.2}
function completeBoss(){coins+=100+level*24;level++;hp=Math.min(maxHp(),hp+1);engine.loadBoss(-1);boss=null;bullets=[];shots=[];$('bossHud').hidden=true;if(level>=10){save();showCredits()}else{save();showMessage('CHECKPOINT GESPEICHERT',1.4);shop()}}
function hitObject(o,s){if(o.dead||s.dead)return;o.dead=true;s.dead=true;const reward=o.type.startsWith('enemy')?6:3;coins+=reward;engine.explodeAt({x:o.x,y:o.type==='enemyDrone'?1.25:.8,z:o.z},false,o.type==='enemyDrone'?0x7be8ff:o.type==='enemyBike'?0xffa550:o.type==='enemyBuggy'?0xff5d35:0xff9d41)}
function update(dt){if(mode!=='play')return;const speed=(boost?1.75:1)*(1+motor*.045),run=dt*speed;travel+=run;const dustMoment=travel%96;const dustWarning=dustMoment>=32&&dustMoment<38;weather=(dustMoment>=38&&dustMoment<73)?'DUST':weatherNames[Math.floor(travel/21+level*.45)%weatherNames.length];if(weather!==lastWeather){if(weather==='DUST')showMessage('SANDSTURM NÄHERT SICH!',1.8);lastWeather=weather}if(dustWarning&&!(update.wasWarned&&update.warnCycle===Math.floor(travel/96))){showMessage('ACHTUNG: SANDWOLKE VORAUS!',2.6);update.warnCycle=Math.floor(travel/96);update.wasWarned=true}x+=(steer*4.5-x)*Math.min(1,dt*9);invuln=Math.max(0,invuln-dt);spawnTimer-=run;shotTimer-=dt;if(!boss){bossTimer+=run;if(spawnTimer<=0){spawnObject();spawnTimer=.58}if(bossTimer>=18){bossTimer=0;bossStart()}} if(fire&&shotTimer<=0){shots.push({id:nextId(),x,z:5,v:74,big:gun>=4});shotTimer=.31/Math.sqrt(gun)}
for(const o of objects){if(o.enemy){o.z+=dt*(o.speed||51)*speed; o.aim=clamp(Math.atan2((x-o.x),Math.max(1,9-o.z)),-.25,.25); if(o.type==='enemyBike'||o.type==='enemyBuggy'){o.x=clamp(o.x+Math.sin(travel*8+o.phase)*o.weave*dt,-5.5,5.5)} if(o.type==='enemyDrone'){o.x=clamp(o.x+Math.sin(travel*5+o.phase)*.9*dt,-5.7,5.7)} o.shootCd-=dt; if(o.shoot&&o.z>-65&&o.z<-24&&o.shootCd<=0&&bullets.filter(b=>b.enemy).length<2) enemyFire(o);} else o.z+=dt*31*speed; if(o.z>5.0&&o.z<9.0&&Math.abs(o.x-x)<(o.type.startsWith?.('enemy')?1.18:1.08)){o.dead=true; if(o.type==='heart')hp=Math.min(maxHp(),hp+1); else if(o.type==='gem')coins+=5; else if(o.type.startsWith?.('enemy')){engine.explodeAt({x:o.x,y:o.type==='enemyDrone'?1.2:.8,z:o.z},false,o.type==='enemyDrone'?0x7be8ff:0xff6f2b);damage()} else damage()}}
for(const s of shots){const oldZ=s.z;s.z-=dt*s.v;for(const o of objects){if(s.dead)break;if(!o.dead&&o.type!=='gem'&&o.type!=='heart'&&Math.abs(s.x-o.x)<1.4&&o.z>=s.z-1.6&&o.z<=oldZ+1.6)hitObject(o,s)} if(boss&&s.z<=-46&&!s.dead&&Math.abs(s.x-boss.x)<2.2+level*.018){boss.hp-=gun;s.dead=true;engine.flash(new engine.player.group.position.constructor(s.x,1.5,-47),0xff9f4c); if(boss.hp<=0){mode='explosion';fire=boost=false;bullets=[];shots=[];$('bossHud').hidden=true;const explosionDuration=engine.explodeBoss(boss.kind,boss.x,-48);showMessage(boss.kind===9?'FINALER BOSS ZERSTÖRT!':'BOSS ZERSTÖRT!',1.35);window.setTimeout(()=>{if(mode==='explosion')completeBoss()},Math.ceil(explosionDuration*1000));break}} if(s.z<-132)s.dead=true}
if(boss){boss.clock+=dt; boss.x=Math.sin(boss.clock*(.75+level*.055))*3.3; boss.attack-=dt; if(boss.pattern){boss.pattern.time-=dt; if(boss.pattern.time<=0)bossFire(boss)} else if(boss.attack<=0){shootBoss(boss); boss.attack=(boss.hp<boss.max*.5?1.35:1.75)/LEVELS[difficulty].attack}}
for(const b of bullets){b.x+=b.vx*dt; b.z+=b.vz*dt; if(b.z>5.0&&b.z<9.0&&Math.abs(b.x-x)<(1.0+b.r)){b.dead=true;engine.explodeAt({x:b.x,y:.95,z:b.z},false,b.special?0xc571ff:b.enemy?0x76d8ff:0xff9150);damage()} if(b.z>17)b.dead=true}
objects=objects.filter(o=>!o.dead&&o.z<18); shots=shots.filter(s=>!s.dead); bullets=bullets.filter(b=>!b.dead); if(boss){$('bossBar').style.width=100*clamp(boss.hp/boss.max,0,1)+'%';$('bossPercent').textContent=Math.round(100*clamp(boss.hp/boss.max,0,1))+'%';$('bossName').textContent=BOSS_NAMES[level]+' · '+(level+1)+'/10'}}
function drawOverlay(){ctx.clearRect(0,0,390,844); if(notice&&performance.now()>noticeUntil){$('banner').style.opacity=0;notice=''} $('healthNum').textContent=hp+'/'+maxHp(); $('healthBar').style.width=100*clamp(hp/maxHp(),0,1)+'%'; $('healthBar').style.background=hp/maxHp()<.34?'#ff536e':'linear-gradient(90deg,#23bd91,#86ffd1)'; $('money').textContent='◆ '+coins; $('level').textContent='WELT 1 · LEVEL '+Math.min(10,level+1)+' · '+(style==='comic'?'COMIC':'REAL'); const weatherTag=$('weatherTag'); if(mode==='play'&&(weather!=='SUN'||travel%96>=32&&travel%96<38)){weatherTag.hidden=false;weatherTag.textContent=(travel%96>=32&&travel%96<38)?'SANDWOLKE NÄHERT SICH':weather==='DUST'?'SANDSTURM · VORBEIZIEHEND':weather==='RAIN'?'REGEN':weather==='FOG'?'NEBEL':weather==='HAIL'?'HAGEL':'SCHNEE';} else weatherTag.hidden=true}
function loop(t){const dt=Math.min(.04,(t-last)/1000||.016); last=t; update(dt); engine.render({playing:mode==='play',x,travel,steer,boost,boss:mode==='explosion'?null:boss,objects,shots,bullets,weather,onQualityDrop:()=>{quality='performance';showMessage('GRAFIK AUTOMATISCH ANGEPASST',1.7)}},dt); drawOverlay(); requestAnimationFrame(loop)}
syncUi(); requestAnimationFrame(loop); window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(mode==='play')pause();return} if(e.key==='ArrowLeft'||e.key==='a')steer=-1; else if(e.key==='ArrowRight'||e.key==='d')steer=1; else if(e.key===' ')fire=true; else if(e.key==='Shift')boost=true}); window.addEventListener('keyup',e=>{if(['ArrowLeft','ArrowRight','a','d'].includes(e.key))steer=0; if(e.key===' ')fire=false; if(e.key==='Shift')boost=false});