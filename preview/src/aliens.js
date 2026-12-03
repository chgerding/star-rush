import * as T from 'three';
// Ten deliberately different lunar horrors, each with a separate palette, silhouette and idle motion.
const PALETTES=[0xc9f0e2,0xa35cff,0xe24b71,0x88d337,0xf5a05c,0xcf385b,0x79cbff,0xa5a5bb,0xf4dd47,0x36f4c5];
const GLOW=[0x83ffdd,0xd18cff,0xff7799,0xc0ff6d,0xffc28e,0xff325e,0x7de9ff,0xd5a5ff,0xfff38b,0x56ffe6];
function material(color,glow=false){const m=new T.MeshStandardMaterial({color,roughness:.5,metalness:.18,emissive:glow?color:0x101327,emissiveIntensity:glow?1.1:.25});if(glow)m.userData.role='glow';return m}
function add(parent,geo,mat,x=0,y=0,z=0,sx=1,sy=1,sz=1){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function eye(parent,x,y,z,glow,size=.26){add(parent,new T.SphereGeometry(1,12,10),glow,x,y,z,size,size*.6,size*.42);add(parent,new T.SphereGeometry(1,10,8),material(0x030916),x,y,z-.13,size*.28,size*.33,size*.2)}
function spine(parent,color,x,y,z,len=1){const s=add(parent,new T.ConeGeometry(.34,len,7),color,x,y,z);s.rotation.z=(x<0?-.3:.3);return s}
function createAlienGroup(index,small=false){
 const kind=((index%10)+10)%10;const g=new T.Group(),body=material(PALETTES[kind]),shade=material(0x152334),glow=material(GLOW[kind],true),fang=material(0xf8ebd3),metal=material(0x445667);
 const scale=small?.43:1;
 const tall=[2.6,3.8,2.1,3.2,2.8,3.7,2.5,4.0,2.75,4.9][kind];
 const bulk=[1.55,1.05,2.1,1.4,1.85,1.05,1.3,1.25,1.72,2.25][kind];
 add(g,new T.SphereGeometry(1,22,14),body,0,tall*.60,0,bulk,tall*.43,1.15);
 add(g,new T.SphereGeometry(1,16,12),shade,0,tall*.57,-.56,bulk*.65,tall*.25,.55);
 const head=add(g,new T.SphereGeometry(1,20,14),body,0,tall*.9,-.35,bulk*.77,.60,.85);
 for(const side of [-1,1]){
  const arm=add(g,new T.CylinderGeometry(.24,.38,1.9,9),body,side*(bulk+.22),tall*.49,-.1,.9,1,1);arm.rotation.z=side*.46;
  const claw=add(g,new T.ConeGeometry(.28,.92,9),fang,side*(bulk+1),tall*.08,-.24);claw.rotation.z=side*.14;
  const leg=add(g,new T.CylinderGeometry(.24,.45,1.48,9),shade,side*.68,.48,0);leg.rotation.z=side*-.13;
  eye(g,side*bulk*.29,tall*.98,-1.12,glow,.32+kind*.009);
 }
 // Morphologies: horns, spider arms, skull jaws, tentacles, wing membranes, cyborg antennae.
 if([0,2,4,8].includes(kind))for(const side of [-1,1]){const horn=spine(g,fang,side*.86,tall+1.12,-.22,2.0);horn.rotation.z=side*-.3}
 if([1,5,7].includes(kind))for(const side of [-1,1])for(let n=0;n<3;n++){const limb=add(g,new T.CylinderGeometry(.10,.23,2.5,7),shade,side*(bulk+.70+n*.29),tall*.54+n*.35,.8);limb.rotation.z=side*(.8+n*.15);const tip=add(g,new T.ConeGeometry(.22,.9,7),fang,side*(bulk+1.6+n*.52),tall*.56+n*.64,.8);tip.rotation.z=side*-.45}
 if([3,6,9].includes(kind))for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const tent=add(g,new T.CylinderGeometry(.10,.19,1.7,7),i%2?glow:body,Math.cos(a)*bulk*.8,tall*.32,Math.sin(a)*.5);tent.rotation.z=Math.cos(a)*.7}
 if(kind===4||kind===8)for(const side of [-1,1]){const wing=add(g,new T.ConeGeometry(1.0,3.6,3),shade,side*(bulk+1.3),tall*.8,.5,.75,1,1);wing.rotation.z=side*1.35}
 if(kind===2||kind===9){for(let i=-2;i<=2;i++){spine(g,fang,i*.43,tall*.68,-1.05,.72).rotation.x=Math.PI}}
 if(kind===6||kind===9){add(g,new T.TorusGeometry(.92,.10,8,24),glow,0,tall*1.35,.2,1.2,1.2,1).rotation.x=.5}
 if(kind===7){add(g,new T.SphereGeometry(1,12,9),glow,0,tall*.75,-1.23,.54,.42,.3);head.scale.y=1.34}
 // Glowing central sensor, changing in each kind.
 add(g,new T.OctahedronGeometry(.4+kind*.012),glow,0,tall*.55,-1.03);
 g.scale.setScalar((small?1:1)*scale);
 g.userData.horrorKind=kind;
 return g;
}
export function createAlienBoss(level){
 const kind=(level-10)%10,g=createAlienGroup(kind,false);g.scale.setScalar([1.0,1.03,1.1,1.08,1.14,1.1,1.18,1.18,1.25,1.37][kind]);
 g.rotation.y=Math.PI;
 const children=g.children.filter(m=>m.isMesh);
 return {group:g,kind:level,setStyle:()=>{},animate:(t,x)=>{g.position.x=x;g.position.y=.2+Math.sin(t*(kind%3+1)*1.5+kind)*.19;g.rotation.y=Math.PI+Math.sin(t*.53+kind)*.16;g.rotation.z=Math.sin(t*.91+kind)*.045;for(let i=0;i<children.length;i++){if(children[i].material?.emissiveIntensity>1)children[i].material.emissiveIntensity=.9+.45*Math.sin(t*5+i)}},dispose:()=>{g.traverse(o=>{if(o.isMesh){o.geometry?.dispose();o.material?.dispose()}})}};
}
export function createMoonEnemy(type){
 const map={moonCrawler:0,moonWraith:7,moonMite:4};
 const g=createAlienGroup(map[type]??0,true);
 if(type==='moonWraith'){g.scale.setScalar(.52);g.position.y=.2;}
 if(type==='moonMite'){g.scale.setScalar(.35)}
 return g;
}
export const alienPalette=PALETTES;
