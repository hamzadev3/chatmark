"""Exercise real DOM layout without installing an extension or accessing ChatGPT."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    opts={'headless':True,'args':['--no-sandbox']}
    if os.environ.get('CHROMIUM_PATH'): opts['executable_path']=os.environ['CHROMIUM_PATH']
    browser=p.chromium.launch(**opts)
    page=browser.new_page(viewport={'width':1100,'height':800})
    variants=[('message-id','main','<article data-message-id="m-{i}"><p>Distinct paragraph {i}</p></article>'),('turn-id','div role="main"','<article data-testid="conversation-turn-{i}"><p>Distinct paragraph {i}</p></article>'),('text-only','main','<div><p>Distinct paragraph {i}</p></div>')]
    for name,region,markup in variants:
        tag=region.split()[0]
        page.set_content('<style>body{margin:0}main,[role=main]{height:600px;overflow:auto}p{height:220px;margin:0;padding:20px;box-sizing:border-box}</style><aside><p>Not a message</p></aside>'+f'<{region}>'+''.join(markup.format(i=i) for i in range(15))+'<form><p>Composer text</p></form>'+f'</{tag}>')
        page.add_script_tag(path=str(ROOT/'extension/anchors.js'))
        result=page.evaluate('''() => { const A=ChatMarkAnchors, sc=document.querySelector('main,[role=main]'); sc.scrollTop=720; const anchor=A.capture(document); sc.scrollTop=2000; const target=A.resolve(document,anchor,{strictId:true}); sc.scrollTop=target.top; return {count:A.messages(document).length,anchor,quality:target.quality,top:sc.scrollTop}; }''')
        assert result['count']==15, result
        assert result['quality']=='exact', result
        assert abs(result['top']-720)<=1, result
        print(f'{name}: capture and exact return passed')
    browser.close()
