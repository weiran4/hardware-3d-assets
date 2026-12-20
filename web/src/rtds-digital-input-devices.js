import * as THREE from 'three';

export const phoenixReferences=Object.freeze({
 relay:Object.freeze({model:'PLC-RSC-24DC/21AU',sku:'2966265',url:'https://www.phoenixcontact.com/en-us/products/relay-module-plc-rsc-24dc21au-2966265',photo:'https://caas.phoenixcontact.com/caas/v1/stable/media/27958/full/b1500?format=jpg'}),
 supply:Object.freeze({model:'UNO-PS/1AC/24DC/30W',sku:'2902991',url:'https://www.phoenixcontact.com/en-gb/products/power-supply-uno-ps1ac24dc-30w-2902991',photo:'https://caas.phoenixcontact.com/caas/v1/stable/media/120484/full/b1500?format=jpg'})
});

function phoenixProfile(mesh,name,points,depth,z,m,parent,bevel=.00035,holes=[]){
  const s=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
  for(const opening of holes){
    const hole=new THREE.Path();
    if(Array.isArray(opening[0])){
      const [[x,y],...rest]=opening;
      hole.moveTo(x,y);for(const [u,v] of rest)hole.lineTo(u,v);hole.closePath();
    }else{const [x,y,r]=opening;hole.absarc(x,y,r,0,2*Math.PI,true);}
    s.holes.push(hole);
  }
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
 const relaySilhouette=[
  [-.045,-.021],[-.045,-.035],[-.044,-.039],[-.023,-.040],[-.019,-.037],
  [.019,-.037],[.023,-.040],[.038,-.041],[.041,-.038],[.041,-.027],
  [.045,-.024],[.045,-.016],[.041,-.013],[.038,-.013],[.041,-.010],
  [.044,-.007],[.044,.003],[.039,.006],[.034,.006],[.034,.009],
  [.039,.013],[.039,.024],[.036,.027],[.028,.028],[.029,.034],[.029,.040],
  [-.031,.040],[-.031,.025],[-.029,.022],[-.035,.022],[-.037,.019],[-.037,.009],
  [-.034,.004],[-.040,.004],[-.042,.001],[-.042,-.010],[-.039,-.016],
  [-.044,-.016]
 ];
 // The published broad-side photo shows the shoulder reliefs inset into the
 // same moulding, with an exposed clamp lip. They are appearance only.
 const pockets=[
  [-.026,.010,-1],[-.031,-.007,-1],[-.035,-.025,-1],
  [.029,.003,1],[.032,-.016,1]
 ];
 const outlines=pockets.map(([x,y,side])=>{
  const vertices=[[-.0048,-.0016],[.0049,-.0016],[.0049,.0010],[.0033,.0022],[-.0048,.0022]];
  return vertices.map(([u,v])=>[x+u,y+v+u*side*.20]);
 });
 profile('relay-stepped-shell',relaySilhouette,.00355,-.00255,caseGrey,relay,.00035);
 profile('relay-pocket-fascia',relaySilhouette,.0015,.00135,caseGrey,relay,.00020,outlines);
 for(const [index,points] of outlines.entries()){
  const [x,y,side]=pockets[index];
  profile('relay-pocket-recess-floor',points,.00006,.00142,bore,relay,0);
  const lip=box([.0052,.001,.0005],[x-side*.0011,y+.00075,.00215],clip,relay);
  lip.name='relay-pocket-clamp-lip';lip.rotation.z=side*.20;
 }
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
  mark(l,[x-sign*.0035,y-(key==='terminal-12-NC'?.003:.006),.00317],[.0085,.0027],relay,sign<0?'left':'right');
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
export function placePhoenixSupplyExterior(supply,{box,mesh,material,cylinder,mark}){
 const profile=(...args)=>phoenixProfile(mesh,...args);
 supply.userData={...phoenixReferences.supply,origin:'original-photo-grounded',mechanicalAccuracy:'visual reference only'};
 const psS=material(0xa1a6a0),psF=material(0xcfd3ca),rib=material(0xa9aea6);
 const bore=material(0x303835),recess=material(0x686e67),clip=material(0x89938d,{metalness:.55}),unlit=material(0x59625e);
 // The shell contains a shallow upper recess and the rear profile step. Local u is -z.
 const shell=profile('psu-din-shell',[[-.039,.0417],[.037,.0417],[.037,.010],[.0354,.007],
   [.0354,-.009],[.039,-.011],[.039,-.043],[-.0315,-.044],[-.039,-.030]],.0218,0,psS,supply);
 shell.rotation.y=Math.PI/2;shell.position.x=-.0109;
 const dx=.0037,dy=.0325;
 profile('psu-faceplate',[[-.0109,-.031],[.0109,-.031],[.0109,.043],[-.0109,.043]],.0024,.0395,psF,supply,.00016,
  [[-dx,dy,.00205],[dx,dy,.00205]]);
 const ac=new THREE.Group();ac.name='uno-angled-ac-face';ac.position.set(0,-.0375,.0383);ac.rotation.x=.46;supply.add(ac);
 profile('uno-ac-plate',[[-.0109,-.0073],[.0109,-.0073],[.0109,.0073],[-.0109,.0073]],.0018,-.0007,psF,ac,.00016,[[-dx,-.0018,.00185],[dx,-.0018,.00185]]);
 for(const [i,x]of [-dx,dx].entries()){
  cylinder(.0018,.0005,[x,dy,.0396],bore,supply);
  box([.0022,.00032,.00033],[x,dy,.03995],clip,supply);
  cylinder(.00155,.00035,[x,-.0018,-.00014],bore,ac);
  box([.0020,.00032,.00027],[x,-.0018,.00012],clip,ac);
  mark(i?'−':'+',[x,.0368,.0422],[.006,.0032],supply);
  mark(i?'2.2':'2.1',[x,.0404,.04225],[.006,.0025],supply);
  mark(i?'N':'L',[x,-.0048,.00145],[.005,.0022],ac);
 }
 // The exact 2902991 has one molded grille, with a continuous center web
 // and rounded separations in both columns. Model actual slots above the inset floor.
 function roundRect(path,x0,y0,x1,y1,r){
  path.moveTo(x0+r,y0);path.lineTo(x1-r,y0);path.quadraticCurveTo(x1,y0,x1,y0+r);
  path.lineTo(x1,y1-r);path.quadraticCurveTo(x1,y1,x1-r,y1);
  path.lineTo(x0+r,y1);path.quadraticCurveTo(x0,y1,x0,y1-r);
  path.lineTo(x0,y0+r);path.quadraticCurveTo(x0,y0,x0+r,y0);path.closePath();
 }
 const grille=new THREE.Shape();
 roundRect(grille,-.01095,-.0383,.01095,.039,.0012);
 for(let i=0;i<17;i++){
  const center=-.0355+i*.00443;
  for(const [left,right] of [[-.00955,-.00115],[.00115,.00955]]){
   const opening=new THREE.Path();
   roundRect(opening,left,center-.00139,right,center+.00139,.00057);
   grille.holes.push(opening);
  }
  const z=-center;
  for(const y of [.0363,-.0379]){
   box([.00048,.0091,.00183],[.01112,y,z],recess,supply);
   box([.00078,.0102,.00155],[.01133,y,z+.0017],rib,supply);
  }
 }
 const lattice=mesh(new THREE.ExtrudeGeometry(grille,{depth:.00135,bevelEnabled:true,
  bevelThickness:.00042,bevelSize:.00036,bevelSegments:2,curveSegments:4}),rib,supply);
 lattice.name='uno-molded-top-lattice';lattice.rotation.x=-Math.PI/2;lattice.position.y=.04325;
 box([.0205,.0007,.0755],[0,.04165,-.0003],recess,supply).name='uno-recessed-vent-deck';
 const side=mark('UNO POWER  Ord.No.2902991',[-.0080,.018,.04227],[.042,.0020],supply);
 if(side)side.rotation.z=Math.PI/2;
 mark('Output DC',[.002,.027,.0422],[.015,.0032],supply);
 mark('24 V 30 W',[.002,.022,.0422],[.015,.0032],supply);
 mark('UNO',[0,-.015,.0422],[.015,.007],supply);
 mark('Input AC',[0,.0038,.00145],[.014,.0026],ac);
 const supplyLed=cylinder(.00120,.0007,[-.0056,.001,.04233],unlit,supply);supplyLed.name='uno-dc-ok-lens';
 mark('DC OK',[.002,.001,.0422],[.012,.0031],supply);
 return supplyLed;
}
