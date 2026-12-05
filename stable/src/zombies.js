import * as T from 'three';
// Distinct undead silhouettes and ten independent palettes, deliberately mobile-friendly.
export const zombiePalette=[0x80b86c,0x899fca,0xe39c51,0xc45c67,0x97e0a0,0x9875c7,0xbeb995,0x78cad0,0xcc6c96,0xa7ee5d];
const flesh=[0x7d9778,0x8293a5,0xb0a275,0x9b736b,0x849780,0x727d9b,0x9e9c87,0x5c979b,0x927c9c,0x759578];
const TINT=[0x8bf857,0x72d9ff,0xffcb71,0xff547f,0x80ff94,0xaf8fff,0xf5df9b,0x75eeef,0xff80bb,0xb7ff53];
const m=(c,glow=false)=>new T.MeshStandardMaterial({color:c,roughness:.88,metalness:.04,emissive:glow?c:0x101b12,emissiveIntensity:glow?1.15:.13});
function item(g,geometry,mat,x,y,z,sx=1,sy=1,sz=1){const o=new T.Mesh(geometry,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;g.add(o);return o}
const ball=(g,mat,x,y,z,sx,sy,sz)=>item(g,new T.SphereGeometry(1,12,9),mat,x,y,z,sx,sy,sz);
const box=(g,mat,x,y,z,sx,sy,sz)=>item(g,new T.BoxGeometry(sx,sy,sz),mat,x,y,z);
const cone=(g,mat,x,y,z,rad,height)=>item(g,new T.ConeGeometry(rad,height,8),mat,x,y,z);
export function createZombieModel(kind=0,boss=false){
 kind=((kind%10)+10)%10;const g=new T.Group(),skin=m(flesh[kind]),cloth=m(zombiePalette[kind]),dark=m(0x1d2121),bone=m(0xe4dbba),glow=m(TINT[kind],true);
 const height=[3.5,4.2,3.8,4.4,3.9,4.6,4.0,4.5,4.1,5.1][kind],bulk=[.98,1.3,1.6,1.1,1.4,1.25,1.5,1.05,1.35,1.95][kind];
 box(g,cloth,0,height*.44,0,bulk*1.6,height*.43,1.25);
 ball(g,skin,0,height*.77,-.32,bulk*.66,.67,.67);
 ball(g,dark,0,height*.49,-.69,bulk*.61,.32,.18);
 for(const side of [-1,1]){
  const arm=box(g,skin,side*(bulk*.9),height*.41,-.27,.42,height*.54,.47);arm.rotation.z=side*([.32,1.08,-.28,.6,-.6,.83,.16,1.3,-.25,.62][kind]);
  const claw=cone(g,bone,side*bulk*1.04,height*.1,-.48,.21,.65);claw.rotation.z=side*.45;
  const leg=box(g,dark,side*.48,height*.15,.1,.48,height*.33,.56);leg.rotation.z=side*.12;
  ball(g,glow,side*.36,height*.81,-.96,.21,.17,.13);
 }
 // Teeth and visible jaw make the face clearly undead.
 box(g,dark,0,height*.61,-.95,.68,.20,.21);
 for(let i=-2;i<=2;i++){const tooth=cone(g,bone,i*.125,height*.60,-1.10,.07,.27);tooth.rotation.z=Math.PI}
 if(kind===0||kind===4){for(let i=0;i<4;i++){const spine=cone(g,bone,(i-1.5)*.37,height*.65,.75,.19,.9);spine.rotation.x=-.3}}
 if(kind===1||kind===7){for(const side of [-1,1]){const wing=cone(g,dark,side*(bulk+.9),height*.58,.56,1,2.4);wing.rotation.z=side*1.4}}
 if(kind===2||kind===6||kind===9){for(let i=0;i<5;i++){const lump=ball(g,skin,(i-2)*.37,height*.45+.32*(i%2),-.79,.31,.40,.34);lump.rotation.z=i*.6}}
 if(kind===3||kind===8){for(let i=0;i<4;i++){const spike=cone(g,glow,(i-1.5)*.4,height*.97,.1,.22,.85);spike.rotation.z=(i-1.5)*-.24}}
 if(kind===5||kind===9){for(const side of [-1,1])for(let i=0;i<3;i++){const tent=item(g,new T.CylinderGeometry(.08,.15,1.8,7),skin,side*(bulk+.6+i*.26),height*.5+i*.23,.45);tent.rotation.z=side*(.4+i*.3)}}
 if(kind===6||kind===8){ball(g,glow,0,height*.51,-.82,.38,.35,.15)}
 if(kind===9){ball(g,glow,0,height*.97,-.45,.39,.39,.25);for(const side of [-1,1]){const horn=cone(g,bone,side*.73,height*1.08,-.24,.39,1.6);horn.rotation.z=side*.31}}
 g.rotation.y=Math.PI;
 if(!boss)g.scale.setScalar(kind===2?.55:kind===7?.49:.52);else g.scale.setScalar([1,1.02,1.12,1.1,1.12,1.15,1.15,1.19,1.24,1.32][kind]);
 return g;
}
export function createZombieBoss(level){
 const kind=(level-20)%10,g=createZombieModel(kind,true),parts=g.children.filter(v=>v.isMesh);
 return {group:g,kind:level,setStyle:()=>{},animate:(time,x)=>{
 g.position.x=x;g.position.y=.2+Math.sin(time*(kind%3+1)*1.5)*.13;
 g.rotation.y=Math.PI+Math.sin(time*.7+kind)*.15;
 g.rotation.z=Math.sin(time*(kind%2?1.8:1.15))*([.035,.10,.045,.07,.09,.08,.04,.12,.08,.045][kind]);
 for(let i=0;i<parts.length;i++){const v=parts[i];if(v.material.emissiveIntensity>1)v.material.emissiveIntensity=.9+.28*Math.sin(time*5+i)}
 },dispose:()=>{g.traverse(o=>{if(o.isMesh){o.geometry?.dispose();o.material?.dispose()}})}};
}
export function createZombieEnemy(type){
 const kind={zombieWalker:0,zombieRunner:3,zombieCrawler:2,zombieGhost:7}[type]??0;
 return createZombieModel(kind,false);
}
