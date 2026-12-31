"""Read-only Chrome responsive UAT against actual deployed source data; no mocked responses."""
import concurrent.futures, json, pathlib, shutil
from playwright.sync_api import sync_playwright, expect
from responsive_layout import navigate
URL='https://track001.github.io/The-Solafliy-Times/'
MATRIX=json.loads((pathlib.Path(__file__).resolve().parent.parent/'tests/garage-matrix.json').read_text())
TITLES={
 'misfire':'Engine misfire or drivability concern','catalyst':'Catalyst efficiency fault','hvac':'Cabin heating, cooling or airflow issue','noise':'Noise or vibration','transmission':'Transmission or drivetrain concern','start':'Starting or charging-system fault','door':'Door, glass or body issue','hybrid':'Hybrid or traction-battery warning','charging':'Charging interrupted or unavailable','low-voltage':'Low-voltage power or wake-up problem','range':'Unexpected energy use or reduced range','screen':'Touchscreen, camera or software issue','urgent':'Urgent safety warning','evap':'Evaporative emissions fault','brakes':'Braking or steering concern','coolant':'Cooling or fluid warning','tire':'Tire pressure, wheel or vibration concern','diesel':'Diesel aftertreatment or starting fault','engine-code':'Engine warning or fault code'}
def check(width):
 from urllib.parse import urlparse
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('google-chrome-stable'),args=['--no-sandbox'])
  context=browser.new_context(viewport={'width':width,'height':900},has_touch=width<600,is_mobile=width<600,service_workers='block')
  def intercept(route):
   req=route.request
   if req.method in ('GET','HEAD','OPTIONS') and (req.url.startswith(URL) or urlparse(req.url).hostname in {'api.nhtsa.gov','vpic.nhtsa.dot.gov','www.fueleconomy.gov'}):route.continue_()
   else:route.abort()
  context.route('**/*',intercept)
  page=context.new_page()
  page.goto(URL,wait_until='domcontentloaded',timeout=45000);page.locator('main[data-topic]').wait_for(timeout=45000);navigate(page,'The Garage')
  g=page.get_by_role('region',name='The Garage');out=[]
  for year,make,model,power,issue,expected in MATRIX:
   g.get_by_label('Year',exact=True).fill(year)
   g.get_by_label('Make',exact=True).fill(make)
   g.get_by_label('Model',exact=True).fill(model)
   g.get_by_label('Powertrain (if known)').select_option(power)
   g.get_by_label('Symptom, repair, or fault code').fill(issue)
   expect(g.get_by_text(TITLES[expected],exact=True)).to_be_visible()
   g.get_by_label('Diagnostic finding').select_option(index=1)
   g.get_by_role('button',name='Search resources').click()
   results=g.get_by_role('region',name='Research results')
   expect(results.get_by_text('Checking official sources…')).to_have_count(0,timeout=30000)
   actual={}
   for kind,title in [('recalls','Safety recalls'),('complaints','Owner complaints'),('epa','Efficiency & specifications')]:
    card=results.locator('article').filter(has=page.get_by_role('heading',name=title,exact=True))
    msg=card.inner_text()
    if kind=='epa' and card.get_by_label('EPA configuration').count():
     card.get_by_label('EPA configuration').select_option(index=1)
     expect(card.get_by_text('Loading specifications…')).to_have_count(0,timeout=30000)
     actual[kind]='available' if card.locator('.garage-specs').count() and card.get_by_text('Combined MPG',exact=True).count()+card.get_by_text('Combined MPGe',exact=True).count() else 'unavailable'
    elif kind=='epa' and (year,make,model) in {('2019','Ram','2500'),('2020','GMC','Sierra 2500 HD')}:
     expect(card.locator('[data-epa-not-rated=true]')).to_be_visible()
     expect(card.get_by_role('link',name='Source for saved data')).to_have_attribute('href','https://www.fueleconomy.gov/FeG/which_tested.shtml')
     actual[kind]='documented exemption'
    else:actual[kind]='available' if ' returned' in msg else 'unavailable'
   assert page.evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth+1')
   out.append((f'{year} {make} {model}',actual));print(width,out[-1],flush=True)
  browser.close();return out
if __name__=='__main__':
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
  results=list(pool.map(check,(390,1440)))
 # A provider outage is a failed acceptance check, NOT a pass. Existing site may still publish.
 gaps=[(width,name,status) for width,rows in zip((390,1440),results) for name,status in rows if any(v not in ('available','documented exemption') for v in status.values())]
 if gaps:raise SystemExit(f'Garage source acceptance incomplete: {len(gaps)} vehicle/viewport cases with unavailable sources.')

