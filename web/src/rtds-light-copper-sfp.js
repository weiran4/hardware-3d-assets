import * as THREE from 'three';

export const copperSfpPhoto=Object.freeze({
 model:'FCLF8522P2BTL',isApprovedForLight:false,
 front:'https://i.ebayimg.com/images/g/7bMAAOSwvGRhu5pl/s-l1200.jpg',
 rear:'https://i.ebayimg.com/images/g/84AAAOSw2xhhu5po/s-l1200.jpg',
 drawing:'https://andovercg.com/datasheets/finisar-FCLF8522P2BTL.pdf#page=6',
});

export function createCopperSfpExterior(doc=null){
 const group=new THREE.Group();group.name='finisar-fclf8522p2btl-copper-sfp';
 const resources=new Set();
 const mat=(color,metalness=0,roughness=.57)=>keep(new THREE.MeshStandardMaterial({color,metalness,roughness}));
 const keep=x=>(resources.add(x),x);
 const shell=mat(0xa4aaa7,.55),edge=mat(0xc8c9c0,.63,.40),panel=mat(0x9ea6a4,.55),gold=mat(0xc79735,.50,.35),black=mat(0x131518),pcb=mat(0x2a5b4f),yellow=mat(0xe7ca29,.05,.45);
 function mesh(g,m,name,p=[0,0,0],target=group){const n=new THREE.Mesh(keep(g),m);n.position.set(...p);n.name=name;target.add(n);return n;}
 const box=(w,h,d,m,n,p,root)=>mesh(new THREE.BoxGeometry(w,h,d),m,n,p,root);
 function path(points,Type=THREE.Shape){const q=new Type();q.moveTo(...points[0]);points.slice(1).forEach(p=>q.lineTo(...p));q.closePath();return q;}
 function rectangle(w,h,Type){return path([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],Type);}
 function face(s,depth,m,n,x,reverse=false){
  const f=mesh(new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false}),m,n,[x,0,0]);
  f.rotation.y=reverse?Math.PI/2:-Math.PI/2;return f;
 }

 // OEM drawing Fig. 2: 22.7 mm RJ45 nose, 47.5 mm host-side section.
 const aperture=[[-.0052,-.0056],[.0052,-.0056],[.0052,.0038],[.0035,.0038],[.0035,.0049],[.00215,.0049],[.00215,.00575],[-.00215,.00575],[-.00215,.0049],[-.0035,.0049],[-.0035,.0038],[-.0052,.0038]];
 const bezel=rectangle(.01355,.01320);
 bezel.holes.push(path(aperture,THREE.Path));
 face(bezel,.00085,edge,'stepped-rj45-opening',-.03430);
 box(.0218,.00075,.01332,shell,'nose-top-fold',[-.0238,.00610,0]);
 box(.0218,.00070,.01332,shell,'nose-bottom-fold',[-.0238,-.00614,0]);
 for(const z of [-.00643,.00643])box(.0216,.0117,.00068,shell,'nose-side-fold',[-.0238,0,z]);
 box(.001,.0116,.0108,black,'recessed-jack-floor',[-.0241,-.00015,0]);
 for(const z of [-.00512,.00512])box(.0096,.0098,.0006,black,'jack-interior-side',[-.0294,-.00035,z]);
 box(.0096,.0007,.0104,black,'jack-interior-bottom',[-.02925,-.0049,0]);
 box(.0086,.0007,.0063,black,'jack-latch-roof',[-.02975,.0046,0]);
 for(let i=0;i<8;i++){
  const contact=box(.0051,.00058,.00038,gold,'recessed-contact-glint',[-.0282,-.0037,(i-3.5)*.00114]);
  contact.rotation.z=.34;
 }
 for(const z of [-.00685,.00685])for(const y of [-.0026,.0026]){
  box(.0032,.00145,.0002,black,'pressed-latch-slot',[-.0302,y,z]);
  box(.00145,.00066,.00023,edge,'spring-tab',[-.0307,y,z]);
 }
 const handle=new THREE.Group();handle.name='yellow-bail-release';group.add(handle);
 const points=[[-.0306,-.0005,-.00695],[-.0357,.0012,-.00685],[-.03645,.0034,-.00485],[-.03645,.00365,.00485],[-.0357,.0012,.00685],[-.0306,-.0005,.00695]];
 // Fixed bent-wire bail; protective bands are visual features, not interactive.
 for(let i=1;i<points.length;i++){
  const a=new THREE.Vector3(...points[i-1]),b=new THREE.Vector3(...points[i]),dir=b.clone().sub(a);
  const m=mesh(new THREE.CylinderGeometry(.00052,.00052,dir.length(),12),edge,'bent-metal-bail',a.clone().addScaledVector(dir,.5).toArray());
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
 }
 for(const z of [-.00345,.0021])box(.00155,.00115,.00195,yellow,'yellow-bail-band',[-.03647,.00355,z],handle);
 box(.0025,.0116,.0148,edge,'folded-transition-collar',[-.0123,-.00095,0]);
 for(const z of [-.00725,.00725])for(const y of [-.0045,-.0016,.0014,.0042])box(.0022,.0012,.00025,shell,'collar-pressed-tab',[-.0123,y,z]);

 box(.0474,.00075,.01305,panel,'body-lid',[.01135,.00435,0]);
 box(.0474,.00075,.01305,panel,'body-bottom',[.01135,-.0035,0]);
 for(const z of [-.00654,.00654]){
  box(.0474,.00835,.00048,shell,'body-side-wall',[.01135,.00035,z]);
  for(const y of [-.00275,.00375])box(.0467,.00042,.0004,edge,'long-folded-seam',[.01135,y,z]);
  for(const y of [-.0009,.00155])box(.0048,.00092,.00025,edge,'embossed-shell-key',[-.0051,y,z]);
 }
 const tail=rectangle(.01265,.00785);tail.holes.push(rectangle(.00965,.0051,THREE.Path));
 face(tail,.00052,edge,'host-end-collar',.03455,true).position.y=.00035;
 box(.0017,.0053,.0106,black,'dark-host-cavity',[.0283,.00035,0]);
 box(.0067,.00056,.0092,pcb,'recessed-glass-epoxy-tongue',[.0311,.00105,0]);
 const fingers=new THREE.Group();fingers.name='gold-fingers-unmapped';group.add(fingers);
 for(let i=0;i<10;i++)box(.00275,.00012,.00052,gold,'unlabelled-contact', [.03265,.00073,(i-4.5)*.00083],fingers);

 if(doc){
  const cv=doc.createElement('canvas');cv.width=900;cv.height=160;const ctx=cv.getContext('2d');
  if(ctx){
   ctx.fillStyle='#deddd5';ctx.beginPath();ctx.moveTo(0,80);ctx.lineTo(91,0);ctx.lineTo(900,0);ctx.lineTo(900,160);ctx.lineTo(91,160);ctx.closePath();ctx.fill();
   ctx.fillStyle='#2a4d88';ctx.font='bold 46px sans-serif';ctx.fillText('FINISAR',118,53);
   ctx.font='bold 36px sans-serif';ctx.fillStyle='#252932';ctx.fillText(copperSfpPhoto.model,116,100);
   ctx.fillStyle='#486ba4';ctx.font='30px sans-serif';ctx.fillText('ACTIVE COPPER SFP',116,141);
   const t=keep(new THREE.CanvasTexture(cv));t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
   mesh(new THREE.PlaneGeometry(.0353,.00628),keep(new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false})),'original-side-nameplate',[.0142,.0004,.00689]);
  }
 }
 return {group,dispose(){for(const item of resources)item.dispose();}};
}
