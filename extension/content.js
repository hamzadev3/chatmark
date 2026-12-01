(() => {
  'use strict';
  if (document.getElementById('chatmark-root')) return;
  const A = globalThis.ChatMarkAnchors;
  const NS = 'chatmark:v1:';
  const colors = ['#38bfa4','#75a9ff','#f2bf67','#c59bff','#f184a5'];
  const paths = {
    mark:'<path d="M6 4h12v17l-6-4-6 4z"/>', plus:'<path d="M12 5v14M5 12h14"/>', pin:'<path d="M9 3h6l-1 7 4 4H6l4-4-1-7ZM12 14v7"/>', back:'<path d="m9 14-5-5 5-5M4 9h10a6 6 0 0 1 0 12"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>', more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>', chevron:'<path d="m9 18 6-6-6-6"/>', search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>', edit:'<path d="m4 16 12-12 4 4L8 20H4z"/>', trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6m4-6v6"/>', grip:'<path d="M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01"/>', check:'<path d="m5 12 4 4L19 6"/>'
  };
  const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
  const host = document.createElement('div'); host.id = 'chatmark-root';
  host.style.cssText = 'all:initial;position:fixed;inset:0;pointer-events:none;z-index:2147483646';
  const shadow = host.attachShadow({mode:'open'}); document.documentElement.append(host);
  const style = document.createElement('style');
  style.textContent = `
  :host{font:13px/1.45 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color-scheme:light dark}*{box-sizing:border-box}button,input{font:inherit}button{cursor:pointer}button:focus-visible,input:focus-visible{outline:2px solid #38bfa4;outline-offset:2px}button:disabled{opacity:.4;cursor:default}svg{width:17px;height:17px;flex:none} [hidden]{display:none!important}
  .shell{font:13px/1.45 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;--bg:#fff;--panel:#f6f7f8;--ink:#20272b;--muted:#697579;--line:#dfe5e6;--accent:#137f70;--on:#fff;--hover:#e9f4f1;color:var(--ink)}.shell.dark{--bg:#202525;--panel:#292f30;--ink:#f0f5f4;--muted:#a0aeac;--line:#3b4646;--accent:#6ed9c1;--on:#142d28;--hover:#334641}
  .dock{position:absolute;right:23px;top:30%;pointer-events:auto;display:flex;align-items:flex-end;flex-direction:column;gap:8px;width:280px;max-width:calc(100vw - 30px)}.panel{width:100%;background:var(--bg);border:1px solid var(--line);border-radius:17px;box-shadow:0 12px 40px #0002,0 2px 7px #0001;overflow:hidden;max-height:min(580px,calc(100vh - 48px));display:flex;flex-direction:column}.head{display:flex;align-items:center;padding:12px 12px 10px;gap:9px;border-bottom:1px solid var(--line)}.brand{width:33px;height:33px;border-radius:10px;display:grid;place-items:center;background:#143e38;color:#83e8d1;flex:none}.brand svg{width:19px;height:19px}.brandtext{flex:1;min-width:0}.name{font-size:15px;font-weight:750;letter-spacing:-.4px}.sub{font-size:10px;color:var(--muted);letter-spacing:.25px}.plain{display:grid;place-items:center;background:none;color:var(--muted);border:0;border-radius:7px;width:29px;height:29px;padding:5px}.plain:hover{background:var(--panel);color:var(--ink)}.drag{cursor:grab;touch-action:none}.drag:active{cursor:grabbing}.body{padding:12px;overflow:auto;min-height:0}.btn{display:flex;align-items:center;justify-content:center;gap:7px;width:100%;padding:10px 8px;border:1px solid var(--line);border-radius:9px;background:var(--panel);color:var(--ink);font-weight:650}.btn:hover:not(:disabled){background:var(--hover)}.primary{background:var(--accent);color:var(--on);border-color:transparent}.primary:hover:not(:disabled){filter:brightness(1.08);background:var(--accent)}.quick{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:7px 0 14px}.quick .btn{font-size:11px;padding:8px 4px}.quick svg{width:14px;height:14px}.return{margin:-8px 0 12px}.section{display:flex;align-items:center;justify-content:space-between;font-size:10px;letter-spacing:1.2px;font-weight:750;color:var(--muted);margin:0 0 8px}.count{letter-spacing:0;border-radius:20px;background:var(--panel);padding:2px 7px}.search{display:flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:8px;padding:6px 8px;margin-bottom:7px;color:var(--muted)}.search input{width:100%;background:none;border:0;outline:0;color:var(--ink);min-width:0}.search svg{width:14px;height:14px}.item{display:flex;align-items:center;gap:4px;padding:3px 0;border-radius:8px}.item:hover{background:var(--panel)}.jump{display:flex;align-items:center;gap:8px;text-align:left;flex:1;min-width:0;border:0;background:none;color:var(--ink);padding:7px 5px;border-radius:8px}.dot{width:9px;height:9px;border-radius:50%;flex:none;background:var(--dot)}.itemtext{min-width:0;flex:1}.itemtitle{font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}.snippet{font-size:11px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}.item .plain{width:24px;height:27px}.item .plain svg{width:14px;height:14px}.empty{padding:18px 7px;text-align:center;color:var(--muted);font-size:12px;border:1px dashed var(--line);border-radius:9px}.foot{border-top:1px solid var(--line);padding:8px 12px;color:var(--muted);font-size:10px;display:flex;justify-content:space-between;gap:5px}.launcher{width:47px;height:47px;display:grid;place-items:center;position:relative;border:1px solid #ffffff35;border-radius:15px;background:#143e38;color:#83e8d1;box-shadow:0 5px 18px #0003;pointer-events:auto}.launcher svg{width:23px;height:23px}.bubble{position:absolute;top:-5px;right:-5px;min-width:19px;height:19px;padding:0 4px;border:2px solid var(--bg);border-radius:20px;background:#6ed9c1;color:#143e38;font-size:10px;font-weight:800;display:grid;place-items:center}.toast{position:absolute;right:24px;bottom:24px;max-width:290px;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:10px 13px;box-shadow:0 4px 20px #0002;color:var(--ink);pointer-events:none}.editor{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:10px;margin-bottom:10px}.editor label{display:block;font-size:11px;color:var(--muted);margin-bottom:5px}.editor input{width:100%;border:1px solid var(--line);border-radius:7px;padding:7px;background:var(--bg);color:var(--ink)}.swatches{display:flex;gap:8px;margin:9px 0}.swatch{width:23px;height:23px;border:2px solid transparent;background:var(--dot);border-radius:50%}.swatch[aria-pressed=true]{outline:2px solid var(--ink);outline-offset:2px}.actions{display:flex;gap:6px}.actions .btn{font-size:12px;padding:7px}.rail{position:absolute;right:5px;top:12%;height:76%;width:12px;pointer-events:none}.rail button{position:absolute;right:0;width:10px;height:10px;margin-top:-5px;border-radius:50%;border:1px solid var(--bg);background:var(--dot);pointer-events:auto;padding:0;box-shadow:0 0 0 1px #0002}.rail button:focus-visible,.rail button:hover{transform:scale(1.4)}.hint{font-size:11px;color:var(--muted);margin:5px 0 9px}.spot{outline:2px solid #38bfa4!important;outline-offset:4px;border-radius:5px}@media(max-width:650px){.dock{right:12px;width:260px}.rail{right:2px}}`;
  shadow.append(style);
  const shell = document.createElement('div'); shell.className='shell';
  shell.innerHTML = `<div class="rail" aria-label="Bookmark navigation markers"></div><div class="dock"><section class="panel" aria-label="ChatMark bookmarks" hidden><header class="head"><span class="brand">${icon('mark')}</span><div class="brandtext"><div class="name">ChatMark</div><div class="sub">YOUR CONVERSATION COMPASS</div></div><button class="plain drag" title="Drag to move panel" aria-label="Drag to move panel">${icon('grip')}</button><button class="plain collapse" title="Collapse" aria-label="Collapse">${icon('close')}</button></header><div class="body"><button class="btn primary add">${icon('plus')} Bookmark this spot</button><div class="quick"><button class="btn save">${icon('pin')} Quick save</button><button class="btn restore">${icon('back')} Go to saved</button></div><button class="btn return" hidden>${icon('back')} Back to previous spot</button><div class="hint" hidden></div><div class="recovery" hidden role="status"><div class="hint recovery-text">Looking for older messages…</div><button class="btn stop-search">Cancel search</button></div><form class="editor" hidden><label for="bm-name">Bookmark name</label><input id="bm-name" maxlength="80" required autocomplete="off"><div class="swatches" aria-label="Bookmark color"></div><div class="actions"><button type="button" class="btn cancel">Cancel</button><button type="submit" class="btn primary">Save</button></div></form><div class="section">BOOKMARKS <span class="count">0</span></div><label class="search">${icon('search')}<input aria-label="Search bookmarks" placeholder="Find a bookmark…"></label><div class="items"></div></div><footer class="foot"><span>Stored on this device</span><span>v1.0</span></footer></section><button class="launcher" aria-label="Open ChatMark" aria-expanded="false" title="ChatMark">${icon('mark')}<span class="bubble" hidden></span></button></div><div class="toast" role="status" aria-live="polite" hidden></div>`;
  shadow.append(shell);
  const $ = q => shadow.querySelector(q);
  let key = null, routeGeneration=0, data = {marks:[],quick:null}, previous=null, ready=false, editor=null, selected=null, toastTimer, query='', open=false;
  let lastPath='', position=null, saveQueue=Promise.resolve(), railSignature='', highlightCleanup=null, jumpGeneration=0, searching=false;
  const fresh=()=>({marks:[],quick:null});
  const storageKey=k=>NS+k;
  function toast(message){ const t=$('.toast');t.textContent=message;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,3500); }
  function persist(){ const k=key, snapshot=structuredClone(data); if(!k)return; saveQueue=saveQueue.catch(()=>{}).then(()=>chrome.storage.local.set({[storageKey(k)]:snapshot})); saveQueue.catch(()=>toast('Could not save. Check extension storage.')); }
  function theme(){const dark=document.documentElement.classList.contains('dark') || document.documentElement.dataset.theme==='dark' || (!document.documentElement.classList.contains('light') && !document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);shell.classList.toggle('dark',dark);}
  function setOpen(value){open=value;$('.panel').hidden=!value;$('.launcher').setAttribute('aria-expanded',String(value));$('.launcher').setAttribute('aria-label',value?'Close ChatMark':'Open ChatMark');if(value) fit();}
  function fit(){const dock=$('.dock'); const h=dock.offsetHeight;const top=position===null?innerHeight*.30:position;dock.style.top=`${Math.max(8,Math.min(top,innerHeight-h-8))}px`;}
  function cancel(){editor=null;selected=null;$('.editor').hidden=true;}
  function render(){
    $('.count').textContent=data.marks.length; $('.bubble').textContent=data.marks.length;$('.bubble').hidden=!data.marks.length;
    $('.add').disabled=!ready||searching;$('.save').disabled=!ready||searching;$('.restore').disabled=!ready||searching||!data.quick;$('.return').hidden=!previous;$('.return').disabled=searching;$('.hint').hidden=ready;$('.hint').textContent='Open a saved conversation to start bookmarking.';
    const list=$('.items');list.replaceChildren(); const rail=$('.rail');rail.replaceChildren();
    const visible=data.marks.filter(m=>`${m.name} ${m.anchor.selectedText} ${m.anchor.blockQuote}`.toLowerCase().includes(query.toLowerCase()));
    if(!visible.length){const el=document.createElement('div');el.className='empty';el.textContent=query?'No matching bookmarks.':'Save a spot worth coming back to.';list.append(el);}
    for(const m of visible){
      const row=document.createElement('div');row.className='item';row.style.setProperty('--dot',m.color);
      const jump=document.createElement('button');jump.className='jump';jump.title=`Jump to ${m.name}`;jump.innerHTML='<span class="dot"></span><span class="itemtext"><span class="itemtitle"></span><span class="snippet"></span></span>';jump.querySelector('.itemtitle').textContent=m.name;jump.querySelector('.snippet').textContent=m.anchor.selectedText||m.anchor.blockQuote||m.anchor.quote;jump.addEventListener('click',()=>go(m.anchor));row.append(jump);
      for(const [name,label,fn] of [['edit','Edit',()=>edit(m)],['trash','Delete',()=>{if(confirm(`Delete bookmark “${m.name}”?`)){data.marks=data.marks.filter(x=>x.id!==m.id);persist();render();}}]]){const b=document.createElement('button');b.className='plain';b.innerHTML=icon(name);b.title=b.ariaLabel=`${label} ${m.name}`;b.addEventListener('click',fn);row.append(b);}list.append(row);
    }
    const occupied=[];
    for(const m of data.marks){const target=A.resolve(document,m.anchor,{strictId:true});const ratio=target?target.top/Math.max(1,target.scroller.scrollHeight-target.scroller.clientHeight):m.anchor.ratio;let pct=A.clamp(ratio*100,1,99);while(occupied.some(p=>Math.abs(p-pct)<2)&&pct<98)pct+=2;occupied.push(pct);const b=document.createElement('button');b.style.top=`${Math.min(99,pct)}%`;b.style.setProperty('--dot',m.color);b.title=b.ariaLabel=`Jump to ${m.name}`;b.hidden=!target?.element;b.addEventListener('click',()=>go(m.anchor));rail.append(b);}
    if(open)fit();
  }
  async function route(){const p=location.pathname;if(p===lastPath)return;lastPath=p;const generation=++routeGeneration;++jumpGeneration;searching=false;$('.recovery').hidden=true;key=A.conversationKey(p);ready=false;data=fresh();previous=null;selected=null;query='';$('.search input').value='';cancel();render();if(!key)return;try{await saveQueue.catch(()=>{});const result=await chrome.storage.local.get(storageKey(key));if(generation!==routeGeneration)return;const stored=result[storageKey(key)];if(stored&&Array.isArray(stored.marks))data=stored;ready=true;render();}catch{if(generation===routeGeneration)toast('ChatMark could not load saved bookmarks.');}}
  function capture(useSelection=false){if(!ready||location.pathname!==lastPath)return null;return A.capture(document,useSelection?selected:null);}
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  function scrollInstant(sc,top){sc.scrollTo({top,behavior:'instant'});}
  function scrollTarget(target){target.scroller.scrollTo({top:target.top,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
  async function go(anchor,back=false){
    if(!ready||location.pathname!==lastPath)return;
    const generation=++jumpGeneration, path=lastPath;
    const active=()=>generation===jumpGeneration&&location.pathname===path&&ready;
    const now=capture();
    searching=true;$('.recovery').hidden=false;$('.recovery-text').textContent='Looking for your bookmarked message…';render();
    let result;
    try{
      // Prefer the original message ID throughout recovery; matching an identical
      // paragraph in a partially loaded conversation can otherwise jump to the wrong turn.
      result=await A.recover({active,lookup:()=>A.resolve(document,anchor,{strictId:true}),step:async i=>{
        $('.recovery-text').textContent=`Loading older messages… (${i+1}/12)`;
        const before=A.messages(document), first=before[0];
        if(first){const sc=A.scrollerFor(first,document);scrollInstant(sc,0);}
        // Wait for the visible message window to change, allowing slow loading.
        for(let tick=0;tick<8;tick++){
          await sleep(250);if(!active())return false;
          const found=A.resolve(document,anchor,{strictId:true});if(found&&found.quality!=='approximate')return true;
          const after=A.messages(document);
          if(after.length!==before.length||after[0]!==first)return true;
        }
        return !first&&i<2;
      }});
      if(!active())return;
      if(result.status!=='found'){
        if(now){const original=A.resolve(document,now,{strictId:true});if(original?.element)scrollInstant(original.scroller,original.top);}
        toast('Bookmark not found yet. Scroll to load more history, then retry.');return;
      }
      const target=result.target;if(now)previous=now;scrollTarget(target);
      if(highlightCleanup)highlightCleanup();
      if(target.element){const el=target.element;const old=el.style.outline,oldOffset=el.style.outlineOffset;el.style.outline='2px solid #38bfa4';el.style.outlineOffset='4px';const timer=setTimeout(()=>highlightCleanup?.(),1700);highlightCleanup=()=>{clearTimeout(timer);el.style.outline=old;el.style.outlineOffset=oldOffset;highlightCleanup=null;};}
      toast(target.quality==='message'?'Returned to the original message.':back?'Returned to previous spot.':'Returned to saved spot.');
    }catch{if(active())toast('Could not search the conversation. Please retry.');}
    finally{if(active()){searching=false;$('.recovery').hidden=true;render();}}
  }
  function stopSearch(){if(!searching)return;++jumpGeneration;searching=false;$('.recovery').hidden=true;render();toast('Bookmark search cancelled.');}
  $('.stop-search').onclick=stopSearch;
  function edit(mark=null){if(searching)return;const anchor=mark?.anchor||capture(true);if(!anchor){toast('No message found at this position.');return;} editor={id:mark?.id||crypto.randomUUID(),anchor,color:mark?.color||colors[data.marks.length%colors.length],existing:!!mark};$('.editor').hidden=false;$('#bm-name').value=mark?.name||(anchor.selectedText||anchor.blockQuote||anchor.quote||'Saved spot').slice(0,65);drawSwatches();$('#bm-name').focus();$('#bm-name').select();fit();}
  function drawSwatches(){const wrap=$('.swatches');wrap.replaceChildren();colors.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.className='swatch';b.style.setProperty('--dot',c);b.ariaLabel=['Teal','Blue','Gold','Purple','Pink'][i];b.setAttribute('aria-pressed',String(editor.color===c));b.addEventListener('click',()=>{editor.color=c;drawSwatches();});wrap.append(b);});}
  $('.launcher').onclick=()=>setOpen(!open);$('.collapse').onclick=()=>setOpen(false);$('.add').onclick=()=>edit();$('.cancel').onclick=cancel;
  $('.save').onclick=()=>{const a=capture();if(!a){toast('No message found at this position.');return;}data.quick=a;persist();render();toast('Reading position saved.');};$('.restore').onclick=()=>{if(data.quick)go(data.quick);};$('.return').onclick=()=>{if(previous)go(previous,true);};
  $('.editor').onsubmit=e=>{e.preventDefault();if(!editor||!ready)return;const name=$('#bm-name').value.trim();if(!name)return;const mark={id:editor.id,name,color:editor.color,anchor:editor.anchor};if(editor.existing)data.marks=data.marks.map(m=>m.id===mark.id?mark:m);else data.marks.push(mark);persist();cancel();render();toast('Bookmark saved.');};
  $('.search input').oninput=e=>{query=e.target.value;render();};
  document.addEventListener('selectionchange',()=>{const s=document.getSelection();if(s&&!s.isCollapsed&&s.anchorNode&&!host.contains(s.anchorNode)&&A.messages(document).some(m=>m.contains(s.anchorNode)&&m.contains(s.focusNode))){const text=s.toString();selected={anchorNode:s.anchorNode,focusNode:s.focusNode,toString:()=>text};}else if(s?.anchorNode && !host.contains(s.anchorNode) && !shadow.activeElement)selected=null;});
  // Keep selected chat text when clicking a control inside the shadow root.
  $('.add').addEventListener('pointerdown',e=>e.preventDefault());$('.launcher').addEventListener('pointerdown',e=>e.preventDefault());
  $('.drag').addEventListener('pointerdown',e=>{const b=e.currentTarget;b.setPointerCapture(e.pointerId);const start=e.clientY, top=$('.dock').getBoundingClientRect().top;const move=ev=>{position=top+ev.clientY-start;fit();};const end=()=>{b.removeEventListener('pointermove',move);b.removeEventListener('pointerup',end);b.removeEventListener('pointercancel',end);};b.addEventListener('pointermove',move);b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);});
  shadow.addEventListener('keydown',e=>{if(e.key==='Escape'){if(searching)stopSearch();else if(editor)cancel();else setOpen(false);}});
  window.addEventListener('resize',fit);matchMedia('(prefers-color-scheme: dark)').addEventListener('change',theme);
  new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['class','data-theme']});
  // SPA navigation does not reload content scripts. Refresh rail positions as messages grow.
  setInterval(()=>{if(location.pathname!==lastPath)route();else if(ready&&data.marks.length&&!editor){const first=A.messages(document)[0];if(first){const sc=A.scrollerFor(first,document);const sig=`${sc.scrollHeight}:${sc.clientHeight}:${innerWidth}:${key}`;if(sig!==railSignature){railSignature=sig;renderRailOnly();}}}},900);
  function renderRailOnly(){const buttons=[...$('.rail').children];const occupied=[];data.marks.forEach((m,i)=>{const t=A.resolve(document,m.anchor,{strictId:true});if(!buttons[i])return;buttons[i].hidden=!t?.element;if(!t?.element)return;let p=A.clamp(t.top/Math.max(1,t.scroller.scrollHeight-t.scroller.clientHeight)*100,1,99);while(occupied.some(x=>Math.abs(x-p)<2)&&p<98)p+=2;occupied.push(p);buttons[i].style.top=`${Math.min(99,p)}%`;});}
  chrome.runtime.onMessage.addListener((message, sender, reply)=>{if(message?.type==='chatmark:open'){setOpen(true);reply({ok:true});}});
  theme();fit();route();
})();
