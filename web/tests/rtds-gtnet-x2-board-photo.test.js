import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {buildX2BoardExterior,x2BoardPhoto} from '../src/rtds-gtnet-x2-board-photo.js';

test('GTNETx2 component-side specimen has two sections and real observed module arrangement only',()=>{
 const root=buildX2BoardExterior();const extent=new Box3().setFromObject(root).getSize(new Vector3());
 assert.match(x2BoardPhoto,/360065595773$/);
 assert.ok(extent.x/extent.y>1.22&&extent.x/extent.y<1.30);
 assert.equal(root.getObjectByName('backplane-fingers').count,46);
 for(const section of ['upper','lower'])assert.ok(root.getObjectByName(section+' processor lid'));
 const modules=root.children.filter(m=>m.name.startsWith('module sleeve '));
 assert.equal(modules.length,4);
 assert.deepEqual(modules.map(m=>m.userData.nose),['dark','metal','dark','metal']);
 assert.ok(modules.every((m,i)=>i===0||m.position.y<modules[i-1].position.y));
 root.traverse(o=>{assert.equal(o.userData.sid,undefined);assert.ok(!o.material?.map);});
});
