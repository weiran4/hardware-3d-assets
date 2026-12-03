import * as THREE from 'three';

export const phoenixReferences=Object.freeze({
 relay:Object.freeze({model:'PLC-RSC-24DC/21AU',sku:'2966265',url:'https://www.phoenixcontact.com/en-us/products/relay-module-plc-rsc-24dc21au-2966265',photo:'https://caas.phoenixcontact.com/caas/v1/stable/media/27958/full/b1500?format=jpg'}),
 supply:Object.freeze({model:'UNO-PS/1AC/24DC/30W',sku:'2902991',url:'https://www.phoenixcontact.com/en-gb/products/power-supply-uno-ps1ac24dc-30w-2902991',photo:'https://caas.phoenixcontact.com/caas/v1/stable/media/120484/full/b1500?format=jpg'})
});

function phoenixProfile(mesh,name,points,depth,z,m,parent,bevel=.00035,holes=[]){
  const s=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
  for(const [x,y,r] of holes){const hole=new THREE.Path();hole.absarc(x,y,r,0,2*Math.PI,true);s.holes.push(hole);}
  const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:12,steps:1});
  const obj=mesh(g,m,parent);obj.name=name;obj.position.z=z;return obj;
 }

// Original geometry from the published product silhouettes and connector
// faces. No manufacturer photography is used as a texture.
export function placePhoenixDevices(relay,supply,{box,node,mesh,material,cylinder,mark}){
 const caseGrey=material(0x9da3a1),cover=material(0xc4cdcc),seam=material(0x525a5a),bore=material(0x313a39),clip=material(0xa5b0ae,{metalness:.55}),orange=material(0xe17f36),lens=material(0xb4a248);
 const profile=(...args)=>phoenixProfile(mesh,...args);
 relay.userData={...phoenixReferences.relay,origin:'original-photo-grounded',mechanicalAccuracy:'visual reference only'};
 // Side-display orientation allows the characteristic deep but only 6.2 mm
 // wide housing to be recognized; this is not a mounting-orientation diagram.
 profile('relay-stepped-shell',[
  [-.045,-.021],[-.045,-.035],[-.044,-.039],[-.023,-.040],[-.019,-.037],
  [.019,-.037],[.023,-.040],[.038,-.041],[.041,-.038],[.041,-.027],
  [.045,-.024],[.045,-.016],[.041,-.013],[.038,-.013],[.041,-.010],
  [.044,-.007],[.044,.003],[.039,.006],[.034,.006],[.034,.009],
  [.039,.013],[.039,.024],[.036,.027],[.028,.028],[.029,.034],[.029,.040],
  [-.031,.040],[-.031,.025],[-.029,.022],[-.035,.022],[-.037,.019],[-.037,.009],
  [-.034,.004],[-.040,.004],[-.042,.001],[-.042,-.010],[-.039,-.016],
  [-.044,-.016]
 ],.0051,-.00255,caseGrey,relay,.00055);
 profile('plug-in-relay-insert',[[-.020,.039],[.014,.039],[.014,.024],[-.020,.024]],.0056,-.00225,cover,relay);
 box([.034,.00055,.0007],[-.003,.0236,.00317],seam,relay);
 profile('orange-release-latch',[[-.033,.038],[-.033,.044],[-.030,.048],[-.028,.048],[-.026,.044],[-.024,.044],[-.022,.046],[-.022,.043],[-.019,.046],[-.016,.050],[-.014,.050],[-.014,.048],[-.016,.044],[-.016,.039]],.0055,-.00275,orange,relay,.00048);
 profile('bent-din-spring',[[-.019,-.037],[-.013,-.037],[-.012,-.042],[-.009,-.044],[.014,-.044],[.017,-.042],[.019,-.037],[.022,-.038],[.020,-.045],[.016,-.046],[-.011,-.046],[-.016,-.044],[-.017,-.040]],.0055,-.00275,clip,relay,.0004);
 profile('rail-foot',[[.024,-.036],[.028,-.037],[.028,-.043],[.031,-.045],[.041,-.045],[.044,-.043],[.046,-.038],[.048,-.037],[.049,-.040],[.048,-.045],[.044,-.047],[.030,-.047],[.025,-.045]],.0049,-.00245,caseGrey,relay,.0004);
 const led=cylinder(.00105,.0013,[.023,.0407,0],lens,relay);led.rotation.x=0;led.name='yellow-edge-led';
 cylinder(.00105,.00034,[-.023,.022,.0029],orange,relay).name='orange-side-pivot';
 const rTerm=(key,role,x,y,sign,l)=>{
  const port=node([x,y-.002,.00365],relay,key);port.userData={role,mapping:'visual terminal group, not mating geometry'};
  const terrace=node([x,y+.00085,0],relay,key+'-screw-terrace');terrace.rotation.z=-sign*.29;
  const face=node([0,0,0],terrace);face.rotation.x=-Math.PI/2;
  profile('edge-screw-well',[[-.0038,-.0026],[.0038,-.0026],[.0038,.0026],[-.0038,.0026]],.0011,-.0002,caseGrey,face,.00018,[[0,0,.0017]]);
  cylinder(.00148,.00035,[0,0,.00017],bore,face);
  cylinder(.00116,.00022,[0,0,.00041],clip,face);
  box([.0018,.00032,.00017],[0,0,.00057],bore,face).rotation.z=.6;
  const approach=node([-sign*.0027,-.0032,.003],terrace);approach.rotation.z=sign*.35;
  const slot=box([.004,.0014,.00022],[0,0,0],bore,approach);slot.name='edge-wire-entry';
  box([.0024,.00043,.00024],[0,0,.00005],clip,approach);
  mark(l,[x-sign*.0035,y-.006,.00317],[.0085,.0027],relay,sign<0?'left':'right');
  return port;
 };
 const com=rTerm('terminal-11-COM','COM',-.033,.021,-1,'11 COM');
 const no=rTerm('terminal-14-NO','NO',-.038,.003,-1,'14 NO');
 rTerm('terminal-12-NC','NC',-.042,-.017,-1,'12 NC');
 rTerm('terminal-A2','coil',.035,.026,1,'A2−');rTerm('terminal-A1','coil',.041,.005,1,'A1+');
 mark('PHOENIX CONTACT',[-.015,-.023,.00316],[.037,.0039],relay,'left');
 mark('PLC-RSC 24DC/21AU',[-.014,-.028,.00316],[.035,.0035],relay,'left');
 mark('ORD. NO. 29 66 265',[-.014,-.033,.00316],[.031,.0032],relay,'left');

 const supplyLed=placePhoenixSupplyExterior(supply,{box,mesh,material,cylinder,mark});
 const dx=.0037,dy=.0325;
 const plus=node([-dx,dy,.043],supply,'output-2.1-plus'),minus=node([dx,dy,.043],supply,'output-2.2-minus');
 plus.userData={role:'DC+',mapping:'visual terminal group, not mating geometry'};
 minus.userData={role:'DC−',mapping:'visual terminal group, not mating geometry'};
 return {com,no,plus,minus,supplyLed};
}

