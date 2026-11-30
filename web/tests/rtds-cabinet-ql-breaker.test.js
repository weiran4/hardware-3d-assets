import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
test('the 26 mm DIN specimen has two actual pole bodies, four recessed terminal wells and one shared actuator',async()=>{
 const {createCabinetQlExterior,qlEvidence}=await import('../src/rtds-cabinet-ql-breaker.js');
 assert.equal(qlEvidence.model,'9926252015');
 const {group,dispose}=createCabinetQlExterior();
 const sizes=new THREE.Box3().setFromObject(group).getSize(new THREE.Vector3());
 assert.ok(Math.abs(sizes.x-.026)<.0005);assert.ok(Math.abs(sizes.y-.0972)<.001);
 for(const key of ['pole-left','pole-right'])assert.equal(group.getObjectByName(key).geometry.type,'ExtrudeGeometry');
 const wells=group.getObjectByName('four-terminal-wells').children;assert.equal(wells.length,4);
 for(const w of wells){assert.equal(w.getObjectByName('terminal-rim').geometry.parameters.shapes.holes.length,1);assert.ok(w.getObjectByName('recessed-screw').position.z<w.getObjectByName('terminal-rim').position.z);}
 assert.ok(group.getObjectByName('coupled-ivory-lever'));assert.ok(group.getObjectByName('yellow-rear-din-latch'));
 dispose();
});
