import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import * as scene from '../src/rtds-gtao-scope-scene.js';

test('GTAO scope uses recognizable DS1054Z geometry and a single coaxial measurement jack',()=>{
 assert.equal(typeof scene.createDS1054Z,'function','a physical DS1054Z model is required');
 const {group,signal,shield,screen}=scene.createDS1054Z();
 const size=new Box3().setFromObject(group).getSize(new Vector3());
 assert.ok(Math.abs(size.x/size.y-313.1/160.8)<.12);
 assert.ok(Math.abs(size.z/size.x-122.4/313.1)<.05);
 assert.ok(screen.right-screen.left>.105);
 assert.ok(group.getObjectByName('USB-A'));
 assert.ok(group.getObjectByName('power'));
 assert.ok(group.getObjectByName('foot-L')&&group.getObjectByName('foot-R'));
 const ports=group.children.filter(o=>/^CH[1-4]$/.test(o.name));
 assert.deepEqual(ports.map(o=>o.name),['CH1','CH2','CH3','CH4']);
 assert.equal(group.getObjectByName('TRIG'),undefined);
 assert.ok(ports.every(o=>o.getObjectByName('bayonet-shell')?.geometry.type==='LatheGeometry'));
 assert.ok(signal.distanceTo(shield)<.007);
 assert.equal(group.children.filter(o=>o.name.startsWith('knob-')).length,6);
});

test('DS1054Z rear is a photographed exterior separate from the four front channel anchors',()=>{
 const {group,signal,shield,owned}=scene.createDS1054Z();
 const rear=group.getObjectByName('ds1054z-photographed-rear');
 assert.ok(rear);
 for(const name of ['folded-carry-handle','raised-housing-rib','aux-coax','recessed-lan','recessed-iec'])assert.ok(rear.getObjectByName(name),name);
 assert.ok(rear.getObjectByName('aux-coax').position.x < 0);
 assert.ok(rear.getObjectByName('recessed-lan').position.x > 0);
 assert.ok(rear.getObjectByName('recessed-iec').position.y < 0);
 assert.ok(rear.rotation.y > 3);
 assert.ok(signal.z>0&&shield.z>0);
 owned.forEach(object=>object.dispose());
});

test('Photographed DS1054Z face has asymmetric framing and four separated channel wells',()=>{
 const {group,screen,signal,shield,owned}=scene.createDS1054Z();
 const get=name=>group.getObjectByName(name);
 const mm=x=>x/.00078;
 for(const name of ['menu-softkey-left','softkey-scroll-up-left','softkey-scroll-down-left',
  'button-clear','button-auto','button-run-stop','button-single','button-help','button-print',
  'vertical-panel','horizontal-panel','trigger-panel','right-probe-comp-recess'])assert.ok(get(name),name);
 for(const [i,x] of [19,53,87,121].entries()){
  const port=get('CH'+(i+1)),well=get('ch'+(i+1)+'-pocket');
  assert.ok(Math.abs(mm(port.position.x)-x)<.8);
  const bounds=new Box3().setFromObject(well).getSize(new Vector3());
  assert.ok(mm(bounds.x)>26&&mm(bounds.y)>22);
 }
 assert.ok(Math.abs(signal.x-get('CH1').position.x)<.0001);
 assert.ok(Math.abs(shield.x-signal.x)<.0041);
 assert.ok(mm(screen.right)>22&&mm(screen.left)<-126);
 assert.ok(new Box3().setFromObject(get('button-help')).min.y>new Box3().setFromObject(get('button-print')).max.y);
 owned.forEach(object=>object.dispose());
});

test('DS1054Z photo-matched lower molding retains a real power-bay opening and fixed coax anchors',()=>{
 const {group,signal,shield,owned}=scene.createDS1054Z();
 const mm=.00078;
 const frame=group.getObjectByName('chamfered-front-fascia');
 const shell=group.getObjectByName('continuous-lower-molding');
 assert.ok(shell,'lower controls share a formed molding');
 const geometry=shell.geometry.parameters.shapes;
 assert.equal(geometry.holes.length,1,'power well is cut through the raised trim');
 for(const ch of [1,2,3,4]){
  const curves=group.getObjectByName('ch'+ch+'-pocket').geometry.parameters.shapes.curves;
  assert.ok(curves.filter(c=>c.type==='QuadraticBezierCurve').length>=4,'the connector seat has four rounded transitions');
 }
 assert.ok(frame.geometry.parameters.shapes.curves.some(c=>c.type==='QuadraticBezierCurve'),'outer corners follow the molded curves');
 const b=new Box3().setFromObject(shell);
 assert.ok(b.min.x < -143*mm && b.max.x > 143*mm && b.max.y < -25*mm);
 assert.deepEqual(signal.toArray(),[19*mm,-54*mm,13.8*mm]);
 assert.deepEqual(shield.toArray(),[14*mm,-54*mm,13.3*mm]);
 owned.forEach(object=>object.dispose());
});
