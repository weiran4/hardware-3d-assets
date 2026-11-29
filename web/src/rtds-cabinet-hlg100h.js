import * as THREE from 'three';
export const hlg100hEvidence=Object.freeze({
 model:'HLG-100H-24B',
 photo:'https://i.ebayimg.com/images/g/B60AAOSw9fxkdjqd/s-l1600.webp',
 datasheet:'https://www.meanwell.com/Upload/PDF/HLG-100H/HLG-100H-SPEC.PDF#page=9',
});
export function createCabinetHlgExterior(doc=null){
 const group=new THREE.Group();group.name='mean-well-hlg-100h-24b';
 const geometry=new Set(), materials=new Set();
 const standard=(color,metalness=0,roughness=.53)=>{const m=new THREE.MeshStandardMaterial({color,metalness,roughness});materials.add(m);return m;};
 const alu=standard(0xb9bfc5,.46),plate=standard(0xa8adb4,.4),chrome=standard(0xc8cdd0,.6),rubber=standard(0x20252b,0,.67),cap=standard(0x353b43,0,.59);
 const mesh=(g,m,name,parent=group)=>{geometry.add(g);const o=new THREE.Mesh(g,m);o.name=name;parent.add(o);return o;};
 const box=(w,h,d,m,name,p)=>{const o=mesh(new THREE.BoxGeometry(w,h,d),m,name);o.position.set(...p);return o;};
 const extrude=(shape,depth,segments=12)=>new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:segments});
 // Cross-section is continuous aluminum with integral longitudinal relief, not stacked bars.
 const profile=new THREE.Shape(), h=.0388, half=.034;
 profile.moveTo(-.0318,.002);profile.lineTo(.0318,.002);profile.lineTo(half,.004);
 for(let i=0;i<8;i++){const y=.0058+i*.00355;profile.lineTo(half,y);profile.lineTo(.0316,y+.00055);profile.lineTo(.0316,y+.00175);profile.lineTo(half,y+.00235);}
 profile.lineTo(half,.0351);profile.quadraticCurveTo(half,h,.0302,h);profile.lineTo(-.0302,h);profile.quadraticCurveTo(-half,h,-half,.0351);
 for(let i=7;i>=0;i--){const y=.0058+i*.00355;profile.lineTo(-half,y+.00235);profile.lineTo(-.0316,y+.00175);profile.lineTo(-.0316,y+.00055);profile.lineTo(-half,y);}
 profile.lineTo(-half,.004);profile.closePath();
 const body=mesh(extrude(profile,.192),alu,'ribbed-aluminium-extrusion');body.rotation.y=Math.PI/2;body.position.x=-.096;
 for(const side of [-1,1]){
  const face=mesh(extrude(profile,.002),plate,side<0?'left-end-cap':'right-end-cap');face.rotation.y=Math.PI/2;face.position.x=side<0?-.098:.096;
  for(const y of [.0044,.0339])for(const z of [-.0303,.0303]){
   const s=mesh(new THREE.CylinderGeometry(.00155,.00155,.0012,16),chrome,'end-cap-fastener');
   s.rotation.z=Math.PI/2;s.position.set(side*.09835,y,z);
  }
 }
 const feet=new THREE.Group();feet.name='slotted-mounting-feet';group.add(feet);
 const foot=new THREE.Shape();foot.moveTo(-.097,-.034);foot.lineTo(-.107,-.034);foot.quadraticCurveTo(-.11,-.034,-.11,-.031);
 for(const y of [-.0171,.0171]){
  const r=.0021,x=-.1004;foot.lineTo(-.11,y-r);foot.lineTo(x,y-r);foot.absarc(x,y,r,-Math.PI/2,Math.PI/2,false);foot.lineTo(-.11,y+r);
 }
 foot.lineTo(-.11,.031);foot.quadraticCurveTo(-.11,.034,-.107,.034);foot.lineTo(-.097,.034);foot.closePath();
 for(const side of [-1,1]){
  const f=mesh(extrude(foot,.0018),plate,'mounting-foot-with-open-slots',feet);
  f.rotation.x=-Math.PI/2;f.scale.x=side<0?1:-1;
 }
 const jackets=new THREE.Group();jackets.name='cropped-cable-jackets';group.add(jackets);
 const lead=(side,y,z,r,length,bend)=>{
  const boot=mesh(new THREE.CylinderGeometry(r*1.4,r*1.4,.009,20),cap,'sealed-end-gland');boot.rotation.z=Math.PI/2;boot.position.set(side*.1005,y,z);
  const v=(x,h,d)=>new THREE.Vector3(side*x,h,d),curve=new THREE.CubicBezierCurve3(v(.104,y,z),v(.124,y,z),v(.131,y*.78,z+bend*.42),v(.104+length,y*.30,z+bend));
  mesh(new THREE.TubeGeometry(curve,30,r,14,false),rubber,'cropped-black-jacket',jackets);
  const disk=mesh(new THREE.CircleGeometry(r,20),cap,'neutral-cropped-end');disk.position.copy(curve.getPoint(1));disk.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),curve.getTangent(1));
 };
 lead(-1,.018,0,.00415,.036,.032);lead(1,.023,-.0094,.00275,.045,.010);lead(1,.014,.0094,.0041,.037,.026);
 // Re-typeset non-wiring identity only. No scanned marks or photo textures.
 let texture;
 if(doc){
  const canvas=doc.createElement('canvas');canvas.width=1600;canvas.height=420;
  const c=canvas.getContext('2d');
  if(c){
   c.fillStyle='#f2f2ed';c.fillRect(0,0,1600,420);
   c.fillStyle='#151c25';c.fillRect(14,109,226,298);c.fillRect(1350,109,236,298);
   c.fillStyle='#bd382f';c.fillRect(262,23,242,55);
   c.fillStyle='white';c.font='bold 32px sans-serif';c.fillText('MEAN WELL',278,61);
   c.fillStyle='#191c21';c.font='bold 60px Arial';c.fillText('HLG-100H-24B',263,175);
   c.font='bold 29px Arial';c.fillText('INPUT',57,79);c.fillText('OUTPUT',1392,79);
   c.strokeStyle='#212632';c.lineWidth=2;c.beginPath();c.moveTo(255,197);c.lineTo(1342,197);c.moveTo(255,339);c.lineTo(1342,339);c.stroke();
   c.font='bold 30px Arial';c.fillText('LED DRIVER',266,251);c.fillText('24 V DC   /   4.0 A   /   96 W',266,308);
   c.font='23px Arial';c.fillText('B TYPE  ·  EXTERIOR REFERENCE',266,379);
   c.fillStyle='#fbfbfa';c.font='bold 24px Arial';c.fillText('AC SIDE',55,255);c.fillText('DC / DIM',1391,254);
   texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
   const m=new THREE.MeshBasicMaterial({map:texture,toneMapped:false});materials.add(m);
   const label=mesh(new THREE.PlaneGeometry(.189,.053),m,'original-nameplate-typography');label.rotation.x=-Math.PI/2;label.position.set(0,.039,0);
  }
 }
 return {group,dispose(){texture?.dispose();for(const m of materials)m.dispose();for(const g of geometry)g.dispose();}};
}
