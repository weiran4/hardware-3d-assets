import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Mesh,MeshStandardMaterial,Vector3} from 'three';
import {createLogic8Exterior} from '../src/rtds-gtfpi-logic8.js';

test('Logic 8 exterior has the exact sample silhouette and detached recesses',()=>{
 const materials=new Set(),textures=new Set();
 const mat=color=>{const m=new MeshStandardMaterial({color});materials.add(m);return m;};
 const mesh=(g,m,parent)=>{const n=new Mesh(g,m);parent.add(n);return n;};
 const model=createLogic8Exterior({mesh,mat,materials,textures});
 try{
  const size=new Box3().setFromObject(model).getSize(new Vector3());
  assert.ok(Math.abs(size.x-.053)<1e-6 && Math.abs(size.y-.053)<1e-6);
  assert.ok(Math.abs(size.z-.012)<.0004);
  const count=key=>model.children.filter(n=>n.name===key).length;
  assert.equal(count('recessed-2x4-probe-header'),2);
  assert.equal(count('recessed-usb-shell'),1);
  assert.equal(count('bottom-foot'),4);
  assert.equal(count('static-indicator'),1);
  model.traverse(n=>assert.ok(!n.userData.sid&&!n.userData.anchor));
 }finally{
  model.traverse(n=>n.geometry?.dispose());
  for(const r of [...materials,...textures])r.dispose();
 }
});
