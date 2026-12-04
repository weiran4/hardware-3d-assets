import test from 'node:test';import assert from 'node:assert/strict';import * as THREE from 'three';
const {create81150AExterior}=await import('../src/rtds-gtai-81150a.js').catch(()=>({}));
test('81150A exterior has nine visual BNCs and no physical teaching anchors',()=>{assert.equal(typeof create81150AExterior,'function','photo-backed exterior missing');const g=create81150AExterior();const ports=[];g.traverse(n=>{if(n.userData.visualBnc)ports.push(n);assert.notEqual(n.userData.kind,'anchor');});assert.equal(ports.length,9);assert.ok(ports.every(p=>p.userData.selectable===false));});
test('81150A enclosure uses source aspect and recognizable controls/rear',()=>{assert.equal(typeof create81150AExterior,'function','photo-backed exterior missing');const g=create81150AExterior();for(const name of ['screen-unlit','numeric-keypad','cursor-pad','main-knob','right-keypad','rear-perforations'])assert.ok(g.getObjectByName(name),name);assert.deepEqual(g.userData.referenceEnvelopeMm,[439,108,456]);assert.equal(g.userData.electricalCompatibility,'not-modeled');const b=new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3());assert.ok(b.x/b.y>3.7&&b.x/b.y<4.3);});

test('rear photograph IEC is viewer-right, not front-coordinate-right',()=>{const g=create81150AExterior();g.updateMatrixWorld(true);assert.ok(g.getObjectByName('rear-ac-surround').getWorldPosition(new THREE.Vector3()).x<0);assert.ok(g.getObjectByName('rear-small-connector').getWorldPosition(new THREE.Vector3()).x>0);});

test('dual-channel rear grille apertures and connector row follow the photograph',()=>{
 const root=create81150AExterior();root.updateMatrixWorld(true);
 const rear=root.getObjectByName('rear-photo-oriented');
 const plate=rear.getObjectByName('rear-perforations');
 assert.ok(plate.geometry.parameters.shapes.holes.length>95);
 assert.equal(rear.children.filter(n=>n.name==='rear-bnc-outer-shell').length,4);
 const px=name=>rear.getObjectByName(name).getWorldPosition(new THREE.Vector3()).x;
 assert.ok(px('rear-small-connector')>px('rear-rj45-cavity'));
 assert.ok(px('rear-rj45-cavity')>px('rear-gpib-cavity'));
 assert.ok(px('rear-gpib-cavity')>px('rear-ac-surround'));
 assert.ok(rear.children.every(n=>!n.userData.idealTeachingNode));
});
