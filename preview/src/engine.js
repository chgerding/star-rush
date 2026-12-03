import * as T from 'three';
import {DesertWorld} from './world.js';
import {createPlayer,createBoss,createPickup,createObstacle} from './models.js';
const sparkleMat=(color)=>new T.MeshBasicMaterial({color,transparent:true,opacity:.88,blending:T.AdditiveBlending,depthWrite:false});
export class SceneEngine{
constructor(container){this.container=container;this.renderer=new T.WebGLRenderer({antialias:false,alpha:false,powerPreference:'high-performance'});this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.15;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFShadowMap;container.appendChild(this.renderer.domElement);this.scene=new T.Scene();this.camera=new T.PerspectiveCamera(63,1,.15,470);this.camera.position.set(0,7.8,16);this.camera.lookAt(0,1.2,-48);this.world=new DesertWorld(this.scene);this.player=createPlayer();this.player.group.position.set(0,.35,7);this.scene.add(this.player.group);this.boss=null;this.objects=new Map();this.shots=new Map();this.bullets=new Map();this.particles=[];this.bossBurstQueue=[];this.atomCloud=null;this.nightGlowGeometry=new T.SphereGeometry(.14,8,6);this.nightGlowMaterials=[new T.MeshBasicMaterial({color:0xffe6a3,depthWrite:false}),new T.MeshBasicMaterial({color:0x79e8ff,depthWrite:false})];this.fireGeo=new T.IcosahedronGeometry(.2,2);this.fireOuter=new T.IcosahedronGeometry(.35,1);this.fireCore=sparkleMat(0xffedb5);this.fireGlow=sparkleMat(0xff6724);this.enemyCore=sparkleMat(0xffd49a);this.enemyGlow=sparkleMat(0xe050f0);this.style='real';this.quality='balanced';this.time=0;this.lastW=0;this.lastH=0;this.fpsElapsed=0;this.fpsSample=0;this.lowPerfWindow=0;this._qualityApplied=false;this.setQuality('balanced');this.setStyle('real');this.resize();window.addEventListener('resize',()=>this.resize());}
resize(){const w=this.container.clientWidth||innerWidth,h=this.container.clientHeight||innerHeight;this.lastW=w;this.lastH=h;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false)}
setQuality(q){if(this._qualityApplied&&this.quality===q)return;this.quality=q;this._qualityApplied=true;const dpr=q==='ultra'?Math.min(devicePixelRatio||1,1.5):q==='balanced'?Math.min(devicePixelRatio||1,1.1):Math.min(devicePixelRatio||1,.85);this.renderer.setPixelRatio(dpr);this.renderer.shadowMap.enabled=q!=='performance';this.world.setQuality(q);this.resize()}
setStyle(style){this.style=style;this.world.setStyle(style);this.player.setStyle(style);this.boss?.setStyle(style);this.renderer.toneMappingExposure=style==='comic'?1.31:1.13;this.renderer.setClearColor(style==='comic'?0xaadfff:0x91bfd7)}
attachNightLights(group,isBoss=false,isDrone=false){const lights=new T.Group();lights.visible=false;const y=isBoss?2.45:isDrone?1.15:.8;const sep=isBoss?1.65:isDrone?.85:.53;const lensSize=isBoss?.35:isDrone?.22:.21;const lensMaterial=this.nightGlowMaterials[isDrone?1:0];for(const sx of [-sep,sep]){const lens=new T.Mesh(this.nightGlowGeometry,lensMaterial);lens.position.set(sx,y,-(isBoss?2.2:1.0));lens.scale.setScalar(lensSize/.14);lights.add(lens)}if(isBoss){for(const sx of [-sep*.65,sep*.65]){const accent=new T.Mesh(this.nightGlowGeometry,this.nightGlowMaterials[1]);accent.position.set(sx,y+.8,.4);accent.scale.setScalar(1.9);lights.add(accent)}}if(isBoss){const bar=new T.Mesh(new T.BoxGeometry(2.8,.12,.12),this.nightGlowMaterials[1]);bar.position.set(0,y+.95,-1.15);lights.add(bar)}else{const strip=new T.Mesh(new T.BoxGeometry(isDrone?1.5:1.05,.075,.08),this.nightGlowMaterials[isDrone?1:0]);strip.position.set(0,y+.15,-.85);lights.add(strip)}
group.add(lights);group.userData.nightLights=lights;return group}
brightenVehicle(group,night){
 if(!group)return;const quant=Math.round(Math.max(0,Math.min(1,night))*8)/8;
 if(group.userData.vehicleBrightnessTick===quant&&group.userData.vehicleBrightnessStyle===this.style)return;
 group.userData.vehicleBrightnessTick=quant;group.userData.vehicleBrightnessStyle=this.style;
 const boss=group===this.boss?.group;
 group.traverse(mesh=>{
 if(!mesh.isMesh||!mesh.material)return;
 for(const mat of (Array.isArray(mesh.material)?mesh.material:[mesh.material])){
  const role=mat.userData.role;if(!role)continue;
  const base=(this.style==='comic'?{hull:0x8bd8ff,detail:0x6c5c9a,accent:0xff9ac7,glass:0xd0f6ff,track:0x4a4463,metal:0xfff0d8,glow:0x8bfff0,weapon:0x7b5bab}:{hull:0x8e969c,detail:0x394653,accent:0xbf7848,glass:0x355c71,track:0x21272c,metal:0xd0d5d7,glow:0x65e6fc,weapon:0x3e444d})[role]||0x999999;
  mat.color.setHex(base).lerp(new T.Color(0xffffff),.15+quant*(boss?.24:.19));
  mat.emissive.set(role==='glow'?0x69edff:role==='glass'?0x3db0df:role==='accent'?0xffa45b:0x465b76);
  mat.emissiveIntensity=quant*(role==='glow'?1.5:role==='glass'?.72:role==='accent'?.42:boss?.38:.22);
 }
 });
}
loadBoss(level){if(this.boss){this.scene.remove(this.boss.group);if(this.boss.nightFill)this.scene.remove(this.boss.nightFill);if(this.boss.group.userData.nightLights){this.boss.group.remove(this.boss.group.userData.nightLights);delete this.boss.group.userData.nightLights}this.boss.dispose();this.boss=null}if(level<0)return;this.boss=createBoss(level);this.boss.group.position.set(0,.18,-48);this.boss.setStyle(this.style);this.attachNightLights(this.boss.group,true,false);this.boss.nightFill=new T.PointLight(0xe4f0ff,0,26,2);this.boss.nightFill.position.set(0,5,-45);this.boss.nightFill.castShadow=false;this.scene.add(this.boss.nightFill);this.scene.add(this.boss.group)}
createFireball(color='player'){const group=new T.Group();const c=new T.Mesh(this.fireGeo,color==='player'?this.fireCore:this.enemyCore);c.scale.set(1,1,1.65);const g=new T.Mesh(this.fireOuter,color==='player'?this.fireGlow:this.enemyGlow);g.scale.set(1.25,1.25,2);group.add(c,g);const trail=color==='player'?0xff852e:0xe050f0;const light=new T.PointLight(trail,.7,6,2);group.add(light);return group}
flash(pos,color=0xff9949){const g=new T.Group(),mat=sparkleMat(color);for(let n=0;n<10;n++){const q=new T.Mesh(new T.IcosahedronGeometry(.1+Math.random()*.13),mat);q.userData.v=new T.Vector3((Math.random()-.5)*8,Math.random()*5,(Math.random()-.5)*8);g.add(q)}g.position.copy(pos);this.scene.add(g);this.particles.push({group:g,ttl:.55,max:.55,material:mat,shrink:.94})}
explosionBurst(pos,{big=false,color=0xff9330,smokeColor=0x5a2c16,countMult=1,yBoost=1,shock=false}={}){const group=new T.Group(),outer=sparkleMat(color),smoke=sparkleMat(smokeColor);for(let i=0;i<Math.round((big?20:9)*countMult);i++){const size=(big?.12:.07)+Math.random()*(big?.22:.11);const geo=i%4===0?new T.TetrahedronGeometry(size):new T.BoxGeometry(size,size*.8,size*1.4);const piece=new T.Mesh(geo,outer);piece.userData.v=new T.Vector3((Math.random()-.5)*(big?9:5),Math.random()*(big?5:3)+yBoost,(Math.random()-.5)*(big?8:4));piece.userData.spin=new T.Vector3(Math.random()*9,Math.random()*9,Math.random()*9);group.add(piece)}for(let i=0;i<Math.round((big?5:3)*countMult*.6);i++){const puff=new T.Mesh(new T.SphereGeometry((big?.3:.18)+Math.random()*.22,8,8),smoke);puff.position.set((Math.random()-.5)*(big?2.4:1.4),Math.random()*(big?1.7:1.0),(Math.random()-.5)*(big?2.4:1.4));puff.userData.v=new T.Vector3((Math.random()-.5)*2,Math.random()*1.7+.8,(Math.random()-.5)*2);group.add(puff)}const flash=new T.Mesh(new T.SphereGeometry(big?.95:.55,12,10),sparkleMat(0xffe9a5));group.add(flash);if(shock){const ring=new T.Mesh(new T.TorusGeometry(big?1.9:1.1,.14,8,30),sparkleMat(color));ring.rotation.x=Math.PI/2;ring.userData.v=new T.Vector3(0,.5,0);ring.userData.spin=new T.Vector3(0,0,0);ring.userData.shock=true;group.add(ring)}group.position.copy(pos);this.scene.add(group);this.particles.push({group,ttl:big?1.2:.65,max:big?1.2:.65,material:outer,material2:smoke,shrink:big?.958:.94,flash});}
explodeAt(pos,big=false,color=0xff9330){this.explosionBurst(pos,{big,color,countMult:big?.56:.35,shock:false})}

