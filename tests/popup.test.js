const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'../extension/popup.js'),'utf8');
function mock(fail){const status={textContent:''},link={hidden:true},calls=[];const context={document:{getElementById:id=>id==='status'?status:link},window:{close:()=>calls.push('closed')},chrome:{tabs:{query:async()=>[{id:42}],sendMessage:async(id,msg)=>{calls.push([id,msg.type]);if(fail)throw Error('no receiver');return {ok:true};}}}};return {status,link,calls,context};}
test('toolbar opens panel in the active tab without creating a new tab',async()=>{const m=mock(false);await vm.runInNewContext(source,m.context);assert.deepEqual(m.calls,[[42,'chatmark:open'],'closed']);assert.equal(m.link.hidden,true);});
test('toolbar explains refresh when no content script responds',async()=>{const m=mock(true);await vm.runInNewContext(source,m.context);assert.match(m.status.textContent,/refresh this tab/);assert.equal(m.link.hidden,false);assert.deepEqual(m.calls,[[42,'chatmark:open']]);});
