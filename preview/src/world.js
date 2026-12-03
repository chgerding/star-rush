import * as T from 'three';
import {rand,clamp} from './config.js';
import {applyDetailedMaterials,createRoadsideDetail,updateRoadsideDetail,setRoadsideQuality,enableInstanceScrolling} from './detail.js';
const mathNoise=(x,z)=>Math.sin(x*.071+Math.cos(z*.051)*1.3)*Math.cos(z*.092+x*.025)+.42*Math.sin(x*.19+z*.13)*Math.cos(z*.19-x*.081)+.17*Math.sin(x*.57-z*.36);
const ridge=(x,z)=>1-Math.abs(mathNoise(x*.9,z*.9));
function heightAt(x,z){const ax=Math.abs(x),soft=clamp((ax-10)/26,0,1);const broad=(Math.sin(z*.019+x*.008)+Math.sin(z*.048-x*.018)*.55)*9;const peaks=Math.pow(ridge(x*.71,z*.64),2.6)*35;const detail=mathNoise(x*.78,z*.84)*5;return -1+soft*(2+Math.pow(clamp((ax-20)/110,0,1),.6)*(peaks+broad+detail+9));}
function texture(kind){const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');const image=ctx.createImageData(512,512);let base=kind==='road'?[102,104,110]:kind==='sand'?[204,167,118]:[117,96,79];let seed=71;const next=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
for(let i=0;i<image.data.length;i+=4){const n=(next()-.5)*(kind==='road'?28:36);image.data[i]=base[0]+n;image.data[i+1]=base[1]+n;image.data[i+2]=base[2]+n;image.data[i+3]=255}ctx.putImageData(image,0,0);
if(kind==='road'){ctx.globalAlpha=.22;for(let i=0;i<90;i++){const x=next()*512,z=next()*512;ctx.strokeStyle=next()>.4?'#222833':'#d0c7b7';ctx.lineWidth=.5+next()*1.8;ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(x+(next()-.5)*22,z+(next()-.5)*52);ctx.stroke()}}else{for(let i=0;i<1500;i++){const x=next()*512,y=next()*512;ctx.fillStyle=next()>.6?'#f3d09d':'#8c6240';ctx.globalAlpha=.14;ctx.fillRect(x,y,1+next()*6,1+next()*3)}}
const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function material(hex,rough=.85,metal=0){return new T.MeshStandardMaterial({color:hex,roughness:rough,metalness:metal})}
function lerpColor(a,b,t){return new T.Color(a).lerp(new T.Color(b),t)}
function celestialTexture(kind){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const c=canvas.getContext('2d');const center=128;
 if(kind==='sun'){
   const glow=c.createRadialGradient(center,center,8,center,center,126);
   glow.addColorStop(0,'rgba(255,251,221,1)');glow.addColorStop(.42,'rgba(255,234,159,1)');
   glow.addColorStop(.65,'rgba(255,196,88,.95)');glow.addColorStop(.85,'rgba(255,150,56,.50)');
   glow.addColorStop(1,'rgba(255,120,40,0)');c.fillStyle=glow;c.fillRect(0,0,256,256);
   c.save();c.beginPath();c.arc(center,center,77,0,Math.PI*2);c.clip();
   for(let i=0;i<36;i++){
     const a=i*2.399963,rad=12+Math.sqrt(i/36)*67;
     c.strokeStyle=i%3===0?'rgba(255,248,203,.22)':'rgba(210,111,29,.11)';
     c.lineWidth=2+(i%4);c.beginPath();c.arc(center+Math.cos(a)*rad,center+Math.sin(a)*rad,6+(i%5)*3,0,Math.PI*2);c.stroke();
   }c.restore();
 }else{
   c.fillStyle='rgba(0,0,0,0)';c.fillRect(0,0,256,256);
   const disk=c.createRadialGradient(99,95,12,128,128,86);
   disk.addColorStop(0,'#fbfcff');disk.addColorStop(.72,'#e5e9f1');disk.addColorStop(1,'#a8b4c8');
   c.fillStyle=disk;c.beginPath();c.arc(128,128,83,0,Math.PI*2);c.fill();
   c.save();c.beginPath();c.arc(128,128,83,0,Math.PI*2);c.clip();
   const maria=[[104,113,26,17],[149,102,24,16],[134,148,34,21],[88,155,15,13],[156,159,20,11]];
   for(const [x,y,rx,ry] of maria){c.fillStyle='rgba(87,107,139,.24)';c.beginPath();c.ellipse(x,y,rx,ry,-.35,0,Math.PI*2);c.fill()}
   const craters=[[94,89,13],[146,116,16],[112,145,10],[160,155,13],[80,124,9],[132,74,8],[168,89,7],[106,175,8],[139,167,6],[110,105,6]];
   for(const [x,y,r] of craters){c.fillStyle='rgba(112,128,156,.38)';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.strokeStyle='rgba(255,255,255,.52)';c.lineWidth=Math.max(1,r*.14);c.beginPath();c.arc(x-1,y-1,r-2,Math.PI*.82,Math.PI*1.9);c.stroke()}
   c.restore();
 }
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;return texture;
}

export class DesertWorld{
constructor(scene){this.scene=scene;this.style='real';this.quality='balanced';this.time=0;this.weather='SUN';this.props=[];this.scatters=[];this.dayPhase=0;this.lastScatterUpdate=-1;this.cachedFogDensity=0;this.scrollUniform={value:0};
this.worldMode='desert';this.lunarCraters=[];this.sandTex=texture('sand');this.roadTex=texture('road');this.roadTex.repeat.set(1,28);
this.sandMaterial=material(0xffffff,.94);this.sandMaterial.map=this.sandTex;this.roadMaterial=material(0xe4e4e6,.9);this.roadMaterial.map=this.roadTex;this.roadMaterial.bumpMap=this.roadTex;this.roadMaterial.bumpScale=.04;
this.rockMaterial=material(0x9e7e61,.93);this.cactusMaterial=material(0x4e7965,.85);this.leafMaterial=material(0x91a36a,.8);this.lineMaterial=new T.MeshStandardMaterial({color:0xfceac2,roughness:.7,emissive:0x544124,emissiveIntensity:.13});applyDetailedMaterials(this);
this.sun=new T.DirectionalLight(0xffdfb5,3.9);this.sun.position.set(-58,73,-110);this.sun.castShadow=true;this.sun.shadow.mapSize.set(2048,2048);Object.assign(this.sun.shadow.camera,{left:-28,right:28,top:30,bottom:-30,near:1,far:260});this.sun.shadow.bias=-.00018;scene.add(this.sun);
this.ambient=new T.HemisphereLight(0xcbe7fb,0x776b51,1.95);scene.add(this.ambient);this.scene.fog=new T.FogExp2(new T.Color('#ddbaa0'),.0048);
this.skyMesh=this.createSky();scene.add(this.skyMesh);
this.sunDisc=new T.Sprite(new T.SpriteMaterial({map:celestialTexture('sun'),color:0xffffff,fog:false,depthWrite:false,transparent:true,opacity:1}));this.sunDisc.scale.set(27,27,1);scene.add(this.sunDisc);
this.moonDisc=new T.Sprite(new T.SpriteMaterial({map:celestialTexture('moon'),color:0xffffff,fog:false,depthWrite:false,transparent:true,opacity:0}));this.moonDisc.scale.set(21,21,1);scene.add(this.moonDisc);
this.makeStars();this.terrain=this.makeTerrain();scene.add(this.terrain);this.makeRoad();this.makeProps();for(const b of this.scatters){enableInstanceScrolling(b.mesh.material,this.scrollUniform);b.mesh.castShadow=false;b.mesh.receiveShadow=false}createRoadsideDetail(this);this.makeWeather();this.makeClouds();this.makeDustCloud();this.makeMoonCraterSet();this.makeZombieGraveyard();this.setStyle('real');this.setQuality('balanced');}

makeMoonCraterSet(){
 const group=new T.Group(),rim=new T.MeshStandardMaterial({color:0x9ca5b5,roughness:1}),inner=new T.MeshStandardMaterial({color:0x3f4554,roughness:1});
 for(let i=0;i<36;i++){
  const side=i%2?-1:1,depth=-265+i*9.4,dist=13+(i%6)*6.8,radius=1.6+(i%5)*.8;
  const item=new T.Group();item.position.set(side*dist,.22,depth);
  const torus=new T.Mesh(new T.TorusGeometry(radius,.27,7,30),rim);torus.rotation.x=-Math.PI/2;item.add(torus);
  const floor=new T.Mesh(new T.CircleGeometry(radius*.86,24),inner);floor.rotation.x=-Math.PI/2;floor.position.y=-.09;item.add(floor);
  group.add(item);this.lunarCraters.push({mesh:item,z:depth});
 }
 this.scene.add(group);this.moonCraterGroup=group;group.visible=false;
 const earth=new T.Mesh(new T.SphereGeometry(1,28,20),new T.MeshStandardMaterial({color:0x457add,emissive:0x1d408e,emissiveIntensity:.75,roughness:1}));
 earth.position.set(79,74,-250);earth.scale.setScalar(28);this.scene.add(earth);earth.visible=false;this.earthDisc=earth;
 this.moonEffects=new T.Group();this.scene.add(this.moonEffects);this.moonEffects.visible=false;
 this.moonMeteors=[];this.moonDebris=[];
 const meteorMat=new T.MeshBasicMaterial({color:0xbceeff,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending});
 const stoneMat=new T.MeshStandardMaterial({color:0x9ca5b5,roughness:.92});
 const stoneGeo=new T.DodecahedronGeometry(1,1);
 for(let i=0;i<9;i++){
  const streak=new T.Mesh(new T.CylinderGeometry(.02,.23,7,6),meteorMat);
  streak.rotation.z=-.73;streak.position.set(-65+i*16,27+(i%4)*12,-135-i*8);this.moonEffects.add(streak);this.moonMeteors.push(streak);
 }
 for(let i=0;i<15;i++){
  const stone=new T.Mesh(stoneGeo,stoneMat);stone.scale.setScalar(.3+(i%4)*.17);
  stone.position.set((i%2?1:-1)*(10+(i%5)*2),1+i%3,-20-i*17);
  this.moonEffects.add(stone);this.moonDebris.push(stone);
 }

}

makeZombieGraveyard(){
 const graveGroup=new T.Group();this.scene.add(graveGroup);graveGroup.visible=false;this.zombieGraveyard=graveGroup;this.zombieProps=[];
 const headstone=new T.MeshStandardMaterial({color:0x626e65,roughness:.98});
 const tombDark=new T.MeshStandardMaterial({color:0x313d38,roughness:.96});
 const deadWood=new T.MeshStandardMaterial({color:0x31302b,roughness:1});
 const witchFire=new T.MeshBasicMaterial({color:0xb1ff72,transparent:true,opacity:.76,depthWrite:false});
 const graveGeo=new T.BoxGeometry(1.05,2.1,.42),crossGeo=new T.BoxGeometry(.37,2.3,.40),crossArm=new T.BoxGeometry(1.2,.35,.4);
 const treeGeo=new T.CylinderGeometry(.13,.5,5,6),twigGeo=new T.CylinderGeometry(.08,.2,2.9,5);
 const orbGeo=new T.SphereGeometry(.38,8,6);
 for(let i=0;i<60;i++){
  const group=new T.Group(),side=i%2?-1:1,dist=12+(i%6)*5.5,z=-265+i*5.7;
  group.position.set(side*dist,.22,z);
  if(i%5===0){
   const trunk=new T.Mesh(treeGeo,deadWood);trunk.position.y=2.1;trunk.rotation.z=side*.09;group.add(trunk);
   for(let j=0;j<3;j++){const branch=new T.Mesh(twigGeo,deadWood);branch.position.set((j-1)*.52,4.0+j*.28,0);branch.rotation.z=(j-1)*.95;group.add(branch)}
  }else if(i%5===1){
   const stem=new T.Mesh(crossGeo,headstone),bar=new T.Mesh(crossArm,headstone);stem.position.y=1.18;bar.position.y=1.65;group.add(stem,bar);
  }else{
   const slab=new T.Mesh(graveGeo,i%3?tombDark:headstone);slab.position.y=1.05;slab.rotation.z=.07*(i%3-1);group.add(slab);
  }
  if(i%4===0){
   const fire=new T.Mesh(orbGeo,witchFire);fire.position.set(side*.8,1.3,-.4);group.add(fire);group.userData.fire=fire;
  }
  graveGroup.add(group);this.zombieProps.push({group,z});
 }
 const moon=new T.Mesh(new T.SphereGeometry(1,20,16),new T.MeshBasicMaterial({color:0xe9f0b5,transparent:true,opacity:.93,fog:false}));
 moon.position.set(-62,73,-210);moon.scale.setScalar(19);graveGroup.add(moon);this.zombieMoon=moon;
}
updateZombie(dt,travel,weatherName='HAUNTED'){
 this.time+=dt;this.weather=weatherName;
 const thick=weatherName==='GRAVE_FOG',blood=weatherName==='BLOOD_RAIN',eclipse=weatherName==='ECLIPSE';
 this.roadTex.offset.y=-travel*.26;this.roadBump.offset.y=this.roadTex.offset.y;
 const offset=travel*32;for(const p of this.props){const span=p.span,min=-280;p.mesh.position.z=min+(((p.startZ-min+offset)%span)+span)%span}
 for(let i=0;i<this.zombieProps.length;i++){
  const prop=this.zombieProps[i],p=prop.group;
  p.position.z=-280+(((prop.z+280+offset)%342)+342)%342;
  if(p.userData.fire){const f=p.userData.fire;f.scale.setScalar(.78+Math.sin(this.time*5+i)*.3)}
 }
 this.scrollUniform.value=travel*32;
 this.skyMesh.position.set(0,0,-80);
 this.skyMat.uniforms.top.value.set(eclipse?0x08070b:blood?0x25090f:0x08151b);
 this.skyMat.uniforms.horizon.value.set(eclipse?0x4b111e:blood?0x78252d:0x283b32);
 this.skyMat.uniforms.low.value.set(eclipse?0x241318:blood?0x3f1b1e:0x1d2b26);
 this.dayStrength=.18;
 this.starField.material.opacity=thick?.05:blood?.12:.35;
 this.scene.fog.color.set(thick?0x5e756b:blood?0x501b25:eclipse?0x27121c:0x273b32);
 this.scene.fog.density=thick?.024:blood?.013:eclipse?.014:.009;
 const lightning=blood||eclipse?Math.sin(this.time*4.25)*Math.sin(this.time*14.1)>.91:Math.sin(this.time*4.2)>.987;
 this.sun.intensity=lightning?4.8:thick?.55:.9;
 this.sun.color.set(lightning?0xe7fff1:blood?0xca4a66:0xb6e5c4);
 this.sun.position.set(-66,71,-105);
 this.ambient.intensity=lightning?2.1:.7;
 this.ambient.color.set(blood?0xa35b70:0x7baf9c);
 this.zombieMoon.material.color.set(eclipse?0xb44546:blood?0xcf6c79:0xe9f0b5);
 this.zombieMoon.scale.setScalar(eclipse?23:19);
 this.zombieGraveyard.visible=true;
 this.moonCraterGroup.visible=false;this.moonEffects.visible=false;this.earthDisc.visible=false;
 this.sunDisc.visible=false;this.moonDisc.visible=false;this.clouds.visible=false;this.dustCloud.visible=false;
 this.particleSystem.visible=blood;
 if(blood){
  const arr=this.weatherPositions;
  for(let i=0;i<arr.length;i+=3){arr[i]+=dt*2;arr[i+1]-=dt*24;arr[i+2]+=dt*6;if(arr[i+1]<0)arr[i+1]+=34;if(arr[i+2]>12)arr[i+2]-=110}
  this.particleSystem.material.color.set(0xfa5b6d);
  this.particleSystem.material.size=.16;this.weatherGeometry.attributes.position.needsUpdate=true;
 }
}
setWorldMode(mode){
 const moon=mode==='moon',zombie=mode==='zombie',target=zombie?'zombie':moon?'moon':'desert';if(this.worldMode===target)return;
 this.worldMode=target;this._styleApplied=false;this.setStyle('real');
 this.moonCraterGroup.visible=moon;this.earthDisc.visible=moon;this.moonEffects.visible=moon;this.zombieGraveyard.visible=zombie;if(this.desertSigns)this.desertSigns.visible=!moon;
 this.instanced[1].visible=!moon&&!zombie;this.instanced[2].visible=!moon&&!zombie;
 this.clouds.visible=!moon&&!zombie;this.dustCloud.visible=false;this.particleSystem.visible=false;
 this.sunDisc.visible=!moon&&!zombie;this.moonDisc.visible=!moon&&!zombie;
 this.starField.material.opacity=moon?1:zombie?.35:0;
 this.terrain.material.map=moon||zombie?null:this.sandTex;this.terrain.material.needsUpdate=true;
 this.roadMaterial.map=moon||zombie?null:this.roadTex;this.roadMaterial.bumpMap=moon||zombie?null:this.roadBump;this.roadMaterial.needsUpdate=true;
 this.roadMaterial.color.set(zombie?0x343b37:moon?0x656979:0xffffff);
 this.rockMaterial.color.set(zombie?0x4d6453:moon?0xbcc5d5:0xf1dfd0);
 this.lineMaterial.color.set(zombie?0xa6c886:moon?0x77edff:0xfceac2);
 this.lineMaterial.emissive.set(zombie?0x2d531a:moon?0x3cc3ff:0x544124);
 const cols=this.terrainGeometry.getAttribute('color'),pos=this.terrainGeometry.getAttribute('position');
 for(let i=0;i<cols.count;i++){
  const y=pos.getY(i),v=rand(i*11);
  const c=new T.Color(zombie?(y>18?'#384d45':y>7?'#445548':'#36483f'):moon?(y>18?'#8a8e9b':y>7?'#8e929e':'#727987'):(y>18?'#8f7466':y>7?'#b99972':'#d3a773'));
  c.multiplyScalar(.82+.22*v);cols.setXYZ(i,c.r,c.g,c.b)
 }
 cols.needsUpdate=true;
 this.dayStrength=zombie?.18:moon?.36:1;
 if(zombie){this.scene.fog.color.set(0x273b32);this.scene.fog.density=.009;this.sun.color.set(0xb6e5c4);this.sun.intensity=.9;this.sun.position.set(-66,71,-105);this.ambient.color.set(0x7baf9c);this.ambient.intensity=.7}
 if(moon){
  this.scene.fog.color.set(0x12162d);this.scene.fog.density=.0022;
  this.sun.color.set(0xd7e2ff);this.sun.intensity=2.15;
  this.sun.position.set(-80,110,-115);
  this.ambient.color.set(0x819fc8);this.ambient.groundColor.set(0x2a2a3a);this.ambient.intensity=1.45;
 }
}
updateMoon(dt,travel,weatherName='VACUUM'){
 this.time+=dt;
 const storm=weatherName==='LUNAR_DUST',meteors=weatherName==='METEOR';
 this.weather=weatherName;
 this.roadTex.offset.y=-travel*.26;this.roadBump.offset.y=this.roadTex.offset.y;
 const offset=travel*32;for(const p of this.props){const span=p.span,min=-280;p.mesh.position.z=min+(((p.startZ-min+offset)%span)+span)%span}
 for(const c of this.lunarCraters){c.mesh.position.z=-280+(((c.z+280+offset)%340)+340)%340}
 this.scrollUniform.value=travel*32;
 this.skyMesh.position.set(0,0,-80);
 this.skyMat.uniforms.top.value.set(storm?0x303141:meteors?0x101b41:0x030615);
 this.skyMat.uniforms.horizon.value.set(storm?0x6a6275:meteors?0x253859:0x0d152b);
 this.skyMat.uniforms.low.value.set(storm?0x474454:meteors?0x131e37:0x0b1021);
 this.dayStrength=storm?.23:meteors?.29:.35;
 this.starField.material.opacity=storm?.12:meteors?.95:1;
 this.scene.fog.color.set(storm?0x827a89:meteors?0x111f38:0x12162d);
 this.scene.fog.density=storm?.014:meteors?.003:.0022;
 this.sun.intensity=storm?.92:meteors?1.65:2.15;
 this.ambient.intensity=storm?.8:meteors?1.2:1.45;
 this.earthDisc.rotation.y+=dt*.04;this.moonCraterGroup.visible=true;this.moonEffects.visible=true;
 const meteorCount=meteors?this.moonMeteors.length:0;
 for(let i=0;i<this.moonMeteors.length;i++){
  const m=this.moonMeteors[i];
  const cycle=meteors?1.05:6.5;
  const phase=(this.time*(meteors?1.45:.34)+i*.173)%cycle;
  const active=i<meteorCount&&phase<(meteors?.67:.43);
  m.visible=active;
  if(active){
   const f=phase/(meteors?.67:.43);
   m.position.set(-38+i*8+f*62,33+(i%4)*4-f*22,-84-(i%3)*16);
   m.scale.set(meteors?1.5:.7,meteors?2.3:1,meteors?1.5:.7);
  }
 }
 for(let i=0;i<this.moonDebris.length;i++){
  const m=this.moonDebris[i];m.position.z=-270+((i*22+travel*26)%330);
  m.position.y=1.3+Math.sin(this.time*.8+i*1.6)*.52;
  m.rotation.y+=dt*.28;m.rotation.x+=dt*.13;
  m.visible=!storm||i%3===0;
 }
 this.sunDisc.visible=false;this.moonDisc.visible=false;this.clouds.visible=false;
 this.dustCloud.visible=storm;
 if(storm){
  this.dustCloud.position.set(Math.sin(this.time*.4)*3.2,0,-24);
  this.dustCloud.children.forEach((puff,i)=>{
   const base=puff.userData.base;
   puff.position.set(base.x+Math.sin(this.time*1.6+i)*3,base.y+Math.cos(this.time*1.5+i)*1.1,base.z);
   puff.scale.setScalar(1.7+puff.userData.core*2.7);
   puff.material.opacity=.16+puff.userData.core*.19;
   puff.material.color.set(0xa6a0ad);
  });
 }
 this.particleSystem.visible=storm;
 if(storm){
  const arr=this.weatherPositions;
  for(let i=0;i<arr.length;i+=3){
   arr[i]+=dt*13;arr[i+1]-=dt*7;arr[i+2]+=dt*18;
   if(arr[i]>35)arr[i]-=70;if(arr[i+1]<0)arr[i+1]+=34;if(arr[i+2]>12)arr[i+2]-=110;
  }
  this.particleSystem.material.color.set(0xc5c4d2);
  this.particleSystem.material.size=.27;
  this.weatherGeometry.attributes.position.needsUpdate=true;
 }
}

createSky(){const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new T.Color('#326aaa')},horizon:{value:new T.Color('#efba80')},low:{value:new T.Color('#d7b48b')}},vertexShader:'varying vec3 vPoint;void main(){vPoint=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'varying vec3 vPoint;uniform vec3 top;uniform vec3 horizon;uniform vec3 low;void main(){float h=normalize(vPoint).y;vec3 c=mix(horizon,top,smoothstep(.03,.78,h));c=mix(low,c,smoothstep(-.28,.02,h));gl_FragColor=vec4(c,1.);}'});this.skyMat=mat;return new T.Mesh(new T.SphereGeometry(440,30,18),mat)}
makeStars(){const count=200,pos=new Float32Array(count*3),cols=new Float32Array(count*3);for(let i=0;i<count;i++){const ang=rand(i*7)*Math.PI*2,elev=.18+rand(i*11)*.7,r=300+rand(i*13)*80;pos[i*3]=Math.cos(ang)*Math.cos(elev)*r;pos[i*3+1]=Math.sin(elev)*r+60;pos[i*3+2]=Math.sin(ang)*Math.cos(elev)*r-180;const c=new T.Color(rand(i*17)>.7?'#b7d0ff':rand(i*17)>.35?'#fff7d7':'#ffffff');cols[i*3]=c.r;cols[i*3+1]=c.g;cols[i*3+2]=c.b}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(cols,3));const m=new T.PointsMaterial({size:1.9,transparent:true,opacity:0,vertexColors:true,depthWrite:false,fog:false,blending:T.AdditiveBlending});this.starField=new T.Points(g,m);this.scene.add(this.starField)}
makeTerrain(){const nx=105,nz=115,minX=-165,maxX=165,minZ=-290,maxZ=70;const positions=[],cols=[],inds=[],snow=[],uvs=[];for(let i=0;i<=nz;i++)for(let j=0;j<=nx;j++){const x=minX+(maxX-minX)*j/nx,z=minZ+(maxZ-minZ)*i/nz,y=heightAt(x,z);positions.push(x,y,z);uvs.push((x-minX)/(maxX-minX),(z-minZ)/(maxZ-minZ));let v=rand(i*97+j*11),isSnow=y>24&&Math.abs(x)>39&&rand(i*5+j*9)>.28;snow.push(isSnow);const c=new T.Color(isSnow?'#e7e4dc':y>18?'#8f7466':y>7?'#b99972':'#d3a773');c.multiplyScalar(.83+.34*v);cols.push(c.r,c.g,c.b)}for(let i=0;i<nz;i++)for(let j=0;j<nx;j++){const a=i*(nx+1)+j,b=a+nx+1;inds.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(inds);g.computeVertexNormals();this.terrainSnow=snow;const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.98,side:T.DoubleSide});const mesh=new T.Mesh(g,m);mesh.receiveShadow=true;this.terrainGeometry=g;return mesh}
makeRoad(){const group=new T.Group();this.scene.add(group);const road=new T.Mesh(new T.PlaneGeometry(14.2,390),this.roadMaterial);road.rotation.x=-Math.PI/2;road.position.set(0,.035,-99);road.receiveShadow=true;group.add(road);for(const x of [-7.2,7.2]){const curb=new T.Mesh(new T.BoxGeometry(.4,.23,390),material(0xb9a797,.84));curb.position.set(x,.12,-99);curb.receiveShadow=true;group.add(curb);const edge=new T.Mesh(new T.BoxGeometry(.1,.025,390),this.lineMaterial);edge.position.set(x*.94,.171,-99);group.add(edge)}const laneG=new T.BoxGeometry(.13,.027,3.1);for(let z=-284;z<80;z+=7){for(const x of [-2.4,2.4]){const line=new T.Mesh(laneG,this.lineMaterial);line.position.set(x,.12,z);group.add(line);this.props.push({mesh:line,startZ:z,span:364,speed:30})}}for(let z=-270;z<65;z+=15){for(let side of [-1,1]){const rail=new T.Mesh(new T.BoxGeometry(.15,.16,8),material(0xadb3b1,.44,.55));rail.position.set(side*8.15,.88,z);rail.castShadow=rail.receiveShadow=true;group.add(rail);this.props.push({mesh:rail,startZ:z,span:345,speed:30});for(const dx of [-3,3]){const post=new T.Mesh(new T.BoxGeometry(.17,.95,.16),material(0x8c979d,.47,.47));post.position.set(side*8.15,.42,z+dx);post.castShadow=post.receiveShadow=true;group.add(post);this.props.push({mesh:post,startZ:z+dx,span:345,speed:30})}}}this.road=road}
makeProps(){const rockG=new T.DodecahedronGeometry(1,2),bushG=new T.IcosahedronGeometry(1,1),cactusG=new T.CylinderGeometry(.15,.26,2,7),dummy=new T.Object3D();const count=210;const rocks=new T.InstancedMesh(rockG,this.rockMaterial,count),bushes=new T.InstancedMesh(bushG,this.leafMaterial,count),cacti=new T.InstancedMesh(cactusG,this.cactusMaterial,95);const rockTransforms=[],bushTransforms=[],cactusTransforms=[];rocks.receiveShadow=bushes.receiveShadow=cacti.receiveShadow=true;rocks.castShadow=bushes.castShadow=cacti.castShadow=true;
for(let i=0;i<count;i++){const side=i%2?1:-1,z=-270+rand(i+11)*355,x=side*(11+rand(i+401)*69),h=heightAt(x,z),sc=.45+rand(i+5)*3;dummy.position.set(x,h+.1,z);dummy.scale.set(sc*1.6,sc*.5,sc*1.3);dummy.rotation.set(rand(i*4),rand(i*7)*6,rand(i*6));dummy.updateMatrix();rocks.setMatrixAt(i,dummy.matrix);rockTransforms.push(dummy.matrix.clone());dummy.position.set(x+(rand(i+812)-.5)*5,h+(.25*sc),z+2);dummy.scale.set(sc*.55,sc*.42,sc*.62);dummy.rotation.set(0,rand(i+54)*6,0);dummy.updateMatrix();bushes.setMatrixAt(i,dummy.matrix);bushTransforms.push(dummy.matrix.clone())}
for(let i=0;i<95;i++){const side=i%2?1:-1,z=-260+rand(i+987)*345,x=side*(13+rand(i+346)*29),h=heightAt(x,z);dummy.position.set(x,h+1.1,z);dummy.scale.set(.8+rand(i)*.45,1.1+rand(i+5)*.8,.85);dummy.rotation.set(0,rand(i+25)*6,0);dummy.updateMatrix();cacti.setMatrixAt(i,dummy.matrix);cactusTransforms.push(dummy.matrix.clone())}rocks.instanceMatrix.needsUpdate=bushes.instanceMatrix.needsUpdate=cacti.instanceMatrix.needsUpdate=true;this.scene.add(rocks,bushes,cacti);this.instanced=[rocks,bushes,cacti];this.scatters=[{mesh:rocks,mats:rockTransforms},{mesh:bushes,mats:bushTransforms},{mesh:cacti,mats:cactusTransforms}];
const signs=new T.Group();this.desertSigns=signs;this.scene.add(signs);for(let i=0;i<14;i++){const s=i%2?1:-1,z=-255+i*24,post=new T.Mesh(new T.CylinderGeometry(.12,.12,3.1,8),material(0x8a8886,.6,.35));post.position.set(s*10.6,1.65,z);post.castShadow=post.receiveShadow=true;const board=new T.Mesh(new T.BoxGeometry(2.5,1.0,.13),material(i%3===0?0x4e7777:0x9e8058,.55,.25));board.position.set(s*10.6,3.3,z);board.rotation.y=s*.15;board.castShadow=board.receiveShadow=true;signs.add(post,board);this.props.push({mesh:post,startZ:z,span:325,speed:30},{mesh:board,startZ:z,span:325,speed:30})}
const wrecks=new T.Group();this.scene.add(wrecks);for(let i=0;i<10;i++){const s=i%2?1:-1,z=-260+i*32+rand(i)*8;const body=new T.Mesh(new T.BoxGeometry(3.0,.8,1.4),material(0x77534c,.85,.18));body.position.set(s*(13+rand(i+9)*6),.7,z);body.rotation.y=rand(i+88)*1.2;body.castShadow=body.receiveShadow=true;wrecks.add(body);this.props.push({mesh:body,startZ:z,span:330,speed:30})}}
makeWeather(){const count=210;const g=new T.BufferGeometry(),pos=new Float32Array(count*3);for(let i=0;i<count;i++){pos[i*3]=(rand(i*77+12)-.5)*58;pos[i*3+1]=rand(i*101+3)*34;pos[i*3+2]=-rand(i*13+61)*110+10}g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));this.weatherGeometry=g;this.weatherPositions=pos;const material=new T.PointsMaterial({color:0xe9f7ff,size:.14,transparent:true,opacity:.8,depthWrite:false,sizeAttenuation:true});this.particleSystem=new T.Points(g,material);this.particleSystem.visible=false;this.scene.add(this.particleSystem)}
makeClouds(){this.clouds=new T.Group();this.cloudMaterials=[];
 for(let k=0;k<8;k++){
  const mat=new T.MeshBasicMaterial({color:0xe9ddd2,transparent:true,opacity:.30,depthWrite:false,fog:false});this.cloudMaterials.push(mat);
  const anchor=new T.Group();anchor.position.set((rand(k*17)-.5)*138,30+rand(k*23)*38,-85-rand(k*13)*105);
  for(let n=0;n<3;n++){const puff=new T.Mesh(new T.SphereGeometry(1,12,8),mat);puff.position.set((n-1)*9,rand(k+n*3)*3,rand(k+n*11)*4);puff.scale.set(10+rand(k+n*31)*5,3.8+rand(k+n*43)*2,4.2+rand(k+n*37)*3);anchor.add(puff)}
  this.clouds.add(anchor)
 }this.scene.add(this.clouds)}
