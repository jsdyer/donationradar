from pathlib import Path
import json,contextlib,http.server,socketserver,threading
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
class Handler(http.server.SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(ROOT/'dist'),**kwargs)
 def log_message(self,*args):pass
with socketserver.TCPServer(('127.0.0.1',0),Handler) as server:
 threading.Thread(target=server.serve_forever,daemon=True).start()
 with sync_playwright() as p:
  browser=p.chromium.launch();page=browser.new_page(viewport={'width':1280,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(f'http://127.0.0.1:{server.server_address[1]}/');page.locator('#rows tr').first.wait_for(timeout=60000)
  page.locator('#query').fill('zzzz_no_such_record_5938');assert page.locator('#rows tr').count()==0;assert page.locator('#empty').is_visible()
  shortcuts=page.locator('#examples button')
  assert shortcuts.count()>=2
  for i in range(shortcuts.count()):
   shortcuts.nth(i).click()
   assert page.locator('#rows tr').count()>0
  page.locator('#reset-search').click()
  page.locator('#query').fill('');page.locator('#rows tr button').first.click();assert page.locator('#detail').is_visible()
  with page.expect_download() as download:page.locator('#export').click()
  assert download.value.suggested_filename.endswith('.csv')
  page.locator('#snapshot').select_option(index=1);page.locator('#rows tr').first.wait_for(timeout=60000)
  page.locator('#detail').evaluate('(el)=>el.hidden=true')
  page.locator('body').press('Control+Home');(ROOT/'browser-checks').mkdir(exist_ok=True);page.screenshot(path=str(ROOT/'browser-checks/desktop.png'),full_page=True)
  page.set_viewport_size({'width':390,'height':844});page.screenshot(path=str(ROOT/'browser-checks/mobile.png'),full_page=True)
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), page.evaluate("Array.from(document.querySelectorAll('body *')).filter(el=>el.getBoundingClientRect().right>innerWidth+1 && !el.closest('.table-wrap, .heat-scroll, #history')).map(el=>({tag:el.tagName,cls:el.className,width:el.getBoundingClientRect().width,text:el.textContent.slice(0,120)})).slice(0,12)")
  page.goto(f'http://127.0.0.1:{server.server_address[1]}/?province=UNKNOWN#pooled-note')
  page.locator('#pooled-note').wait_for()
  assert 'grouped' in page.locator('#pooled-note').inner_text()
  assert page.locator('#control-province').input_value()=='UNKNOWN'
  assert page.locator('#national-total').inner_text().startswith('$')
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
  page.locator('[aria-controls="party-list"]').click()
  assert page.locator('#party-list li').last.is_visible()
  page.locator('#party-list summary').first.click()
  page.locator('#party-list details[open] button').filter(has_text='British Columbia (BC) ·').click()
  page.locator('#rows tr').first.wait_for(timeout=60000)
  assert page.locator('#control-province').input_value()=='BC'
  assert page.locator('#filter-entity').input_value()
  page.locator('#reset-search').click()
  page.locator('#query').fill('2023-01')
  page.locator('#national-search').click()
  page.locator('#rows tr').first.wait_for(timeout=60000)
  assert page.locator('#query').input_value()=='2023-01'
  assert page.locator('#control-province').input_value()=='ALL'
  assert '2023-01' not in page.url
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
  page.locator('#reset-search').click()
  raw=json.loads((ROOT/'data/current.json').read_text())
  for version in ['reviewed','submitted']:
   if version=='submitted':page.locator('#control-version').select_option(version)
   page.locator('#rows tr').first.wait_for(timeout=60000)
   n=sum(a['rows'] for a in raw['aggregates'] if a['version']==version and a['kind']=='ordinary')
   assert f'{n:,}' in page.locator('#results').inner_text()
  page.locator('#control-province').select_option('PE')
  page.locator('#rows tr').first.wait_for()
  assert page.locator('#rows tr td:nth-child(3)').all_text_contents()==['PE']*page.locator('#rows tr').count()
  missing=next(x['file'] for x in raw['source_shards'] if x['version']=='reviewed' and x['province']=='BC')
  page.route('**/'+missing,lambda route:route.abort())
  page.goto(f'http://127.0.0.1:{server.server_address[1]}/?province=ALL#explorer')
  page.get_by_text('No partial results',exact=False).first.wait_for(timeout=60000)
  assert not page.locator('#rows tr').count() and page.locator('#export').is_disabled()
  assert not errors,errors
  browser.close()
 server.shutdown()
print('Desktop/mobile flows and CSV passed')
