import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {createCopperSfpExterior,copperSfpPhoto} from '../src/rtds-light-copper-sfp.js';
test('FCLF8522P2BTL has a stepped approximately 70 mm shell and recessed copper jack',()=>{
 const {group,dispose}=createCopperSfpExterior(),size=new Box3().setFromObject(group).getSize(new Vector3());
 assert.ok(size.x>.070&&size.x<.074);
 assert.ok(size.y>.012&&size.y<.015);
 const socket=group.getObjectByName('stepped-rj45-opening'),floor=group.getObjectByName('recessed-jack-floor');
 assert.equal(socket.geometry.parameters.shapes.holes.length,1);
 assert.ok(floor.position.x>socket.position.x+.005);
 assert.ok(group.getObjectByName('gold-fingers-unmapped').children.length>4);
 assert.equal(group.getObjectByName('yellow-bail-release').children.length,2);
 assert.equal(copperSfpPhoto.model,'FCLF8522P2BTL');
 assert.equal(copperSfpPhoto.isApprovedForLight,false);
 dispose();
});
