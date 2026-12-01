const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../extension/anchors.js');
test('normalizes whitespace',()=>assert.equal(A.normalize(' a\n  b\t c '),'a b c'));
test('isolates conversation and shared routes',()=>{assert.equal(A.conversationKey('/c/abc-123'),'c:abc-123');assert.equal(A.conversationKey('/g/g-test/c/abc-123'),'c:abc-123');assert.equal(A.conversationKey('/share/abc-123'),'share:abc-123');assert.equal(A.conversationKey('/'),null);});
test('clamps scroll coordinates',()=>{assert.equal(A.clamp(-5,0,100),0);assert.equal(A.clamp(105,0,100),100);assert.equal(A.clamp(50,0,100),50);});
const items=[{id:'a',text:'First paragraph',index:0},{id:'b',text:'Same text',index:1},{id:'c',text:'Same text',index:2}];
test('stable message ID takes precedence over changed text',()=>assert.equal(A.findCandidate(items,'a','old text',2),items[0]));
test('unique quote resolves a replaced message ID',()=>assert.equal(A.findCandidate(items,'missing','First',5),items[0]));
test('duplicate quotes use the saved index only when it matches',()=>{assert.equal(A.findCandidate(items,null,'Same',2),items[2]);assert.equal(A.findCandidate(items,null,'Same',0),null);});
test('missing message never silently resolves by index alone',()=>assert.equal(A.findCandidate(items,'missing','not present',1),null));

test('recovery searches older batches until the original target appears',async()=>{let batch=0;const target={quality:'exact'};const r=await A.recover({lookup:()=>batch===3?target:{quality:'approximate'},step:async()=>{batch++;return true;}});assert.deepEqual(r,{status:'found',target});assert.equal(batch,3);});
test('recovery stops at a bounded number of batches',async()=>{let n=0;const r=await A.recover({lookup:()=>null,step:async()=>{n++;return true;},maxSteps:3});assert.equal(r.status,'not-found');assert.equal(n,3);});
test('recovery cancels when conversation changes',async()=>{let active=true;const r=await A.recover({lookup:()=>null,step:async()=>{active=false;return true;},active:()=>active});assert.equal(r.status,'cancelled');});
test('recovery never treats an approximate scroll position as success',async()=>{const r=await A.recover({lookup:()=>({quality:'approximate'}),step:async()=>false});assert.equal(r.status,'not-found');});
