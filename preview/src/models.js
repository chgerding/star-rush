import * as T from 'three';
const P={hull:'#8e969c',detail:'#394653',accent:'#bf7848',glass:'#355c71',track:'#21272c',metal:'#d0d5d7',glow:'#65e6fc',weapon:'#3e444d'};
const mat=(role,metal=.12,rough=.67)=>{const m=new T.MeshStandardMaterial({color:P[role],roughness:rough,metalness:metal});m.userData.role=role;return m};
function mesh(group,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;group.add(o);return o}
function box(group,m,x,y,z,w,h,d){return mesh(group,new T.BoxGeometry(w,h,d),m,x,y,z)}
function ball(group,m,x,y,z,w,h,d){const o=mesh(group,new T.SphereGeometry(1,18,12),m,x,y,z);o.scale.set(w,h,d);return o}
function cylinder(group,m,x,y,z,r,depth,radial=12){const o=mesh(group,new T.CylinderGeometry(r,r,depth,radial),m,x,y,z);o.rotation.x=Math.PI/2;return o}
function ring(group,m,x,y,z,r,t=.1){const o=mesh(group,new T.TorusGeometry(r,t,8,24),m,x,y,z);o.rotation.y=Math.PI/2;return o}
function plate(group,m,vertices,depth=.2){const s=new T.Shape();vertices.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();const geo=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:.11,bevelSize:.08,bevelSegments:2,steps:1});const o=mesh(group,geo,m);o.rotation.x=-Math.PI/2;return o}
function setFinish(group,style){const comic=style==='comic';const colors=comic?{hull:'#7fcefa',detail:'#624d7d',accent:'#ff8fbd',glass:'#c4f1ff',track:'#403852',metal:'#f4d0f0',glow:'#87ffe2',weapon:'#6d5283'}:P;group.traverse(o=>{if(!o.isMesh||!o.material?.userData.role)return;const m=o.material;m.color.set(colors[m.userData.role]);m.metalness=comic?0.02:m.userData.role==='metal'?.82:m.userData.role==='hull'?.45:.08;m.roughness=comic?.83:m.userData.role==='metal'?.24:.55;m.needsUpdate=true})}
export function createPlayer(){const group=new T.Group();const hull=mat('hull',.42,.3),accent=mat('accent',.3,.32),det=mat('detail',.38,.55),glass=mat('glass',.25,.12),silver=mat('metal',.78,.24),glow=mat('glow',0,.1);
const shell=plate(group,hull,[[-.95,1.55],[-1.28,.32],[-.75,-1.7],[0,-3.15],[.75,-1.7],[1.28,.32],[.95,1.55]],.28);shell.position.y=.48;
const wingL=plate(group,hull,[[-1.0,1.05],[-2.2,.53],[-2.43,-.45],[-1.1,-.8]],.16);wingL.position.y=.43;const wingR=plate(group,hull,[[1.0,1.05],[2.2,.53],[2.43,-.45],[1.1,-.8]],.16);wingR.position.y=.43;
ball(group,glass,0,1.08,-.75,.65,.36,1.18);box(group,silver,0,1.22,-.9,.8,.075,.22);box(group,accent,0,.78,-2.36,.2,.08,.72);
const exhaust=[];for(const side of [-1,1]){cylinder(group,det,side*1.14,.55,1.18,.49,1.7);cylinder(group,silver,side*1.14,.55,1.82,.47,.12);cylinder(group,glow,side*1.14,.55,1.94,.34,.07);ring(group,glow,side*1.14,.55,1.96,.38,.07);for(let n=0;n<5;n++)ring(group,silver,side*1.14,.55,.72+n*.22,.44,.03);exhaust.push(box(group,glow,side*1.14,.55,2.2,.42,.4,.7));const fin=box(group,accent,side*1.97,.94,.65,.12,.8,1.08);fin.rotation.z=side*-.23;box(group,silver,side*1.2,.93,-.9,.21,.08,1.34);for(let n=0;n<4;n++)box(group,det,side*(.56+n*.1),.78,1.1,.07,.07,.16)}
const light=new T.PointLight(0x5deaff,1.8,9,2);light.position.set(0,.58,2.12);group.add(light);group.userData={exhaust,light};setFinish(group,'real');return {group,setStyle:style=>setFinish(group,style),animate:(time,boost,steer)=>{group.rotation.z=-steer*.11;group.rotation.y=-steer*.08;group.position.y=.44+Math.sin(time*8)*.04;exhaust.forEach(e=>e.scale.z=(boost?1.9:.7)+Math.sin(time*36)*.15);light.intensity=boost?4:1.6}}}
function tread(group,track,x,wide=1){box(group,track,x,.4,0,.66*wide,.65,4.0);for(let i=-5;i<=5;i++){const wheel=cylinder(group,mat('metal'),x,.42,i*.3,.29,.16);wheel.rotation.z=Math.PI/2}for(let n=-5;n<=5;n++)box(group,mat('detail'),x,.13,n*.36,.68*wide,.1,.11)}
function tankA(){const g=new T.Group(),h=mat('hull',.36,.43),d=mat('detail',.34,.6),a=mat('accent'),m=mat('metal',.67,.28),weapon=mat('weapon',.62,.31),tracks=mat('track');box(g,h,0,.93,0,3.8,.72,4.7);for(const s of [-1,1]){tread(g,tracks,s*1.73);box(g,d,s*1.72,.95,0,.69,.44,4.45);box(g,m,s*1.34,1.25,-1.67,.15,.25,.5)}const turret=new T.Group();g.add(turret);turret.position.y=1.6;box(turret,h,0,.22,-.32,2.5,.57,2.55);box(turret,a,0,.56,-.1,1.4,.15,1);cylinder(turret,weapon,0,.27,1.68,.22,3.2);cylinder(turret,m,0,.27,3.18,.29,.2);for(let s of [-1,1]){box(turret,m,s*.84,.48,-.6,.24,.21,.54);box(g,a,s*1.18,1.31,-1.94,.19,.12,.28)}g.userData={turret,kind:'tank'};return g}
function tankB(){const g=new T.Group(),h=mat('hull',.4,.45),d=mat('detail'),a=mat('accent'),m=mat('metal',.7,.3),w=mat('weapon'),track=mat('track');box(g,h,0,.91,0,4.7,.63,4.4);for(const s of [-1,1]){tread(g,track,s*2.08,1.3);box(g,d,s*2.05,.95,0,.9,.42,4.2)}const turret=new T.Group();g.add(turret);turret.position.y=1.58;ball(turret,h,0,.33,-.28,1.61,.62,1.45);for(const s of [-1,1]){cylinder(turret,w,s*.52,.31,1.84,.22,3.35);ring(turret,m,s*.52,.31,3.36,.29,.07)}box(turret,a,0,.87,-.4,1.2,.14,.8);for(const s of [-1,1])for(let n=-2;n<=2;n++)box(g,m,s*1.63,1.3,n*.65,.24,.15,.19);g.userData={turret,kind:'tank'};return g}
function tankC(){const g=new T.Group(),h=mat('hull',.48,.33),d=mat('detail'),a=mat('accent'),m=mat('metal',.8,.25),w=mat('weapon'),gl=mat('glow');box(g,h,0,.87,0,3.5,.5,5.5);for(let s of [-1,1]){box(g,d,s*2.03,.72,0,.78,.74,5.15);for(let n=-2;n<=2;n++){ring(g,m,s*2.03,.7,n*.82,.42,.09);box(g,gl,s*1.92,.98,n*.82,.32,.14,.18)}box(g,m,s*1.24,1.12,-1.1,.32,.17,2.85)}const turret=new T.Group();g.add(turret);turret.position.y=1.48;ball(turret,d,0,.3,-.65,1.32,.52,1.26);for(let s of [-1,1]){const gun=cylinder(turret,w,s*.84,.4,1.32,.33,3.1);ring(turret,gl,s*.84,.4,2.82,.32,.1)}box(turret,a,0,.81,-.65,1.3,.16,.9);for(let s of [-1,1]){const fin=box(g,h,s*2.62,1.2,1.2,.17,.97,2.17);fin.rotation.z=s*-.22}g.userData={turret,kind:'hover'};return g}

