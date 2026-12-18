import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseTeachingRoute} from '../src/rtds-lesson-context.js';
test('P24 opens a NovaCor 2.0 chassis view, not the analog lab',()=>{
 assert.deepEqual(parseTeachingRoute('#rtds-presentation-24'),{hardware:'novacor-2.0',lesson:'chassis'});
 assert.equal(parseTeachingRoute('#rtds-presentation-25').lesson,'networks');
 assert.equal(parseTeachingRoute('#rtds-chapter-2a').chapter,'2a');
});
