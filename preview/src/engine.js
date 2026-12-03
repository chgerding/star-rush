import * as T from 'three';
import {DesertWorld} from './world.js';
import {createPlayer,createBoss,createPickup} from './models.js';
import {clamp} from './config.js';
const sparkleMat=(color)=>new T.MeshBasicMaterial({color,transparent:true,opacity:.88,blending:T.AdditiveBlending,depthWrite:false});
export class SceneEngine{
constructor(container){this.container=container;this.renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.15;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;container.appendChild(this.renderer.domElement);
this.scene=new T.Scene();this.camera=new T.PerspectiveCamera(63,1,.15,470);this.camera.position.set(0,7.8,16);this.camera.lookAt(0,1.2,-48);this.world=new DesertWorld(this.scene);this.player=createPlayer();this.player.group.position.set(0,.35,7);this.scene.add(this.player.group);this.boss=null;this.bossLevel=-1;
this.objects=new Map();this.shots=new Map();this.bullets=new Map();this.particles=[];this.fireGeo=new T.IcosahedronGeometry(.2,2);this.fireOuter=new T.IcosahedronGeometry(.35,1);this.fireCore=sparkleMat(0xffedb5);this.fireGlow=sparkleMat(0xff6724);this.enemyCore=sparkleMat(0xffd49a);this.enemyGlow=sparkleMat(0xff4930);this.style='real';this.quality='balanced';this.time=0;this.lastW=0;this.lastH=0;this.frameCount=0;this.fps=60;this.fpsSample=0;this.fpsElapsed=0;this.lowPerfWindow=0;this.setQuality('balanced');this.setStyle('real');this.resize();window.addEventListener('resize',()=>this.resize());}
resize(){const w=this.container.clientWidth||innerWidth,h=this.container.clientHeight||innerHeight;this.lastW=w;this.lastH=h;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false)}
setQuality(q){this.quality=q;let dpr=q==='ultra'?Math.min(devicePixelRatio||1,2):q==='balanced'?Math.min(devicePixelRatio||1,1.4):1;this.renderer.setPixelRatio(dpr);this.world.setQuality(q);this.resize()}
setStyle(style){this.style=style;this.world.setStyle(style);this.player.setStyle(style);this.boss?.setStyle(style);this.renderer.toneMappingExposure=style==='comic'?1.31:1.13;this.renderer.setClearColor(style==='comic'?0xaadfff:0x91bfd7);}
loadBoss(level){if(this.boss){this.scene.remove(this.boss.group);this.boss.dispose();this.boss=null}if(level<0)return;this.boss=createBoss(level);this.boss.group.position.set(0,.18,-48);this.boss.setStyle(this.style);this.scene.add(this.boss.group);this.bossLevel=level}
createFireball(color='player'){const group=new T.Group();const c=new T.Mesh(this.fireGeo,color==='player'?this.fireCore:this.enemyCore);c.scale.set(1,1,1.65);const g=new T.Mesh(this.fireOuter,color==='player'?this.fireGlow:this.enemyGlow);g.scale.set(1.25,1.25,2);group.add(c,g);const light=new T.PointLight(color==='player'?0xff852e:0xe050f0,.55,6,2);group.add(light);return group}
flash(pos,color=0xff9949){const g=new T.Group(),mat=sparkleMat(color);for(let n=0;n<9;n++){const q=new T.Mesh(new T.IcosahedronGeometry(.1+Math.random()*.13),mat);q.userData.v=new T.Vector3((Math.random()-.5)*8,Math.random()*5,(Math.random()-.5)*8);g.add(q)}g.position.copy(pos);this.scene.add(g);this.particles.push({group:g,ttl:.55,max:.55,material:mat})}

