import * as THREE from 'three';

export const logic8Photo='https://www.saleae.com/support-assets/testreport_logic_8_electromagnetic_comp.pdf#page=23';

// Black SAL-00111 from the photographed test specimen, report 18230EC10132301
// Appendix II pp. 22–25. Original geometry; no channel assignments or net anchors.
export function createLogic8Exterior({mesh,mat,materials,textures}){
 const group=new THREE.Group();group.name='saleae-logic8-sal-00111';
 const alloy=mat(0x16191b),top=mat(0x292927),lip=mat(0x191a1b),recess=mat(0x060809),pins=mat(0x8f7750),foot=mat(0x242424),steel=mat(0x807c71),lens=mat(0x464742);
 const h=.0265,r=.009;
 const profile=notches=>{
  const s=new THREE.Shape();s.moveTo(-h+r,-h);
  if(notches){
   for(const [a,b] of [[-.016,-.002],[.002,.016]]){s.lineTo(a,-h);s.lineTo(a,-.022);s.lineTo(b,-.022);s.lineTo(b,-h);}
  }
  s.lineTo(h-r,-h);s.quadraticCurveTo(h,-h,h,-h+r);
  s.lineTo(h,h-r);s.quadraticCurveTo(h,h,h-r,h);
  if(notches){s.lineTo(.0044,h);s.lineTo(.0044,.0225);s.lineTo(-.0044,.0225);s.lineTo(-.0044,h);}
  s.lineTo(-h+r,h);s.quadraticCurveTo(-h,h,-h,h-r);
  s.lineTo(-h,-h+r);s.quadraticCurveTo(-h,-h,-h+r,-h);s.closePath();return s;
 };
 const section=(shape,z,depth,material)=>{const n=mesh(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:10}),material,group);n.position.z=z;return n;};
 const box=(d,p,m)=>{const n=mesh(new THREE.BoxGeometry(...d),m,group);n.position.fromArray(p);return n;};
 const circle=(radius,depth,p,m)=>{const n=mesh(new THREE.CylinderGeometry(radius,radius,depth,24),m,group);n.rotation.x=Math.PI/2;n.position.fromArray(p);return n;};
 const outline=profile(false);
 section(profile(true),-.0045,.0091,alloy).name='recessed-anodized-body';
 section(outline,.0046,.0008,top).name='rounded-top-cap';
 section(outline,-.0053,.0008,lip).name='thin-bottom-seam';
 for(const x of [-.009,.009]){
  box([.0136,.0006,.0086],[x,-.0223,.0001],recess).name='recessed-2x4-probe-header';
  for(const z of [-.0018,.0018])for(const dx of [-.0042,-.0014,.0014,.0042])box([.0006,.0017,.00065],[x+dx,-.0232,z],pins);
 }
 box([.008,.0006,.004],[0,.0228,0],recess).name='recessed-usb-shell';
 box([.0088,.004,.003],[0,.0244,.0031],alloy);
 box([.0088,.004,.0028],[0,.0244,-.0031],alloy);
 box([.006,.0017,.00055],[0,.0238,0],steel);
 for(const x of [-.0178,.0178])for(const y of [-.0178,.0178]){
  circle(.0064,.00065,[x,y,-.00562],foot).name='bottom-foot';
  circle(.0014,.00018,[x,y,-.00602],steel);
 }
 circle(.00155,.00026,[.0148,-.0138,.00556],lip);
 circle(.00122,.00016,[.0148,-.0138,.00573],lens).name='static-indicator';
 const canvas=globalThis.document?.createElement('canvas');
 if(canvas){
  canvas.width=768;canvas.height=768;
  const ctx=canvas.getContext('2d');
  if(ctx){
   ctx.fillStyle='#d4d4cb';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='italic 700 145px sans-serif';
   ctx.fillText('saleae',384,382,465);
   const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;textures.add(map);
   const ink=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false});materials.add(ink);
   mesh(new THREE.PlaneGeometry(.053,.053),ink,group).position.z=.00546;
  }
 }
 return group;
}
