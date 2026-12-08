import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const winfordReference={
 photo:'https://www.winford.com/products/pic/brkead25m-t_oh_large.jpg',
 drawing:'https://www.winford.com/products/cad/brkead25m-t_rev_a_dwg.pdf',
 rtds:'https://knowledge.rtds.com/hc/en-us/article_attachments/30377643841303#page=10'
};

// Original cover-removed exterior in millimetres. The model has no electrical anchors.
export function buildWinfordExterior(){
 const group=new THREE.Group(),body=new THREE.Group(),resources=new Set();
 group.name='winford-brkead25m-t-rev-a';body.scale.setScalar(.001);group.add(body);
 const use=r=>{resources.add(r);return r;};
 const mat=(color,metalness=0,roughness=.55)=>use(new THREE.MeshStandardMaterial({color,metalness,roughness}));
 const shell=mat(0x1c2329),rail=mat(0x252e34),pcb=mat(0x087455),terminal=mat(0x419666),divider=mat(0x6bab7d),dark=mat(0x1d3631);
 const steel=mat(0xa6b3b7,.52,.41),zinc=mat(0x868d86,.32,.48),brass=mat(0xbc923c,.49,.40);
 const matStrip=mat(0xd7e2d9);
 const add=(g,m,x,y,z)=>{const o=new THREE.Mesh(use(g),m);o.position.set(x,y,z);body.add(o);return o;};
 const box=(w,h,d,x,y,z,m)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const cx=(r,l,x,y,z,m,n=20)=>{const o=add(new THREE.CylinderGeometry(r,r,l,n),m,x,y,z);o.rotation.z=Math.PI/2;return o;};
 const cz=(r,l,x,y,z,m,n=20)=>{const o=add(new THREE.CylinderGeometry(r,r,l,n),m,x,y,z);o.rotation.x=Math.PI/2;return o;};
 const ring=(ro,ri,d,x,y,z,m)=>{
  const s=new THREE.Shape();s.absarc(0,0,ro,0,Math.PI*2,false);
  const h=new THREE.Path();h.absarc(0,0,ri,0,Math.PI*2,true);s.holes.push(h);
  return add(new THREE.ExtrudeGeometry(s,{depth:d,curveSegments:18,bevelEnabled:false}),m,x,y,z);
 };
 // A scalloped side rail and stepped thumb-notch are silhouette, not painted details.
 const outline=()=>{
  const s=new THREE.Shape();s.moveTo(-28,-27);s.quadraticCurveTo(-28,-31,-25,-31);s.lineTo(-22,-31);
  s.quadraticCurveTo(-20,-30,-18,-29.5);
  for(const [a,b,c] of [[-14,-9,-5],[-3,2,6],[9,13,17],[20,24,27]])s.quadraticCurveTo(b,-32.5,c,-29.5);
  s.quadraticCurveTo(28,-29,28,-26);s.lineTo(28,-12);s.quadraticCurveTo(28,-10,30,-10);
  s.lineTo(30,-8);s.lineTo(27,-7);s.lineTo(27,7);s.lineTo(30,8);s.lineTo(30,10);
  s.quadraticCurveTo(28,10,28,12);s.lineTo(28,26);s.quadraticCurveTo(28,29,27,29.5);
  for(const [b,c] of [[23,17],[13,6],[2,-5],[-9,-18]])s.quadraticCurveTo(b,32.5,c,29.5);
  s.quadraticCurveTo(-20,30,-22,31);s.lineTo(-25,31);s.quadraticCurveTo(-28,31,-28,27);s.closePath();return s;
 };
 const extrude=(s,d,z,m,bevel=0)=>add(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:!!bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:5}),m,0,0,z);
 extrude(outline(),2.8,-8.75,shell,.4);
 const rim=outline(),inside=outline().getPoints(5).map(p=>new THREE.Vector2(p.x*.908,p.y*.907));rim.holes.push(new THREE.Path(inside.reverse()));
 extrude(rim,5.45,-6.05,shell,.36);
 for(const y of [-25,25])for(const x of [-13,-2,9])box(1.05,4,4,x,y,-3.8,rail);
 const board=new THREE.Shape();board.moveTo(-18,-25);board.lineTo(18,-25);board.lineTo(18,-12);board.lineTo(22,-12);board.lineTo(22,-2);board.lineTo(26,-2);board.lineTo(26,3);board.lineTo(22,3);board.lineTo(22,12);board.lineTo(18,12);board.lineTo(18,25);board.lineTo(-18,25);board.closePath();
 for(const y of [-6.4,6.4]){const h=new THREE.Path();h.absarc(13.3,y,1.28,0,Math.PI*2,true);board.holes.push(h);}
 extrude(board,1.55,-5.35,pcb);
 // Recesses in each actual terminal unit: black cavity, visible conducting clamp and slotted screw.
 for(const [count,y,face] of [[7,16.8,-1],[6,7.25,-1],[7,-6.9,1],[6,-16.75,1]]){
  for(let i=0;i<count;i++){
   const x=-16.1+i*3.39+(count===6?1.65:0);
   box(3.31,9.1,2.6,x,y,-2.45,terminal);
   box(.52,9.05,4.85,x-1.37,y,.3,divider);
   box(.52,9.05,4.85,x+1.37,y,.3,terminal);
   box(2.35,5.5,4.85,x,y-face*1.77,.3,terminal);
   box(2.31,.53,4.85,x,y+face*4.27,.3,terminal);
   box(2.23,2.45,.32,x,y+face*2.77,-.94,dark);
   box(1.72,.63,.25,x,y+face*2.53,-.64,steel);
   ring(1.10,.80,.18,x,y-face*2.4,2.8,dark);
   cz(.78,.23,x,y-face*2.4,2.81,zinc);
   box(1.33,.16,.035,x,y-face*2.4,2.94,dark);
   box(2.26,1.22,.16,x,y+face*.22,2.82,matStrip);
  }
 }
 for(const y of [-18.8,18.8]){
  cz(1.64,1.12,13.1,y,-3.0,shell,12);cz(.76,.13,13.1,y,-2.35,zinc,8);
  ring(2.1,1.16,1.56,22.8,y,-4.3,brass);ring(1.19,.91,.21,22.8,y,-2.73,dark);
 }
 // Connector shoulder and gold male contacts in a real open D-section metal surround.
 box(10.8,46.2,10.7,-23,0,-1.35,rail);
 box(2.3,52.6,12.7,-28,0,-1.27,shell);
 const dsub=(w,h)=>[[-w/2,-h/2],[w/2,-h/2],[w*.42,h/2],[-w*.42,h/2]];
 const faceShape=new THREE.Shape(dsub(39.6,10.0).map(([a,b])=>new THREE.Vector2(a,b)));
 const hole=new THREE.Path(dsub(37.7,8.1).map(([a,b])=>new THREE.Vector2(a,b)).reverse());faceShape.holes.push(hole);
 const flange=add(new THREE.ExtrudeGeometry(faceShape,{depth:5.3,bevelEnabled:true,bevelThickness:.27,bevelSize:.27,bevelSegments:2}),steel,-28.7,0,-1.38);
 flange.setRotationFromMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,-1,0),new THREE.Vector3(0,0,1),new THREE.Vector3(-1,0,0)));
 box(.82,37.0,7.56,-29.3,0,-1.38,dark);
 for(const [n,z] of [[13,-.05],[12,-2.72]])for(let i=0;i<n;i++)cx(.30,3.9,-31.25,(i-(n-1)/2)*2.74,z,brass,10);
 // Both long screw shafts extend through the flange; circumferential ridges are physical.
 for(const y of [-23.4,23.4]){
  cx(1.12,62.0,1.2,y,5.8,steel);cx(1.67,2.8,-23.9,y,5.8,zinc);
  cx(1.15,3.1,-30.9,y,5.8,steel);
  for(let i=0;i<5;i++)cx(1.31,.18,-32.25+i*.55,y,5.8,zinc,16);
  cx(2.63,9.5,36.4,y,5.8,steel,40);
  for(let i=0;i<28;i++){const t=2*Math.PI*i/28;cx(.18,8.9,36.4,y+2.61*Math.sin(t),5.8+2.61*Math.cos(t),steel,8);}
 }
 // Bolt/terminal details share a small set of materials. Batch each material
 // to keep the comparison inexpensive on phones and in two visible canvases.
 const byMaterial=new Map();
 for(const mesh of body.children){
  mesh.updateMatrix();
  const primitive=mesh.geometry,copy=primitive.index?primitive.toNonIndexed():primitive.clone();
  copy.applyMatrix4(mesh.matrix);
  if(!byMaterial.has(mesh.material))byMaterial.set(mesh.material,[]);
  byMaterial.get(mesh.material).push(copy);
  resources.delete(primitive);primitive.dispose();
 }
 body.clear();
 for(const [material,parts] of byMaterial){
  const geometry=use(mergeGeometries(parts));
  body.add(new THREE.Mesh(geometry,material));
  for(const part of parts)part.dispose();
 }
 return {group,dispose(){for(const r of resources)r.dispose();}};
}
