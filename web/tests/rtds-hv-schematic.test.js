import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createHvAssembly} from '../src/rtds-hv-geometry.js';
import {createHvState,evaluateHv,hvWires} from '../src/rtds-hv-state.js';

test('HV functional receiver and external supply never use solid cases, while maintaining live diagram nodes',()=>{
 const board=new THREE.Group();
 for(const name of ['hv','hv5v']){
  const node=new THREE.Object3D();node.userData.sid='gtfpi-v2-2.01-capped.'+name;board.add(node);
 }
 // No panel lettering is needed to exercise the real procedural geometry in Node.
 const original=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>null})};
 let assembly;
 try{
  assembly=createHvAssembly(board);
  const {relay,supply,anchors,cables,schematic}=assembly;
  for(const symbol of [relay,supply]){
   const meshes=symbol.children.filter(item=>item.isMesh);
   assert.ok(meshes.length>=5);
   assert.ok(meshes.every(m=>['RingGeometry','PlaneGeometry','CircleGeometry'].includes(m.geometry.type)),'functional shapes must be flat open strokes and rings');
   assert.equal(meshes.filter(m=>m.geometry.type==='RingGeometry'&&m.geometry.parameters.outerRadius<.005).length,2,'two virtual terminal rings per symbol');
  }
  assert.ok(!schematic.children.some(item=>item.geometry?.type==='BoxGeometry'),'no solid divider or case');
  const points={rp:[-.085,-.051,.04],rm:[-.085,-.079,.04],sp:[-.100,.063,.041],sn:[-.154,.057,.041]};
  for(const [key,expected] of Object.entries(points)){
   const p=anchors[key].getWorldPosition(new THREE.Vector3());
   assert.ok(p.distanceTo(new THREE.Vector3(...expected))<1e-9,key);
  }
  for(const [key,w] of Object.entries(hvWires)){
   const pts=cables[key].curve.points;
   assert.ok(pts[0].distanceTo(anchors[w.ends[0]].getWorldPosition(new THREE.Vector3()))<1e-9,key);
   assert.ok(pts.at(-1).distanceTo(anchors[w.ends[1]].getWorldPosition(new THREE.Vector3()))<1e-9,key);
  }
  const dry=createHvState();
  const indicator=relay.children.find(o=>o.material?.color.getHex()===0x6d7f85).material;
  assembly.update(dry,evaluateHv(dry));
  assert.equal(supply.visible,false);
  assert.equal(indicator.color.getHex(),0x6d7f85);
  const wet={...dry,mode:'wet',receiver:'wet125',external:true,simulating:true,closed:true,wires:['supply','return','load','common']};
  assembly.update(wet,evaluateHv(wet),.5);
  assert.equal(supply.visible,true);
  assert.equal(indicator.color.getHex(),0x36b282);
  assert.equal(Object.values(cables).filter(c=>c.pulse.visible).length,4);
 }finally{assembly?.dispose();if(original===undefined)delete globalThis.document;else globalThis.document=original;}
});
