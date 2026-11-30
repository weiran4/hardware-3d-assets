import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Box3,Vector3} from 'three';
import {createCabinetSg1024Exterior,sg1024Evidence} from '../src/rtds-cabinet-sg1024.js';

test('SG1024 V11 is a 440 mm shallow rack chassis with 24 recessed, paired jacks',()=>{
 const {group,dispose}=createCabinetSg1024Exterior();
 const size=new Box3().setFromObject(group).getSize(new Vector3());
 for(const [i,n] of [.440,.044,.180].entries())assert.ok(Math.abs(size.getComponent(i)-n)<.003);
 assert.equal(sg1024Evidence.revision,'TL-SG1024(UN) Ver 11.0');
 const banks=group.getObjectByName('three-shielded-port-banks');
 assert.equal(banks.children.length,3);
 for(const b of banks.children){assert.equal(b.children.filter(o=>o.name.startsWith('rj45-')).length,8);assert.equal(b.children[0].geometry.parameters.shapes.holes.length,8);}
 for(let n=1;n<=24;n++){
  const jack=group.getObjectByName('rj45-'+n);
  assert.equal(Math.sign(jack.position.y),n%2?1:-1);
  assert.ok(jack.getObjectByName('recess-back').position.z<-.006);
 }
 const right=group.getObjectByName('right-perforated-panel'),rear=group.getObjectByName('rear-perforated-panel');
 assert.ok(right.geometry.parameters.shapes.holes.length>80);
 assert.ok(rear.geometry.parameters.shapes.holes.length>200);
 assert.ok(group.getObjectByName('rear-recessed-inlet'));
 dispose();
});
