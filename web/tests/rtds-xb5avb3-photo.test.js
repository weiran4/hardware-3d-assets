import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {buildXb5avb3,xb5avb3Evidence} from '../src/rtds-xb5avb3.js';

test('XB5AVB3 photographed outline, annular assembly and two terminal recesses',()=>{
 const {group,dispose}=buildXb5avb3();
 const size=new Box3().setFromObject(group).getSize(new Vector3());
 for(const [axis,mm] of [['x',30],['y',42],['z',54]])assert.ok(Math.abs(size[axis]*1000-mm)<2,axis+' '+size[axis]);
 for(const name of ['plain green lens','green locking collar','cutout retainer frame','screw well X1','screw well X2'])assert.ok(group.getObjectByName(name),name);
 assert.match(xb5avb3Evidence.front,/XB5AVB3_Main_2023/);
 assert.match(xb5avb3Evidence.rear,/XB5AVB3_top_recolored/);
 group.traverse(o=>{assert.equal(o.userData.sid,undefined);assert.ok(!o.material?.map);});
 dispose();
});
