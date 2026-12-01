"""Regression tests for bidirectional navigation through a changing DOM."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    options = {'headless': True, 'args': ['--no-sandbox']}
    if os.environ.get('CHROMIUM_PATH'):
        options['executable_path'] = os.environ['CHROMIUM_PATH']
    browser = p.chromium.launch(**options)
    page = browser.new_page(viewport={'width': 1100, 'height': 800})
    page.set_content('''<style>body{margin:0}main{height:600px;overflow:auto;overflow-anchor:none}article{position:absolute;left:0;right:0;height:240px;box-sizing:border-box;padding:16px}p{margin:0;line-height:24px}</style><main><div id="space" style="position:relative;height:7200px"></div></main>''')
    page.add_script_tag(path=str(ROOT/'extension/anchors.js'))
    result = page.evaluate('''async () => {
      const A=ChatMarkAnchors, sc=document.querySelector('main'), space=document.querySelector('#space');
      let shift=0;
      function mount(){
        const start=Math.max(0,Math.floor((sc.scrollTop-shift)/240)-2), end=Math.min(30,start+8);
        space.style.height=(7200+shift)+'px';
        space.replaceChildren(...Array.from({length:end-start},(_,n)=>{
          const i=start+n, a=document.createElement('article');
          a.dataset.messageId='m-'+i; a.dataset.testid='conversation-turn-'+i; a.style.top=(i*240+shift)+'px';
          a.innerHTML='<p>Message '+i+' unique first paragraph</p><p>Repeated paragraph</p><p>Message '+i+' unique last paragraph</p>';return a;
        }));
      }
      sc.addEventListener('scroll',mount);
      const delay=ms=>new Promise(r=>setTimeout(r,ms));
      async function at(top){sc.scrollTop=top;mount();await delay(40);}
      await at(240);const early=A.capture(document);
      await at(4800);const late=A.capture(document);
      const original=JSON.stringify([early,late]), results=[];
      await at(0);
      for(const anchor of [late,early,late,early]){
        const dirs=[];
        const r=await A.navigate(document,anchor,{progress:d=>dirs.push(d),wait:ms=>delay(Math.min(ms,40))});
        results.push({status:r.status,id:r.target?.element.closest('article')?.dataset.messageId,expected:anchor.messageId,top:sc.scrollTop,dirs});
      }
      // Shift all message coordinates after starting a jump.
      await at(240);let shifted=false;
      const r=await A.navigate(document,early,{wait:async()=>{if(!shifted){shift=360;mount();shifted=true;}await delay(40);}});
      return {results,unchanged:original===JSON.stringify([early,late]),shifted:{status:r.status,top:sc.scrollTop,id:r.target?.element.closest('article')?.dataset.messageId,expected:early.messageId}};
    }''')
    assert result['unchanged'], result
    assert all(r['status']=='found' and r['id']==r['expected'] for r in result['results']), result
    assert 1 in result['results'][0]['dirs'] and -1 in result['results'][1]['dirs'], result
    assert result['shifted']['status']=='found' and result['shifted']['id']==result['shifted']['expected'] and abs(result['shifted']['top']-600)<=2, result
    print('PASS: four alternating jumps through virtualized messages, downward search from top, upward search, unchanged saved anchors, layout shift correction.')
    browser.close()
