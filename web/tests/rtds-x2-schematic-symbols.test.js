import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {createX2SchematicMap} from '../src/rtds-x2-schematic-symbols.js';

test('conceptual GTNET, IED and switch ports sit on open schematic traces without filled device faces',()=>{
 const parent=new THREE.Group(), resources=new Set();
 const own=r=>{resources.add(r);return r;};
 const poses=[['a',[-.09,.028,.058],0x9a6330],['b',[-.03,.028,.058],0x2478ac],['c',[.035,-.033,.058],0x2478ac]];
 try{
  const map=createX2SchematicMap(parent,poses,own);
  for(const [key,pos] of poses){
   assert.deepEqual(map[key].position.toArray(),pos);
   const ring=map[key].children[0];
   assert.equal(ring.geometry.type,'RingGeometry');
   assert.ok(ring.geometry.parameters.innerRadius>0);
  }
  const traces=parent.children.filter(x=>x.isMesh);
  assert.equal(traces.length,poses.length);
  for(const [i,trace] of traces.entries()){
   assert.equal(trace.position.x,poses[i][1][0]);
   assert.equal(trace.geometry.type,'PlaneGeometry');
   assert.ok(trace.geometry.parameters.width<=.015&&trace.geometry.parameters.height<.004);
  }
 }finally{for(const r of resources)r.dispose();}
});
