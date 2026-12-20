import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const digital=await import('../src/rtds-digital-input-geometry.js').catch(error=>{if(error.code==='ERR_MODULE_NOT_FOUND')return {};throw error;});
const bytes=readFileSync('public/assets/rtds/gtdi-v2-2.01.glb');
const template=(await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene;
const state={mode:'dry',wires:['signal','return','wetPlus','wetReturn'],power:true,closed:true,voltage:24,wetVoltage:24,selected:null,notice:''};
const ready={status:'ready',raw:0,flow:true};
function assembly(){assert.equal(typeof digital.createDigitalAssembly,'function','digital input geometry is not implemented');return digital.createDigitalAssembly(template);}
const world=node=>node.getWorldPosition(new THREE.Vector3());
const meshes=node=>{const found=[];node.traverse(child=>{if(child.isMesh)found.push(child);});return found;};

test('published GTDI board is stood upright without altering its meshes or materials',()=>{
 const a=assembly(),original=meshes(template),copy=meshes(a.board);
 assert.equal(copy.length,original.length);assert.equal(a.board.rotation.x,Math.PI/2);
 for(let i=0;i<copy.length;i++){assert.equal(copy[i].geometry,original[i].geometry);assert.equal(copy[i].material,original[i].material);}
 const bounds=new THREE.Box3().setFromObject(a.board);assert.ok(bounds.max.y-bounds.min.y>.18);
 a.dispose();
});
test('CH1, WET and GND use bank1 metadata and existing contact geometry',()=>{
 const a=assembly();
 for(const [name,port,label]of [['input','bank1_odd','1'],['wet','bank1_odd','V+(WET)'],['ground','bank1_even','GND']]){
  const anchor=a.anchors[name];assert.equal(anchor.userData.portId,`gtdi-v2-2.01.${port}`);assert.equal(anchor.userData.contactLabel,label);
  assert.equal(anchor.userData.mapping,'functional-illustration');
  let source;a.board.traverse(n=>{if(n.userData.sid===anchor.userData.sourceSid)source=n;});assert.ok(source);assert.ok(world(anchor).distanceTo(world(source))<1e-8);
 }
 assert.ok(world(a.anchors.input).distanceTo(world(a.anchors.wet))>.01);
 a.dispose();
});
test('photo-grounded exteriors are distinct and mode swaps functional terminals',()=>{
 const a=assembly();assert.deepEqual(Object.keys(a.devices).sort(),['relay','source','supply']);
 for(const device of Object.values(a.devices))assert.equal(device.userData.origin,'original-photo-grounded');
 for(const device of Object.values(a.devices))assert.ok(meshes(device).length>8);
 a.update(state,ready,.2);const out=world(a.anchors.out),common=world(a.anchors.common);
 assert.equal(a.devices.relay.visible,true);assert.equal(a.devices.source.visible,false);
 assert.equal(a.anchors.out.parent,a.devices.relay);assert.equal(a.anchors.common.parent,a.devices.relay);
 a.update({...state,mode:'wet',wires:['signal','return']},{...ready,raw:1},.2);
 assert.equal(a.devices.relay.visible,false);assert.equal(a.devices.source.visible,true);assert.equal(a.devices.supply.visible,true);
 assert.equal(a.anchors.out.parent.name,'ideal-source-nodes');assert.equal(a.anchors.common.parent,a.anchors.out.parent);
 assert.ok(world(a.anchors.out).distanceTo(out)>.001);assert.ok(world(a.anchors.common).distanceTo(common)>.001);
 a.dispose();
});
test('connected cables meet their selected terminal anchors and removed cables disappear',()=>{
 const a=assembly();
 for(const mode of ['dry','wet']){
  a.update({...state,mode},ready,.3);a.group.updateMatrixWorld(true);
  for(const [name,start,end]of [['signal','out','input'],['return','common','ground'],['wetPlus','plus','wet'],['wetReturn','minus','ground']]){
   const c=a.cables[name];assert.equal(c.mesh.visible,true);assert.ok(c.curve.getPoint(0).distanceTo(world(a.anchors[start]))<1e-8);assert.ok(c.curve.getPoint(1).distanceTo(world(a.anchors[end]))<1e-8);
  }
 }
 a.update({...state,wires:['signal']},{status:'incomplete',flow:false},null);
 assert.equal(a.cables.signal.mesh.visible,true);for(const name of ['return','wetPlus','wetReturn'])assert.equal(a.cables[name].mesh.visible,false);
 a.dispose();
});
test('current animation only appears on a complete valid powered circuit and null phase stops it',()=>{
 const a=assembly();a.update(state,ready,.1);assert.ok(Object.values(a.cables).every(c=>c.pulse.visible));const before=a.cables.signal.pulse.position.clone();
 a.update(state,ready,.7);assert.ok(before.distanceTo(a.cables.signal.pulse.position)>.01);
 for(const [s,r,phase]of [[state,ready,null],[state,{...ready,flow:false},.2],[state,{...ready,status:'unsafe'},.2],[{...state,power:false},ready,.2],[{...state,closed:false},ready,.2],[{...state,wires:['signal']},ready,.2],[{...state,mode:'wet'},ready,.2],[state,ready,NaN]]){
  a.update(s,r,phase);assert.ok(Object.values(a.cables).every(c=>!c.pulse.visible));
 }
 a.update({...state,mode:'wet',wires:['signal','return']},{...ready,raw:1},.4);assert.equal(a.cables.signal.pulse.visible,true);assert.equal(a.cables.return.pulse.visible,true);assert.equal(a.cables.wetPlus.pulse.visible,false);
 a.dispose();
});
test('assembly disposal releases only owned resources and does not mutate the published template',()=>{
 const before=template.toJSON();let originalDisposals=0;for(const mesh of meshes(template)){mesh.geometry.addEventListener('dispose',()=>originalDisposals++);mesh.material.addEventListener('dispose',()=>originalDisposals++);}
 const a=assembly();let ownedDisposals=0;const seen=new Set();a.devices.relay.traverse(n=>{if(n.isMesh&&!seen.has(n.geometry)){seen.add(n.geometry);n.geometry.addEventListener('dispose',()=>ownedDisposals++);}});
 a.dispose();assert.ok(ownedDisposals>8);assert.equal(originalDisposals,0);assert.deepEqual(template.toJSON(),before);
});
test('missing board anchors or unverified contact labels fail instead of inventing ports',()=>{
 assembly().dispose();assert.throws(()=>digital.createDigitalAssembly(new THREE.Group()),/bank1|anchor|接口/);
 const broken=template.clone(true);broken.traverse(n=>{if(n.userData.sid==='gtdi-v2-2.01.bank1_odd'){const record=JSON.parse(n.userData.port_record);record.contact_labels[0]='unknown';n.userData.port_record=JSON.stringify(record);}});
 assert.throws(()=>digital.createDigitalAssembly(broken),/CH1|contact|触点|端子/);
});

test('renderer integration exposes the scene lifecycle before loading any model',async()=>{
 const renderer=await import('../src/rtds-digital-input-scene.js').catch(error=>{if(error.code==='ERR_MODULE_NOT_FOUND')return {};throw error;});
 assert.equal(typeof renderer.createDigitalScene,'function','digital input scene lifecycle is missing');
 // Invalid hosting elements fail before allocating a renderer or fetching assets.
 await assert.rejects(()=>renderer.createDigitalScene(null,()=>{}),/container|容器/);
});

test('an unused supply negative reference does not block the wet circuit or carry animated current',()=>{
 const a=assembly();a.update({...state,mode:'wet',wires:['signal','return','wetReturn']},{...ready,raw:1},.4);
 assert.equal(a.cables.signal.pulse.visible,true);assert.equal(a.cables.return.pulse.visible,true);
 assert.equal(a.cables.wetReturn.mesh.visible,true);assert.equal(a.cables.wetReturn.pulse.visible,false);
 a.dispose();
});

test('dry-contact conventional current travels from WET supply through CH1 and the contact to ground',()=>{
 const a=assembly();
 const directions=[['wetPlus','plus','wet'],['signal','input','out'],['return','common','ground'],['wetReturn','ground','minus']];
 for(const [phase,index]of [[0,1],[1,2]]){
  a.update(state,ready,phase);
  for(const direction of directions){const c=a.cables[direction[0]],terminal=direction[index];assert.equal(c.pulse.visible,true);assert.ok(c.pulse.position.distanceTo(world(a.anchors[terminal]))<1e-8,`${direction[0]} phase ${phase} must be at ${terminal}`);}
 }
 a.dispose();
});
test('wet-input conventional current travels OUT to CH1 and ground to the source common',()=>{
 const a=assembly(),wetState={...state,mode:'wet',wires:['signal','return']};
 const directions=[['signal','out','input'],['return','ground','common']];
 for(const [phase,index]of [[0,1],[1,2]]){
  a.update(wetState,{...ready,raw:1},phase);
  for(const direction of directions){const c=a.cables[direction[0]],terminal=direction[index];assert.equal(c.pulse.visible,true);assert.ok(c.pulse.position.distanceTo(world(a.anchors[terminal]))<1e-8,`${direction[0]} phase ${phase} must be at ${terminal}`);}
 }
 a.dispose();
});

test('GTDI dry-contact bench uses photo-grounded Phoenix exteriors and verified terminal identities',()=>{
 const a=assembly();
 const {relay,supply}=a.devices;
 assert.equal(relay.userData.model,'PLC-RSC-24DC/21AU');
 assert.equal(supply.userData.model,'UNO-PS/1AC/24DC/30W');
 assert.equal(relay.getObjectByName('terminal-14-NO').userData.role,'NO');
 assert.equal(relay.getObjectByName('terminal-11-COM').userData.role,'COM');
 assert.equal(a.anchors.plus.userData.role,'DC+');
 assert.equal(a.anchors.minus.userData.role,'DC−');
 assert.ok(!relay.getObjectByName('moving-contact-tip'),'physical relay model must not double as an exposed internal diagram');
 a.dispose();
});

test('P13 wet mode renders exact Siemens DC/DC/DC exterior rather than generic controller',()=>{
 const a=assembly();
 a.update({...state,mode:'wet',wires:['signal','return']},ready,null);
 const plc=a.devices.source;
 assert.equal(plc.userData.model,'SIMATIC S7-1200 CPU 1212C DC/DC/DC');
 assert.equal(plc.userData.sku,'6ES7212-1AE40-0XB0');
 assert.deepEqual(plc.userData.dimensionsMm,[90,100,75]);
 assert.ok(plc.getObjectByName('plc-right-io-cover'));
 assert.ok(plc.getObjectByName('plc-recessed-top-bay').position.y<.045);
 assert.equal(plc.getObjectByName('plc-output-status').children.length,6);
 assert.equal(a.anchors.out.userData.mapping,'virtual node, not a physical PLC pin');
 assert.equal(a.anchors.common.userData.mapping,'virtual node, not a physical PLC pin');
 assert.equal(a.devices.relay.visible,false);
 a.update(state,ready,null);
 assert.equal(a.devices.relay.visible,true);
 assert.equal(plc.visible,false);
 a.dispose();
});

test('the 2966265 shoe and five screw openings follow the photographed stepped edges',()=>{
 const a=assembly(),r=a.devices.relay;
 assert.equal(r.userData.sku,'2966265');
 const terraces=r.children.filter(x=>x.name.endsWith('-screw-terrace'));
 assert.equal(terraces.length,5);
 for(const t of terraces){assert.ok(t.getObjectByName('edge-screw-well'));assert.ok(t.getObjectByName('edge-wire-entry'));}
 assert.ok(r.getObjectByName('bent-din-spring'));
 assert.ok(r.getObjectByName('yellow-edge-led'));
 a.dispose();
});

test('GTDI uses the sculpted vent deck and angled input face of the exact UNO 2902991',()=>{
 const a=assembly(),s=a.devices.supply;
 assert.equal(s.userData.sku,'2902991');
 const lattice=s.getObjectByName('uno-molded-top-lattice');
 assert.ok(lattice,'top vents must be part of a continuous molded cover');
 const holes=lattice.geometry.parameters.shapes.holes;
 assert.equal(holes.length,34);
 for(let row=0;row<17;row++){
  const [left,right]=holes.slice(row*2,row*2+2).map(h=>h.getPoints());
  assert.ok(left.every(p=>p.x<-.0008)&&right.every(p=>p.x>.0008));
  assert.ok(Math.abs(left[0].y-right[0].y)<1e-9);
 }
 assert.equal(s.children.some(n=>n.name==='uno-top-rung'),false);
 assert.ok(s.getObjectByName('uno-recessed-vent-deck').position.y<lattice.position.y);
 assert.equal(a.anchors.minus.position.z,.043);
 const angled=s.getObjectByName('uno-angled-ac-face');
 assert.ok(angled&&Math.abs(angled.rotation.x)>.18);
 assert.equal(s.getObjectByName('uno-dc-ok-lens').material.emissive.getHex(),0);
 assert.equal(a.anchors.plus.position.z,.043);
 a.update(state,ready,0);
 assert.notEqual(s.getObjectByName('uno-dc-ok-lens').material.emissive.getHex(),0);
 a.dispose();
});

test('CPU 1212C rear matches the reference DIN recess and two latches without wire anchors',()=>{
 const a=assembly(),plc=a.devices.source;
 try{
  const rear=plc.getObjectByName('plc-photo-rear-mounting');
  assert.equal(rear.userData.physicalHookups,false);
  assert.equal(rear.children.filter(n=>n.name==='plc-rear-din-latch').length,2);
  for(const [name,count] of [['plc-upper-rear-shoulder',2],['plc-lower-rear-shoulder',3]]){
   assert.equal(rear.getObjectByName(name).geometry.parameters.shapes.holes.length,count);
  }
  assert.ok(rear.getObjectByName('plc-din-channel-floor').position.z<rear.getObjectByName('plc-upper-rear-shoulder').position.z);
  for(const anchor of Object.values(a.anchors))for(let n=anchor;n;n=n.parent)assert.notEqual(n,rear);
 }finally{a.dispose();}
});

test('CPU 1212C closed front has opposing shoulders, inset rolls and wide center door from the exact photograph',()=>{
 const a=assembly(),p=a.devices.source;
 try{
  const top=p.getObjectByName('plc-top-door'),bottom=p.getObjectByName('plc-bottom-door');
  assert.ok(top.geometry.parameters.shapes.getPoints().some(v=>v.x<-.030&&v.y>.045));
  assert.ok(top.geometry.parameters.shapes.getPoints().some(v=>v.x>.034&&v.y>.048));
  assert.ok(bottom.geometry.parameters.shapes.getPoints().some(v=>v.x<-.030&&v.y<-.048));
  assert.ok(bottom.geometry.parameters.shapes.getPoints().some(v=>v.x>.030&&v.y>-.048));
  const rolls=p.children.filter(n=>n.name==='plc-molded-hinge-roll');
  assert.equal(rolls.length,6);
  assert.ok(rolls.some(n=>n.position.y>.011)&&rolls.some(n=>n.position.y<-.013));
  const cpu=p.getObjectByName('plc-cpu-status').children;
  const di=p.getObjectByName('plc-input-status').children;
  assert.ok(cpu[0].position.x<-.035&&di[0].position.x>.014&&di[7].position.x>.037);
  assert.equal(p.getObjectByName('plc-unassigned-window-pair').children.length,2);
 }finally{a.dispose();}
});

test('2966265 broad face has five recessed shoulder pockets separate from the lesson anchors',()=>{
 const a=assembly(),relay=a.devices.relay;
 try{
  const fascia=relay.getObjectByName('relay-pocket-fascia');
  assert.ok(fascia);
  assert.equal(fascia.geometry.parameters.shapes.holes.length,5);
  const inserts=relay.children.filter(x=>x.name==='relay-pocket-recess-floor');
  assert.equal(inserts.length,5);
  const back=relay.getObjectByName('relay-stepped-shell');
  const backTop=back.position.z+back.geometry.parameters.options.depth;
  const faceTop=fascia.position.z+fascia.geometry.parameters.options.depth;
  for(const recess of inserts) assert.ok(backTop<recess.position.z&&recess.position.z<faceTop);
  assert.deepEqual(a.anchors.out.position.toArray(),relay.getObjectByName('terminal-14-NO').position.toArray());
  assert.deepEqual(a.anchors.common.position.toArray(),relay.getObjectByName('terminal-11-COM').position.toArray());
 }finally{a.dispose();}
});

test('CPU 1212C upper trough has two inset terminal housings and open ventilation wells',()=>{
 const a=assembly(),p=a.devices.source;
 try{
  const deck=p.getObjectByName('plc-top-vent-deck');
  assert.ok(deck,'ventilation wells must be cut into a real deck, not painted squares');
  assert.equal(deck.geometry.parameters.shapes.holes.length,12);
  const tray=p.getObjectByName('plc-top-terminal-trough');
  const banks=tray.children.filter(n=>n.name.startsWith('plc-top-terminal-bank-'));
  assert.equal(banks.length,2);
  const bounds=banks.map(n=>{
   const b=new THREE.Box3();
   for(const c of n.children){c.updateMatrix();c.geometry.computeBoundingBox();b.union(c.geometry.boundingBox.clone().applyMatrix4(c.matrix));}
   return b.translate(n.position);
  });
  assert.ok(bounds[0].max.x<bounds[1].min.x);
  assert.ok(bounds[0].max.x-bounds[0].min.x>2*(bounds[1].max.x-bounds[1].min.x));
  for(const n of banks){
   assert.ok(n.position.y<deck.position.y);
   assert.deepEqual(n.children.filter(c=>c.type==='Object3D'),[]);
  }
  a.update({...state,mode:'wet',wires:['signal','return']},ready,null);
  for(const endpoint of [a.anchors.out,a.anchors.common])for(let n=endpoint;n;n=n.parent)assert.notEqual(n,p);
 }finally{a.dispose();}
});
