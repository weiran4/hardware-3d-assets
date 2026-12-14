import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Group} from 'three';
import {createLightSchematic} from '../src/rtds-light-schematic.js';

test('offline teaching symbols stay flat and preserve the exact position of each logical endpoint',()=>{
 for(const kind of ['chassis','sync','data']){
  const roots=new Group(), owned=new Set();
  const s=createLightSchematic(roots,kind,r=>{owned.add(r);return r;});
  const p=[.075,0,.05], anchor=s.endpoint(p,0xa16929);
  assert.deepEqual(anchor.position.toArray(),p);
  assert.equal(roots.children.length,1);
  assert.equal(roots.children[0].name,'flat-light-schematic-'+kind);
  assert.deepEqual(roots.children[0].rotation.toArray().slice(0,3),[0,0,0]);
  assert.ok(roots.children[0].children.some(n=>n.geometry?.type==='RingGeometry'));
  for(const mesh of roots.children[0].children){
   assert.ok(owned.has(mesh.geometry)&&owned.has(mesh.material));
   const p=mesh.geometry.attributes.position;
   for(let i=0;i<p.count;i++)assert.equal(p.getZ(i),0,'nothing imitates physical thickness');
  }
 }
});
