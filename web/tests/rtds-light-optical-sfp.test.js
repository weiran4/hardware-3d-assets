import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {createOpticalSfpExterior,opticalSfpPhoto} from '../src/rtds-light-optical-sfp.js';

test('FTLF8519P3BNL has two recessed LC wells and the short SFP case',()=>{
 const {group,dispose}=createOpticalSfpExterior();
 const size=new Box3().setFromObject(group).getSize(new Vector3());
 assert.ok(size.x>.055&&size.x<.058);
 assert.ok(size.z>.013&&size.z<.0145);
 const face=group.getObjectByName('dual-lc-recessed-face');
 const wells=group.getObjectsByProperty('name','lc-ceramic-sleeve');
 assert.equal(face.geometry.parameters.shapes.holes.length,2);
 assert.equal(wells.length,2);
 assert.ok(wells.every(well=>well.position.x>face.position.x+2));
 assert.ok(wells[0].position.z*wells[1].position.z<0);
 assert.ok(group.getObjectByName('unmapped-optic-contacts').children.length>4);
 assert.equal(opticalSfpPhoto.model,'FTLF8519P3BNL');
 assert.equal(opticalSfpPhoto.isApprovedForLight,false);
 dispose();
});
