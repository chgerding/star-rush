// Original procedural surface and scenery system, built for STAR RUSH NEXT.
// Inspired by the visual techniques (not assets/code) observed in SandStreak.
import * as T from 'three';
import {rand,clamp} from './config.js';
const frac=x=>x-Math.floor(x);
const noise=(x,y,n=0)=>frac(Math.sin(x*127.1+y*311.7+n*74.7)*43758.5453);
const noiseGrids=new Map();
function smoothNoise(x,y,grid,seed){const key=grid+':'+seed;let cells=noiseGrids.get(key);if(!cells){cells=new Float32Array(grid*grid);for(let y=0;y<grid;y++)for(let x=0;x<grid;x++)cells[y*grid+x]=noise(x,y,seed);noiseGrids.set(key,cells)}const fx=x*grid,fy=y*grid,ix=Math.floor(fx),iy=Math.floor(fy);let ax=frac(fx),ay=frac(fy);ax=ax*ax*(3-2*ax);ay=ay*ay*(3-2*ay);const p=(a,b)=>cells[((b+grid)%grid)*grid+((a+grid)%grid)];return (p(ix,iy)*(1-ax)+p(ix+1,iy)*ax)*(1-ay)+(p(ix,iy+1)*(1-ax)+p(ix+1,iy+1)*ax)*ay}
function fractal(x,y,seed=0){let s=0,w=0,a=.56;for(const g of [4,8,16,32,64]){s+=smoothNoise(x,y,g,seed)*a;w+=a;a*=.52}return s/w}
function tex(canvas,repeatX,repeatY,linear=true){const t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeatX,repeatY);t.colorSpace=linear?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;return t}
function makeMap(kind){const n=384,c=document.createElement('canvas'),b=document.createElement('canvas');c.width=c.height=b.width=b.height=n;const cc=c.getContext('2d'),bc=b.getContext('2d');const image=cc.createImageData(n,n),height=bc.createImageData(n,n);const road=kind==='asphalt',mineral=kind==='mineral';for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/n,v=j/n;const f=fractal(u,v,road?4:mineral?9:7),fine=noise(i,j,3),grain=(fine-.5)*17,coarse=(f-.5)*55;const dune=Math.sin((v+fractal(u,v,10)*.055)*Math.PI*24)*(road?1.5:6);const patches=fractal(u,v,12);let r,g,bv;if(road){const dark=coarse*.58+(patches-.5)*24+grain+dune;r=92+dark;g=91+dark;bv=94+dark*.98}else if(mineral){const z=coarse*.72+grain*.65;r=203+z;g=180+z*.87;bv=150+z*.68}else{const z=coarse+grain+dune;r=241+z*.38;g=233+z*.35;bv=216+z*.31}const ix=(j*n+i)*4;image.data[ix]=r;image.data[ix+1]=g;image.data[ix+2]=bv;image.data[ix+3]=255;const h=clamp(128+coarse*2.7+grain*.85+dune*1.4,0,255);height.data[ix]=height.data[ix+1]=height.data[ix+2]=h;height.data[ix+3]=255}
cc.putImageData(image,0,0);bc.putImageData(height,0,0);if(road){cc.globalAlpha=.27;for(let i=0;i<42;i++){let x=noise(i,1,7)*n,y=noise(i,4,8)*n;cc.strokeStyle=i%4?'#313036':'#d6c9b5';cc.lineWidth=.5+(i%3)*.23;cc.beginPath();cc.moveTo(x,y);for(let t=0;t<6;t++){x+=(noise(i,t,5)-.5)*15;y+=6+noise(i,t,4)*10;cc.lineTo(x,y)}cc.stroke()}cc.globalAlpha=.16;cc.fillStyle='#25262a';for(const x of [n*.32,n*.68])cc.fillRect(x-13,0,26,n)}else{cc.globalAlpha=.12;cc.fillStyle='#fff3d4';for(let i=0;i<130;i++){const x=noise(i,3,7)*n,y=noise(i,9,8)*n;cc.fillRect(x,y,5+noise(i,5,9)*18,1)}}return {color:c,relief:b}}
export function applyDetailedMaterials(world){const road=makeMap('asphalt'),sand=makeMap('sand'),mineral=makeMap('mineral');world.roadTex.dispose();world.sandTex.dispose();world.roadTex=tex(road.color,1,30);world.roadBump=tex(road.relief,1,30,false);world.sandTex=tex(sand.color,9,13);world.sandBump=tex(sand.relief,9,13,false);world.mineralTex=tex(mineral.color,6,9);
world.roadMaterial.map=world.roadTex;world.roadMaterial.bumpMap=world.roadBump;world.roadMaterial.bumpScale=.075;world.roadMaterial.color.set(0xffffff);world.roadMaterial.roughness=.88;
world.sandMaterial.map=world.sandTex;world.sandMaterial.bumpMap=world.sandBump;world.sandMaterial.bumpScale=.08;world.sandMaterial.color.set(0xffffff);
world.rockMaterial.map=world.mineralTex;world.rockMaterial.color.set(0xf1dfd0);world.rockMaterial.roughness=.97;world.rockMaterial.needsUpdate=true;
}
// Wrap stationary instance positions directly on the GPU. No per-frame matrix uploads.
export function enableInstanceScrolling(material,scroll){
 if(material.userData.scrollEnabled)return;
 material.userData.scrollEnabled=true;
 material.onBeforeCompile=shader=>{
  shader.uniforms.uRoadsideTravel=scroll;
  shader.vertexShader='uniform float uRoadsideTravel;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\\n#ifdef USE_INSTANCING\\n float scrolledZ=-280.0+mod(mod(instanceMatrix[3].z+280.0+uRoadsideTravel,345.0)+345.0,345.0);\\n float shiftZ=scrolledZ-instanceMatrix[3].z;\\n mvPosition.xyz += (modelViewMatrix*vec4(0.0,0.0,shiftZ,0.0)).xyz;\\n gl_Position=projectionMatrix*mvPosition;\\n#endif');
 };
 material.customProgramCacheKey=()=> 'star-rush-instancing-scroll-v1';
 material.needsUpdate=true;
}
function batch(scene,geometry,mat,n,setup){const m=new T.InstancedMesh(geometry,mat,n),dummy=new T.Object3D();m.castShadow=false;m.receiveShadow=false;m.frustumCulled=false;for(let i=0;i<n;i++){const d=setup(i);dummy.position.set(d.x,d.y,d.z);dummy.scale.set(d.sx,d.sy,d.sz);dummy.rotation.set(d.rx||0,d.ry||0,d.rz||0);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);if(d.color)m.setColorAt(i,new T.Color(d.color))}m.instanceMatrix.needsUpdate=true;scene.add(m);return {mesh:m}}
export function createRoadsideDetail(world){const scene=world.scene;const batches=[];const grey=new T.MeshStandardMaterial({color:0xffffff,roughness:.89,metalness:.04,flatShading:true});const golden=new T.MeshStandardMaterial({color:0xffffff,roughness:.94,side:T.DoubleSide,flatShading:true});const metal=new T.MeshStandardMaterial({color:0xffffff,roughness:.48,metalness:.62});const dark=new T.MeshStandardMaterial({color:0xffffff,roughness:.98});for(const material of [grey,golden,metal,dark])enableInstanceScrolling(material,world.scrollUniform);
// Rocky berms, eroded stones and sparse vegetation – world-space repeated with motion.
batches.push(batch(scene,new T.DodecahedronGeometry(1,1),grey,180,i=>{const side=i%2?1:-1,z=-265+rand(i*19+3)*328,x=side*(8.6+rand(i*27+13)*22),size=.28+rand(i*5+21)*1.6;return{x,y:.12+size*.23,z,sx:size*1.4,sy:size*.58,sz:size*(.8+rand(i)*.6),ry:rand(i+41)*6.28,color:['#e4bc88','#b98d6a','#d7bd9a','#9f8879'][i%4]}}));
batches.push(batch(scene,new T.ConeGeometry(.5,1.9,5),golden,140,i=>{const side=i%2?1:-1,z=-270+rand(i*23+9)*336,x=side*(9.2+rand(i*11+45)*24),size=.4+rand(i*19)*.9;return{x,y:.4*size,z,sx:size*.48,sy:size*.65,sz:size*.45,ry:rand(i*3)*6.28,color:['#8c9261','#b0a467','#b88e56','#818b63'][i%4]}}));
// Broken tarmac pieces and wheel-side grit – thin shapes adjacent to the asphalt.
batches.push(batch(scene,new T.BoxGeometry(1,.08,.42),dark,110,i=>{const side=i%2?1:-1,z=-270+rand(i*59+22)*335,x=side*(7.35+rand(i*13+1)*3),size=.3+rand(i*41)*1.5;return{x,y:.06,z,sx:size,sy:.65,sz:size,ry:rand(i+11)*6.28,color:['#4b4544','#746052','#8f7561','#5b5658'][i%4]}}));
// Reflectors on the roadside – deliberately closer to the camera for parallax cues.
batches.push(batch(scene,new T.BoxGeometry(.2,.8,.18),metal,70,i=>{const side=i%2?1:-1,z=-260+i*4.7,x=side*8.95;return{x,y:.45,z,sx:1,sy:1,sz:1,color:i%2?'#b8b2a1':'#ded6c9'}}));
// Larger roadside wind-eroded sandstone slabs.
batches.push(batch(scene,new T.IcosahedronGeometry(1,0),grey,72,i=>{const side=i%2?1:-1,z=-278+rand(i*61+32)*337,x=side*(17+rand(i*23+7)*35),size=2+rand(i+73)*4;return{x,y:1.0,z,sx:size,sy:size*.7,sz:size*.73,ry:rand(i*13)*6.28,color:['#bb916c','#e2be94','#917763','#c6a37c'][i%4]}}));
world.detailBatches=batches;world.detailVisible=true}
export function updateRoadsideDetail(world,travel){world.scrollUniform.value=(travel*32)%345}
export function setRoadsideQuality(world,quality){if(!world.detailBatches)return;world.detailBatches.forEach((b,i)=>b.mesh.visible=quality!=='performance'||i===0||i===3)}