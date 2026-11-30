import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
test('RSEN-2020D models the documented DIN body, two guarded rows and one offset latch',async()=>{
 const {createCabinetRsenExterior,rsenEvidence}=await import('../src/rtds-cabinet-rsen2020d.js');
 assert.equal(rsenEvidence.model,'RSEN-2020D');assert.match(rsenEvidence.photo,/FbUAAOSwc4xiPSJv/);
 const {group,dispose}=createCabinetRsenExterior();
 const box=new THREE.Box3().setFromObject(group),size=box.getSize(new THREE.Vector3());
 assert.ok(Math.abs(size.x-.102)<1e-5&&Math.abs(size.y-.0434)<1e-5&&Math.abs(size.z-.052)<1e-5);
 const rows=['guard-left','guard-right'].map(name=>group.getObjectByName(name));
 for(const row of rows){const roof=row.getObjectByName('transparent-guard-with-access-holes');assert.ok(roof.material.transparent);assert.equal(roof.geometry.parameters.shapes.holes.length,3);assert.equal(row.children.filter(n=>n.name==='recessed-terminal-screw').length,3);}
 assert.ok(group.getObjectByName('yellow-din-latch').position.x<-.047);
 dispose();
});
