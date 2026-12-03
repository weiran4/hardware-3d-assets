import * as THREE from 'three';

const picture=ref=>'https://download.se.com/files?default_image=DefaultProductImage.png&p_Doc_Ref='+ref+'&p_File_Type=rendition_369_jpg';
export const xb5avb3Evidence=Object.freeze({
 front:picture('XB5AVB3_Main_2023'),rear:picture('XB5AVB3_top_recolored'),
 dimensions:'https://iportal.se.com/Contents/docs/SQD-XB5AVB3.PDF#page=1'
});

// Photographed exterior only. Coordinates are mm converted to metres; no connectors are wired.
export function buildXb5avb3(){
 const group=new THREE.Group(), resources=new Set(),keep=x=>(resources.add(x),x);
 group.name='XB5AVB3 detached exterior';
 const standard=(color,roughness=.60,metalness=.02)=>keep(new THREE.MeshStandardMaterial({color,roughness,metalness}));
 const shell=standard(0x141716),shellEdge=standard(0x242924),deep=standard(0x080a0a),rail=standard(0x7f8880,.38,.66),screw=standard(0x9f9584,.37,.62);
 const lip=standard(0x085322,.39),green=standard(0x076830,.38),lens=keep(new THREE.MeshPhysicalMaterial({color:0x076b31,roughness:.29,clearcoat:.8,clearcoatRoughness:.24}));
 const cache=new Map();
 function add(g,mat,x,y,z,name='',parent=group){const m=new THREE.Mesh(g,mat);m.name=name;m.position.set(x*.001,y*.001,z*.001);parent.add(m);return m;}
 function box(x,y,z,w,h,d,mat,name='',parent=group){
  const key=[w,h,d].join('/');
  if(!cache.has(key))cache.set(key,keep(new THREE.BoxGeometry(w*.001,h*.001,d*.001)));
  return add(cache.get(key),mat,x,y,z,name,parent);
 }
 function stack(z,r0,r1,len,mat,name='',s=64){
  const g=keep(new THREE.CylinderGeometry(r1*.001,r0*.001,len*.001,s).rotateX(Math.PI/2));
  return add(g,mat,0,0,z,name);
 }
 function profile(profile,mat,name){
  const g=keep(new THREE.LatheGeometry(profile.map(([rad,z])=>new THREE.Vector2(rad*.001,z*.001)),80).rotateX(Math.PI/2));
  return add(g,mat,0,0,0,name);
 }
 profile([[0,27],[6,26.99],[10.7,26.72],[12.3,26.34],[13.45,25.76],[14.08,25],[14.4,24.0],[14.5,22.2],[14.3,21.7],[0,21.7]].reverse(),lens,'plain green lens');
 stack(21.30,14.48,14.48,1.2,lip,'lens lower lip');
 stack(19.55,14.30,14.48,2.4,green,'lower green bezel');
 stack(17.93,13.02,14.22,.85,lip,'recessed lip seam');
 stack(15.50,11.22,11.76,4.25,deep,'dark gasket and neck');
 for(const z of [14.0,14.8,15.65,16.45,17.25])stack(z,11.82,11.82,.30,shellEdge,'visible neck thread');
 stack(11.6,11.5,12.7,3.9,green,'green locking collar');
 stack(8.8,10.6,11.7,1.85,lip,'lower collar chamfer');
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3,m=box(Math.cos(a)*11.6,Math.sin(a)*11.6,10.8,3.2,4.35,3.9,green,'collar grip flat');m.rotation.z=a;
 }
 stack(6.7,9.2,10.2,2.5,deep,'neck behind collar');
 const bracket=new THREE.Group();bracket.name='cutout retainer frame';group.add(bracket);
 // Build around the openings; the slots are real holes, not black stickers.
 for(const sign of [-1,1]){
  box(sign*13.75,0,2,2.5,34,6.4,shell,'outer frame rail',bracket);
  box(sign*10.2,0,2.5,2.6,26,6.1,shellEdge,'inner frame rail',bracket);
  for(const y of [-17,17]){
   box(sign*10.7,y,2.1,7.6,4.4,7.0,shell,'bridged outer corner',bracket);
   box(sign*7,y*.885,3.15,2.55,5.4,3.2,rail,'steel retaining clip leg',bracket);
  }
  box(sign*11.3,-.5,4.05,1.27,19,1.2,rail,'steel clip upright',bracket);
  for(const y of [-9.3,8.8])box(sign*12.0,y,2.3,4.1,1.6,5.9,shell,'side latch bridge',bracket);
 }
 for(const y of [-19.3,19.3]){
  box(0,y,1.9,19.4,3.3,6.4,shell,'end retaining rail',bracket);
  box(0,y*.85,2.7,12.8,1.8,3.6,rail,'visible spring clip crossbar',bracket);
  for(const x of [-8,0,8]){
   box(x,y*.69,-1.84,1.0,4.0,6.6,shell,'recess partition',bracket);
  }
 }
 box(0,0,-1,18.2,19.8,4.1,shellEdge,'center latch seat',bracket);
 box(0,0,-11.65,14.6,21.5,18.6,shell,'rear LED block');
 for(const y of [-9.0,9.0]){
  box(0,y,-18.4,14.25,4.6,12,shellEdge,'rear block ribs');
  box(0,y*.89,-22.6,11.2,2.8,7.8,shell,'raised rear latch');
 }
 function well(x,y,name){
  const rear=keep(new THREE.RingGeometry(.00265,.00315,32).rotateY(Math.PI));add(rear,shellEdge,x,y,-26.92,name);
  const inner=keep(new THREE.CylinderGeometry(.00267,.00224,.0032,30,1,true).rotateX(-Math.PI/2));add(inner,deep,x,y,-25.15);
  const cap=keep(new THREE.CylinderGeometry(.00163,.00163,.0009,22).rotateX(Math.PI/2));add(cap,screw,x,y,-23.92,'visible screw head');
  box(x,y,-24.44,1.85,.34,.12,deep,'screw slot');
 }
 // Rear face strips leave cutouts for the two cross-recessed screw heads.
 for(const x of [-7.0,0,7.0])box(x,0,-24, x===0?3.25:1.1,20.8,5.55,shell,'rear screw-well wall');
 for(const y of [-8.05,7.6])box(0,y,-24.1,13.8,4.8,5.65,shell,'rear screw-well bridge');
 well(-4.00,-.10,'screw well X1');well(4.00,-.10,'screw well X2');
 // The opposite angled photo shows protected side-entry openings and the silver inserts.
 for(const sign of [-1,1]){
  const y=sign*10.4;
  box(0,y,-15,10.4,2.0,7.8,deep,'wire-entry opening');
  box(0,y+sign*.98,-14.3,6.8,1.5,3.3,screw,'terminal insert');
  for(const x of [-5.9,5.9])box(x,y,-15,1.3,2.6,8.8,shell,'wire-entry shroud');
 }
 return {group,dispose(){for(const r of resources)r.dispose();resources.clear();}};
}
