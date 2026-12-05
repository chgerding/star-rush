import * as T from 'three';
import {DesertWorld} from './world.js';
import {createPlayer,createBoss,createPickup,createObstacle} from './models.js?v=7.0.0.3.6';
import {createAlienBoss,createMoonEnemy,alienPalette} from './aliens.js';
import {createZombieBoss,createZombieEnemy,zombiePalette} from './zombies.js';
const sparkleMat=color=>new T.MeshBasicMaterial({color,transparent:true,opacity:.88,blending:T.AdditiveBlending,depthWrite:false});
export class SceneEngine{
constructor(container){this.container=container;this.renderer=new T.WebGLRenderer({antialias:false,alpha:false,powerPreference:'high-performance'});this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.13;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFShadowMap;container.appendChild(this.renderer.domElement);this.scene=new T.Scene();this.camera=new T.PerspectiveCamera(68,1,.15,470);this.camera.position.set(0,9.3,21);this.camera.lookAt(0,1.2,-48);this.world=new DesertWorld(this.scene);this.player=createPlayer('viper');this.player.group.position.set(0,.35,3.8);this.scene.add(this.player.group);
this.shieldMesh=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshBasicMaterial({color:0x7affdd,transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));
this.shieldMesh.scale.set(2.4,1.3,3.4);this.shieldMesh.position.set(0,1.25,3.8);this.shieldMesh.visible=false;this.scene.add(this.shieldMesh);
this.boss=null;this.bossNodes=[];this.bossNodeGroup=new T.Group();this.scene.add(this.bossNodeGroup);this.objects=new Map();this.shots=new Map();this.bullets=new Map();this.particles=[];this.bossBurstQueue=[];this.atomicCloud=null;this.hitFlashGeo=new T.IcosahedronGeometry(.15,0);this.glowGeo=new T.SphereGeometry(.16,10,8);this.vehicleGlowMat=new T.MeshBasicMaterial({color:0xffefb5,transparent:true,opacity:.95,depthWrite:false});this.droneGlowMat=new T.MeshBasicMaterial({color:0x7bf1ff,transparent:true,opacity:.95,depthWrite:false});this.bossGlowMat=new T.MeshBasicMaterial({color:0xffbf7a,transparent:true,opacity:.98,depthWrite:false});this.fireGeo=new T.IcosahedronGeometry(.2,2);this.fireOuter=new T.IcosahedronGeometry(.35,1);this.style='real';this.quality='ultra';this.time=0;this.lastW=0;this.lastH=0;this.fpsElapsed=0;this.fpsSample=0;this.lowPerfWindow=0;this.setQuality('ultra');this.setStyle('real');this.resize();window.addEventListener('resize',()=>this.resize())}
resize(){const w=this.container.clientWidth||innerWidth,h=this.container.clientHeight||innerHeight;this.lastW=w;this.lastH=h;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false)}
setQuality(){this.quality='ultra';const dpr=Math.min(devicePixelRatio||1,1.35);this.renderer.setPixelRatio(dpr);this.renderer.shadowMap.enabled=true;this.world.setQuality('ultra');this.resize()}
setStyle(style){this.style='real';this.world.setStyle('real');this.player.setStyle('real');this.boss?.setStyle('real');this.renderer.toneMappingExposure=1.13;this.renderer.setClearColor(0x91bfd7)}
disposeGroup(group){group.traverse(o=>{if(!o.isMesh)return;if(o.geometry&&o.geometry!==this.glowGeo)o.geometry.dispose();const shared=new Set([this.vehicleGlowMat,this.droneGlowMat,this.bossGlowMat]);for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m&&!shared.has(m))m.dispose()})}
disposeProjectile(group){group.traverse(o=>{if(!o.isMesh)return;for(const m of (Array.isArray(o.material)?o.material:[o.material]))m?.dispose()})}
setPlayerVariant(type){const old=this.player;this.scene.remove(old.group);old.dispose?.();this.player=createPlayer(type);this.player.group.position.set(0,.35,3.8);this.scene.add(this.player.group);this.player.setStyle('real')}
attachNightLights(group,type='vehicle'){const rig=new T.Group();rig.visible=false;const geo=this.glowGeo;const pick=type==='drone'?this.droneGlowMat:type==='boss'?this.bossGlowMat:this.vehicleGlowMat;const frontZ=type==='boss'?-2.3:type==='drone'?-0.4:-1.15;const y=type==='boss'?2.25:type==='drone'?1.15:.82;const sep=type==='boss'?1.85:type==='drone'?1.1:.58;for(const sx of [-sep,sep]){const lamp=new T.Mesh(geo,pick);lamp.position.set(sx,y,frontZ);lamp.scale.setScalar(type==='boss'?1.8:type==='drone'?1.0:.92);rig.add(lamp)}if(type==='boss'){for(const sx of [-.95,.95]){const marker=new T.Mesh(geo,this.droneGlowMat);marker.position.set(sx,1.45,1.95);marker.scale.setScalar(.9);rig.add(marker)}}group.add(rig);group.userData.nightLights=rig;group.userData.vehicleType=type;group.userData.baseBrightness=type==='boss'?1.22:type==='drone'?1.16:1.1}
applyNightAppearance(group,night){if(!group)return;const t=Math.max(0,Math.min(1,night));if(group.userData.nightLights)group.userData.nightLights.visible=t>.08;const tick=Math.round(t*10);if(group.userData.lightTick===tick)return;group.userData.lightTick=tick;group.traverse(o=>{if(!o.isMesh||!o.material)return;const mats=Array.isArray(o.material)?o.material:[o.material];for(const m of mats){if(!m.color)continue;if(m.userData._baseHex===undefined)m.userData._baseHex=m.color.getHex();const role=m.userData.role||'';const boost=(group.userData.vehicleType==='boss'?0.16:0.10)+(role==='glass'?0.14:0)+(role==='accent'?0.08:0)+(role==='glow'?0.22:0);m.color.setHex(m.userData._baseHex);if(t>0)m.color.lerp(new T.Color(0xffffff),Math.min(.34,boost*t));if('emissive' in m){if(m.userData._baseEmissive===undefined)m.userData._baseEmissive=m.emissive?m.emissive.getHex():0x000000;m.emissive.set(role==='glow'?0x7befff:role==='accent'?0xff9a56:0x202020);m.emissiveIntensity=t*(role==='glow'?1.7:role==='accent'?.55:.18)}}})}
loadBoss(level){
 for(const node of this.bossNodes){node.geometry.dispose();node.material.dispose()}
 this.bossNodes.length=0;this.bossNodeGroup.clear();
 if(this.boss){if(this.boss.group.userData.fillLight)this.scene.remove(this.boss.group.userData.fillLight);if(this.boss.group.userData.nightLights){this.boss.group.remove(this.boss.group.userData.nightLights);delete this.boss.group.userData.nightLights}this.scene.remove(this.boss.group);this.boss.dispose();this.boss=null}if(level<0)return;this.boss=level>=20?createZombieBoss(level):level>=10?createAlienBoss(level):createBoss(level);this.boss.group.position.set(0,.18,-125);this.boss.setStyle('real');
 // At most four tiny emissive target nodes; no per-node lights or particles.
 const nodes=level%10===9&&level<10?4:level===18?4:level===14||level===24||level===27||level===29||level===19?3:2;
 for(let i=0;i<nodes;i++){
  const m=new T.Mesh(new T.IcosahedronGeometry(.32,1),
    new T.MeshBasicMaterial({color:0xffe6a5,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}));
  this.bossNodeGroup.add(m);this.bossNodes.push(m);
 }
this.attachNightLights(this.boss.group,'boss');const fill=new T.PointLight(0xffd39a,0,24,2);fill.position.set(0,5,-46);fill.castShadow=false;this.boss.group.userData.fillLight=fill;this.scene.add(fill);this.scene.add(this.boss.group)}
createFireball(kind='player',variant='pulse'){const group=new T.Group();let core=0xffedb5,glow=0xff6724,trail=0xff852e;if(kind==='enemy'){core=0xffd49a;glow=variant==='zombie'?0x91f45a:variant==='moon'?0x70ffde:0xe050f0;trail=variant==='zombie'?0x4abf53:variant==='moon'?0x51e9bc:0xe050f0}else if(variant==='lance'){core=0xe8ffff;glow=0x63d7ff;trail=0x63d7ff}else if(variant==='plasma'){core=0xfff3c6;glow=0xff8844;trail=0xff914d}else if(variant==='nova'){core=0xf6ffd8;glow=0x59ffe3;trail=0x6effdd}
else if(variant==='scatter'){core=0xffffff;glow=0x78b7ff;trail=0x91ceff}
else if(variant==='pierce'){core=0xffffff;glow=0x48f8ff;trail=0x95fdff}
else if(variant==='homing'){core=0xfffeda;glow=0xff7c43;trail=0xffc15c}
else if(variant==='ultimate'){core=0xf8ffff;glow=0xa566ff;trail=0x67fff0}const c=new T.Mesh(this.fireGeo,sparkleMat(core));c.scale.set(1,1,1.65);const g=new T.Mesh(this.fireOuter,sparkleMat(glow));g.scale.set(1.25,1.25,variant==='pierce'?3.4:variant==='ultimate'?2.8:2);
if(variant==='pierce')c.scale.set(1,1,3.1);
if(variant==='homing'){c.scale.set(1.0,1,2.4);g.scale.set(1.4,1.2,2.8)}
if(variant==='ultimate'){c.scale.set(1.5,1.5,2.5);g.scale.set(1.6,1.6,3)}
group.add(c,g);/* No per-projectile point lights: sustained fire on mobile previously overwhelmed GPU. */return group}
flash(pos,color=0xff9949){if(this.particles.length>=24)return;const g=new T.Group(),mat=sparkleMat(color);for(let n=0;n<5;n++){const q=new T.Mesh(this.hitFlashGeo,mat);q.scale.setScalar(.7+Math.random()*1.1);q.userData.v=new T.Vector3((Math.random()-.5)*5,Math.random()*3,(Math.random()-.5)*5);g.add(q)}g.position.copy(pos);this.scene.add(g);this.particles.push({group:g,ttl:.28,max:.28,material:mat,shrink:.88,sharedGeometry:true})}
explosionBurst(pos,{big=false,color=0xff9330,smokeColor=0x5a2c16,countMult=1,yBoost=1,shock=false,sizeFactor=1}={}){const group=new T.Group(),outer=sparkleMat(color),smoke=sparkleMat(smokeColor);for(let i=0;i<Math.round((big?20:9)*countMult);i++){const size=(big?.12:.07)+Math.random()*(big?.22:.11);const geo=i%4===0?new T.TetrahedronGeometry(size):new T.BoxGeometry(size,size*.8,size*1.4);const piece=new T.Mesh(geo,outer);piece.userData.v=new T.Vector3((Math.random()-.5)*(big?9:5),Math.random()*(big?5:3)+yBoost,(Math.random()-.5)*(big?8:4));piece.userData.spin=new T.Vector3(Math.random()*9,Math.random()*9,Math.random()*9);group.add(piece)}for(let i=0;i<Math.round((big?5:3)*countMult*.6);i++){const puff=new T.Mesh(new T.SphereGeometry((big?.3:.18)+Math.random()*.22,8,8),smoke);puff.position.set((Math.random()-.5)*(big?2.4:1.4),Math.random()*(big?1.7:1.0),(Math.random()-.5)*(big?2.4:1.4));puff.userData.v=new T.Vector3((Math.random()-.5)*2,Math.random()*1.7+.8,(Math.random()-.5)*2);group.add(puff)}const flash=new T.Mesh(new T.SphereGeometry(big?.95:.55,12,10),sparkleMat(0xffe9a5));group.add(flash);if(shock){const ring=new T.Mesh(new T.TorusGeometry(big?1.9:1.1,.14,8,30),sparkleMat(color));ring.rotation.x=Math.PI/2;ring.userData.v=new T.Vector3(0,.5,0);ring.userData.spin=new T.Vector3(0,0,0);ring.userData.shock=true;group.add(ring)}group.position.copy(pos);group.scale.setScalar(sizeFactor);this.scene.add(group);this.particles.push({group,ttl:big?1.2:.65,max:big?1.2:.65,material:outer,material2:smoke,shrink:big?.958:.94,flash})}
explodeAt(pos,big=false,color=0xff9330){this.explosionBurst(pos,{big,color,countMult:big?.72:.6,shock:false})}

