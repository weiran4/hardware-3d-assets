import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {buildSel2730m,sel2730m} from '../src/rtds-gtnet-x2-sel2730m.js';
test('SEL-2730M geometry reflects the photographed rear configuration, not PRP wire anchors',()=>{
 const g=buildSel2730m(x=>x,()=>null);
 assert.equal(g.name,'SEL-2730M rack specimen');
 const box=new Box3().setFromObject(g),size=box.getSize(new Vector3());
 assert.ok(Math.abs(size.x-.4825)<.0005);
 assert.ok(Math.abs(size.y-.0437)<.0005);
 assert.equal(g.getObjectByName('front-eth-f').userData.portRole,'front-management-appearance');
 const rear=g.getObjectByName('rear-panel');
 for(let n=1;n<=24;n++){
   const p=rear.getObjectByName('rear-port-'+n);
   assert.ok(p,String(n));
   assert.equal(p.userData.portRole,n<=4?'sfp-cage':n<=16?'rj45':'paired-optical-face');
   assert.ok(p.children.length>=4,'three-dimensional port details '+n);
 }
 assert.ok(rear.getObjectByName('power-A'));
 assert.ok(rear.getObjectByName('power-C'));
 assert.equal(g.getObjectByName('S_A.p1'),undefined);
 assert.equal(sel2730m.rear.endsWith('2730M_Back.png'),true);
});
