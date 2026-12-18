import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Raycaster,Vector3} from 'three';
import {createAps1000Exterior,APS_1000_PHOTO_URL} from '../src/rtds-aurora-aps1000.js';

test('APS 1000 front has the manufacturer photo landmarks and no connection endpoints',()=>{
 const {group,dispose}=createAps1000Exterior();
 try{
  const part=name=>{const o=group.getObjectByName(name);assert.ok(o,name);return o;};
  assert.equal(group.name,'aps1000-front-exterior');
  const bbox=new Box3().setFromObject(group),[w,h,d]=bbox.getSize(new Vector3()).toArray();
  assert.ok(Math.abs(w-.483)<.005&&Math.abs(h-.178)<.008&&Math.abs(d-.650)<.008,[w,h,d]);
  assert.ok(bbox.max.z<.029 && bbox.min.z<-.60);
  assert.equal(part('left-air-vent-louvers').children.length,5);
  assert.equal(part('front-pull-handles').children.length,2);
  assert.equal(part('photographed-left-recessed-grips').children.length,2);
  assert.equal(part('paired-lower-round-details').children.length,2);
  for(const name of ['circular-usb-bezel','green-square-button','black-rotary-selector','amber-rocker-switch'])assert.ok(part(name));
  assert.ok(part('touchscreen-bezel').position.x>0);
  assert.ok(part('left-air-vent-louvers').position.x<0);
  assert.match(APS_1000_PHOTO_URL,/SPS-TD-APS-Overview-ver03-a25cf\.pdf#page=1$/);
  group.traverse(o=>assert.ok(!o.userData.sid&&!o.userData.anchor&&!o.userData.endpoint));
 }finally{dispose();dispose();}
});

test('APS 1000 left grips are actual openings in the shell, with returns behind the exterior plane',()=>{
 const {group,dispose}=createAps1000Exterior();
 try{
  group.updateMatrixWorld(true);
  const cast=(y,z)=>new Raycaster(new Vector3(-.50,y,z),new Vector3(1,0,0)).intersectObject(group,true)[0];
  for(const z of [-.151,-.481]){
   const through=cast(.008,z);
   assert.equal(through.object.name,'grip-pocket-back');
   assert.ok(through.point.x>-.232,'outer surface cannot mask grip opening');
   const beside=cast(.008,z+.033);
   assert.equal(beside.object.name,'perforated-left-shell');
   assert.ok(Math.abs(beside.point.x+.2403)<.001);
  }
 }finally{dispose();}
});

test('APS 1000 tall upper grille and screen retain photo-backed spacing above distinct lower controls',()=>{
 const {group,dispose}=createAps1000Exterior();
 try{
  const bounds=name=>new Box3().setFromObject(group.getObjectByName(name));
  const vent=bounds('vent-recess'),bezel=bounds('touchscreen-bezel'),glass=bounds('touchscreen-glass');
  assert.ok(bounds('control-fascia').max.y-vent.max.y>.014,'front graphics need an unobstructed metal header above grille');
  const ventTop=vent.max.y,screenTop=bezel.max.y,gap=bezel.min.x-vent.max.x;
  assert.ok(ventTop>.058 && Math.abs(ventTop-screenTop)<.005,'grille and screen start together near the top');
  assert.ok(gap>.017 && gap<.032,'visible metal separates the front openings');
  assert.ok(glass.getSize(new Vector3()).y/bezel.getSize(new Vector3()).y>.88,'slim bezel surrounds full-height touchscreen');
  const cx=name=>bounds(name).getCenter(new Vector3()).x;
  assert.ok(Math.abs(cx('circular-usb-bezel')-.045)<.006);
  assert.ok(Math.abs(cx('black-rotary-selector')-.127)<.005);
  assert.ok(Math.abs(cx('amber-rocker-switch')-.178)<.005);
 }finally{dispose();}
});
