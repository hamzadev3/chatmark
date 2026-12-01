"""Run actual unpacked extension on a synthetic ChatGPT page (no account needed)."""
from pathlib import Path
import os, tempfile, shutil, json
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
FIXTURE=(ROOT/'tests/fixture.html').read_text()
EXT=ROOT/'extension'
with sync_playwright() as p, tempfile.TemporaryDirectory() as profile:
    # Add localhost only to a disposable copy; production permissions remain unchanged.
    ext=Path(profile)/'test-extension';shutil.copytree(EXT,ext)
    manifest=json.loads((ext/'manifest.json').read_text());manifest['content_scripts'][0]['matches']=['http://localhost/*'];(ext/'manifest.json').write_text(json.dumps(manifest))
    args=[f'--disable-extensions-except={ext}',f'--load-extension={ext}','--no-sandbox']
    options={'headless':True,'args':args,'viewport':{'width':1440,'height':900},'color_scheme':'dark','reduced_motion':'reduce'}
    if os.environ.get('CHROMIUM_PATH'): options['executable_path']=os.environ['CHROMIUM_PATH']
    ctx=p.chromium.launch_persistent_context(profile,**options)
    page=ctx.pages[0]
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('http://localhost:8765/**',lambda r:r.fulfill(status=200,content_type='text/html',body=FIXTURE))
    page.goto('http://localhost:8765/c/test-one')
    root=page.locator('#chatmark-root')
    root.get_by_role('button',name='Open ChatMark').click()
    save=root.get_by_role('button',name='Quick save')
    expect(save).to_be_enabled()
    def scroll(top):page.locator('main').evaluate('(e,v)=>e.scrollTop=v',top)
    def pos():return page.locator('main').evaluate('e=>e.scrollTop')
    def waitpos(target,tol=8):page.wait_for_function('([v,t])=>Math.abs(document.querySelector("main").scrollTop-v)<t',arg=[target,tol])
    scroll(1050);save.click();scroll(2300)
    root.get_by_role('button',name='Go to saved').click();waitpos(1050)
    root.get_by_role('button',name='Back to previous spot').click();waitpos(2300)
    def add(name,top):
        scroll(top);root.get_by_role('button',name='Bookmark this spot').click();root.get_by_label('Bookmark name').fill(name);root.get_by_role('button',name='Save',exact=True).click();expect(root.get_by_text(name,exact=True)).to_be_visible()
    add('Technical architecture',1200);add('Testing strategy',2500);add('Project overview',0)
    # check selected paragraph capture
    page.locator('[data-message-id="message-2"] p').nth(1).evaluate('e=>{e.scrollIntoView({block:"center"});let r=document.createRange();r.selectNodeContents(e);let s=getSelection();s.removeAllRanges();s.addRange(r)}')
    page.wait_for_timeout(100)
    root.get_by_role('button',name='Bookmark this spot').click();expect(root.get_by_label('Bookmark name')).to_have_value('Start with the core experience. Identify the most important user interaction'[:65]);root.get_by_label('Bookmark name').fill('Selected paragraph');root.get_by_role('button',name='Save',exact=True).click()
    root.get_by_role('button',name='Edit Testing strategy').click();root.get_by_label('Bookmark name').fill('Test plan');root.get_by_role('button',name='Purple').click();root.get_by_role('button',name='Save',exact=True).click();expect(root.get_by_text('Test plan',exact=True)).to_be_visible()
    root.get_by_role('textbox',name='Search bookmarks').fill('Test plan');expect(root.get_by_text('Technical architecture',exact=True)).to_have_count(0);root.get_by_role('textbox',name='Search bookmarks').fill('')
    root.locator('.items').get_by_role('button',name='Technical architecture',exact=False).first.click();waitpos(1200)
    # Wait for local storage writes, then refresh.
    page.wait_for_timeout(250);page.reload();root.get_by_role('button',name='Open ChatMark').click();expect(root.get_by_text('Test plan',exact=True)).to_be_visible();expect(root.get_by_role('button',name='Go to saved')).to_be_enabled()
    # Capture actual extension UI for README, with synthetic content only.
    scroll(1200);page.screenshot(path=str(ROOT/'docs/demo-dark.png'))
    page.evaluate("document.documentElement.className='light';document.body.style.background='#fff';document.body.style.color='#222';document.querySelector('header').style.background='#fff';document.querySelector('aside').style.background='#f4f4f4';document.querySelector('footer').style.background='#eee';document.querySelectorAll('.prompt').forEach(e=>e.style.background='#eee')")
    page.wait_for_timeout(100);page.screenshot(path=str(ROOT/'docs/demo-light.png'))
    # SPA navigation, independent records, and delete.
    page.evaluate("history.pushState({},'', '/c/test-two')");expect(root.get_by_text('Save a spot worth coming back to.')).to_be_visible(timeout=5000)
    add('Second conversation only',400)
    page.evaluate("history.pushState({},'', '/c/test-one')");expect(root.get_by_text('Test plan',exact=True)).to_be_visible(timeout=5000);expect(root.get_by_text('Second conversation only',exact=True)).to_have_count(0)
    # Simulate history pagination: remove the earliest turns and load them on scroll-to-top.
    page.evaluate("""() => {const main=document.querySelector('main'); const older=[...main.children].slice(0,3); for(const el of older)el.remove(); main.scrollTop=main.scrollHeight; const load=()=>{if(main.scrollTop>2)return; main.removeEventListener('scroll',load); setTimeout(()=>{main.prepend(...older)},350);}; main.addEventListener('scroll',load);} """)
    expect(page.locator('[data-message-id="message-0"]')).to_have_count(0)
    root.locator('.items').get_by_role('button',name='Project overview',exact=False).first.click()
    expect(page.locator('[data-message-id="message-0"]')).to_have_count(1,timeout=5000)
    waitpos(0)
    page.once('dialog',lambda d:d.accept());root.get_by_role('button',name='Delete Test plan').click();expect(root.get_by_text('Test plan',exact=True)).to_have_count(0)
    assert not errors,errors
    print('PASS: extension loading, quick save/restore/back, bookmark CRUD, selected text, search, refresh persistence, SPA isolation, themes.')
    ctx.close()
