import test from 'node:test';
import assert from 'node:assert/strict';
import {createAuroraFunctionSymbol} from '../src/rtds-aurora-function-symbol.js';

test('Aurora schematic is one open planar endpoint and two direction marks, not a case',()=>{
 const kept=new Set();
 const {group,endpoint}=createAuroraFunctionSymbol(r=>{kept.add(r);return r;});
 assert.equal(group.name,'aurora-functional-symbol');
 assert.deepEqual(endpoint.position.toArray(),[-.103,0,.085]);
 assert.equal(endpoint.parent,group);
 assert.ok(!endpoint.isMesh);
 const ring=group.getObjectByName('open-logical-endpoint');
 assert.equal(ring.geometry.type,'RingGeometry');
 assert.deepEqual(ring.position.toArray(),endpoint.position.toArray());
 assert.equal(group.getObjectByName('command-left').children.length,3);
 assert.equal(group.getObjectByName('measurement-right').children.length,3);
 group.traverse(node=>{if(node.isMesh){assert.match(node.geometry.type,/^(Ring|Plane)Geometry$/);assert.ok(kept.has(node.geometry));assert.ok(kept.has(node.material));}});
});
