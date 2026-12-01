/* DOM-independent helpers are exported for Node tests; browser helpers use the supplied document. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ChatMarkAnchors = api;
})(globalThis, function () {
  'use strict';
  const normalize = text => String(text || '').replace(/\s+/g, ' ').trim();
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const conversationKey = path => {
    const match = String(path).match(/\/(?:c|share)\/([\w-]+)(?:\/|$)/);
    return match ? `${String(path).includes('/share/') ? 'share' : 'c'}:${match[1]}` : null;
  };
  const selector = '[data-message-id], [data-message-author-role], [data-testid^="conversation-turn-"], [data-turn-id], article[data-turn]';
  const blockSelector = 'p, h1, h2, h3, h4, h5, h6, pre, li, blockquote, table';
  function messages(doc) {
    // Prefer actual message elements, independent of the page's main wrapper.
    const visible = el => el.getBoundingClientRect().height > 0 && textOf(el) && !el.closest('aside, nav, form, [contenteditable="true"], [role="dialog"], #chatmark-root');
    const actual = [...doc.querySelectorAll('[data-message-id], [data-message-author-role]')].filter(visible);
    const turns = [...doc.querySelectorAll(selector)].filter(visible);
    const found = actual.length ? actual : turns;
    if (found.length) return found.filter(el => !found.some(parent => parent !== el && parent.contains(el)));
    // When the host changes its message markup, anchor to readable blocks in
    // the conversation region rather than silently failing or guessing by pixel.
    const region = doc.querySelector('main, [role="main"]');
    if (!region) return [];
    const candidates = [...region.querySelectorAll(`${blockSelector}, .markdown, .whitespace-pre-wrap`)].filter(visible);
    return candidates.filter(el => !candidates.some(other => other !== el && (el.matches('pre,table,blockquote,li') ? false : el.contains(other))) && !el.parentElement?.closest('pre,table,blockquote,li'));
  }
  const stableId = id => typeof id === 'string' && !!id && !id.startsWith('conversation-turn-');
  const messageId = el => el?.getAttribute('data-message-id') || el?.querySelector('[data-message-id]')?.getAttribute('data-message-id') || el?.getAttribute('data-turn-id') || (el?.getAttribute('data-testid')?.startsWith('conversation-turn-') ? el.getAttribute('data-testid') : null);
  const textOf = el => normalize(el?.innerText ?? el?.textContent);
  function scrollerFor(el, doc) {
    for (let node = el; node && node !== doc.body; node = node.parentElement) {
      if (/(auto|scroll|overlay)/.test(doc.defaultView.getComputedStyle(node).overflowY) && node.scrollHeight > node.clientHeight + 2) return node;
    }
    return doc.scrollingElement || doc.documentElement;
  }
  function viewport(scroller, doc) {
    if (scroller === doc.scrollingElement || scroller === doc.documentElement || scroller === doc.body) return {top: 0, bottom: doc.defaultView.innerHeight, height: doc.defaultView.innerHeight};
    const r = scroller.getBoundingClientRect();
    return {top: Math.max(0, r.top + scroller.clientTop), bottom: Math.min(doc.defaultView.innerHeight, r.bottom), height: Math.min(doc.defaultView.innerHeight, r.bottom) - Math.max(0, r.top + scroller.clientTop)};
  }
  function blocks(el) {
    const all = [...el.querySelectorAll(blockSelector)].filter(b => textOf(b) && !b.parentElement?.closest('pre, table'));
    return all.filter(b => !all.some(other => other !== b && b.contains(other) && !b.matches('pre,table')));
  }
  // A compact content fingerprint distinguishes equal prefixes without storing whole messages.
  function fingerprint(text) {
    const t=normalize(text); if(!t) return '';
    let a=2166136261,b=5381;
    for(let i=0;i<t.length;i++){a=Math.imul(a^t.charCodeAt(i),16777619);b=Math.imul(b,33)^t.charCodeAt(i);}
    return `${t.length}:${a>>>0}:${b>>>0}`;
  }
  function context(items, i, getter=textOf) {
    return {before:i>0?fingerprint(getter(items[i-1])):'', after:i+1<items.length?fingerprint(getter(items[i+1])):''};
  }
  function textNodes(el) {
    const w=el.ownerDocument.createTreeWalker(el,4), out=[];
    while(w.nextNode()) if(w.currentNode.data.trim()) out.push(w.currentNode);
    return out;
  }
  function charRect(node, offset) {
    if(!node || !node.length) return null;
    const r=node.ownerDocument.createRange(), i=clamp(offset,0,node.length-1);
    r.setStart(node,i);r.setEnd(node,i+1);
    return [...r.getClientRects()].find(x=>x.height>0&&x.width>0)||null;
  }
  function capturePoint(el,y,selection) {
    const doc=el.ownerDocument, rect=el.getBoundingClientRect();
    let node,offset;
    if(selection?.anchorNode?.nodeType===3 && el.contains(selection.anchorNode)) {node=selection.anchorNode;offset=selection.anchorOffset;}
    else {
      const range=doc.caretRangeFromPoint?.(Math.max(1,Math.min(rect.left+12,doc.defaultView.innerWidth-1)),y);
      node=range?.startContainer;offset=range?.startOffset;
    }
    if(node?.nodeType!==3 || !el.contains(node) || !Number.isInteger(offset))return null;
    const r=charRect(node,offset);if(!r||(!selection&&Math.abs(r.top-y)>24))return null;
    const nodes=textNodes(el),i=nodes.indexOf(node),hash=fingerprint(node.data);
    if(i<0||nodes.filter(n=>fingerprint(n.data)===hash).length!==1)return null;
    return {hash,offset,top:r.top};
  }
  function resolvePoint(el, point) {
    if(!point)return null;
    const nodes=textNodes(el).filter(n=>fingerprint(n.data)===point.hash);
    return nodes.length===1?charRect(nodes[0],point.offset):null;
  }
  function pickVerified(items, {id,quote,hash,neighbors,allowId=true,requireId=false}) {
    if(allowId&&stableId(id)) {
      const exact=items.filter(x=>x.id===id);
      if(exact.length===1)return exact[0];
      if(requireId||exact.length>1)return null;
    }
    if(!quote&&!hash)return null;
    const matching=items.filter(x=>hash?fingerprint(x.text)===hash:x.text.startsWith(quote));
    if(matching.length===1){
      const x=matching[0];
      // When only a window of the conversation is mounted, uniqueness in that
      // window is not proof of identity. Require contextual evidence when saved.
      if(neighbors&&(neighbors.before||neighbors.after)&&!stableId(id)&&allowId){
        if(!(neighbors.before&&x.neighbors?.before===neighbors.before)&&!(neighbors.after&&x.neighbors?.after===neighbors.after))return null;
      }
      return x;
    }
    if(matching.length>1&&neighbors){
      const scored=matching.map(x=>({x,score:Number(!!neighbors.before&&x.neighbors?.before===neighbors.before)+Number(!!neighbors.after&&x.neighbors?.after===neighbors.after)}));
      const best=Math.max(...scored.map(x=>x.score));
      if(best>0&&scored.filter(x=>x.score===best).length===1)return scored.find(x=>x.score===best).x;
    }
    return null;
  }
  function candidatesFor(els, withId=false){return els.map((el,index)=>({el,index,id:withId?messageId(el):null,text:textOf(el),neighbors:context(els,index)}));}
  function turnNumber(el){const t=el?.closest('[data-testid^="conversation-turn-"]')?.getAttribute('data-testid');const m=t?.match(/^conversation-turn-(\d+)$/);return m?Number(m[1]):null;}

  function nearest(list, y) {
    return list.reduce((best, el) => {
      const r = el.getBoundingClientRect();
      if (!r.height) return best;
      const d = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0;
      return !best || d < best.d ? {el, d} : best;
    }, null)?.el;
  }
  function capture(doc, selection = null) {
    const all = messages(doc);
    if (!all.length) return null;
    const s = scrollerFor(all[0], doc), vp = viewport(s, doc);
    const y = vp.top + Math.min(120, vp.height * .25);
    const selectedNode = selection?.anchorNode?.nodeType === 1 ? selection.anchorNode : selection?.anchorNode?.parentElement;
    const selected = selection && normalize(selection.toString()) && all.find(m => m.contains(selectedNode) && m.contains(selection.focusNode));
    const el = selected || nearest(all.filter(m=>{const r=m.getBoundingClientRect();return r.bottom>vp.top&&r.top<vp.bottom;}), y);
    if (!el) return null;
    const r = el.getBoundingClientRect(), parts = blocks(el);
    const block = selected ? parts.find(b => b.contains(selectedNode)) : nearest(parts.filter(b=>{const r=b.getBoundingClientRect();return r.bottom>vp.top&&r.top<vp.bottom;}), y);
    const br = block?.getBoundingClientRect();
    const point=capturePoint(block||el,y,selected?selection:null);
    const base=br||r;
    const targetY=point?point.top:base.top+(selected?0:clamp(y-base.top,0,base.height));
    return {version:2,messageId:messageId(el),turnHint:turnNumber(el),messageIndex:all.indexOf(el),quote:textOf(el).slice(0,180),
      messageHash:fingerprint(textOf(el)),messageNeighbors:context(all,all.indexOf(el)),
      blockIndex:block?parts.indexOf(block):-1,blockQuote:textOf(block).slice(0,180),blockHash:fingerprint(textOf(block)),blockNeighbors:block?context(parts,parts.indexOf(block)):null,
      selectedText:selected?normalize(selection.toString()).slice(0,180):'',
      textPoint:point?{hash:point.hash,offset:point.offset}:null,
      blockOffset:br?(selected?0:clamp(y-br.top,0,br.height)):0,
      messageOffset:selected?0:clamp(y-r.top,0,r.height),
      viewOffset:selected?Math.min(120,vp.height*.25):targetY-vp.top,
      scrollTop:s.scrollTop,ratio:clamp(s.scrollTop/Math.max(1,s.scrollHeight-s.clientHeight),0,1)};
  }

  function findCandidate(items,id,quote,index){return pickVerified(items,{id,quote});}
  function resolve(doc,anchor,{strictId=false}={}) {
    const all=messages(doc); if(!all.length)return null;
    const match=pickVerified(candidatesFor(all,true),{id:anchor.messageId,quote:anchor.quote,hash:anchor.messageHash,neighbors:anchor.messageNeighbors,requireId:strictId});
    if(!match)return null;
    const s=scrollerFor(match.el,doc),vp=viewport(s,doc);
    const parts=candidatesFor(blocks(match.el));
    const part=pickVerified(parts,{quote:anchor.blockQuote,hash:anchor.blockHash,neighbors:anchor.blockNeighbors,allowId:false});
    // A missing or ambiguous paragraph is not a successful jump. Never substitute a different paragraph by index.
    if(anchor.blockQuote&&!part)return null;
    const target=part?.el||match.el,rect=target.getBoundingClientRect();
    const point=resolvePoint(target,anchor.textPoint);
    // If the DOM split changed, the verified paragraph is still the target;
    // the pixel offset is only a within-paragraph positioning hint.
    const offset=clamp((part?anchor.blockOffset:anchor.messageOffset)||0,0,Math.max(0,rect.height-1));
    const y=point?point.top:rect.top+offset;
    return {scroller:s,top:clamp(s.scrollTop+y-vp.top-clamp(anchor.viewOffset??120,0,Math.max(0,vp.height-1)),0,Math.max(0,s.scrollHeight-s.clientHeight)),element:target,quality:'exact',pointVisible:y>=vp.top-2&&y<=vp.bottom+2};
  }
  function searchDirection(doc,anchor,sc){
    const nums=messages(doc).map(turnNumber).filter(n=>n!==null), hint=anchor.turnHint??(anchor.messageId?.startsWith('conversation-turn-')?Number(anchor.messageId.slice('conversation-turn-'.length)):null);
    if(nums.length&&Number.isFinite(hint)){if(hint<Math.min(...nums))return -1;if(hint>Math.max(...nums))return 1;}
    const max=Math.max(0,sc.scrollHeight-sc.clientHeight);
    if(sc.scrollTop<=2)return 1;
    if(sc.scrollTop>=max-2)return -1;
    return (anchor.ratio??.5)>sc.scrollTop/Math.max(1,max)?1:-1;
  }
  function scanSignature(doc,sc){const all=messages(doc);return `${sc.scrollHeight}:${all.length}:${messageId(all[0])}:${fingerprint(textOf(all[0]))}:${messageId(all.at(-1))}:${fingerprint(textOf(all.at(-1)))}`;}
  // Search overlapping viewports in both directions, including lazy-loaded windows.
  async function scan({lookup,step,active=()=>true,firstDirection=-1,maxSteps=160,expired=()=>false}){
    let direction=firstDirection, reversed=false;
    for(let i=0;i<=maxSteps;i++){
      if(!active())return {status:'cancelled'};
      const target=lookup();if(target&&target.quality==='exact')return {status:'found',target};
      if(i===maxSteps||expired())break;
      const progress=await step(direction,i);
      if(!active())return {status:'cancelled'};
      const after=lookup();if(after&&after.quality==='exact')return {status:'found',target:after};
      if(!progress){if(reversed)break;direction=-direction;reversed=true;}
    }
    return {status:'not-found'};
  }
  // Re-resolve after each layout change. Never reuse a stale DOM node or coordinate.
  async function settle({lookup,move,wait,active=()=>true,maxAttempts=12}){
    let consecutive=0;
    for(let i=0;i<maxAttempts;i++){
      if(!active())return null;
      const target=lookup();
      if(!target||target.quality!=='exact'){consecutive=0;await wait();continue;}
      if(Math.abs(target.scroller.scrollTop-target.top)>2||!target.pointVisible){
        consecutive=0;move(target);
      }else if(++consecutive>=3)return target;
      await wait();
    }
    return null;
  }
  // Shared DOM navigation driver, exercised by the synthetic browser tests.
  async function navigate(doc,anchor,{active=()=>true,progress=()=>{},wait=ms=>new Promise(r=>setTimeout(r,ms)),maxSteps=160,maxMs=45000}={}){
    const lookup=()=>resolve(doc,anchor,{strictId:true});
    const getScroller=()=>{const first=messages(doc)[0];return first?scrollerFor(first,doc):null;};
    const move=(sc,top)=>sc.scrollTo({top,behavior:'instant'});
    const deadline=Date.now()+maxMs;
    const sc=getScroller();
    const result=await scan({active,lookup,maxSteps,expired:()=>Date.now()>=deadline,firstDirection:sc?searchDirection(doc,anchor,sc):-1,step:async(direction,i)=>{
      progress(direction,i);
      const current=getScroller();
      if(!current){await wait(250);return i<4;}
      const start=current.scrollTop,max=Math.max(0,current.scrollHeight-current.clientHeight);
      const destination=clamp(start+direction*Math.max(40,current.clientHeight*.72),0,max);
      const signature=scanSignature(doc,current);
      move(current,destination);
      // At an edge, give asynchronous history loading time to populate a new window.
      const atEdge=direction<0?destination<=2:destination>=max-2;
      const ticks=atEdge?12:2;
      for(let t=0;t<ticks;t++){
        await wait(atEdge?250:90);
        if(!active())return false;
        if(lookup())return true;
        const next=getScroller();
        if(next&&scanSignature(doc,next)!==signature)return true;
        if(Date.now()>=deadline)return false;
      }
      return Math.abs(current.scrollTop-start)>2;
    }});
    if(result.status!=='found')return result;
    progress(0,0);
    const target=await settle({lookup,move:t=>move(t.scroller,t.top),wait:()=>wait(140),active});
    return !active()?{status:'cancelled'}:target?{status:'found',target}:{status:'unstable'};
  }
  // Bounded search. Recheck after every load rather than trusting a saved scroll ratio.
  async function recover({lookup, step, active=()=>true, maxSteps=12}) {
    for (let i=0;i<=maxSteps;i++) {
      if (!active()) return {status:'cancelled'};
      const target=lookup();
      if (target && target.quality!=='approximate') return {status:'found',target};
      if (i===maxSteps) break;
      const changed=await step(i);
      if (!active()) return {status:'cancelled'};
      if (!changed) {
        const final=lookup();
        if(final && final.quality!=='approximate') return {status:'found',target:final};
        break;
      }
    }
    return {status:'not-found'};
  }
  return {normalize, clamp, conversationKey, messages, scrollerFor, capture, resolve, findCandidate, recover, fingerprint, pickVerified, scan, searchDirection, scanSignature, settle, navigate};
});
