import assert from 'node:assert/strict';
import {test} from 'node:test';
import {buildFlukeHolster} from '../src/rtds-fluke-holster.js';

test('87V boot has a closed, continuously sided and tapered 52 mm envelope without invented rear detail',()=>{
 const {rings,faces}=buildFlukeHolster();
 assert.equal(rings[0].length,128);
 assert.equal(rings.at(-1)[0][2],-52);
 assert.equal(new Set(rings.flat().map(p=>p[2])).size,rings.length);
 for (const ring of rings){
  assert.ok(ring.every(p=>p.every(Number.isFinite)));
  assert.ok(ring.every(p=>p[0]>=0&&p[0]<=98&&p[1]>=0&&p[1]<=201));
 }
 function w(r){return Math.max(...r.map(p=>p[0]))-Math.min(...r.map(p=>p[0]));}
 assert.ok(w(rings.at(-1))<w(rings[0]));
 assert.equal(faces.length,(rings.length-1)*128);
 assert.ok(faces.every(f=>f.length===4&&new Set(f.map(p=>p[2])).size===2));
});
