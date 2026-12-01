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
    return [...el.querySelectorAll('p, h1, h2, h3, h4, h5, h6, pre, li, blockquote, table')].filter(b => textOf(b) && !b.parentElement?.closest('pre, table'));
  }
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
    const el = selected || nearest(all, y);
    if (!el) return null;
    const r = el.getBoundingClientRect(), parts = blocks(el);
    const block = selected ? parts.find(b => b.contains(selectedNode)) : nearest(parts, y);
    const br = block?.getBoundingClientRect();
    return {messageId: messageId(el), messageIndex: all.indexOf(el), quote: textOf(el).slice(0, 180),
      blockIndex: block ? parts.indexOf(block) : -1, blockQuote: textOf(block).slice(0, 180),
      selectedText: selected ? normalize(selection.toString()).slice(0, 180) : '',
      blockOffset: br ? (selected ? 0 : clamp(y - br.top, 0, br.height)) : 0,
      messageOffset: selected ? 0 : clamp(y - r.top, 0, r.height),
      viewOffset: selected ? Math.min(120, vp.height * .25) : clamp((br ? br.top + clamp(y - br.top, 0, br.height) : r.top + clamp(y-r.top,0,r.height)) - vp.top, 0, vp.height),
      scrollTop: s.scrollTop, ratio: clamp(s.scrollTop / Math.max(1, s.scrollHeight - s.clientHeight), 0, 1)};
  }
  function findCandidate(items, id, quote, index) {
    if (id) { const match = items.find(item => item.id === id); if (match) return match; }
    if (quote) {
      const exact = items.filter(item => item.text.startsWith(quote));
      if (exact.length === 1) return exact[0];
      if (exact.length > 1 && exact.some(item => item.index === index)) return exact.find(item => item.index === index);
    }
    return null;
  }
  function resolve(doc, anchor, {strictId=false} = {}) {
    const all = messages(doc);
    if (!all.length) return null;
    const s = scrollerFor(all[0], doc), vp = viewport(s, doc);
    const candidates = all.map((el,index) => ({el,index,id:messageId(el),text:textOf(el)}));
    const match = findCandidate(candidates, anchor.messageId, strictId && anchor.messageId ? null : anchor.quote, anchor.messageIndex);
    if (!match) return {scroller:s, top:clamp(anchor.ratio * Math.max(0,s.scrollHeight-s.clientHeight),0,Math.max(0,s.scrollHeight-s.clientHeight)), element:null, quality:'approximate'};
    const parts = blocks(match.el).map((el,index) => ({el,index,text:textOf(el)}));
    const part = findCandidate(parts, null, anchor.blockQuote, anchor.blockIndex);
    const target = part?.el || match.el;
    const rect = target.getBoundingClientRect();
    const offset = clamp(part ? anchor.blockOffset : anchor.messageOffset, 0, rect.height);
    return {scroller:s, top:clamp(s.scrollTop + rect.top + offset - vp.top - anchor.viewOffset, 0, Math.max(0,s.scrollHeight-s.clientHeight)), element:target, quality:part || !anchor.blockQuote ? 'exact' : 'message'};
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
  return {normalize, clamp, conversationKey, messages, scrollerFor, capture, resolve, findCandidate, recover};
});
