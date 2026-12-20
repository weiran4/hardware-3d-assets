import * as THREE from 'three';

// Original geometry, based on exact-model DS1054Z photos (no photo texture).
// Millimetre front coordinates: +X right, +Y up, +Z out of the panel.
export const ds1054zPhoto='https://eleshop.eu/rigol-ds1054z.html';
export const ds1054zStraightPhoto='https://www.distek.ro/client/uploads.images/1744288426%2B1-Rigol-DS1054Z-osciloscop.jpg.original.original.jpg';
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
 function extrude(shape,rear,front,bevel,m,parent,name,curveSegments=1){
  const g=new THREE.ExtrudeGeometry(shape,{depth:(front-rear-2*bevel)*S,steps:1,bevelEnabled:bevel>0,bevelThickness:bevel*S,bevelSize:bevel*S,bevelSegments:2,curveSegments});
  const o=add(g,m,parent,name);o.position.z=(rear+bevel)*S;return o;
 }
 function slab(points,rear,front,bevel,m,parent=group,name){
  const s=new THREE.Shape();points.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x*S,y*S));s.closePath();
  return extrude(s,rear,front,bevel,m,parent,name);
 }
 function contour(path,commands){
  for(const [command,...args] of commands)path[command](...args.map(n=>n*S));
  path.closePath();
  return path;
 }
 function roundedFrame(left,right,bottom,top,radius){
  return contour(new THREE.Shape(),[
   ['moveTo',left+radius,top],['lineTo',right-radius,top],
   ['quadraticCurveTo',right,top,right,top-radius],['lineTo',right,bottom+radius],
   ['quadraticCurveTo',right,bottom,right-radius,bottom],['lineTo',left+radius,bottom],
   ['quadraticCurveTo',left,bottom,left,bottom+radius],['lineTo',left,top-radius],
   ['quadraticCurveTo',left,top,left+radius,top]
  ]);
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
 extrude(roundedFrame(-154,153,-73,73,7),-17,-1,2.5,ivory,group,'chamfered-front-fascia',7);
 extrude(roundedFrame(-151,150,-70,70,5.5),-2,2,1.2,pale,group,'main-face',6);
 // The photographed lower surround is one continuous molding: the left power
 // pocket is open through it, and the top edge sweeps into the four BNC wells.
 const trim=contour(new THREE.Shape(),[
  ['moveTo',-151,-43],['quadraticCurveTo',-149,-41,-143,-41],
  ['lineTo',-25,-41],['quadraticCurveTo',-16,-41,-9,-46],
  ['lineTo',-2,-53],['lineTo',7,-46],['lineTo',-12,-42],['lineTo',4,-34],
  ['lineTo',132,-34],['quadraticCurveTo',142,-35,146,-27],
  ['lineTo',150,-27],['lineTo',150,-62],['quadraticCurveTo',149,-70,141,-70],
  ['lineTo',-145,-70],['quadraticCurveTo',-151,-70,-151,-64]
 ]);
 const powerOpening=[
  ['moveTo',-139,-47],['lineTo',-28,-47],['quadraticCurveTo',-23,-47,-20,-50],
  ['lineTo',-11,-63],['lineTo',-139,-63],['quadraticCurveTo',-144,-63,-144,-59],
  ['lineTo',-144,-52],['quadraticCurveTo',-144,-47,-139,-47]
 ];
 trim.holes.push(contour(new THREE.Path(),powerOpening));
 extrude(trim,1.8,4.12,.54,ivory,group,'continuous-lower-molding',5);
 const powerWell=contour(new THREE.Shape(),powerOpening);
 extrude(powerWell,1.5,2.9,.25,inset,group,'power-usb-recess',5);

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
 const fascia=material(0xcdcbc4),keyOutline=material(0x85877e),wellShade=material(0x9c998f);
 chamfer(-52,12,169,105,4,1,5,1,fascia,group,'screen-pocket');
 chamfer(-52,12,158,91,2,4,6,.4,black,group,'screen-bezel');
 chamfer(-52,12,153.5,84.5,1.5,5.9,6.45,.1,glass,group,'screen-glass');
 function softkey(x,y,side,name,bright=false,h=7){
  const points=[[-5,h/2],[-5,-h/2],[3,-h/2],[5,0],[3,h/2]].map(([a,b])=>[x+a*side,y+b]);
  const outline=points.map(([a,b])=>[x+(a-x)*1.14,y+(b-y)*1.11]);
  slab(outline,2.9,4.7,.35,keyOutline);
  slab(points,3.8,5.9,.42,bright?lightblue:blue,group,name);
 }
 for(let i=0;i<7;i++)softkey(-143,55-i*12,1,i===0?'menu-softkey-left':`softkey-left-${i}`,i===0);
 softkey(-143,-28,1,'softkey-scroll-up-left',true,6);
 softkey(-143,-36,1,'softkey-scroll-down-left',true,6);
 for(let i=0;i<8;i++)softkey(41,55-i*11.8,-1,`softkey-right-${i}`,i===0||i===7);
 chamfer(-130,-57,14,9,1.5,2.5,5.6,.6,pale,group,'power');
 box(5,13,2.1,-116,-56,4.9,steel,group,'USB-A');
 box(3.3,10,1.1,-116,-56,6,black);
 box(1,7.9,.35,-115.4,-56,6.6,inset);

 // Independent face surrounds, with the real operator group silhouettes.
 const panels=[
  ['utility-panel',[[76,49],[123,49],[123,31],[120,29],[77,29]]],
  ['vertical-panel',[[50,27],[67,27],[73,25],[87,25],[93,22],[93,-27],[89,-34],[64,-34],[55,-28],[55,-15],[50,-10]]],
  ['horizontal-panel',[[99,27],[118,27],[125,23],[125,-28],[119,-34],[102,-34],[98,-29]]],
  ['trigger-panel',[[129,27],[145,27],[149,22],[149,-27],[142,-36],[126,-36],[126,-12],[130,-4]]],
  ['assist-panel',[[131,49],[145,49],[147,46],[147,31],[143,28],[130,28],[130,46]]]
 ];
 for(const [name,points] of panels){
  slab(points,2.2,4.15,.48,keyOutline,group,name);
  const mid=points.reduce(([a,b],[x,y])=>[a+x/points.length,b+y/points.length],[0,0]);
  slab(points.map(([x,y])=>[mid[0]+(x-mid[0])*.94,mid[1]+(y-mid[1])*.94]),3.6,4.45,.24,fascia);
 }
 function key(x,y,w,h,m=pale,name){
  chamfer(x,y,w+1.15,h+1.0,1.55,3.4,5,.35,keyOutline);
  return chamfer(x,y,w,h,1.35,4.5,6.35,.45,m,group,name);
 }
 for(const [i,name] of ['clear','auto','run-stop','single'].entries())key(70+i*20.2,59,14.4,7.9,i>=2?lightblue:pale,`button-${name}`);
 for(let j=0;j<2;j++)for(let i=0;i<3;i++)key(86+i*15.4,44-j*10,10.7,6.1);
 key(139,44,11.4,6.8,keyGreen,'button-help');key(139,34,11.4,6.8,keyGreen,'button-print');
 for(let i=0;i<4;i++){key(60,21-i*10.45,12.9,7.35,channelColors[i]);chamfer(60,21-i*10.45,9.6,5.1,1.05,6,6.9,.25,pale);}
 key(76,-1,10.5,6.3);key(92,-1,10.5,6.3);key(113,-1,10.5,6.3);
 for(const y of [14,-16,-27])key(138,y,10.5,6.3);
 const knobs=[[65,39,5.3],[81,16,5.8],[115,16,5.8],[141,-1,5.5],[81,-22,9.0],[114,-22,9.0]];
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

 // Channels occupy the whole offset lower bay, and the colored strips
 // sit at the upper-left shoulder of four distinct shallow wells.
 const channelX=[19,53,87,121];
 for(let i=0;i<4;i++){
  const x=channelX[i],y=-54;
  const seat=(scale)=>contour(new THREE.Shape(),[
   ['moveTo',-7,12],['quadraticCurveTo',0,13,8,12],
   ['quadraticCurveTo',12,12,13.2,7],
   ['quadraticCurveTo',15,0,13,-7],
   ['quadraticCurveTo',12,-12,6,-12],
   ['lineTo',-6,-12],['quadraticCurveTo',-12,-12,-13,-7],
   ['quadraticCurveTo',-14.5,0,-13,7],['quadraticCurveTo',-12,12,-7,12]
  ].map(([command,...points])=>[command,...points.map((a,j)=>(j%2?y:x)+a*scale)]));
  extrude(seat(1),3.1,4.75,.7,inset,group,`ch${i+1}-pocket`,4);
  extrude(seat(.92),4.1,5,.35,fascia,group,undefined,4);
  const strip=box(2.6,8.5,.75,x-13,y+7,5.2,channelColors[i]);strip.rotation.z=.22;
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
 chamfer(145,-54,5.4,17,1.15,2.9,4.6,.42,wellShade,group,'right-probe-comp-recess');
 for(const y of [-51,-57])box(1.45,4.75,1.1,145,y,5.2,silver);
 const screen={left:-128*S,right:24*S,bottom:-29*S,top:53*S,z:6.85*S};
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
   for(let i=0;i<4;i++)label('CH'+(i+1),channelX[i]-13,-42,'bold 3.4px sans-serif','#41494c');
   label('VERTICAL',68,28,'bold 3.2px sans-serif','#465151');
   label('HORIZONTAL',101,25,'bold 3.1px sans-serif','#465151');
   label('TRIGGER',131,25,'bold 3.0px sans-serif','#465151');
   label('MENU',-144,57,'bold 2.75px sans-serif','#314657');
   for(const [i,name] of ['CLEAR','AUTO','RUN/STOP','SINGLE'].entries())label(name,65.8+i*20.2,58.5,'2.3px sans-serif','#444');
   const t=new THREE.CanvasTexture(text);t.colorSpace=THREE.SRGBColorSpace;owned.push(t);
   const m=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});owned.push(m);
   const panel=add(new THREE.PlaneGeometry(316*S,158*S),m,group,'vector-dial-legends');panel.position.z=6.21*S;
  }
 }
 return {group,owned,screen,signal:v(channelX[0],-54,13.8),shield:v(channelX[0]-5,-54,13.3)};
}