function wheeledRaider(){
 const g=new T.Group(),h=mat('hull'),d=mat('detail'),a=mat('accent'),m=mat('metal'),w=mat('weapon'),rub=mat('track');
 box(g,h,0,.8,0,2.4,.62,4.6);ball(g,d,0,1.32,-.7,.86,.54,1.12);
 for(const side of [-1,1])for(const z of [-1.6,1.55]){const wheel=mesh(g,new T.CylinderGeometry(.65,.65,.36,16),rub,side*1.48,.57,z);wheel.rotation.z=Math.PI/2;ring(g,m,side*1.69,.57,z,.36,.10)}
 for(const side of [-1,1]){box(g,a,side*.95,1.1,1.4,.32,.2,1.2);box(g,w,side*.57,1.84,.85,.16,.14,2)}
 const turret=new T.Group();g.add(turret);turret.position.y=1.5;box(turret,d,0,.15,.45,.85,.38,1.1);cylinder(turret,w,0,.22,1.8,.12,2.8);
 g.userData.turret=turret;return g;
}
function missileCarrier(){
 const g=new T.Group(),h=mat('hull'),d=mat('detail'),a=mat('accent'),m=mat('metal'),w=mat('weapon'),rub=mat('track');
 box(g,h,0,.84,0,3.8,.68,5.5);box(g,d,0,1.38,-1.62,2.8,.9,1.75);
 for(const side of [-1,1])for(const z of [-1.9,-.6,.7,1.9]){const wheel=mesh(g,new T.CylinderGeometry(.52,.52,.35,14),rub,side*1.87,.5,z);wheel.rotation.z=Math.PI/2}
 const turret=new T.Group();g.add(turret);turret.position.y=1.75;
 for(const side of [-1,1])for(let n=0;n<3;n++){const zz=.4+n*.73;box(turret,d,side*.87,.4,zz,1.24,.75,.66);cylinder(turret,w,side*.87,.4,zz+.39,.25,.19);ring(turret,a,side*.87,.4,zz+.47,.24,.08)}
 box(turret,m,0,.12,.9,2.7,.18,2.7);g.userData.turret=turret;return g;
}
function spiderWalker(){
 const g=new T.Group(),h=mat('hull'),d=mat('detail'),a=mat('accent'),m=mat('metal'),w=mat('weapon');
 ball(g,h,0,2.5,0,1.52,.8,1.98);ball(g,d,0,2.91,-.9,.8,.42,1.02);
 for(const side of [-1,1])for(let i=0;i<3;i++){const z=(i-1)*1.5;let hip=box(g,d,side*1.7,2.4,z,1.65,.3,.3);hip.rotation.z=side*.28;
 const shin=box(g,m,side*2.82,1.25,z,.35,2.4,.38);shin.rotation.z=-side*.26;ball(g,a,side*2.95,.25,z,.45,.25,.6)}
 const turret=new T.Group();g.add(turret);turret.position.y=3.12;ball(turret,a,0,.22,-.13,.73,.32,.7);
 for(const side of [-1,1])cylinder(turret,w,side*.55,.27,1.36,.18,2.3);
 g.userData.turret=turret;return g;
}
function drillJuggernaut(){
 const g=new T.Group(),h=mat('hull'),d=mat('detail'),a=mat('accent'),m=mat('metal'),w=mat('weapon'),rub=mat('track');
 box(g,h,0,1.2,0,4.5,1.25,4.3);
 for(const side of [-1,1]){tread(g,rub,side*2.12,1.28);box(g,m,side*1.56,1.78,-.9,.4,.24,2.35)}
 const drill=mesh(g,new T.ConeGeometry(1.05,3,14),m,0,1.32,3.25);drill.rotation.x=Math.PI/2;
 for(let i=0;i<5;i++)ring(g,a,0,1.32,2.13+i*.38,.86-i*.13,.08);
 const turret=new T.Group();g.add(turret);turret.position.y=2.1;box(turret,d,0,.17,-.55,1.65,.63,1.75);for(const side of [-1,1])cylinder(turret,w,side*.6,.2,.9,.13,2.5);
 g.userData.turret=turret;return g;
}
function artilleryTower(){
 const g=new T.Group(),h=mat('hull'),d=mat('detail'),a=mat('accent'),m=mat('metal'),w=mat('weapon'),rub=mat('track');
 box(g,h,0,.95,0,4.6,.85,5.5);for(const side of [-1,1])tread(g,rub,side*2.2,1.1);
 box(g,d,0,2,-.8,2.4,1.5,2.7);box(g,h,0,3.05,-1.0,1.9,1.15,1.9);
 const turret=new T.Group();g.add(turret);turret.position.y=3.8;ball(turret,d,0,.12,0,1.04,.55,1.24);
 const cannon=cylinder(turret,w,0,.24,2.8,.43,5.65);ring(turret,a,0,.24,5.48,.5,.13);
 for(const side of [-1,1])box(g,m,side*1.36,2.0,.8,.35,1.15,1.8);
 g.userData.turret=turret;return g;
}
function railgunCrawler(){
 const g=new T.Group(),h=mat('hull'),d=mat('detail'),a=mat('accent'),m=mat('metal'),w=mat('weapon'),gl=mat('glow');
 box(g,h,0,.85,0,3.65,.7,6.1);
 for(const side of [-1,1]){box(g,d,side*1.9,.68,0,.65,.88,5.7);for(let n=-3;n<=3;n++)ring(g,m,side*1.9,.6,n*.82,.33,.06)}
 const turret=new T.Group();g.add(turret);turret.position.y=1.45;box(turret,d,0,.35,-.65,2.0,.7,2.1);
 for(const side of [-1,1]){box(turret,m,side*.47,.65,1.7,.32,.45,5.05);for(let i=0;i<5;i++)box(turret,gl,side*.47,.95,-.1+i*.7,.4,.13,.19)}
 box(turret,a,0,.57,1.6,.5,.3,3.7);g.userData.turret=turret;return g;
}
function fortressEmperor(){
 const g=new T.Group(),h=mat('hull'),d=mat('detail'),a=mat('accent'),m=mat('metal'),w=mat('weapon'),rub=mat('track');
 box(g,h,0,1.12,0,6.4,1.1,8.2);for(const side of [-1,1]){tread(g,rub,side*3.1,1.65);box(g,m,side*2.65,1.75,.2,.85,.3,6.9)}
 box(g,d,0,2.4,-1.2,4.3,1.6,4.2);box(g,h,0,3.6,-2,2.7,1.3,2.2);
 for(const side of [-1,1]){box(g,a,side*2.4,2.47,1.5,1.1,1.18,2);cylinder(g,w,side*2.4,2.5,3.1,.32,3.3)}
 const turret=new T.Group();g.add(turret);turret.position.y=4.2;box(turret,d,0,.37,-.4,2.4,.75,2.4);
 for(const side of [-1,1])cylinder(turret,w,side*.66,.45,2.4,.31,4.9);
 box(turret,a,0,1,-1,.7,.5,1.3);g.userData.turret=turret;return g;
}
function sandScorpion(){
 const g=new T.Group(),h=mat('hull'),d=mat('detail'),a=mat('accent'),m=mat('metal'),w=mat('weapon');
 ball(g,h,0,1.0,0,1.45,.65,2.2);ball(g,d,0,1.55,-1.1,1.05,.45,.86);
 for(const side of [-1,1]){for(let i=0;i<4;i++){const z=(i-1.6)*1.08;let leg=box(g,m,side*1.9,.89,z,1.55,.18,.24);leg.rotation.z=side*(.14+i*.11);box(g,d,side*2.62,.45,z,.2,.72,.24)}
 const claw=box(g,a,side*2.05,1.32,2.28,.6,.35,1.25);claw.rotation.y=side*.33;
 }
 for(let i=0;i<4;i++){const tail=box(g,h,0,2.0+i*.55,-1.6-i*.43,.6,.4,.66);tail.rotation.x=-.25*i}
 const turret=new T.Group();g.add(turret);turret.position.y=3.95;cylinder(turret,w,0,.2,-1.92,.26,2.7);g.userData.turret=turret;return g;
}
const bossBuilders=[wheeledRaider,tankA,tankB,tankC,spiderWalker,missileCarrier,drillJuggernaut,artilleryTower,railgunCrawler,fortressEmperor];
export function createBoss(level){
 const g=bossBuilders[level%10](),kind=level%10,bob=(kind===3?.24:0);
 if(!g.userData.turret){const t=new T.Group();g.add(t);g.userData.turret=t}
 if(kind===9)g.scale.setScalar(1.16);else g.scale.setScalar(kind===4?.98:1.04);
 setFinish(g,'real');
 return {group:g,kind,setStyle:style=>setFinish(g,style),animate:(t,x)=>{g.rotation.y=Math.PI+Math.sin(t*.58+kind)*.10;g.position.x=x;g.position.y=bob+Math.sin(t*1.7+kind)*.07;g.userData.turret.rotation.y=Math.sin(t*.42+kind)*.19},dispose:()=>{const geo=new Set(),mats=new Set();g.traverse(o=>{if(o.isMesh){geo.add(o.geometry);if(Array.isArray(o.material))o.material.forEach(m=>mats.add(m));else mats.add(o.material)}});geo.forEach(v=>v.dispose());mats.forEach(v=>v.dispose())}};
}
export function createPickup(type){const g=new T.Group(),gem=mat('accent'),glow=mat('glow');if(type==='gem'){const core=mesh(g,new T.OctahedronGeometry(.65),gem,0,1.1,0);const facet=mesh(g,new T.OctahedronGeometry(.35),glow,0,1.1,0);core.castShadow=false;facet.castShadow=false}else if(type==='heart'){const red=new T.MeshStandardMaterial({color:0xff3565,emissive:0xc71339,emissiveIntensity:.75});const shape=new T.Shape();shape.moveTo(0,-.55);shape.bezierCurveTo(-1.05,.14,-.65,.78,0,.38);shape.bezierCurveTo(.65,.78,1.05,.14,0,-.55);const o=mesh(g,new T.ExtrudeGeometry(shape,{depth:.23,bevelEnabled:true,bevelThickness:.11,bevelSize:.11,bevelSegments:3}),red,0,1.3,0);o.scale.setScalar(.68)}else{box(g,mat('metal'),0,.58,0,1.2,1,1.15);box(g,gem,0,1.12,.54,1.05,.11,.08)}return g}