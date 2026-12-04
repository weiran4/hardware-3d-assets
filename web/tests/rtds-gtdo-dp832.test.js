import test from 'node:test';
import assert from 'node:assert/strict';
import {createDp832Exterior} from '../src/rtds-gtdo-dp832.js';
test('DP832 detached rear matches the photographed vent and option-panel silhouette',()=>{
 const a=createDp832Exterior();
 const rear=a.group.getObjectByName('dp832-photographed-rear');
 assert.ok(rear);
 assert.equal(rear.getObjectByName('dp832-fan-guard').geometry.parameters.shapes.holes.length,24);
 for(const name of ['rear-lan','rear-usb-device','rear-usb-host','rear-option-io','rear-db9','rear-recessed-iec'])assert.ok(rear.getObjectByName(name),name);
 assert.equal(a.group.children.filter(n=>n.name==='dp832-rear-square-foot').length,4);
 assert.equal(a.group.getObjectByName('seven-binding-posts').children.length,7);
 a.dispose();
});