explodeBoss(kind=0,x=0,z=-48){
 if(this.boss)this.boss.group.visible=false;
 this.bossBurstQueue.length=0;
 const palette=[0xff9430,0xff682f,0xffc43c,0x71e7ff,0xd66dff,0xffde49,0xff812c,0xff5141,0x79b9ff,0xffd26a];
 if(kind===9){this.startAtomicCloud(x,z);return 3.2}
 const count=kind<2?1:kind<5?2:kind<8?3:4;
 for(let i=0;i<count;i++){
  const angle=i*2.399963,spread=(1.1+kind*.26)*Math.sqrt(i);
  this.bossBurstQueue.push({
   delay:i*.20, pos:new T.Vector3(x+Math.cos(angle)*spread,1.8+(i%3)*.65,z+Math.sin(angle)*spread),
   opts:{big:true,color:palette[kind%9],smokeColor:0x4b3532,countMult:.34+kind*.055,shock:kind>=7&&i===0}
  });
 }
 return 1.8+count*.18;
}
startAtomicCloud(x,z){
 if(this.atomCloud){this.scene.remove(this.atomCloud.group);this.atomCloud=null}
 const group=new T.Group(),mat=(color,opacity)=>new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:T.NormalBlending});
 const bright=mat(0xfff1b1,.92),smoke=mat(0x88726d,.78),dark=mat(0x4d4647,.66),ringMat=mat(0xffc27a,.75);
 const sphere=new T.SphereGeometry(1,14,10),columnGeo=new T.CylinderGeometry(.8,1.2,1,16),torus=new T.TorusGeometry(1,.13,8,36);
 const flash=new T.Mesh(sphere,bright);flash.position.y=2.5;group.add(flash);
 const column=new T.Mesh(columnGeo,smoke);column.position.y=2;group.add(column);
 const cap=new T.Mesh(sphere,smoke);cap.position.y=5;group.add(cap);
 const underside=new T.Mesh(sphere,dark);underside.position.y=3.7;group.add(underside);
 const shock=new T.Mesh(torus,ringMat);shock.rotation.x=Math.PI/2;shock.position.y=.35;group.add(shock);
 const upper=new T.Mesh(torus,ringMat);upper.rotation.x=Math.PI/2;upper.position.y=4.4;group.add(upper);
 group.position.set(x,0,z);this.scene.add(group);
 this.atomCloud={group,flash,column,cap,underside,shock,upper,materials:[bright,smoke,dark,ringMat],geometries:[sphere,columnGeo,torus],age:0,life:3.2};
}
updateAtomicCloud(dt){
 const a=this.atomCloud;if(!a)return;
 a.age+=dt;const t=Math.min(1,a.age/a.life),build=Math.min(1,a.age/.95),fade=Math.max(0,1-Math.max(0,t-.65)/.35);
 a.flash.scale.setScalar(.2+6*Math.min(1,a.age/.18));a.flash.material.opacity=Math.max(0,.95-a.age*3.1);
 a.column.position.y=2.2+build*.85;a.column.scale.set(1.1+build*.6,3+build*5,1.1+build*.6);
 a.cap.position.y=6+build*7;a.cap.scale.set(1.7+build*6.2,1.0+build*3.0,1.7+build*5.2);
 a.underside.position.y=4.5+build*6.5;a.underside.scale.set(1.5+build*5,1.2+build*1.6,1.5+build*4);
 a.shock.scale.setScalar(1+a.age*7);a.upper.position.y=6+build*6;a.upper.scale.setScalar(.5+build*4);
 a.materials[1].opacity=.76*fade;a.materials[2].opacity=.56*fade;a.materials[3].opacity=.68*fade;
 if(a.age>=a.life){this.scene.remove(a.group);for(const g of a.geometries)g.dispose();for(const m of a.materials)m.dispose();this.atomCloud=null}
}
syncMap(map,items,construct,position){const active=new Set(items);for(const [id,mesh] of map){if(!active.has(id)){this.scene.remove(mesh);map.delete(id)}}for(const it of items){let mesh=map.get(it);if(!mesh){mesh=construct(it);this.scene.add(mesh);map.set(it,mesh)}position(mesh,it)}}
render(state,dt){this.time+=dt;this.fpsElapsed+=dt;this.fpsSample++;if(this.fpsElapsed>=1){const fps=this.fpsSample/this.fpsElapsed;this.fpsElapsed=0;this.fpsSample=0;if(state.playing&&fps<43&&this.quality!=='performance')this.lowPerfWindow++;else this.lowPerfWindow=Math.max(0,this.lowPerfWindow-2);if(this.lowPerfWindow>=3){this.setQuality('performance');this.lowPerfWindow=0;state.onQualityDrop?.()}}if(this.lastW!==this.container.clientWidth||this.lastH!==this.container.clientHeight)this.resize();this.world.update(state.playing?dt:dt*.08,state.travel,state.weather);const night=Math.max(0,Math.min(1,(1-this.world.dayStrength-.04)/.63));this.camera.position.x+=(state.x*.32-this.camera.position.x)*Math.min(1,dt*2);this.camera.position.y+=(7.8-this.camera.position.y)*Math.min(1,dt*6);this.camera.lookAt(state.x*.18,1.25,-44);this.player.group.position.x=state.x;this.player.animate(this.time,state.boost,state.steer);this.brightenVehicle(this.player.group,night);if(this.boss){this.boss.group.visible=!!state.boss;if(state.boss){this.boss.animate(this.time,state.boss.x);this.boss.group.userData.nightLights.visible=night>.07;this.brightenVehicle(this.boss.group,night);this.boss.nightFill.position.x=state.boss.x;this.boss.nightFill.intensity=night*4.0;}else this.boss.nightFill.intensity=0;}
this.syncMap(this.objects,state.objects,o=>{const mesh=o.type==='heart'||o.type==='gem'?createPickup(o.type):createObstacle(o.type);if(o.enemy||o.type==='car')this.attachNightLights(mesh,false,o.type==='enemyDrone');return mesh},(mesh,o)=>{const baseY=o.type==='enemyDrone'?1.0:.1+Math.sin(this.time*2+o.z)*.05;mesh.position.set(o.x,baseY+(o.hover?Math.sin(this.time*6+o.phase)*.14:0),o.z);mesh.visible=o.z<18&&o.z>-145;if(mesh.userData.nightLights)mesh.userData.nightLights.visible=night>.07;if(o.enemy||o.type==='car')this.brightenVehicle(mesh,night);if(o.type==='heart'||o.type==='gem'){mesh.rotation.y+=dt*2}else{if(o.enemy){mesh.rotation.y=(o.aim||0);if(o.type==='enemyDrone')mesh.rotation.z=Math.sin(this.time*5+o.phase)*.16;else mesh.rotation.z=(o.weave||0)*.08}else mesh.rotation.y+=(o.spin||0)*dt}});
this.syncMap(this.shots,state.shots,()=>this.createFireball('player'),(mesh,o)=>{mesh.position.set(o.x,1.04,o.z);mesh.scale.setScalar(o.big?1.1:.92);mesh.visible=o.z>-140&&o.z<9});
this.syncMap(this.bullets,state.bullets,()=>this.createFireball('enemy'),(mesh,o)=>{mesh.position.set(o.x,1.06,o.z);mesh.scale.setScalar(o.special?1.55:o.enemy?1.05:.9);mesh.visible=o.z>-80&&o.z<18});
for(let i=this.bossBurstQueue.length-1;i>=0;i--){const b=this.bossBurstQueue[i];b.delay-=dt;if(b.delay<=0){this.explosionBurst(b.pos,b.opts);this.bossBurstQueue.splice(i,1)}}this.updateAtomicCloud(dt);
for(let i=this.particles.length-1;i>=0;i--){const a=this.particles[i];a.ttl-=dt;a.group.children.forEach(child=>{child.position.addScaledVector(child.userData.v||this._zeroVec||(this._zeroVec=new T.Vector3()),dt);if(child.userData.spin){child.rotation.x+=child.userData.spin.x*dt;child.rotation.y+=child.userData.spin.y*dt;child.rotation.z+=child.userData.spin.z*dt}if(child.userData.shock){child.scale.x*=1.08;child.scale.y*=1.08;child.scale.z*=1.08;}else child.scale.multiplyScalar(a.shrink||.94)});if(a.flash)a.flash.scale.multiplyScalar(.84);a.material.opacity=Math.max(0,a.ttl/a.max);if(a.material2)a.material2.opacity=Math.max(0,(a.ttl/a.max)*.72);if(a.ttl<=0){this.scene.remove(a.group);a.group.traverse(m=>{if(m.isMesh)m.geometry?.dispose()});a.material.dispose();a.material2?.dispose();this.particles.splice(i,1)}}this.renderer.render(this.scene,this.camera)}
}