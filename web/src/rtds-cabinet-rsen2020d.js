import * as THREE from 'three';
export const rsenEvidence=Object.freeze({
 model:'RSEN-2020D',photo:'https://i.ebayimg.com/images/g/FbUAAOSwc4xiPSJv/s-l1200.jpg',
 photo2:'https://i.ebayimg.com/images/g/9A4AAOSwUtJiQTI9/s-l500.jpg',
 datasheet:'https://product.tdk.com/system/files/dam/doc/product/emc/emc/power-line/specification/rsen-d_spc_j.pdf#page=5'
});
export function createCabinetRsenExterior(doc=null){
 const group=new THREE.Group();group.name='tdk-lambda-rsen-2020d';
 const geometries=new Set(),materials=new Set();
 const std=(v)=>{const m=new THREE.MeshStandardMaterial(v);materials.add(m);return m;};
 const ink=std({color:0x33383c,roughness:.79}),black=std({color:0x25292d,roughness:.76}),dark=std({color:0x14171b,roughness:.78});
 const steel=std({color:0xcccccb,metalness:.59,roughness:.32}),alloy=std({color:0xb5aa8c,metalness:.35,roughness:.4});
 const plastic=std({color:0xe5edf5,transparent:true,opacity:.29,depthWrite:false,roughness:.22,side:THREE.DoubleSide});
 const edge=std({color:0xd4dee4,transparent:true,opacity:.58,depthWrite:false,roughness:.22});
 const yellow=std({color:0xeac046,roughness:.47});
 const mesh=(g,m,name,parent=group)=>{geometries.add(g);const n=new THREE.Mesh(g,m);n.name=name;parent.add(n);return n;};
 const box=(w,h,d,x,y,z,m,name,parent)=>{const n=mesh(new THREE.BoxGeometry(w,h,d),m,name,parent);n.position.set(x,y,z);return n;};
 const rounded=(w,d,r)=>{const s=new THREE.Shape(),x=w/2,z=d/2;s.moveTo(-x+r,-z);s.lineTo(x-r,-z);s.quadraticCurveTo(x,-z,x,-z+r);s.lineTo(x,z-r);s.quadraticCurveTo(x,z,x-r,z);s.lineTo(-x+r,z);s.quadraticCurveTo(-x,z,-x,z-r);s.lineTo(-x,-z+r);s.quadraticCurveTo(-x,-z,-x+r,-z);return s;};
 const slab=(shape,thickness,y,x,z,m,name,parent)=>{const n=mesh(new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false,curveSegments:16}),m,name,parent);n.rotation.x=-Math.PI/2;n.position.set(x,y,z);return n;};
 slab(rounded(.098,.052,.004),.0084,0,0,0,black,'din-adapter-backplate');
 slab(rounded(.087,.0517,.0025),.0012,.0084,0,0,steel,'nickel-color-base-plate');
 slab(rounded(.087,.0505,.0021),.0226,.0095,0,0,ink,'moulded-filter-case');
 const lid=new THREE.Shape();
 const points=[[-.027,-.0254],[.031,-.0254],[.031,-.015],[.033,-.015],[.033,.022],[.030,.0254],[-.032,.0254],[-.033,.023],[-.033,-.014],[-.027,-.014]];
 lid.moveTo(...points[0]);for(const p of points.slice(1))lid.lineTo(...p);lid.closePath();
 slab(lid,.0113,.0321,0,0,ink,'stepped-filter-lid');
 slab(rounded(.0072,.012,.00115),.0035,.002,-.0494,0,yellow,'yellow-din-latch');
 box(.0022,.0005,.007,-.0512,.00552,0,alloy,'latch-recess');
 const cylinder=(r,h,x,y,z,m,name,parent)=>{const n=mesh(new THREE.CylinderGeometry(r,r,h,28),m,name,parent);n.position.set(x,y,z);return n;};
 for(const sign of [-1,1]){
  const row=new THREE.Group();row.name=sign<0?'guard-left':'guard-right';group.add(row);
  const x=sign*.0382,roof=rounded(.0106,.051,.0012);
  for(const z of [-.013,0,.013]){
   const hole=new THREE.Path();hole.absarc(0,z,.00185,0,Math.PI*2,true);roof.holes.push(hole);
   box(.0067,.0032,.01035,x,.034,z,alloy,'recessed-terminal-bed',row);
   cylinder(.0031,.0007,x,.0361,z,steel,'recessed-washer',row);
   cylinder(.00225,.00155,x,.03725,z,steel,'recessed-terminal-screw',row);
   box(.0029,.00008,.00046,x,.03806,z,black,'screw-drive-shadow',row);
   box(.00046,.00008,.0029,x,.03806,z,black,'screw-drive-shadow',row);
  }
  const guard=slab(roof,.0009,.0425,x,0,plastic,'transparent-guard-with-access-holes',row);guard.renderOrder=4;
  for(const z of [-.025,.025]){const g=box(.01,.0092,.00065,x,.0382,z,edge,'guard-end-rail',row);g.renderOrder=3;}
  for(const z of [-.0065,.0065]){const d=box(.008,.0071,.0006,x,.0383,z,plastic,'guard-divider',row);d.renderOrder=2;}
  const lip=box(.00075,.0073,.0492,sign*.0431,.0387,0,edge,'clear-guard-rim',row);lip.renderOrder=3;
 }
 // Only the specimen's identity, re-typeset. No terminal map, circuit, serial or certification graphic.
 let texture;
 const sticker=rounded(.048,.037,.0024);
 if(doc){
  const canvas=doc.createElement('canvas');canvas.width=900;canvas.height=690;
  const c=canvas.getContext('2d');
  if(c){
   c.fillStyle='#252a2e';c.fillRect(0,0,900,690);
   c.textAlign='center';c.fillStyle='#e1e5e6';c.font='italic bold 92px Arial';c.fillText('TDK-Lambda',450,150);
   c.font='45px Arial';c.fillText('EMC FILTER',450,245);
   c.font='bold 64px Arial';c.fillText('RSEN-2020D',450,355);
   c.strokeStyle='#90989e';c.lineWidth=3;c.beginPath();c.moveTo(100,418);c.lineTo(800,418);c.stroke();
   c.fillStyle='#bfc8ce';c.font='40px Arial';c.fillText('DIN  ·  EXTERIOR',450,545);
   texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
   const shape=new THREE.ShapeGeometry(sticker);
   const a=shape.attributes.position,uv=shape.attributes.uv;
   for(let i=0;i<a.count;i++)uv.setXY(i,(a.getX(i)+.024)/.048,(a.getY(i)+.0185)/.037);
   const m=new THREE.MeshBasicMaterial({map:texture});materials.add(m);
   const l=mesh(shape,m,'original-rsen-identity-sticker');l.rotation.x=-Math.PI/2;l.position.y=.04346;
  }
 }
 return {group,dispose(){texture?.dispose();for(const m of materials)m.dispose();for(const g of geometries)g.dispose();}};
}