// The exterior never creates terminals or substitutes for logical anchors.
export function placePhoenixSupplyExterior(supply,{box,mesh,material,cylinder,mark},{photoDetail=false}={}){
 const profile=(...args)=>phoenixProfile(mesh,...args);
 const seam=material(0x525a5a),bore=material(0x313a39),clip=material(0xa5b0ae,{metalness:.55}),unlit=material(photoDetail?0x5a6260:0x6b775d);
 supply.userData={...phoenixReferences.supply,origin:'original-photo-grounded',mechanicalAccuracy:'visual reference only'};
 const psS=material(0xbabfba),psF=material(0xd5d9d2);
 // True 22.5 mm width is maintained, not expanded into a benchtop display.
 if(photoDetail){
  // Right-hand side silhouette visible in the photo, including the rear step.
  const shell=profile('psu-din-shell',[[-.039,.044],[.037,.044],[.037,.010],[.0354,.007],
   [.0354,-.009],[.039,-.011],[.039,-.043],[-.035,-.044],[-.039,-.040]],.022,0,psS,supply);
  shell.rotation.y=Math.PI/2;shell.position.x=-.011;
 }else {
 profile('psu-din-shell',[[-.011,-.038],[-.008,-.044],[.009,-.044],[.011,-.039],[.011,.044],[-.011,.044]],.078,-.039,psS,supply);
 }
 const dx=.0037,dy=.0325,by=-.039;
 profile('psu-faceplate',[[-.0109,-.039],[-.0085,-.044],[.0085,-.044],[.0109,-.039],[.0109,.043],[-.0109,.043]],.0023,.0395,psF,supply,.00016,
  [[-dx,dy,.00205],[dx,dy,.00205],[-dx,by,.0018],[dx,by,.0018]]);
 for(const [i,x]of [-dx,dx].entries()){
  cylinder(.00185,.0006,[x,dy,.039],bore,supply);
  cylinder(.00145,.0006,[x,by,.039],bore,supply);
  box([.0024,.0004,.0006],[x,dy,.03965],clip,supply);
  box([.0022,.0004,.0006],[x,by,.03965],clip,supply);
  mark(i?'−':'+',[x,.0368,.0422],[.006,.0032],supply);
  if(photoDetail)mark(i?'2.2':'2.1',[x,.0404,.0423],[.006,.0025],supply);
  mark(i?'N':'L',[x,-.043,.0423],[.006,.0025],supply);
 }
 if(photoDetail){
  // The exact photo has two full-depth rows and a continuous center spine.
  const rib=material(0xb0b5af),recess=material(0x6d766f),sideRib=material(0x9ea69e);
  box([.0196,.0005,.075],[0,.04435,-.0005],recess,supply);
  box([.0022,.0011,.076],[0,.0450,-.0001],psS,supply);
  for(let i=0;i<17;i++){
   const z=.035-i*.00443;
   box([.0205,.0015,.00163],[0,.04515,z],rib,supply);
   for(const y of [.035,-.033])box([.00065,.010,.00160],[.01142,y,z],sideRib,supply);
  }
 }else{
 for(let i=0;i<13;i++){
  const z=.022-i*.0042;
  for(const x of [-.0055,.0055])box([.0084,.0006,.0022],[x,.04425,z],seam,supply);
  box([.0006,.010,.00135],[.01142,.034,z-.008],seam,supply);
  box([.0006,.008,.00135],[.01142,-.033,z-.008],seam,supply);
 }
 }
 if(photoDetail){
  const side=mark('UNO POWER  Ord.No.2902991',[-.00845,.018,.04225],[.042,.0020],supply);
  if(side)side.rotation.z=Math.PI/2;
  mark('Output DC',[.002,.027,.0422],[.015,.0032],supply);
  mark('24 V 30 W',[.002,.022,.0422],[.015,.0032],supply);
  mark('UNO',[0,-.016,.0422],[.015,.007],supply);
 }else{
  mark('24 V DC', [0,.024,.0422],[.017,.004],supply);
  mark('30 W',[0,.0195,.0422],[.013,.0033],supply);
 }
 const supplyLed=cylinder(.00125,.0005,[-.006,.001,.042],unlit,supply);
 mark('DC OK',[.002,.001,.0422],[.012,.0033],supply);
 if(!photoDetail){
  mark('UNO POWER',[0,-.011,.0422],[.018,.004],supply);
  mark('2902991',[0,-.017,.0422],[.016,.0035],supply);
 }
 mark('AC INPUT',[0,-.034,.0422],[.018,.003],supply);
 return supplyLed;
}
