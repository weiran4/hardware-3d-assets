import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {buildRex640Exterior,rex640Evidence} from '../src/rtds-gtnet-x2-rex640.js';

test('REX640 seven-slot photo specimen separates relay and LHMI, with non-wirable geometry',()=>{
 const group=buildRex640Exterior(), names=[];
 group.traverse(o=>{names.push(o.name);assert.equal(o.userData.sid,undefined);assert.ok(!o.material?.map);});
 assert.match(rex640Evidence.photo, /library\.e\.abb\.com.*#page=43$/);
 assert.match(rex640Evidence.caseStudy, /32380537960727#page=9$/);
 assert.equal(names.filter(n=>/^rex640-slot-[A-G]$/.test(n)).length,7);
 assert.equal(names.filter(n=>/^dark-strip-[A-G]-[12]$/.test(n)).length,8);
 assert.equal(names.filter(n=>/^pale-block-[A-G]-[12]$/.test(n)).length,4);
 const chassis=new Box3().setFromObject(group.getObjectByName('standard-relay'));
 const hmi=new Box3().setFromObject(group.getObjectByName('separate-lhmi'));
 assert.ok(chassis.max.x<hmi.min.x);
 assert.ok(hmi.getSize(new Vector3()).y<chassis.getSize(new Vector3()).y);
});
