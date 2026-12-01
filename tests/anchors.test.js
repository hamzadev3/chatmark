const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../extension/anchors.js');
test('normalizes whitespace',()=>assert.equal(A.normalize(' a\n  b\t c '),'a b c'));
test('isolates conversation and shared routes',()=>{assert.equal(A.conversationKey('/c/abc-123'),'c:abc-123');assert.equal(A.conversationKey('/g/g-test/c/abc-123'),'c:abc-123');assert.equal(A.conversationKey('/share/abc-123'),'share:abc-123');assert.equal(A.conversationKey('/'),null);});
test('clamps scroll coordinates',()=>{assert.equal(A.clamp(-5,0,100),0);assert.equal(A.clamp(105,0,100),100);assert.equal(A.clamp(50,0,100),50);});
const items=[{id:'a',text:'First paragraph',index:0},{id:'b',text:'Same text',index:1},{id:'c',text:'Same text',index:2}];
test('stable message ID takes precedence over changed text',()=>assert.equal(A.findCandidate(items,'a','old text',2),items[0]));
test('unique quote resolves a replaced message ID',()=>assert.equal(A.findCandidate(items,'missing','First',5),items[0]));
test('duplicate quotes never use a mutable message index',()=>{assert.equal(A.findCandidate(items,null,'Same',2),null);assert.equal(A.findCandidate(items,null,'Same',0),null);});
test('missing message never silently resolves by index alone',()=>assert.equal(A.findCandidate(items,'missing','not present',1),null));

test('recovery searches older batches until the original target appears',async()=>{let batch=0;const target={quality:'exact'};const r=await A.recover({lookup:()=>batch===3?target:{quality:'approximate'},step:async()=>{batch++;return true;}});assert.deepEqual(r,{status:'found',target});assert.equal(batch,3);});
test('recovery stops at a bounded number of batches',async()=>{let n=0;const r=await A.recover({lookup:()=>null,step:async()=>{n++;return true;},maxSteps:3});assert.equal(r.status,'not-found');assert.equal(n,3);});
test('recovery cancels when conversation changes',async()=>{let active=true;const r=await A.recover({lookup:()=>null,step:async()=>{active=false;return true;},active:()=>active});assert.equal(r.status,'cancelled');});
test('recovery never treats an approximate scroll position as success',async()=>{const r=await A.recover({lookup:()=>({quality:'approximate'}),step:async()=>false});assert.equal(r.status,'not-found');});

test('full fingerprints distinguish identical prefixes',()=>{const a={id:null,text:'Same prefix A'},b={id:null,text:'Same prefix B'};assert.equal(A.pickVerified([a,b],{hash:A.fingerprint(b.text)}),b);});
test('strict stable IDs cannot be substituted by matching text',()=>assert.equal(A.pickVerified(items,{id:'deleted',quote:'First',requireId:true}),null));
test('context identifies repeated text without using positions',()=>{const a={text:'Same',neighbors:{before:'x',after:'y'}},b={text:'Same',neighbors:{before:'z',after:'w'}};assert.equal(A.pickVerified([a,b],{hash:A.fingerprint('Same'),neighbors:b.neighbors}),b);assert.equal(A.pickVerified([a],{hash:A.fingerprint('Same'),neighbors:b.neighbors}),null);});
test('scan reverses direction when its first direction is exhausted',async()=>{const directions=[];const target={quality:'exact'};const r=await A.scan({firstDirection:-1,lookup:()=>directions.includes(1)?target:null,step:async d=>{directions.push(d);return d===1;}});assert.deepEqual(directions,[-1,1]);assert.equal(r.target,target);});
test('scan stops when both directions are exhausted',async()=>{const directions=[];const r=await A.scan({lookup:()=>null,step:async d=>{directions.push(d);return false;}});assert.equal(r.status,'not-found');assert.deepEqual(directions,[-1,1]);});
test('scan honors cancellation',async()=>{let active=true;const r=await A.scan({active:()=>active,lookup:()=>null,step:async()=>{active=false;return true;}});assert.equal(r.status,'cancelled');});
test('settling corrects a shifted destination and verifies it repeatedly',async()=>{const scroller={scrollTop:0};let top=100,n=0;const t=await A.settle({lookup:()=>({quality:'exact',scroller,top,pointVisible:scroller.scrollTop===top}),move:t=>{scroller.scrollTop=t.top;},wait:async()=>{if(++n===2)top=220;}});assert.equal(t.top,220);assert.equal(scroller.scrollTop,220);assert.ok(n>=5);});
test('settling refuses a target which never becomes visible',async()=>{const t=await A.settle({lookup:()=>({quality:'exact',scroller:{scrollTop:0},top:0,pointVisible:false}),move:()=>{},wait:async()=>{},maxAttempts:3});assert.equal(t,null);});
