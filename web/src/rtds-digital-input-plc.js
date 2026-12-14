import * as THREE from 'three';

export const siemensReference=Object.freeze({
 model:'SIMATIC S7-1200 CPU 1212C DC/DC/DC',sku:'6ES7212-1AE40-0XB0',dimensionsMm:[90,100,75],
 photo:'https://www.plcdepartment.com/products/6es7212-1ae40-0xb0',
 frontPhoto:'https://i.ebayimg.com/images/g/TL4AAOSwFP1jKX-P/s-l1200.jpg',
 rearPhoto:'https://i.ebayimg.com/images/g/2zoAAOSw8RNlzp3y/s-l1600.webp',
 rearSpecimen:'https://www.ebay.com/itm/285794049247',
 document:'https://cache.industry.siemens.com/dl/files/752/109955752/att_1268341/v1/SIMATIC_S7-1200_CPU_6ES7212-1AE40-0XB0_DI_FA_EPD00042.01.pdf#page=1'
});

// Original profile/door geometry. The photographed machine's closed outer
// shape is distinct from the simulated output nodes placed beside it.
export function placeSiemensPlc(plc,{box,mesh,material,mark}){
 plc.userData={...siemensReference,origin:'original-photo-grounded',mechanicalAccuracy:'photographed front and mounting rear; no connector pin map'};
 const body=material(0x43515e),door=material(0x526071),rim=material(0x697887),deep=material(0x242e39);
 const darkWindow=material(0x25332c),turquoise=material(0x108c8e);
 const outline=[[-.0365,-.049],[.027,-.049],[.0373,-.039],[.0373,.035],[.028,.049],[.024,.048],[.020,.034],[-.032,.034],[-.034,.026],[-.034,.021],[-.028,.018],[-.028,-.018],[-.034,-.021],[-.034,-.049]];
 const shape=new THREE.Shape(outline.map(([z,y])=>new THREE.Vector2(-z,y)));
 const geo=new THREE.ExtrudeGeometry(shape,{depth:.088,bevelEnabled:true,bevelThickness:.001,bevelSize:.001,bevelSegments:2});
 geo.rotateY(Math.PI/2);geo.translate(-.044,0,0);
 mesh(geo,body,plc).name='plc-beveled-shell';
 // Closed-front proportions measured from the same-order-code specimen.
 // Recesses, distinct doors and the rounded lips are geometry, not a photo decal.
 function panel(name,points){
  const shape=new THREE.Shape(points.map(v=>new THREE.Vector2(...v)));
  const g=new THREE.ExtrudeGeometry(shape,{depth:.0015,bevelEnabled:true,bevelThickness:.0004,bevelSize:.00035,bevelSegments:2});
  const obj=mesh(g,door,plc);obj.position.z=.03705;obj.name=name;return obj;
 }
 function face(name,minX,maxX,minY,maxY){
  return panel(name,[[minX,minY],[maxX,minY],[maxX,maxY],[minX,maxY]]);
 }
 panel('plc-top-door',[[-.043,.014],[.043,.014],[.043,.0487],[.038,.0487],[.026,.0467],[.021,.0442],[-.036,.0442],[-.038,.046],[-.043,.046]]);
 panel('plc-bottom-door',[[-.043,-.0491],[-.038,-.0491],[-.032,-.0483],[-.023,-.046],[-.019,-.0450],[.043,-.0450],[.043,-.0175],[-.043,-.0175]]);
 const bays=[['plc-left-status-cover',-.043,-.029],['plc-access-door',-.0283,.0094],['plc-right-io-cover',.0100,.043]];
 for(const [name,l,r] of bays){
  face(name,l,r,-.0169,.0138);
  for(const y of [.0115,-.0147]){
   const roll=mesh(new THREE.CylinderGeometry(.0026,.0026,r-l-.0008,24,1,false,0,Math.PI*2),door,plc);
   roll.rotation.z=Math.PI/2;roll.position.set((l+r)/2,y,.03755);roll.name='plc-molded-hinge-roll';
  }
 }
 for(const x of [-.043,.043])for(const y of [.016,-.019])box([.0007,.006,.0008],[x,y,.039],deep,plc).name='plc-cover-release-notch';
 box([.0172,.0048,.00065],[-.0301,.0384,.0392],turquoise,plc).name='siemens-turquoise-badge';
 mark('SIEMENS',[-.0301,.0384,.0399],[.016,.0041],plc,'center','#ffffff');
 for(const [label,x,y,w] of [['SIMATIC',.037,.0333,.021],['S7-1200',.037,.0296,.021],['CPU 1212C',.038,-.0003,.022],['DC/DC/DC',.038,-.0037,.021],['DI a',.024,.0043,.008],['DQ a',.024,-.0085,.008]]){
  mark(label,[x,y,.0396],[w,.0029],plc,'right','#d4dfe0');
 }
 const statusBank=(name,x,y,count)=>{
  const bank=new THREE.Group();bank.name=name;plc.add(bank);
  for(let i=0;i<count;i++) box([.00175,.00165,.0005],[x+i*.00305,y,.0401],darkWindow,bank);
 };
 statusBank('plc-cpu-status',-.0381,.0112,3);
 statusBank('plc-input-status',.0175,.0112,8);
 statusBank('plc-output-status',.0175,-.0148,6);
 statusBank('plc-unassigned-window-pair',.0358,-.0148,2);
 // In the photographed top opening the split black terminal housings
 // sit below the raised deck, with a thin green board edge behind them.
 // The upper deck has open valleys, not dark paint on a solid panel.
 const trough=new THREE.Group();trough.name='plc-top-terminal-trough';plc.add(trough);
 const topDeck=material(0x677585),wellInk=material(0x161c22),socketCase=material(0x20272a),
   socketRib=material(0x373f40),boardEdge=material(0x234d31);
 box([.081,.0008,.040],[0,.0347,.005],wellInk,trough).name='plc-recessed-top-bay';
 for(const x of [-.0418,.0418]){
   box([.0055,.0126,.050],[x,.0412,-.004],body,trough).name='plc-trough-end-wall';
 }
 box([.076,.0016,.001],[0,.0444,-.0123],boardEdge,trough).name='plc-visible-pcb-edge';
 box([.0026,.0087,.013],[-.0371,.0391,-.006],boardEdge,trough).name='plc-board-edge-end';
 for(const [id,x,width,divisions] of [['wide',-.0106,.056,10],['short',.0292,.0206,3]]){
   const bank=new THREE.Group();bank.name='plc-top-terminal-bank-'+id;bank.position.set(x,.039,.005);trough.add(bank);
   box([width,.002,.024],[0,-.002,0],socketCase,bank);
   for(const [z,h] of [[-.0108,.0058],[.0106,.0068]]){
     box([width,h,.0031],[0,.0015,z],socketCase,bank);
     box([width,.00065,.0015],[0,.0045,z],socketRib,bank);
   }
   for(const side of [-1,1])box([.0012,.0063,.019],[side*(width-.0012)/2,.001,0],socketCase,bank);
   for(let i=1;i<=divisions;i++){
     const xx=width*(i/(divisions+1)-.5);
     // The repeated visible divider ribs do not identify terminals.
     const divider=box([.00145,.0033,.012],[xx,.0007,.0002],socketRib,bank);
     divider.rotation.y=.20;
   }
 }
 const deckShape=new THREE.Shape();
 deckShape.moveTo(-.044,-.011);deckShape.lineTo(.044,-.011);
 deckShape.lineTo(.044,.011);deckShape.lineTo(-.044,.011);deckShape.closePath();
 for(let i=0;i<12;i++){
   const x=(i-5.5)*.0068,bottom=-.0066,top=.0067,h=new THREE.Path();
   h.moveTo(x-.00245,bottom);h.lineTo(x-.00245,top);
   h.lineTo(x+.00245,top);h.lineTo(x+.00245,bottom);h.closePath();deckShape.holes.push(h);
 }
 const deck=mesh(new THREE.ExtrudeGeometry(deckShape,{depth:.0029,bevelEnabled:true,
   bevelThickness:.00055,bevelSize:.00046,bevelSegments:2,curveSegments:3}),topDeck,trough);
 deck.name='plc-top-vent-deck';deck.rotation.x=-Math.PI/2;deck.position.set(0,.0456,-.0242);
 box([.084,.0048,.021],[0,.0372,-.0242],deep,trough).name='plc-dark-recess-below-vents';
 for(const z of [-.0347,-.0134]){
   box([.086,.0108,.0024],[0,.0404,z],body,trough).name='plc-deck-edge-support';
 }
 for(const x of [-.045,.045])for(const y of [.021,.027,.033])box([.0005,.002,.016],[x,y,-.007],deep,plc);
 // The verified 2021 6ES7212-1AE40-0XB0 specimen has two retention clips,
 // proud housing shoulders and a central DIN-channel recess, not a rear I/O panel.
 const rear=new THREE.Group();rear.name='plc-photo-rear-mounting';rear.rotation.y=Math.PI;plc.add(rear);
 rear.userData={physicalHookups:false,reference:'2021 exact order code'};
 const back=material(0x3f4b53),clip=material(0x919282),clipShade=material(0x666c63),shadow=material(0x232b2e);
 function slab(name,x,y,w,h,z,depth,holes){
  const s=new THREE.Shape();s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.closePath();
  for(const [cx,cy,r,square] of holes){
   const p=new THREE.Path();
   if(square){p.moveTo(cx-r,cy-r);p.lineTo(cx-r,cy+r);p.lineTo(cx+r,cy+r);p.lineTo(cx+r,cy-r);p.closePath();}
   else p.absarc(cx,cy,r,0,Math.PI*2,true);
   s.holes.push(p);
  }
  const m=mesh(new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:8}),back,rear);
  m.position.set(x,y,z);m.name=name;return m;
 }
 const topHoles=[[-.036,.004,.0017,true],[.031,.006,.0029,false]];
 const bottomHoles=[[-.036,-.006,.0019,true],[-.030,.002,.0029,false],[.033,.002,.003,false]];
 slab('plc-upper-rear-shoulder',0,.035,.083,.027,.0337,.0033,topHoles);
 slab('plc-lower-rear-shoulder',0,-.035,.083,.027,.0337,.0033,bottomHoles);
 for(const [y,holes]of [[.035,topHoles],[-.035,bottomHoles]])for(const [x,dy,r,square]of holes){
  if(square)box([r*2,r*2,.00025],[x,y+dy,.03485],shadow,rear);
  else{const n=mesh(new THREE.CircleGeometry(r*.99,20),shadow,rear);n.position.set(x,y+dy,.035);}
 }
 box([.080,.030,.0008],[0,0,.02945],back,rear).name='plc-din-channel-floor';
 for(const x of [-.038,.038])for(const y of [.010,-.001,-.013])box([.0036,.0035,.0012],[x,y,.0302],shadow,rear).name='plc-din-channel-mold-recess';
 for(const y of [.034,-.032]){
  const latch=new THREE.Group();latch.name='plc-rear-din-latch';latch.position.set(.0017,y,.0367);latch.rotation.z=y>0?0:Math.PI;rear.add(latch);
  box([.010,.025,.0013],[0,0,.0005],clipShade,latch);
  box([.008,.021,.0016],[0,.0008,.0013],clip,latch);
  box([.0053,.0057,.00045],[0,-.001,.0023],shadow,latch);
  box([.0027,.0062,.0017],[0,-.001,.0026],clipShade,latch);
  box([.0042,.0024,.0016],[0,.0078,.0019],clipShade,latch);
  box([.0113,.0028,.0016],[0,-.012,.0011],clip,latch);
 }
}
