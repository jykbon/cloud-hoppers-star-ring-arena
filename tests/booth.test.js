'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const PairStart=require('../src/booth');
const quiet=[false,false];

test('Starting alone never moves the pair clock',()=>{
 const gate=new PairStart();
 for (let t=0;t<40000;t+=20) assert(!gate.update(t,[t===0,false]));
 assert.deepEqual(gate.joined,quiet);
});
test('The two seats can check in in either order',()=>{
 for(const i of [0,1]){
   const gate=new PairStart();
   gate.update(0,[i===0,i===1]);
   assert(!gate.update(3100,[i===1,i===0]));
   assert(!gate.update(3849,quiet));
   assert(gate.update(3850,quiet));
 }
});
test('A shared start accepts simultaneous presses and clears on handoff',()=>{
 const gate=new PairStart();
 assert(!gate.update(10,[true,true]));
 assert(gate.update(760,quiet));
 gate.clear();
 assert(!gate.update(800,quiet));
 assert.deepEqual(gate.joined,quiet);
});
test('A fresh arrival cannot inherit an unattended seat after 15 seconds',()=>{
 const gate=new PairStart();
 gate.update(10,[true,false]);
 assert(!gate.update(15010,[false,true]));
 assert.deepEqual(gate.joined,[false,true]);
 assert(!gate.update(16000,quiet));
});
test('Interrupted check-in requires two fresh jump presses',()=>{
 const gate=new PairStart();
 gate.update(10,[true,true]);gate.clear();
 assert(!gate.update(1000,[false,true]));assert(!gate.update(2000,quiet));
 assert.deepEqual(gate.joined,[false,true]);
});
