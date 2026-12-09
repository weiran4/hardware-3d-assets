import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createGtfpiAssembly} from '../src/rtds-gtfpi-geometry.js';

test('the photographed LV panel has two banks of three-row recessed jacks with real channel-one anchors',()=>{
 const board=new THREE.Group();const lv=new THREE.Object3D();lv.userData.sid='gtfpi-v2-2.01-capped.lv';board.add(lv);
 const model=createGtfpiAssembly(board);
 try{
  const {panel,anchors}=model;
  const sockets=panel.getObjectByName('48-recessed-front-jacks');
  assert.ok(sockets);
  assert.equal(sockets.children.length,48);
  const terminal=(ch,row)=>sockets.getObjectByName(`ch${ch}-${row}`);
  assert.deepEqual(anchors.input.parent,terminal(1,'in'));
  assert.deepEqual(anchors.ground.parent,terminal(1,'ground'));
  assert.deepEqual(anchors.output.parent,terminal(1,'out'));
  assert.ok(terminal(8,'in').position.x<0&&terminal(9,'in').position.x>0);
  assert.ok(terminal(9,'in').position.x-terminal(8,'in').position.x>.038);
  assert.ok(terminal(1,'in').position.y>terminal(1,'ground').position.y&&terminal(1,'ground').position.y>terminal(1,'out').position.y);
  assert.equal(terminal(1,'in').children[0].material,terminal(1,'out').children[0].material);
  assert.notEqual(terminal(1,'in').children[0].material,terminal(1,'ground').children[0].material);
 }finally{model.dispose();}
});

test('photographed SEL-751A sender is a detached enclosure, not the animated NO/COM terminals',()=>{
 const board=new THREE.Group();const lv=new THREE.Object3D();lv.userData.sid='gtfpi-v2-2.01-capped.lv';board.add(lv);
 const model=createGtfpiAssembly(board);
 try{
  const shell=model.group.getObjectByName('sel-751a-photo-exterior');
  assert.ok(shell,'missing exact SEL-751A exterior');
  for(const [name,count] of [['navigation-keys',7],['left-indicators',8],['right-control-strips',4],['port-f-serial-socket-holes',9]]){
   assert.equal(shell.getObjectByName(name)?.children.length,count,name);
  }
  assert.ok(shell.getObjectByName('recessed-lcd-glass'));
  for(const id of ['no','com','sense','zero']){
   for(let part=model.anchors[id];part;part=part.parent)assert.notEqual(part,shell);
  }
  const shellBox=new THREE.Box3().setFromObject(shell);
  const contactBox=new THREE.Box3().setFromObject(model.relay);
  assert.equal(shellBox.intersectsBox(contactBox),false);
 }finally{model.dispose();}
});

test('virtual NO/COM uses a planar glyph with unchanged logical endpoints and contact operation',()=>{
 const board=new THREE.Group();const lv=new THREE.Object3D();lv.userData.sid='gtfpi-v2-2.01-capped.lv';board.add(lv);
 const m=createGtfpiAssembly(board);
 try{
  assert.equal(m.relay.name,'gtfpi-dry-contact-symbol');
  assert.equal(m.relay.userData.externalDevice,false);
  m.relay.traverse(n=>{if(n.isMesh)assert.ok(['PlaneGeometry','CircleGeometry','RingGeometry'].includes(n.geometry.type));});
  assert.deepEqual(m.anchors.no.position.toArray(),[.033,.010,.011]);
  assert.deepEqual(m.anchors.com.position.toArray(),[.033,-.010,.011]);
  m.update({closed:false,wires:[]},{});assert.ok(m.arm.rotation.z>0);
  m.update({closed:true,wires:[]},{});assert.equal(m.arm.rotation.z,0);
 }finally{m.dispose();}
});

test('SEL-751A rear represents only the pictured option set, with no teaching endpoints',()=>{
 const board=new THREE.Group();const lv=new THREE.Object3D();lv.userData.sid='gtfpi-v2-2.01-capped.lv';board.add(lv);
 const m=createGtfpiAssembly(board);
 try{
  const rear=m.sender.getObjectByName('sel-751a-oem-rear');
  assert.equal(rear.userData.physicalHookups,false);
  assert.equal(rear.getObjectByName('rear-louver-plate').geometry.parameters.shapes.holes.length,46);
  const count=(name)=>{let n=0;rear.traverse(x=>{if(x.name===name)n++;});return n;};
  assert.equal(count('rear-recessed-terminal-mouth'),38);
  assert.equal(count('rear-barrier-screw-head'),8);
  for(const n of ['rear-wide-blank-cover','rear-right-blank-cover','rear-recessed-network-housing','rear-recessed-d-sub-housing'])assert.ok(rear.getObjectByName(n),n);
  for(const node of Object.values(m.anchors))for(let x=node;x;x=x.parent)assert.notEqual(x,rear);
 }finally{m.dispose();}
});

test('the state return monitor is an unboxed planar symbol with the original wire endpoints and three states',()=>{
 const board=new THREE.Group();const lv=new THREE.Object3D();lv.userData.sid='gtfpi-v2-2.01-capped.lv';board.add(lv);
 const m=createGtfpiAssembly(board);
 try{
  const {receiver,anchors,cables}=m;
  const shapes=receiver.children.filter(n=>n.isMesh);
  assert.ok(shapes.length>0&&shapes.every(n=>['PlaneGeometry','CircleGeometry','RingGeometry'].includes(n.geometry.type)),
   'monitor overlay must not contain a box, connector housing or cylinder');
  assert.equal(receiver.userData.externalDevice,false);
  assert.equal(m.diagram.children.some(n=>n.geometry?.type==='BoxGeometry'),false,'no opaque stand under the schematic');
  for(const [anchor,key,y] of [['sense','feedback',.018],['zero','feedbackGround',-.018]]){
   assert.equal(anchors[anchor].parent,receiver);
   assert.deepEqual(anchors[anchor].position.toArray(),[.043,y,.025+.004]);
   const ring=receiver.getObjectByName('status-node-'+anchor);
   assert.equal(ring.geometry.type,'RingGeometry');
   assert.deepEqual(ring.position.toArray().slice(0,2),[.043,y]);
   assert.deepEqual(cables[key].curve.points.at(-1).toArray(),anchors[anchor].getWorldPosition(new THREE.Vector3()).toArray());
  }
  const indicator=receiver.getObjectByName('status-indicator');
  const state={closed:false,wires:[]};
  const colors=[null,5,0].map(value=>{
   m.update(state,{receiver:value});
   return indicator.material.color.getHex();
  });
  assert.equal(new Set(colors).size,3);
  assert.ok(!cables.feedback.mesh.visible&&!cables.feedbackGround.mesh.visible);
  m.update({...state,wires:['feedback','feedbackGround']},{receiver:5});
  assert.ok(cables.feedback.mesh.visible&&cables.feedbackGround.mesh.visible);
 }finally{m.dispose();}
});
