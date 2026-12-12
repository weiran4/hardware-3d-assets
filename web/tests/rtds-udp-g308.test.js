import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createG308Exterior} from '../src/rtds-udp-g308.js';

test('EDS-G308 eight front bores have mirrored keys and contacts behind the metal face',()=>{
 const previous=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>null})};
 let exterior;
 try {
  exterior=createG308Exterior();
  const {group}=exterior;
  const cage=group.getObjectByName('socket-bank-backing');
  const shape=cage.geometry.parameters.shapes;
  assert.equal(cage.geometry.type,'ExtrudeGeometry');
  assert.equal(shape.holes.length,8);
  const lip=new THREE.Box3().setFromObject(cage).max.z;
  for(let i=1;i<=8;i++){
   const well=group.getObjectByName('rj45-cavity-'+i);
   assert.ok(lip-new THREE.Box3().setFromObject(well).max.z>.003);
   const hole=shape.holes[i-1].getPoints();
   const left=well.position.x<0;
   const x=well.position.x;
   assert.ok((left?x-Math.min(...hole.map(p=>p.x)):Math.max(...hole.map(p=>p.x))-x)>.0075);
  }
  const contacts=group.children.filter(o=>o.name==='contact-visual');
  assert.equal(contacts.length,64);
  for(const contact of contacts) assert.ok(new THREE.Box3().setFromObject(contact).max.z<lip);
 } finally {
  exterior?.dispose();
  if(previous===undefined)delete globalThis.document;else globalThis.document=previous;
 }
});
