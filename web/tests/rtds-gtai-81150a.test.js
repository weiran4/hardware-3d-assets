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

test('81150A front reconstructs the asymmetric 13+3 switch layout and double bank',()=>{
 const unit=create81150AExterior(), keypad=unit.getObjectByName('right-keypad');
 const clusters=['trigger-mode-well','waveform-type-well','advanced-mode-well','utility-column-well'].map(n=>keypad.getObjectByName(n));
 assert.ok(clusters.every(Boolean),'missing physical key wells, not a single uniform grid');
 const caps=well=>well.children.filter(o=>o.name==='function-key-cap');
 assert.deepEqual(clusters.map(c=>caps(c).length),[4,6,3,3]);
 for(const c of clusters)assert.ok(c.children.some(o=>o.name==='function-key-recess'));
 assert.ok(clusters[3].position.x-clusters[2].position.x > 26*.16/439);
 assert.ok(unit.getObjectByName('rotary-and-cursor-recess'));
 assert.ok(unit.getObjectByName('connector-strip-recess'));
 const jacks=Array.from({length:9},(_,i)=>unit.getObjectByName('visual-bnc-'+(i+1)));
 assert.deepEqual(jacks.map(j=>j.userData.visualBank),['external',1,1,1,1,2,2,2,2]);
 assert.ok(jacks.every(j=>j.userData.selectable===false));
});

test('photo-backed molded fascia is continuous and the lower lip is segmented',()=>{
 const unit=create81150AExterior(), rim=unit.getObjectByName('front-molded-perimeter');
 assert.equal(rim?.geometry.parameters.shapes.holes.length,1);
 assert.equal(unit.children.filter(n=>n.name==='front-lower-rib').length,20);
 assert.ok(unit.getObjectByName('front-lower-recess'));
 assert.equal(unit.children.filter(n=>n.name==='bumper-top').length,1,'only the rear retains separate strips');
 const jacks=Array.from({length:9},(_,i)=>unit.getObjectByName('visual-bnc-'+(i+1)));
 assert.ok(!jacks[0].getObjectByName('colored-panel-collar'));
 for(const p of jacks.slice(1))assert.ok(p.getObjectByName('colored-panel-collar'));
 assert.deepEqual(jacks.map(p=>p.userData.visualChannel),[null,2,2,2,2,1,1,1,1]);
});
