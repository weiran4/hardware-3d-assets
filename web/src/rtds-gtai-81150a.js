import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
// Original photo-observed exterior only. No maker artwork/bitmap or physical connection metadata.
export const front81150APhoto="https://www.bellnw.com/cdn/shop/products/KTA81150A.jpg?v=1668796085";
export function create81150AExterior({width=.16}={}){
 const root=new THREE.Group();root.name='81150A-option002-visual-exterior';root.userData={referenceEnvelopeMm:[439,108,456],electricalCompatibility:'not-modeled',physicalHookups:false};
 const S=width/439;const palette={shell:0xb9bcb8,bumper:0x7b8589,frontRubber:0x92999a,face:0xd3d5c8,dark:0x3b484a,screen:0x102b2b,key:0xa6aca0,ink:0x283839,gold:0xbaa15c,silver:0xb7bec0,red:0xa97778,steel:0xa4a6a1,recess:0x171c1c,ivory:0xe3d8b6,well:0xb7b9aa,trim:0xc8cbbd,blueStrip:0x617887,redStrip:0xa96b6b};const materials={};
 for(const[k,c]of Object.entries(palette))materials[k]=new THREE.MeshStandardMaterial({color:c,roughness:k==='gold'?.32:.63,metalness:k==='gold'?.7:k==='silver'?.55:0});
 function box(name,x,y,z,w,h,d,mat='face',round=0,parent=root){const geo=round?new RoundedBoxGeometry(w*S,h*S,d*S,2,round*S):new THREE.BoxGeometry(w*S,h*S,d*S);const o=new THREE.Mesh(geo,materials[mat]);o.name=name;o.position.set(x*S,y*S,z*S);parent.add(o);return o;}
 function cylinder(name,x,y,z,r,d,mat='silver',parent=root){const o=new THREE.Mesh(new THREE.CylinderGeometry(r*S,r*S,d*S,24),materials[mat]);o.name=name;o.rotation.x=Math.PI/2;o.position.set(x*S,y*S,z*S);parent.add(o);return o;}
 function ring(name,x,y,z,r,t,mat='gold',parent=root){const o=new THREE.Mesh(new THREE.TorusGeometry(r*S,t*S,6,24),materials[mat]);o.name=name;o.position.set(x*S,y*S,z*S);parent.add(o);return o;}
 function label(text,x,y,z,w,h,color='#283839',bg=null){if(typeof document==='undefined')return;const c=document.createElement('canvas');c.width=Math.max(96,Math.round(w*7));c.height=Math.max(32,Math.round(h*7));const ctx=c.getContext('2d');if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);}ctx.fillStyle=color;ctx.font=`${Math.round(c.height*.67)}px Arial`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,c.width/2,c.height/2,c.width*.98);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const o=new THREE.Mesh(new THREE.PlaneGeometry(w*S,h*S),new THREE.MeshBasicMaterial({map:t,transparent:true}));o.position.set(x*S,y*S,z*S);o.name='original-type-'+text;root.add(o);}
 box('folded-case',0,0,-229,422,98,442,'shell',3);
 const rearBumperZ=-449;
 box('bumper-top',0,48,rearBumperZ,439,12,14,'bumper',4);
 box('bumper-bottom',0,-48,rearBumperZ,439,12,14,'bumper',4);
 for(const x of [-213,213])box('bumper-side',x,0,rearBumperZ,13,104,14,'bumper',4);

 // Same-model, dual-channel photograph: a continuous rounded surround, a
 // shadowed face opening, and three groups of short ribs below the front lip.
 function roundedOutline(path,w,h,r,y=0){
  const l=-w*S/2,b=(y-h/2)*S,R=w*S/2,t=(y+h/2)*S,c=r*S;
  path.moveTo(l+c,b);path.lineTo(R-c,b);path.quadraticCurveTo(R,b,R,b+c);
  path.lineTo(R,t-c);path.quadraticCurveTo(R,t,R-c,t);path.lineTo(l+c,t);
  path.quadraticCurveTo(l,t,l,t-c);path.lineTo(l,b+c);path.quadraticCurveTo(l,b,l+c,b);path.closePath();
 }
 const rim=new THREE.Shape();roundedOutline(rim,437,100,9,2);
 const inset=new THREE.Path();roundedOutline(inset,417,85,2.6,0);rim.holes.push(inset);
 const rimMesh=new THREE.Mesh(new THREE.ExtrudeGeometry(rim,{
  depth:10*S,bevelEnabled:true,bevelThickness:1*S,bevelSize:1*S,bevelSegments:3,curveSegments:10
 }),materials.frontRubber);
 rimMesh.name='front-molded-perimeter';rimMesh.position.z=-9*S;root.add(rimMesh);
 box('front-recess-shadow',0,0,-2.9,419,86,2,'dark',2);
 box('front-face',0,0,-.9,415,84,2,'face',1);
 box('front-lower-recess',0,-48,-8,397,5,9,'recess',1.5);
 for(const x of [-192,-177,-162,-147,-132,-73,-58,-43,-28,-13,12,27,42,57,72,127,142,157,172,187]){
  box('front-lower-rib',x,-50.5,-6,5.8,5,9,'frontRubber',.85);
 }
 const left=new THREE.Shape();
 left.moveTo(-207*S,-41*S);left.lineTo(-63*S,-41*S);
 left.quadraticCurveTo(-58*S,-24*S,-59*S,2*S);
 left.quadraticCurveTo(-59*S,24*S,-66*S,41*S);
 left.lineTo(-207*S,41*S);left.closePath();
 const instrumentPanel=new THREE.Mesh(new THREE.ExtrudeGeometry(left,{depth:2.4*S,bevelEnabled:false,curveSegments:10}),materials.dark);
 instrumentPanel.name='left-dark-instrument-panel';instrumentPanel.position.z=1*S;root.add(instrumentPanel);
 box('display-bezel',-144,7,3,84,60,2,'recess',.8);box('screen-unlit',-144,7,4.2,81,57,.9,'screen');
 box('display-identity-badge',-144,36.9,5.8,82,7.5,1.3,'face',.5);label('Agilent Technologies',-166,39,6.7,42,3.9);label('81150A',-135,39,6.7,17,4.1,'#325d6d');label('120 MHz',-111,39,6.7,20,3.4);
 // USB aperture and power switch on left, display soft keys bottom/right.
 box('front-usb-metal',-204,11,4,5,15,2,'silver');box('front-usb-throat',-204,11,5.2,3,11,1,'dark');box('power-switch',-204,-28,4,13,9,3,'key',1);label('⏻',-204,-28,6,8,6);
 for(let i=0;i<5;i++)box('display-softkey',-180+i*16,-37,4,11,6,3,'key',1);
 for(const[i,t]of ['Ch 1','Coupling','Ch 2','Graph'].entries()){box('display-side-key',-75,29-i*13,4,18,10,3,'key',1);label(t,-75,29-i*13,6,16,5);}box('cancel-key',-93,-38,4,11,7,3,'key',1);label('Cancel',-93,-38,6,9,4);label('LXI',-68,-45,4,12,4,'#e3e5db');
 const num=new THREE.Group();num.name='numeric-keypad';root.add(num);for(let r=0;r<4;r++)for(let c=0;c<3;c++){const x=-47+c*17,y=34-r*13;box('numeric-key',x,y,4,14,10,3,'key',1,num);label(['7','8','9','4','5','6','1','2','3','0','.','+/−'][r*3+c],x,y,6,8,6);}
 const cursor=new THREE.Group();cursor.name='cursor-pad';root.add(cursor);
 cylinder('cursor-recess',16,19,3.4,17.7,1.4,'trim',cursor);
 cylinder('cursor-base',16,19,4.3,16.5,1.1,'well',cursor);
 // Four rounded petals whose narrow tips meet at the center.
 for(const [dx,dy,angle]of [[0,8.4,0],[8.4,0,Math.PI/2],[0,-8.4,Math.PI],[-8.4,0,3*Math.PI/2]]){
  const petal=new THREE.Shape();petal.moveTo(0,-8.1*S);petal.bezierCurveTo(-4.7*S,-4*S,-4.7*S,7*S,0,8.5*S);petal.bezierCurveTo(4.7*S,7*S,4.7*S,-4*S,0,-8.1*S);
  const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(petal,{depth:1.6*S,bevelEnabled:true,bevelSize:.35*S,bevelThickness:.35*S,bevelSegments:2,curveSegments:7}),materials.key);
  mesh.name='cursor-petal';mesh.rotation.z=angle;mesh.position.set((16+dx)*S,(19+dy)*S,5.1*S);cursor.add(mesh);
 }
 box('rotary-and-cursor-recess',55,16,3,39,52,1.8,'trim',4);
 cylinder('knob-rim',55,21,5,16,3,'dark');cylinder('main-knob',55,21,8.4,13.8,8,'bumper');cylinder('knob-inset',55,21,12.7,9.8,1,'key');
 for(const [i,x]of [44,66].entries()){
  const rocker=box('under-knob-rocker',x,-4,4.8,16,7.5,3,'key',3);rocker.rotation.z=(i?-.12:.12);
 }
 // Manufacturer's front-panel figure, p. 11, and the dual-channel face photo:
 // five keys on the first row, four below each, and one separated utility column.
 const right=new THREE.Group();right.name='right-keypad';root.add(right);
 function switchWell(name,x,w,keys){
  const group=new THREE.Group();group.name=name;group.position.x=x*S;right.add(group);
  box('function-key-surround',0,22,2.1,w+1,43,1.2,'trim',2.5,group);
  box('function-key-recess',0,22,3,w,40,1.1,'well',2,group);
  for(const[dx,y,t]of keys){
   box('function-key-shadow',dx,y,3.9,13.6,10.3,1,'bumper',1.7,group);
   box('function-key-cap',dx,y,5.3,12.8,9,2.6,'key',1.6,group);
   label(t,x+dx,y,6.9,11.8,4.5);
  }
 }
 switchWell('trigger-mode-well',92.5,33,[[-8,35,'Man'],[8,35,'Cont'],[8,22,'Trig'],[8,9,'Gated']]);
 switchWell('waveform-type-well',128,33,[[-8,35,'Pulse'],[8,35,'Square'],[-8,22,'Sine'],[8,22,'Ramp'],[-8,9,'Noise'],[8,9,'Arb']]);
 switchWell('advanced-mode-well',154.5,17,[[0,35,'Mod'],[0,22,'Sweep'],[0,9,'Burst']]);
 switchWell('utility-column-well',188,17,[[0,35,'Store/Recall'],[0,22,'Utility'],[0,9,'Help']]);
 // The connector strip is a physical recess; sockets and colored group tags remain decorative.
 box('connector-strip-recess',93,-31,2.7,224,21,1.3,'trim',2);
 for(let i=0;i<9;i++){
  const x=-10+i*26,bank=i===0?'external':i<5?1:2, visualChannel=i===0?null:i<5?2:1;
  const p=new THREE.Group();p.name=`visual-bnc-${i+1}`;p.userData={visualBnc:true,selectable:false,role:'exterior-only',visualBank:bank,visualChannel};root.add(p);
  if(visualChannel){const accent=visualChannel===2?'blueStrip':'redStrip';
   box('color-panel-tab',x,-26,3.5,12.1,11,1.1,accent,1,p);
   ring('colored-panel-collar',x,-33,4.1,6.45,1.35,accent,p);
  }
  cylinder('bnc-hex-base',x,-33,4,5.9,3,'gold',p);cylinder('bnc-dark-recess',x,-33,6,4.4,2,'dark',p);
  ring('bnc-shell-rim',x,-33,9,4.7,.9,'gold',p);ring('bnc-inner-insulator',x,-33,8,2.9,.6,'face',p);
  for(const sign of [-1,1])box('bnc-lock-pin',x+sign*5,-33,8,1.8,2.2,2.5,'gold',0,p);
  box('bnc-label-strip',x,-19,3.5,18,6.5,.7,bank==='external'?'ivory':bank===1?'blueStrip':'redStrip',.45,p);
 }
 // Keysight 5989-6433 p.5, photographed dual-channel unit. Coordinates are as viewed from the rear.
 const rear=new THREE.Group();rear.name='rear-photo-oriented';rear.scale.x=-1;root.add(rear);
 box('rear-upper-folded-cover',0,18,-453,397,32,3,'shell',1,rear);
 box('rear-connector-strip-shadow',0,-15,-452.4,401,39,.8,'recess',0,rear);
 const plate=new THREE.Shape();
 const polygon=(path, points)=>{points.forEach(([x,y],i)=>i?path.lineTo(x*S,y*S):path.moveTo(x*S,y*S));path.closePath();};
 polygon(plate,[[-201,-35],[201,-35],[201,1],[-201,1]]);
 const roundHole=(x,y,r)=>{const q=new THREE.Path();q.absarc(x*S,y*S,r*S,0,Math.PI*2,true);plate.holes.push(q);};
 const cut=(points)=>{const q=new THREE.Path();polygon(q,points);plate.holes.push(q);};
 const rect=(x,y,w,h)=>cut([[x-w/2,y-h/2],[x-w/2,y+h/2],[x+w/2,y+h/2],[x+w/2,y-h/2]]);
 const drawVent=(x,y,n,rows)=>{for(let i=0;i<rows;i++)for(let j=0;j<n;j++)roundHole(x+j*5+(i%2)*2.5,y-i*4.6,1.85);};
 drawVent(-187,-5,13,2); drawVent(-185,-28,7,2);
 drawVent(97,-5,8,6);drawVent(184,-5,3,2);drawVent(181,-32,3,1);
 const typeA=-171,typeB=-151,lan=-131, gpib=58,ac=159;
 rect(typeA,-17,13,6); rect(typeB,-18,11,11);rect(lan,-18,16,13);
 const refs=[-102,-82,-57,-37]; for(const x of refs)roundHole(x,-17.5,5.4);
 cut([[gpib-20,-12],[gpib+20,-12],[gpib+17,-25],[gpib-17,-25]]);
 cut([[ac-20,-16],[ac-13,-7],[ac+13,-7],[ac+20,-16],[ac+20,-28],[ac-20,-28]]);
 const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(plate,{depth:1.5*S,bevelEnabled:false,curveSegments:8}),materials.steel);
 mesh.name='rear-perforations';mesh.userData.apertures=plate.holes.length;mesh.position.z=-455.7*S;rear.add(mesh);
 // Visible cavities and contact features only; no active or selectable rear connector.
 box('rear-small-connector',typeA,-17,-454.3,11.5,4.5,1,'recess',0,rear);
 box('rear-usb-a-tongue',typeA,-16,-455.1,9,1.4,1.7,'ivory',0,rear);
 box('rear-usb-b-cavity',typeB,-18,-454.3,10,10,1,'recess',1,rear);
 box('rear-usb-b-tongue',typeB,-17,-455,5,2,2,'ivory',0,rear);
 box('rear-rj45-cavity',lan,-18,-454.3,15,12,1,'recess',0,rear);
 box('rear-rj45-key-ledge',lan,-22,-455.3,7,2,2,'dark',0,rear);
 for(let j=0;j<8;j++)box('rear-lan-visible-contact',lan-5.3+j*1.5,-14.5,-456,.55,2.5,.8,'gold',0,rear);
 for(const x of refs){cylinder('rear-bnc-cavity',x,-17.5,-455,4.3,1,'recess',rear);ring('rear-bnc-outer-shell',x,-17.5,-458,5.4,.85,'silver',rear);ring('rear-bnc-insulator',x,-17.5,-457.7,2.6,.8,'ivory',rear); ring('rear-bnc-center',x,-17.5,-458,.95,.35,'gold',rear);}
 box('rear-gpib-cavity',gpib,-18,-454.3,36,10,1,'recess',2,rear);
 for(const y of [-16,-20])for(let j=0;j<12;j++)box('rear-gpib-visible-contact',gpib-13.75+j*2.5,y,-455.5,.65,1.2,1,'gold',0,rear);
 for(const x of [gpib-23,gpib+23])cylinder('rear-gpib-fastener',x,-18,-456.5,2.2,2,'silver',rear);
 box('rear-ac-surround',ac,-18,-454.4,37,19,2,'recess',3,rear);
 for(const [x,y]of [[ac-6,-19],[ac+6,-19],[ac,-13]])box('rear-ac-blade',x,y,-456.4,1.4,3,2,'silver',0,rear);
 for(const x of [ac-23,ac+23])cylinder('rear-inlet-fastener',x,-18,-456.2,1.9,2,'silver',rear);
 for(const [x,y]of [[-199,20],[-188,30],[-129,32],[-19,11],[98,32],[188,30],[198,20],[-194,-21],[194,-21]]){cylinder('rear-cover-screw',x,y,-456.4,2.45,1.8,'silver',rear);box('rear-screw-slot',x,y,-457.4,2.6,.5,.25,'dark',0,rear);}
 box('rear-upper-lock-recess',186,6,-455.3,7,3.1,1,'recess',1,rear);
 for(const x of [-206,206])for(const y of [-37,37])box('rear-bumper-corner',x,y,-451,14,17,12,'bumper',3,rear);
 // Feet are visible underneath in the actual photos.
 for(const z of [-40,-390])for(const x of [-170,170])box('rubber-foot',x,-52,z,24,4,30,'dark',1);
 return root;
}