makeDustCloud(){this.dustCloud=new T.Group();this.dustMats=[];for(let i=0;i<14;i++){const geo=new T.SphereGeometry(1.2+rand(i+91)*1.8,10,8);const mat=new T.MeshBasicMaterial({color:0xe1ba86,transparent:true,opacity:.08,depthWrite:false});const puff=new T.Mesh(geo,mat);const ring=Math.sqrt(rand(i+311))*1.0;const ang=rand(i+77)*Math.PI*2;const radial=ring*10;const y=(rand(i+55)-.5)*2.8+3.2;const z=-12-rand(i+43)*10;const core=1-clamp(radial/10,0,1);puff.position.set(Math.cos(ang)*radial,y,z);puff.scale.setScalar(1.2+core*2.1);puff.userData={base:puff.position.clone(),core,phase:rand(i+147)*6.28};this.dustCloud.add(puff);this.dustMats.push(mat)}this.dustCloud.visible=false;this.scene.add(this.dustCloud)}
setQuality(q){if(this._qualityApplied&&this.quality===q)return;this._qualityApplied=true;this.quality=q;const size=q==='ultra'?1536:q==='balanced'?768:512;this.sun.castShadow=q!=='performance';this.sun.shadow.mapSize.set(size,size);this.sun.shadow.map?.dispose();this.sun.shadow.map=null;this.instanced.forEach((m,i)=>m.visible=q!=='performance'||i!==1);setRoadsideQuality(this,q)}
setStyle(style){if(this._styleApplied&&this.style===style)return;this._styleApplied=true;this.style=style;const comic=style==='comic';this.roadMaterial.map=comic?null:this.roadTex;this.roadMaterial.bumpMap=comic?null:this.roadBump;this.terrain.material.map=comic?null:this.sandTex;this.terrain.material.needsUpdate=true;this.roadMaterial.color.set(comic?'#8194b6':'#ffffff');this.roadMaterial.needsUpdate=true;this.rockMaterial.color.set(comic?'#d3978f':'#f1dfd0');this.rockMaterial.map=comic?null:this.mineralTex;this.rockMaterial.needsUpdate=true;this.cactusMaterial.color.set(comic?'#37b896':'#4e7965');this.leafMaterial.color.set(comic?'#9be06e':'#91a36a');this.sun.color.set(comic?'#fff5cf':'#ffdfb5');this.terrain.material.roughness=comic?1:.98;this.dustMats.forEach(m=>m.color.set(comic?'#f0c59a':'#e1ba86'));
const cols=this.terrainGeometry.getAttribute('color');const pos=this.terrainGeometry.getAttribute('position');for(let i=0;i<cols.count;i++){const y=pos.getY(i),snow=this.terrainSnow[i],v=rand(i*11);const c=new T.Color(snow?(comic?'#fff5ff':'#e7e4dc'):comic?(y>18?'#ba9dc4':y>7?'#eab276':'#f1cb85'):(y>18?'#8f7466':y>7?'#b99972':'#d3a773'));c.multiplyScalar(.91+.15*v);cols.setXYZ(i,c.r,c.g,c.b)}cols.needsUpdate=true}
applySky(dayStrength,dustStrength){const comic=this.style==='comic';const nightTop=comic?'#1e2b67':'#07122d',nightHorizon=comic?'#5a578a':'#1f2847',nightLow=comic?'#403a6e':'#1d2138';const dayTop=comic?'#6acbfc':'#326aaa',dayHorizon=comic?'#ffd3ac':'#efba80',dayLow=comic?'#ffbe8e':'#d7b48b';const dustTint=comic?'#f1c28d':'#c99b69';const top=lerpColor(nightTop,dayTop,dayStrength).lerp(new T.Color(dustTint),dustStrength*.35);const hor=lerpColor(nightHorizon,dayHorizon,dayStrength).lerp(new T.Color(dustTint),dustStrength*.65);const low=lerpColor(nightLow,dayLow,dayStrength).lerp(new T.Color(dustTint),dustStrength*.4);this.skyMat.uniforms.top.value.copy(top);this.skyMat.uniforms.horizon.value.copy(hor);this.skyMat.uniforms.low.value.copy(low)}
update(dt,travel,weatherName='SUN'){if(this.worldMode==='zombie'){this.updateZombie(dt,travel,weatherName);return}if(this.worldMode==='moon'){this.updateMoon(dt,travel,weatherName);return}this.time+=dt;this.roadTex.offset.y=-travel*.26;this.roadBump.offset.y=this.roadTex.offset.y;const offset=travel*32;
 for(const p of this.props){const span=p.span;const min=-280; p.mesh.position.z=min+(((p.startZ-min+offset)%span)+span)%span;}
 // All instanced terrain decorations scroll in the vertex shader: no CPU matrix uploads.\n updateRoadsideDetail(this,travel);\n this.skyMesh.position.set(0,0,-80);
// Start at midday. A full cycle is readable within roughly 110 seconds of driving.
 this.dayPhase=(travel*.0092)%1;const ang=this.dayPhase*Math.PI*2+Math.PI*.50;
 const altitude=Math.sin(ang),dayStrength=clamp((altitude+.22)/1.20,0,1),nightStrength=1-dayStrength;this.dayStrength=dayStrength;
 // A single dust front approaches, surrounds the car briefly and then leaves.
 const dustMoment=travel%96;const dustApproach=clamp((dustMoment-38)/10,0,1),dustRetreat=1-clamp((dustMoment-61)/12,0,1);
 const cloudStrength=clamp(Math.min(dustApproach,dustRetreat),0,1);const dustStrength=cloudStrength;

this.sun.position.set(Math.cos(ang)*100,15+Math.max(0,altitude)*115,-95);
 this.sun.target.position.set(0,0,-70);this.scene.add(this.sun.target);
 // Screen-visible sun/moon positions share the light azimuth but stay in the camera frustum.
 this.sunDisc.position.set(Math.cos(ang)*34,20+Math.max(0,altitude)*51,-160);
 this.sunDisc.material.opacity=dayStrength*.97;this.sunDisc.visible=dayStrength>.03;
const moonAng=ang+Math.PI;this.moonDisc.position.set(Math.cos(moonAng)*33,20+Math.max(0,Math.sin(moonAng))*51,-155);
 this.moonDisc.material.opacity=Math.pow(nightStrength,1.15)*.98;this.moonDisc.visible=nightStrength>.02;
 this.starField.material.opacity=Math.pow(nightStrength,1.4)*.96;
 this.clouds.position.x=Math.sin(this.time*.07)*16;
 if((this.time*4|0)!==this._lastCloudTick){this._lastCloudTick=(this.time*4|0);this.cloudMaterials.forEach(mat=>{mat.color.set(nightStrength>.65?'#4c5775':this.style==='comic'?'#ffede3':'#eae2d7');mat.opacity=.11+dayStrength*.25});}
this.applySky(dayStrength,dustStrength);
if(weatherName!==this.weather){this.weather=weatherName;const isWet=['RAIN','HAIL'].includes(weatherName);const isDust=weatherName==='DUST';this.roadMaterial.roughness=isDust?.95:isWet?.38:this.style==='comic'?.93:.9;this.particleSystem.visible=['RAIN','SNOW','HAIL','DUST'].includes(weatherName);this.particleSystem.material.size=weatherName==='RAIN'?.12:weatherName==='HAIL'?.22:weatherName==='DUST'?.22:.18;this.particleSystem.material.color.set(weatherName==='RAIN'?'#9bdcff':weatherName==='DUST'?'#f5c88d':'#f7fbff');this.roadMaterial.needsUpdate=true}
const weatherDim=weatherName==='FOG'?.55:['RAIN','HAIL'].includes(weatherName)?.7:weatherName==='DUST'?.78:1;this.sun.intensity=(.18+dayStrength*(this.style==='comic'?2.25:4.35))*weatherDim;this.ambient.intensity=(.38+dayStrength*(this.style==='comic'?2.0:1.72))*(weatherName==='DUST'?.92:1);this.ambient.color.set(dayStrength>.55?0xcbe7fb:0x7fa0d8);this.ambient.groundColor.set(dayStrength>.5?0x776b51:0x30283f);
this.scene.fog.color.set(weatherName==='DUST'?(this.style==='comic'?'#efc194':'#cda06e'):nightStrength>.55?(this.style==='comic'?'#585f93':'#20263e'):(this.style==='comic'?'#f4c69e':'#ddbaa0'));const fogDensity=weatherName==='FOG'?.016:(this.style==='comic'?.0038:.0048)+(nightStrength*.0011)+dustStrength*.005;this.scene.fog.density=fogDensity;
if(this.particleSystem.visible){const arr=this.weatherPositions,rate=weatherName==='RAIN'?24:weatherName==='HAIL'?18:weatherName==='DUST'?6:5;for(let i=0;i<arr.length;i+=3){arr[i]+=(weatherName==='SNOW'?.8:weatherName==='DUST'?8:2)*dt;arr[i+1]-=rate*dt;arr[i+2]+=dt*(weatherName==='DUST'?11:3);if(arr[i+1]<0)arr[i+1]+=34;if(arr[i+2]>12)arr[i+2]-=110}this.weatherGeometry.attributes.position.needsUpdate=true}
this.dustCloud.visible=dustStrength>.002;
 if(this.dustCloud.visible){
   let cloudZ;
   if(dustMoment<48) cloudZ=-148+(dustMoment-38)*12.2;
   else if(dustMoment<61) cloudZ=-26+(dustMoment-48)*1.6;
   else cloudZ=-5+(dustMoment-61)*9;
   this.dustCloud.position.set(Math.sin(this.time*.22)*3.2,0,cloudZ);
   this.dustCloud.children.forEach((puff,i)=>{const base=puff.userData.base,core=puff.userData.core;
     puff.position.x=base.x+Math.sin(this.time*.8+puff.userData.phase)*1.5;
     puff.position.y=base.y+Math.sin(this.time*.7+puff.userData.phase)*.5;
     puff.position.z=base.z+Math.cos(this.time*.6+puff.userData.phase)*2;
     puff.scale.setScalar((1.1+core*2.7)*(.86+Math.sin(this.time*1.1+i)*.06));
     puff.material.opacity=(.015+core*.13)*dustStrength;
   });
 }

}
}