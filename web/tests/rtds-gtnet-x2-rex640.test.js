import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Raycaster,Vector3} from 'three';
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


test('photo-matched REX640 light terminal blocks have four banks of recessed open wells',()=>{
 const root=buildRex640Exterior();root.updateMatrixWorld(true);
 for(const letter of ['E','F'])for(const row of [1,2]){
  const carrier=root.getObjectByName('pale-block-'+letter+'-'+row);
  assert.ok(carrier?.geometry?.parameters?.shapes?.holes,'molded face has individual holes');
  const holes=carrier.geometry.parameters.shapes.holes;
  assert.equal(holes.length,10);
  const front=new Box3().setFromObject(carrier).max.z;
  for(const hole of holes){
   const pts=hole.getPoints(), mid=new Box3().setFromPoints(pts.map(p=>new Vector3(p.x,p.y,0))).getCenter(new Vector3());
   const aim=carrier.localToWorld(mid);aim.z=front+.02;
   const ray=new Raycaster(aim,new Vector3(0,0,-1));
   const hit=ray.intersectObject(root,true)[0];
   assert.equal(hit?.object.name,'pale terminal well');
   assert.ok(front-hit.point.z>.002);
  }
 }
});

test('LHMI matches ABB figure 02 with recessed glass, two upper plots and one lower plot',()=>{
 const root=buildRex640Exterior();root.updateMatrixWorld(true);
 const display=root.getObjectByName('separate-lhmi'), face=display.getObjectByName('LHMI face');
 const plots=display.children.filter(x=>x.name==='phasor plot');
 assert.equal(face.geometry.parameters.shapes?.holes?.length,2,'separate physical openings for screen and home button');
 assert.equal(plots.length,3);
 assert.equal(plots.filter(x=>x.position.y>0).length,2);
 assert.equal(plots.filter(x=>x.position.y<0).length,1);
 assert.ok(Math.abs(plots.find(x=>x.position.y<0).position.x)<.001);
 const glass=display.getObjectByName('static phasor view');
 const front=face.position.z+face.geometry.parameters.options.depth;
 assert.ok(front-glass.position.z>.001);
 assert.ok(display.getObjectByName('LHMI upper mounting clip'));
 assert.ok(display.getObjectByName('LHMI lower mounting clip'));
});
