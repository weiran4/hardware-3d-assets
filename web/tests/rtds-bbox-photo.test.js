import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Raycaster,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

test('P36 B-Box rear has two open recessed fan wells and keeps its SFP group datum',async()=>{
 const bytes=await readFile(new URL('../public/models/photo-bench/imperix-bbox-rcp.glb',import.meta.url));
 const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'');
 scene.updateMatrixWorld(true);
 const ray=new Raycaster(), meshes=[];
 let anchor;
 scene.traverse(node=>{if(node.isMesh)meshes.push(node);if(node.userData.sid==='bbox.sfp-group')anchor=node;});
 assert.ok(anchor);
 const pos=anchor.getWorldPosition(new Vector3());
 assert.ok(pos.distanceTo(new Vector3((.5-.831)*.4806,.026,-.133))<.000001);
 function depth(x,y){
  ray.set(new Vector3(x,y,-.16),new Vector3(0,0,1));
  const hits=ray.intersectObjects(meshes,false);
  assert.ok(hits.length>0);
  return hits[0].point.z;
 }
 for(const u of [.256,.329]){
  const x=(.5-u)*.4806;
  assert.ok(depth(x+.0104,.021)>-.125,'opening exposes real depth inside the rear panel');
  assert.ok(depth(x+.015,.021)<-.127,'adjacent sheet is intact');
 }
 assert.ok(depth(.021,.0375)<depth(.021,.033)-.0005,'perimeter projects above the rear connector sheet');
});

test('all three B-Box rear SFP cage mouths are open with side walls and an inset dark interior',async()=>{
 const bytes=await readFile(new URL('../public/models/photo-bench/imperix-bbox-rcp.glb',import.meta.url));
 const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'');
 scene.updateMatrixWorld(true);
 const ray=new Raycaster(),meshes=[];
 scene.traverse(node=>{if(node.isMesh)meshes.push(node);});
 function hit(x,y){
  ray.set(new Vector3(x,y,-.17),new Vector3(0,0,1));
  const first=ray.intersectObjects(meshes,false)[0];
  assert.ok(first);
  return first.point.z;
 }
 for(const u of [.797,.831,.864]){
  const x=(.5-u)*.4806;
  assert.ok(hit(x,.026)>-.124,'the center ray enters the enclosure instead of hitting a flat black face');
  assert.ok(hit(x+.00665,.026)<-.131,'the side of the cage stands proud of the white panel');
  assert.ok(hit(x,.0305)<-.131,'the top cage flange frames the opening');
 }
});

test('B-Box rack ears belong to the front flange, not to the recessed rear sheet',async()=>{
 const bytes=await readFile(new URL('../public/models/photo-bench/imperix-bbox-rcp.glb',import.meta.url));
 const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'');
 scene.updateMatrixWorld(true);
 const ray=new Raycaster(),meshes=[];
 scene.traverse(node=>{if(node.isMesh)meshes.push(node);});
 function surface(x,y,geometry=meshes){
  ray.set(new Vector3(x,y,-.16),new Vector3(0,0,1));
  return ray.intersectObjects(geometry,false)[0]?.point.z;
 }
 for(const sign of [-1,1]){
  assert.ok(surface(sign*.208,.021)<-.125,'rear connector sheet reaches the body sides');
  assert.ok(surface(sign*.221,.021)>.124,'beyond the body, only the distant front flange is visible');
  for(const y of [.006,.0357])assert.equal(surface(sign*.232,y,meshes.filter(m=>m.material.name==='face')),undefined,'front rack hole remains cut through the metal sheet');
 }
});