explodeBoss(kind=0,x=0,z=-48){
 if(this.boss)this.boss.group.visible=false;
 this.bossBurstQueue.length=0;
 const colors=[0xff993a,0xff6530,0xffd25c,0x6ce1ff,0xd66dfc,0xffe26b,0xff852f,0xff4c35,0x8dbbff,0xffd56b,...alienPalette,...zombiePalette];
 if(kind===9||kind===19||kind===29){this.startAtomicCloud(x,z,kind===29?zombiePalette[9]:kind===19?alienPalette[9]:0xffe6a3);return 4.3}
 const idx=kind%10,n=idx<=2?2:idx<=5?3:idx<=7?4:5;
 for(let i=0;i<n;i++){
  const t=i*.26,spread=(i+1)*(.5+idx*.14),ang=i*2.399963;
  this.bossBurstQueue.push({delay:t,pos:new T.Vector3(x+Math.cos(ang)*spread,2.0+(i%3)*.65,z+Math.sin(ang)*spread),
   opts:{big:true,color:colors[kind],smokeColor:0x544040,countMult:.9+idx*.1,sizeFactor:2+idx*.33,shock:i===0&&idx>5}});
 }
 // Fire the first burst immediately: no one-frame disappearance.
 this.updateBossExplosions(0);
 return 1.65+n*.26;
}
startAtomicCloud(x,z,tint=0xffe6a3){
 if(this.atomicCloud){this.scene.remove(this.atomicCloud.group);this.atomicCloud=null}
 const group=new T.Group();
 const mat=(color,opacity)=>new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:T.NormalBlending});
 const bright=mat(tint,.96),smoke=mat(0xb08772,.82),dark=mat(0x65595b,.64),shockMat=mat(0xffbb6a,.84);
 const sphereGeo=new T.SphereGeometry(1,14,10),columnGeo=new T.CylinderGeometry(1,1.3,1,16),ringGeo=new T.TorusGeometry(1,.12,8,32);
 const flash=new T.Mesh(sphereGeo,bright);flash.position.y=2.2;group.add(flash);
 const column=new T.Mesh(columnGeo,smoke);column.position.y=3;group.add(column);
 const cap=new T.Mesh(sphereGeo,smoke);cap.position.y=7;group.add(cap);
 const underside=new T.Mesh(sphereGeo,dark);underside.position.y=5;group.add(underside);
 const shock=new T.Mesh(ringGeo,shockMat);shock.rotation.x=Math.PI/2;shock.position.y=.6;group.add(shock);
 const upper=new T.Mesh(ringGeo,shockMat);upper.rotation.x=Math.PI/2;upper.position.y=8;group.add(upper);
 group.position.set(x,0,z);this.scene.add(group);
 this.atomicCloud={group,flash,column,cap,underside,shock,upper,materials:[bright,smoke,dark,shockMat],geometries:[sphereGeo,columnGeo,ringGeo],age:0,life:4.15};
 // A bright detonation makes the effect obvious before the mushroom forms.
 this.explosionBurst(new T.Vector3(x,3,z),{big:true,color:tint,countMult:2.4,sizeFactor:5,shock:true});
}
updateBossExplosions(dt){
 for(let i=this.bossBurstQueue.length-1;i>=0;i--){
  const burst=this.bossBurstQueue[i];burst.delay-=dt;
  if(burst.delay<=0){this.explosionBurst(burst.pos,burst.opts);this.bossBurstQueue.splice(i,1)}
 }
 const a=this.atomicCloud;if(!a)return;
 a.age+=dt;const t=Math.min(1,a.age/a.life),build=Math.min(1,a.age/.95),fade=Math.max(0,1-Math.max(0,t-.65)/.35);
 a.flash.scale.setScalar(.3+6*Math.min(1,a.age/.18));a.flash.material.opacity=Math.max(0,.95-a.age*3);
 a.column.position.y=2.3+build*2;a.column.scale.set(1.2+build*.85,3+build*7,1.2+build*.85);
 a.cap.position.y=6+build*8;a.cap.scale.set(2+build*7,1+build*3.5,2+build*7);
 a.underside.position.y=4.8+build*7;a.underside.scale.set(1.6+build*5,1.2+build*2,1.6+build*5);
 a.shock.scale.setScalar(1+a.age*10);
 a.upper.position.y=6+build*8;a.upper.scale.setScalar(.6+build*5);
 a.materials[1].opacity=.82*fade;a.materials[2].opacity=.64*fade;a.materials[3].opacity=.75*fade;
 if(a.age>=a.life){this.scene.remove(a.group);for(const g of a.geometries)g.dispose();for(const m of a.materials)m.dispose();this.atomicCloud=null}
}
syncMap(map,items,construct,position){const active=new Set(items);for(const [id,mesh] of map){if(!active.has(id)){this.scene.remove(mesh);if(map===this.objects)this.disposeGroup(mesh);else if(map===this.shots||map===this.bullets)this.disposeProjectile(mesh);map.delete(id)}}for(const it of items){let mesh=map.get(it);if(!mesh){mesh=construct(it);this.scene.add(mesh);map.set(it,mesh)}position(mesh,it)}}
render(state,dt){this.time+=dt;this.fpsElapsed+=dt;this.fpsSample++;if(this.fpsElapsed>=1){const fps=this.fpsSample/this.fpsElapsed;this.fpsElapsed=0;this.fpsSample=0;this.measuredFPS=Math.round(fps)}if(this.lastW!==this.container.clientWidth||this.lastH!==this.container.clientHeight)this.resize();this.world.update(state.playing?dt:dt*.08,state.travel,state.weather);const night=Math.max(0,Math.min(1,(1-(this.world.dayStrength??1)-.08)/.66));this.camera.position.x+=(state.x*.32-this.camera.position.x)*Math.min(1,dt*2);const targetCamY=9.3+(state.boost?.06:0);this.camera.position.y+=(targetCamY-this.camera.position.y)*Math.min(1,dt*5.5);this.camera.lookAt(state.x*.18,1.25,-45);this.player.group.position.x=state.x;this.player.animate(this.time,state.boost,state.steer);
this.shieldMesh.visible=!!state.shield;
if(this.shieldMesh.visible){this.shieldMesh.position.x=state.x;this.shieldMesh.rotation.y+=dt*1.7;this.shieldMesh.material.opacity=.16+Math.sin(this.time*13)*.045}this.applyNightAppearance(this.player.group,night*.95);if(this.player.group.userData.light)this.player.group.userData.light.intensity=(state.boost?4:1.6)+night*1.2;if(this.boss){this.bossNodeGroup.visible=!!state.boss;this.boss.group.visible=!!state.boss;if(state.boss){this.boss.animate(this.time,state.boss.x);this.boss.group.position.z=state.boss.z;
 if(state.boss.parts)for(let i=0;i<this.bossNodes.length;i++){
  const data=state.boss.parts[i],node=this.bossNodes[i];
  node.visible=!!data&&data.hp>0;
  if(node.visible){
   node.position.set(state.boss.x+data.offset,2.25+Math.sin(this.time*3+i)*.18,state.boss.z+1.5);
   node.scale.setScalar(.68+.28*(data.hp/data.max));
   node.material.opacity=.55+.30*Math.sin(this.time*6+i)**2;
  }
 }
this.applyNightAppearance(this.boss.group,night*1.15);const fill=this.boss.group.userData.fillLight;if(fill){fill.position.x=state.boss.x;fill.position.z=state.boss.z+2;fill.intensity=night*2.35}}}
this.syncMap(this.objects,state.objects,o=>{const mesh=(o.type==='heart'||o.type==='gem'?createPickup(o.type):o.type.startsWith('moon')?createMoonEnemy(o.type):o.type.startsWith('zombie')?createZombieEnemy(o.type):createObstacle(o.type));if(o.enemy||o.type==='car')this.attachNightLights(mesh,(o.type==='enemyDrone'||o.type.startsWith('moon')||o.type==='zombieGhost')?'drone':'vehicle');return mesh},(mesh,o)=>{const baseY=(o.type==='enemyDrone'||o.type==='moonWraith'||o.type==='zombieGhost')?1.0:o.type.startsWith('moon')?.25:o.type.startsWith('zombie')?.18:.1+Math.sin(this.time*2+o.z)*.05;mesh.position.set(o.x,baseY+(o.hover?Math.sin(this.time*6+o.phase)*.14:0),o.z);mesh.visible=o.z<18&&o.z>-145;if(o.enemy||o.type==='car')this.applyNightAppearance(mesh,night);if(o.type==='heart'||o.type==='gem'){mesh.rotation.y+=dt*2}else{if(o.enemy){mesh.rotation.y=(o.type.startsWith('moon')||o.type.startsWith('zombie'))?Math.PI-(o.aim||0):-(o.aim||0);if(o.type==='enemyDrone'||o.type.startsWith('moon')||o.type.startsWith('zombie')){mesh.rotation.z=Math.sin(this.time*(o.type.startsWith('zombie')?3.5:5)+o.phase)*(o.type.startsWith('zombie')?.22:.13);if(o.type.startsWith('moon')||o.type==='zombieGhost')mesh.position.y+=Math.sin(this.time*3+o.phase)*.23}else mesh.rotation.z=(o.weave||0)*.08}else mesh.rotation.y+=(o.spin||0)*dt}});
this.syncMap(this.shots,state.shots,o=>this.createFireball('player',o.variant),(mesh,o)=>{mesh.position.set(o.x,1.04,o.z);mesh.scale.setScalar(o.size||1);mesh.visible=o.z>-140&&o.z<9;if(o.homing)mesh.rotation.z=Math.sin(this.time*14)*.23});
this.syncMap(this.bullets,state.bullets,o=>this.createFireball('enemy',o.zombie?'zombie':o.alien?'moon':'pulse'),(mesh,o)=>{mesh.position.set(o.x,1.06,o.z);mesh.scale.setScalar(o.special?1.55:o.enemy?1.05:.9);mesh.visible=o.z>-80&&o.z<18});
this.updateBossExplosions(dt);for(let i=this.particles.length-1;i>=0;i--){const a=this.particles[i];a.ttl-=dt;a.group.children.forEach(child=>{child.position.addScaledVector(child.userData.v||this._zeroVec||(this._zeroVec=new T.Vector3()),dt);if(child.userData.spin){child.rotation.x+=child.userData.spin.x*dt;child.rotation.y+=child.userData.spin.y*dt;child.rotation.z+=child.userData.spin.z*dt}if(child.userData.shock){child.scale.x*=1.08;child.scale.y*=1.08;child.scale.z*=1.08;}else child.scale.multiplyScalar(a.shrink||.94)});if(a.flash)a.flash.scale.multiplyScalar(.84);a.material.opacity=Math.max(0,a.ttl/a.max);if(a.material2)a.material2.opacity=Math.max(0,(a.ttl/a.max)*.72);if(a.ttl<=0){this.scene.remove(a.group);a.group.traverse(m=>{if(m.isMesh&&!a.sharedGeometry)m.geometry?.dispose()});a.material.dispose();a.material2?.dispose();this.particles.splice(i,1)}}this.renderer.render(this.scene,this.camera)}
}