explodeBoss(x=0,z=-48){
 if(this.boss)this.boss.group.visible=false;
 const group=new T.Group(),material=sparkleMat(0xff9a32);
 const palette=[0xffd69a,0xff842d,0xffe26e,0xff5624,0xfff1c6];
 for(let i=0;i<60;i++){
  const size=.12+Math.random()*.38;
  const geometry=i%3===0?new T.TetrahedronGeometry(size):new T.BoxGeometry(size,size*.7,size*1.6);
  const piece=new T.Mesh(geometry,material);
  piece.material=material;piece.position.set((Math.random()-.5)*3,(Math.random()-.5)*1.5,(Math.random()-.5)*3);
  const angle=i*2.39996,spread=3+Math.random()*12;
  piece.userData.v=new T.Vector3(Math.cos(angle)*spread,(Math.random()-.12)*11,Math.sin(angle)*spread);
  piece.userData.spin=new T.Vector3(Math.random()*8,Math.random()*9,Math.random()*8);
  group.add(piece);
 }
 group.position.set(x,2.4,z);group.scale.setScalar(1.7);this.scene.add(group);
 this.particles.push({group,ttl:1.75,max:1.75,material,explosion:true});
 this.flash(new T.Vector3(x,3,z),0xffe8a4);
}

syncMap(map,items,construct,position){const active=new Set(items);for(const [id,mesh] of map)if(!active.has(id)){this.scene.remove(mesh);map.delete(id)}for(const it of items){let mesh=map.get(it);if(!mesh){mesh=construct(it);this.scene.add(mesh);map.set(it,mesh)}position(mesh,it)}}
render(state,dt){this.time+=dt;this.frameCount++;this.fpsElapsed+=dt;this.fpsSample++;if(this.fpsElapsed>=1){this.fps=Math.round(this.fpsSample/this.fpsElapsed);this.fpsElapsed=0;this.fpsSample=0;if(state.playing&&this.fps<29&&this.quality!=='performance')this.lowPerfWindow++;else this.lowPerfWindow=Math.max(0,this.lowPerfWindow-2);if(this.lowPerfWindow>=5){this.setQuality('performance');this.lowPerfWindow=0;state.onQualityDrop?.()}}
if(this.lastW!==this.container.clientWidth||this.lastH!==this.container.clientHeight)this.resize();this.world.update(state.playing?dt:dt*.08,state.travel,state.weather);
this.camera.position.x+=(state.x*.32-this.camera.position.x)*Math.min(1,dt*2);this.camera.position.y=7.8+Math.sin(state.travel*13)*(state.boost?.05:.015);this.camera.lookAt(state.x*.18,1.25,-44);
this.player.group.position.x=state.x;this.player.animate(this.time,state.boost,state.steer);if(this.boss){this.boss.group.visible=!!state.boss;if(state.boss)this.boss.animate(this.time,state.boss.x)}
this.syncMap(this.objects,state.objects,(o)=>{let mesh=createPickup(o.type);return mesh},(mesh,o)=>{mesh.position.set(o.x,.1+Math.sin(this.time*2+o.z)*.13,o.z);mesh.visible=o.z<16&&o.z>-140;if(o.type==='heart'||o.type==='gem')mesh.rotation.y+=dt*2});
this.syncMap(this.shots,state.shots,()=>this.createFireball('player'),(mesh,o)=>{mesh.position.set(o.x,1.04,o.z);mesh.scale.setScalar(.85);mesh.visible=o.z>-120&&o.z<9});
this.syncMap(this.bullets,state.bullets,()=>this.createFireball('enemy'),(mesh,o)=>{mesh.position.set(o.x,1.06,o.z);mesh.scale.setScalar(o.special?1.55:.88);mesh.visible=o.z>-70&&o.z<16});
for(let i=this.particles.length-1;i>=0;i--){const a=this.particles[i];a.ttl-=dt;a.group.children.forEach(child=>{child.position.addScaledVector(child.userData.v,dt);child.rotation.x+=(child.userData.spin?.x||0)*dt;child.rotation.y+=(child.userData.spin?.y||0)*dt;child.rotation.z+=(child.userData.spin?.z||0)*dt;child.scale.multiplyScalar(a.explosion?.992:.94)});a.material.opacity=Math.max(0,a.ttl/a.max);if(a.ttl<=0){this.scene.remove(a.group);a.group.children.forEach(m=>m.geometry.dispose());a.material.dispose();this.particles.splice(i,1)}}
this.renderer.render(this.scene,this.camera)}
}