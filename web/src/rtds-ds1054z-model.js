import * as THREE from 'three';

// Original geometry, based on exact-model DS1054Z photos (no photo texture).
// Millimetre front coordinates: +X right, +Y up, +Z out of the panel.
export const ds1054zPhoto='https://eleshop.eu/rigol-ds1054z.html';
export const ds1054zRearPhoto='https://commons.wikimedia.org/wiki/File:Rigol_DS1054Z_Oscilloscope_Teardown_PCB_(15354543780).jpg';
export const ds1054zDatasheet='https://www.rigol.com/dam/global/downloads/brochures/en/data-sheet/oscilloscopes/DS1000Z_DataSheet_EN.pdf';
const S=.00078;
const v=(x,y,z)=>new THREE.Vector3(x*S,y*S,z*S);

export function createDS1054Z(){
 const group=new THREE.Group(),owned=[];
 group.name='rigol-ds1054z';
 const material=(color,options={})=>{const m=new THREE.MeshStandardMaterial({color,roughness:.57,...options});owned.push(m);return m;};
 const black=material(0x1c252b),charcoal=material(0x44484e),vent=material(0x2e343b),ivory=material(0xc3c0ba),pale=material(0xd5d1c8),edge=material(0xb1b2ad),lightblue=material(0x80aec8),blue=material(0x60849d),inset=material(0xb1aeaa),silver=material(0xbec2c3,{metalness:.65,roughness:.34}),steel=material(0xa4a9aa,{metalness:.52}),glass=material(0x101b21,{roughness:.32}),dielectric=material(0xf2e7cc),brass=material(0xe3b652,{metalness:.5}),keyGreen=material(0xa2c66d);
 const channelColors=[0xecc52c,0x51b9e4,0xd974cb,0x5269cb].map(c=>material(c));
 function add(g,m,parent=group,name){
  const o=new THREE.Mesh(g,m);if(name)o.name=name;parent.add(o);owned.push(g);return o;
 }
 function box(w,h,d,x,y,z,m,parent=group,name){
  const o=add(new THREE.BoxGeometry(w*S,h*S,d*S),m,parent,name);o.position.copy(v(x,y,z));return o;
 }
 function slab(points,rear,front,bevel,m,parent=group,name){
  const s=new THREE.Shape();points.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x*S,y*S));s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:(front-rear-2*bevel)*S,steps:1,bevelEnabled:bevel>0,bevelThickness:bevel*S,bevelSize:bevel*S,bevelSegments:2,curveSegments:1});
  const o=add(g,m,parent,name);o.position.z=(rear+bevel)*S;return o;
 }
 function chamfer(x,y,w,h,c,rear,front,b,m,parent,name){
  const l=x-w/2,r=x+w/2,t=y+h/2,d=y-h/2;
  return slab([[l+c,t],[l,t-c],[l,d+c],[l+c,d],[r-c,d],[r,d+c],[r,t-c],[r-c,t]],rear,front,b,m,parent,name);
 }
 function cylinder(x,y,z,r1,r2,depth,m,parent=group,name){
  const o=add(new THREE.CylinderGeometry(r1*S,r2*S,depth*S,32),m,parent,name);
  o.rotation.x=Math.PI/2;o.position.copy(v(x,y,z));return o;
 }

 // Molded two-tone enclosure. Deep edge cheeks, stepped front perimeter and
 // two deployable support feet are separate silhouette geometry.
 chamfer(-2,2,289,137,9,-89,-9,3,charcoal,group,'rear-shell');
 chamfer(0,3,305,142,9,-84,-15,2,charcoal,group,'outer-wrap');
 for(const side of [-1,1]){
  const cheek=box(5,71,71,side*151,-15,-49,vent);
  cheek.rotation.z=side*.018;
  for(let i=0;i<9;i++)box(1.4,1.6,44,side*154,19-i*3.1,-48,black);
  chamfer(side*97,-75,39,8,3,-35,5,1.2,ivory,group,side<0?'foot-L':'foot-R');
 }
 slab([[-144,73],[-154,63],[-154,-64],[-145,-73],[144,-73],[153,-63],[153,62],[143,73]],-17,-1,2.5,ivory,group,'chamfered-front-fascia');
 slab([[-144,70],[-151,61],[-151,-62],[-144,-70],[137,-70],[147,-60],[150,54],[141,69]],-2,2,1.2,pale,group,'main-face');
 slab([[11,-41],[24,-36],[150,-36],[150,-62],[140,-68],[39,-68],[23,-55]],.8,3.4,.45,inset,group,'offset-lower-bnc-bay');

 // Rear coordinates face the photograph, so +X is the viewer's right there.
 const rear=new THREE.Group();rear.name='ds1054z-photographed-rear';rear.rotation.y=Math.PI;
 rear.position.z=-88*S;group.add(rear);
 const shell=material(0x777365),rib=material(0x837e6e),valley=material(0x575447);
 const rearRib=(points)=>{
  const path=points.map(([x,y])=>v(x,y,12.3));path.push(path[0].clone());
  const curve=new THREE.CurvePath();for(let i=1;i<path.length;i++)curve.add(new THREE.LineCurve3(path[i-1],path[i]));
  add(new THREE.TubeGeometry(curve,140,.72*S,7,true),shell,rear,'inner-molded-rib');
 };
 const rearSlab=(points,a,b,c,m,name)=>slab(points,a,b,c,m,rear,name);
 chamfer(0,-1,299,143,8,-7,6,2,shell,rear,'molded-rear-skin');
 // The wide X-shaped pressing stands proud of the connector bays.
 rearSlab([[-138,25],[-98,28],[-67,17],[90,17],[105,28],[138,29],[98,5],[95,-23],[126,-54],[84,-54],[66,-43],[-51,-43],[-67,-55],[-124,-55],[-98,-24],[-97,5]],4,12,2.3,rib,'raised-housing-rib');
 rearRib([[-131,23],[-99,23],[-70,13],[90,13],[109,23],[131,23],[94,2],[90,-24],[118,-50],[85,-50],[66,-39],[-51,-39],[-68,-50],[-115,-50],[-92,-23],[-93,3]]);
 rearSlab([[-151,59],[-142,70],[143,70],[151,57],[151,34],[122,30],[95,15],[-87,15],[-109,31],[-151,34]],3,13,3,shell,'stepped-handle-shoulder');
 // Dark gap and ledge behind the folded hinged arms, not a painted handle.
 chamfer(0,34,165,25,6,12,14,.7,valley,rear,'handle-pocket');
 rearSlab([[-80,64],[-55,64],[-55,46],[-51,43],[52,43],[55,46],[53,64],[78,64],[85,45],[85,25],[78,21],[65,21],[58,26],[-59,26],[-65,21],[-79,21],[-84,26],[-84,44]],13,21,1.1,rib,'folded-carry-handle');
 for(const x of [-108,108]){
  chamfer(x,-68,28,13,2,0,8,.6,rib,rear,'rear-foot-shoulder');
  chamfer(x,-75,24,14,2,1,9,.8,valley,rear,'rear-foot-pad');
 }
 const bay=(name,x,y)=>{const o=new THREE.Group();o.name=name;o.position.copy(v(x,y,0));rear.add(o);return o;};
 const aux=bay('aux-coax',-132,-15);
 cylinder(0,0,7,5.1,5.1,2,black,aux);
 const lathe=[[4.5,0],[4.5,4.7],[4,5.2],[2.7,5.2],[2.7,1.7]].map(([r,z])=>new THREE.Vector2(r*S,z*S));
 const auxShell=add(new THREE.LatheGeometry(lathe,24),silver,aux);auxShell.rotation.x=Math.PI/2;auxShell.position.z=7.5*S;
 cylinder(0,0,10,2.5,2.5,.65,dielectric,aux);
 cylinder(0,0,10.7,.65,.65,.3,black,aux);
 const lan=bay('recessed-lan',124,9);
 chamfer(0,0,19,17,1,5.6,7.8,.35,valley,lan);
 for(const x of [-6.45,6.45])box(1.2,12,2, x,0,8.35,steel,lan);
 for(const y of [-5.35,5.35])box(12,1,2,0,y,8.35,steel,lan);
 box(11,9.1,.85,0,0,7.6,black,lan);
 box(4.6,2,.5,0,-4.4,9,black,lan);
 for(let i=0;i<8;i++)box(.55,2.5,.25,-3.15+i*.9,3.2,9,brass,lan);
 const iec=bay('recessed-iec',126,-38);
 chamfer(0,0,29,26,3,6.1,8.2,.6,vent,iec);
 slab([[-9,8],[9,8],[11,4],[11,-4],[-11,-4],[-11,4]],8,8.9,.15,black,iec);
 for(const [x,y] of [[-5,-.5],[0,3.7],[5,-.5]])box(.95,2.2,.7,x,y,9.1,steel,iec);
 chamfer(0,-8.6,16,3.5,.5,8,9.3,.25,charcoal,iec);
 chamfer(75,-54,18,10,2,11,12.6,.5,rib,rear,'lock-recess-rim');
 chamfer(75,-54,7,2.4,.7,12,13,.25,black,rear,'lock-recess-opening');

 // Recessed left display, side softkey banks and lower power/USB pocket.
 chamfer(-55,13,170,109,4,1,5,1,inset,group,'screen-pocket');
 chamfer(-55,12,155,94,2,4,6,.4,black,group,'screen-bezel');
 chamfer(-55,12,148,86,1.5,5.9,6.45,.1,glass,group,'screen-glass');
 for(const side of [-1,1])for(let i=0;i<8;i++){
  const x=side<0?-139:30,y=58-i*12.3,w=10,h=i===7?6.2:7;
  slab([[x-w/2,y+h/2],[x-w/2,y-h/2],[x+w/4,y-h/2],[x+w/2,y],[x+w/4,y+h/2]],2.6,5.4,.75,i===0||i===7?lightblue:blue,group,`softkey-${side}-${i}`);
 }
 slab([[-142,-49],[-136,-44],[-48,-44],[-36,-62],[-141,-64]],1,3.4,.6,inset,group,'power-usb-recess');
 chamfer(-131,-55,13,8,1,2.5,5.6,.65,pale,group,'power');
 box(5,13,2.1,-118,-55,4.9,steel,group,'USB-A');
 box(3.3,10,1.1,-118,-55,6,black);
 box(1,7.9,.35,-117.4,-55,6.6,inset);

 // Distinct DS1054Z control groups; buttons, colored channel rings and
 // six molded rotary knobs deliberately come from that photographed model.
 for(const [x,y,w,h] of [[83,39,57,24],[75,-3,38,53],[115,-3,32,53],[140,-3,18,58]])
  chamfer(x,y,w,h,4,2.2,3.65,.45,inset);
 function key(x,y,w,h,m=pale,name){return chamfer(x,y,w,h,1.15,3,6,.55,m,group,name);}
 for(let i=0;i<4;i++)key(57+i*26,61,17,7,i>=2?lightblue:pale);
 for(let j=0;j<2;j++)for(let i=0;i<3;i++)key(72+i*15,42-j*9,10,5);
 key(132,45,10,6,keyGreen);key(132,34,10,6,keyGreen);
 for(let i=0;i<4;i++){key(55,14-i*9,10,6,channelColors[i]);key(55,14-i*9,7.7,4.3);}
 key(74,-4,9,5);key(87,-4,8.5,5);key(109,-4,9,5);
 for(const y of [14,-18,-26])key(139,y,10,5);
 const knobs=[[53,39,5.3],[77,14,6.8],[108,14,6.8],[142,1,5.5],[76,-23,10],[108,-23,10]];
 knobs.forEach(([x,y,r],i)=>{
  const knob=new THREE.Group();knob.name=`knob-${i+1}`;knob.position.copy(v(x,y,0));group.add(knob);
  cylinder(0,0,4.8,r*.88,r*.88,1.6,edge,knob);
  cylinder(0,0,8.0,r*.88,r,6,pale,knob);
  cylinder(0,0,11.1,r*.84,r*.84,.9,ivory,knob);
  for(let j=0;j<16;j++){
   const a=j*Math.PI/8;
   box(.55,.67,4,Math.cos(a)*r*.87,Math.sin(a)*r*.87,8.1,ivory,knob).rotation.z=a;
  }
 });

 for(let i=0;i<4;i++){
  const x=51+i*28, y=-54;
  chamfer(x,y,22,21,3,3,5,.55,pale,group,`ch${i+1}-pocket`);
  box(2.2,9,.75,x-9,y+4,5.4,channelColors[i]);
  const p=new THREE.Group();p.name=`CH${i+1}`;p.position.copy(v(x,y,6));group.add(p);
  cylinder(0,0,.9,7,7,1.8,steel,p,'BNC-flange');
  const lathe=[[5.15,0],[5.15,1],[5.45,1.6],[5.45,6.8],[4.9,7.4],[3.72,7.4],[3.72,2.2]].map(([r,z])=>new THREE.Vector2(r*S,z*S));
  const collar=add(new THREE.LatheGeometry(lathe,36),silver,p,'bayonet-shell');
  collar.rotation.x=Math.PI/2;
  cylinder(0,0,2.3,3.7,3.7,.8,black,p);
  cylinder(0,0,2.85,2.5,2.5,.85,dielectric,p);
  cylinder(0,0,3.25,.65,.65,.48,brass,p,'coax-center');
  for(const sign of [-1,1])box(1.4,1.5,2.4,sign*5.3,.8,4.8,steel,p);
 }
 const screen={left:-124*S,right:14*S,bottom:-28*S,top:51*S,z:6.85*S};
 const text=typeof document==='undefined'?null:document.createElement('canvas');
 if(text){
  text.width=1024;text.height=512;
  const ctx=text.getContext('2d');
  if(ctx){
   ctx.scale(3.24,3.24);ctx.translate(157,79);
   const label=(s,x,y,font,color)=>{ctx.fillStyle=color;ctx.font=font;ctx.fillText(s,x,-y);};
   ctx.fillStyle='#f2c928';ctx.fillRect(-119,-69,25,6.7);
   label('RIGOL',-117.6,64,'bold 5.6px sans-serif','#171a1b');
   label('DS1054Z',-92,64,'bold 4.9px sans-serif','#23272b');
   label('DIGITAL OSCILLOSCOPE',-67,64,'3px sans-serif','#4d5559');
   for(let i=0;i<4;i++)label('CH'+(i+1),45+i*28,-43,'bold 3.4px sans-serif','#41494c');
   label('VERTICAL',53,25,'bold 3.2px sans-serif','#465151');
   label('HORIZONTAL',94,25,'bold 3.1px sans-serif','#465151');
   label('TRIGGER',131,25,'bold 3.0px sans-serif','#465151');
   label('MENU',-144,57,'bold 2.75px sans-serif','#314657');
   label('AUTO',78,60,'2.7px sans-serif','#444');
   label('RUN/STOP',99,60,'2.4px sans-serif','#444');
   const t=new THREE.CanvasTexture(text);t.colorSpace=THREE.SRGBColorSpace;owned.push(t);
   const m=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});owned.push(m);
   const panel=add(new THREE.PlaneGeometry(316*S,158*S),m,group,'vector-dial-legends');panel.position.z=6.21*S;
  }
 }
 return {group,owned,screen,signal:v(51,-54,13.8),shield:v(46,-54,13.3)};
}
