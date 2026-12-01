import * as THREE from 'three';

export const opticalSfpPhoto=Object.freeze({
 model:'FTLF8519P3BNL',isApprovedForLight:false,
 case:'https://i.ebayimg.com/images/g/0-8AAOSwmZde2HJV/s-l1200.jpg',
 rear:'https://i.ebayimg.com/images/g/l4oAAOSwYN5e2HIN/s-l1200.jpg',
 front:'https://datasheet.datasheetarchive.com/originals/dk/DKDS-30/586358.pdf#page=1',
 drawing:'https://datasheet.datasheetarchive.com/originals/dk/DKDS-30/586358.pdf#page=8',
});

export function createOpticalSfpExterior(doc=null){
 const group=new THREE.Group();group.name='finisar-ftlf8519p3bnl-duplex-lc-sfp';
 const mm=new THREE.Group();mm.scale.setScalar(.001);group.add(mm);
 const resources=new Set(),keep=r=>(resources.add(r),r);
 const mat=(color,metalness=0,roughness=.56)=>keep(new THREE.MeshStandardMaterial({color,metalness,roughness}));
 const folded=mat(0xa3a29c,.59,.44),shine=mat(0xc8c7bc,.62,.37),dark=mat(0x161819),rim=mat(0x323434),inside=mat(0x111214),hole=mat(0xa1a399,.26),board=mat(0x305747),gold=mat(0xbe913a,.48,.40);
 function add(g,m,name,p=[0,0,0],root=mm){const mesh=new THREE.Mesh(keep(g),m);mesh.name=name;mesh.position.set(...p);root.add(mesh);return mesh;}
 const box=(name,m,w,h,d,x,y,z,root)=>add(new THREE.BoxGeometry(w,h,d),m,name,[x,y,z],root);
 function poly(points,Type=THREE.Shape){const p=new Type();p.moveTo(...points[0]);for(const xy of points.slice(1))p.lineTo(...xy);p.closePath();return p;}
 function circle(x,y,r){const h=new THREE.Path();h.absarc(x,y,r,0,Math.PI*2,true);return h;}
 const rect=(u,v)=>poly([[-u,-v],[u,-v],[u,v],[-u,v]]);
 function face(shape,depth,material,name,x){const p=add(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),material,name,[x,0,0]);p.rotation.y=Math.PI/2;return p;}
 function cylinderAlongX(name,m,rad,depth,x,y,z){const c=add(new THREE.CylinderGeometry(rad,rad,depth,24),m,name,[x,y,z]);c.rotation.z=Math.PI/2;return c;}

 // Finisar Rev. C1 p.8: 56.7 mm long, 14.13 mm maximum at the retention end.
 // Black cap is omitted per the OEM cap-off photo and diagram, not inferred from the seller's capped nose.
 const nose=poly([[-6.72,-4.7],[-5.6,-5.85],[5.6,-5.85],[6.72,-4.7],[6.72,4.7],[5.55,5.63],[-5.55,5.63],[-6.72,4.7]]);
 for(const z of [-3.13,3.13])nose.holes.push(poly([[z-2.55,-3.76],[z+2.55,-3.76],[z+2.55,2.39],[z+1.34,2.39],[z+1.34,3.38],[z-1.34,3.38],[z-1.34,2.39],[z-2.55,2.39]],THREE.Path));
 face(nose,1.07,dark,'dual-lc-recessed-face',-27.22);
 for(const z of [-3.13,3.13]){
  box('socket-roof',inside,4.2,.78,5.01,-24.62,2.96,z);
  box('socket-floor',rim,4.3,.71,5.05,-24.63,-3.86,z);
  for(const k of [-2.58,2.58])box('socket-side',rim,4.1,6.62,.53,-24.66,-.48,z+k);
  box('socket-backstop',inside,.72,6.27,5.29,-22.23,-.48,z);
  const sleeve=new THREE.Shape();sleeve.absarc(0,0,1.54,0,Math.PI*2);sleeve.holes.push(circle(0,0,.72));
  const ring=face(sleeve,1.25,hole,'lc-ceramic-sleeve',-24.45);ring.position.y=-.90;ring.position.z=z;
  cylinderAlongX('dark-optical-axis',inside,.71,.48,-23.48,-.90,z);
  for(const q of [-1.7,1.7])box('molded-lc-guide',rim,3.6,.56,.4,-24.75,1.65,z+q);
 }
 box('central-lc-divider',dark,5.9,7.2,.82,-24.24,-.45,0);
 box('lower-fixed-nose',dark,6.3,1.32,12.72,-24.15,-5.07,0);
 for(const z of [-6.42,6.42])box('black-nose-wall',dark,5.97,9.1,.7,-24.16,-.15,z);
 const bail=[[-21.4,-4.84,-6.45],[-25.9,-4.83,-6.60],[-27.63,-3.0,-6.3],[-27.84,2.46,-5.66],[-27.73,4.32,-4.95],[-27.73,4.32,4.95],[-27.84,2.46,5.66],[-27.63,-3.0,6.3],[-25.9,-4.83,6.60],[-21.4,-4.84,6.45]];
 const curve=new THREE.CatmullRomCurve3(bail.map(p=>new THREE.Vector3(...p)),false,'centripetal');
 add(new THREE.TubeGeometry(curve,38,.46,12,false),shine,'silver-wire-bail');
 // Retention collar has stepped steel shoulders and pressed fingers.
 for(const z of [-6.65,6.65]){
  box('collar-cheek',folded,7.66,9.7,.62,-20.45,-.18,z);
  for(const y of [-2.8,.05,2.65])box('pressed-collar-side-slot',inside,2.17,.53,.18,-17.24,y,z+Math.sign(z)*.30);
  cylinderAlongX('bail-axle',shine,.8,2.03,-21.0,-3.2,z*.93);
 }
 for(const y of [-4.9,4.87]){
  box('folded-collar-bridge',folded,6.92,.66,12.9,-20.68,y,0);
  for(const z of [-5.1,-2.55,0,2.55,5.1])box('retention-finger',shine,2.5,.53,1.36,-17.48,y+Math.sign(y)*.14,z);
 }
 for(const z of [-2.26,2.26]){
  const stamp=box('spring-land',shine,4.9,.40,1.97,-13.4,4.21,z);stamp.rotation.z=-.055;
  box('pressed-spring-shadow',inside,3.83,.11,1.1,-13.25,4.43,z);
 }
 const side=[[-16.5,-4.16],[23.4,-4.16],[23.4,-3.72],[27.1,-3.72],[27.1,-2.13],[28.32,-2.13],[28.32,4.15],[-16.5,4.15]];
 for(const z of [-6.35,6.35]){
  add(new THREE.ExtrudeGeometry(poly(side),{depth:.28,bevelEnabled:false}),folded,'stepped-steel-sidewall',[0,0,z-.14]);
  box('rolled-lid-edge',shine,44.6,.40,.31,5.89,4.23,z);
  box('stamped-side-key',inside,1.22,.75,.11,1.6,-.34,z+Math.sign(z)*.21);
  box('stamped-side-key-rim',shine,.75,.37,.16,1.56,-.35,z+Math.sign(z)*.255);
 }
 box('label-side-steel-lid',folded,44.70,.49,12.54,5.95,3.98,0);
 const heel=rect(6.22,3.73);heel.holes.push(poly([[-5.45,-2.88],[5.45,-2.88],[5.45,2.82],[-5.45,2.82]],THREE.Path));
 face(heel,.54,shine,'tail-folded-rim',27.76);
 // Folded underside has two actual circular punches; the last few millimetres expose the PCB.
 const bottom=poly([[-16.5,-6.25],[20.55,-6.25],[20.55,6.25],[-16.5,6.25]]);
 for(const z of [-2.33,2.33])bottom.holes.push(circle(18.24,z,1.02));
 const floor=add(new THREE.ExtrudeGeometry(bottom,{depth:.47,bevelEnabled:false}),folded,'underside-two-punched-holes',[0,-3.63,0]);floor.rotation.x=Math.PI/2;
 box('dark-inner-shell',inside,35,1.1,10.7,1.55,-1.69,0);
 box('underside-tail-pcb',board,6.5,.79,10.45,23.77,-.79,0);
 const contacts=new THREE.Group();contacts.name='unmapped-optic-contacts';mm.add(contacts);
 for(let i=0;i<10;i++)box('unmapped-optic-pad',gold,i%4===0?3.31:2.7,.06,.63,24.72,-1.21,(i-4.5)*.92,contacts);
 for(const z of [-3.55,-1.85,1.08,2.06])cylinderAlongX('board-test-mark',gold,.24,.05,21.4,-1.22,z);

 if(doc){
  const cv=doc.createElement('canvas');cv.width=900;cv.height=240;const c=cv.getContext('2d');
  if(c){
   c.fillStyle='#e4e2d9';c.beginPath();c.moveTo(0,120);c.lineTo(107,6);c.lineTo(880,6);c.lineTo(900,29);c.lineTo(900,210);c.lineTo(880,234);c.lineTo(107,234);c.closePath();c.fill();
   c.fillStyle='#252620';c.font='bold 57px sans-serif';c.fillText('FINISAR',133,78);c.font='bold 47px sans-serif';c.fillText(opticalSfpPhoto.model,133,139);
   c.font='36px sans-serif';c.fillText('DUPLEX LC · SFP',133,198);
   const tex=keep(new THREE.CanvasTexture(cv));tex.colorSpace=THREE.SRGBColorSpace;
   const mark=add(new THREE.PlaneGeometry(35.5,10.45),keep(new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false})),'original-finishing-label',[9.07,4.25,0]);mark.rotation.x=-Math.PI/2;
  }
 }
 return {group,dispose(){for(const item of resources)item.dispose();}};
}
