import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
test('the exact B-type driver has a ribbed 196 mm shell, 220 mm mounting span, slots and three cable jackets',async()=>{
 const {createCabinetHlgExterior,hlg100hEvidence}=await import('../src/rtds-cabinet-hlg100h.js');
 assert.equal(hlg100hEvidence.model,'HLG-100H-24B');
 assert.match(hlg100hEvidence.photo,/B60AAOSw9fxkdjqd/);
 const {group,dispose}=createCabinetHlgExterior();
 const body=group.getObjectByName('ribbed-aluminium-extrusion');
 assert.equal(body.geometry.type,'ExtrudeGeometry');
 const span=new THREE.Box3().setFromObject(group.getObjectByName('slotted-mounting-feet')).getSize(new THREE.Vector3());
 assert.ok(Math.abs(span.x-.22)<1e-6);
 assert.ok(Math.abs(span.z-.068)<1e-6);
 const feet=group.getObjectByName('slotted-mounting-feet');group.updateMatrixWorld(true);
 const hit=(x,z)=>new THREE.Raycaster(new THREE.Vector3(x,.08,z),new THREE.Vector3(0,-1,0)).intersectObjects(feet.children).length;
 for(const x of [-.105,.105]){for(const z of [-.0171,.0171])assert.equal(hit(x,z),0);assert.ok(hit(x,.026));}
 assert.equal(group.getObjectByName('cropped-cable-jackets').children.length,3);
 const height=new THREE.Box3().setFromObject(body).max.y;
 assert.ok(Math.abs(height-.0388)<1e-5);
 assert.equal(group.getObjectByName('adjuster-holes'),undefined);
 dispose();
});
