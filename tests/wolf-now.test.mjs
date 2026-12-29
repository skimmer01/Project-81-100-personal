import test from 'node:test';
import assert from 'node:assert/strict';
import {organize,reasonFor,mirror,splitThoughts} from '../alpha/wolf-now.js';
test('turn mixed notes into actions, decisions and parking without inventing tasks',()=>{
 const x=organize('I need to email a client today. I want to buy a motorcycle. I feel overwhelmed. I should walk the dog.',{priorities:['business'],pace:'10'});
 assert.equal(x.items.length,4);assert.equal(x.best.title,'Email a client today');assert.equal(x.items[1].kind,'decide');assert.equal(x.items[2].kind,'park');assert.equal(x.items[3].kind,'act');assert.match(reasonFor(x.best),/chosen priorities/);
});
test('respect exclusions, low-energy size, and negations',()=>{
 const x=organize('Email a client; clean the garage; I already finished the report; I don’t want to book a trip',{excludedAreas:['business'],pace:'25'},'den');
 assert.equal(x.best.title,'Clean the garage');assert.equal(x.minutes,5);assert.equal(x.items[2].kind,'park');assert.equal(x.items[3].kind,'park');
});
test('ambiguous thoughts do not create an action',()=>{const x=organize('I feel lost. Motorcycles, watches, cooking.');assert.equal(x.best,null);assert.equal(x.items.length,2);assert.equal(organize('chest pain; call a client').safety,true);});
test('split conjunctions without breaking lists of interests',()=>{assert.deepEqual(splitThoughts('I need to call Alex and email a client; watches, hiking, music'),['I need to call Alex','email a client','watches, hiking, music']);});
test('mirror reports actual completion not arbitrary wellness score',()=>{const m=mirror([{date:'2027-01-01',done:true,category:'body'},{date:'2027-01-01',done:false,category:'money'},{date:'2026-01-01',done:true,category:'business'}],[{text:'later'},{archived:true}],[],'2027-01-01');assert.equal(m.done,1);assert.equal(m.planned,2);assert.equal(m.parked,1);assert.equal(m.top,'body');});
