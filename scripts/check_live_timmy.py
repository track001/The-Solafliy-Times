"""Guest-only check of the actual deployed GitHub Pages companion."""
import os
import math
import re
import shutil
from playwright.sync_api import expect, sync_playwright

URL = os.environ.get("TIMMY_TEST_URL", "https://track001.github.io/The-Solafliy-Times/")

def navigate(page, route):
    nav = page.get_by_role("navigation", name="Newspaper sections")
    button = nav.get_by_role("button", name=route, exact=True)
    if not button.count() or not button.first.is_visible():
        nav.get_by_role("button", name=re.compile(r"^More$|more topics", re.I)).click()
    button.first.click()
    expect(page.locator("main[data-topic]")).to_have_attribute("data-topic", "Speedcubing" if route == "Speedcubing" else "Overview")

def test_live(browser, width, height, mobile):
    context = browser.new_context(viewport={"width":width,"height":height}, is_mobile=mobile,
                                  has_touch=mobile, device_scale_factor=1, reduced_motion="no-preference")
    page = context.new_page()
    try:
        page.goto(URL, wait_until="domcontentloaded", timeout=45000)
        page.locator("main[data-topic]").wait_for(timeout=45000)
        navigate(page, "Speedcubing")
        actor = page.locator(".timmy-roamer")
        expect(actor.locator(".timmy-bead-eye")).to_have_count(2,timeout=10000)
        expect(actor).to_have_attribute("data-action","walk",timeout=10000)
        first = actor.bounding_box()
        page.wait_for_timeout(1050)
        second = actor.bounding_box()
        distance = math.hypot(second["x"]-first["x"],second["y"]-first["y"])
        assert distance >= 20, f"{width}px: Timmy did not roam (moved {distance:.1f}px)"
        assert 0 <= second["x"] and second["x"]+second["width"] <= width+1, second
        assert 0 <= second["y"] and second["y"]+second["height"] <= height+1, second
        # Measure each foot in screen coordinates; one foot should stay planted
        # while the other lifts, and neither foot should pivot outward.
        samples=actor.evaluate("""async el=>{
         let a=[],start=performance.now();const l=el.querySelector('.timmy-foot-left'),r=el.querySelector('.timmy-foot-right');
         await new Promise(resolve=>{function tick(now){
          const rect=e=>{let b=e.getBoundingClientRect();return {x:b.x,y:b.y}};
          a.push({t:now-start,l:rect(l),r:rect(r),body:rect(el),
           left:getComputedStyle(l).transform,right:getComputedStyle(r).transform});
          if(now-start<1050)requestAnimationFrame(tick);else resolve();
         }requestAnimationFrame(tick)});return a;
        }""")
        for side,transform in [("l","left"),("r","right")]:
            assert max(s[side]["y"] for s in samples)-min(s[side]["y"] for s in samples)>2, "Foot never lifted"
            assert any(abs(b[side]["x"]-a[side]["x"])<.6 and b["body"]["x"]-a["body"]["x"]>.7 for a,b in zip(samples,samples[3:])), "Foot slid instead of planting"
            for s in samples:
                matrix=s[transform]
                if matrix.startswith("matrix("):
                    a,b,c,d,*_=map(float,matrix[7:-1].split(","))
                    assert abs(b)<.001 and abs(c)<.001 and abs(a-1)<.001 and abs(d-1)<.001, matrix
        assert actor.evaluate("e=>getComputedStyle(e).pointerEvents")=="none"
        # Actual touch/small-viewport behavior and portal pause/cleanup.
        page.get_by_role("button",name="Pause Soup Timmy").click()
        expect(actor).to_have_count(0)
        expect(page.locator(".timmy-companion .timmy-bead-eye")).to_have_count(2)
        page.get_by_role("button",name="Resume Soup Timmy").click()
        expect(actor).to_be_visible()
        navigate(page,"Feed")
        expect(actor).to_have_count(0)
        print(f"PASS live {width}x{height} ({'touch/mobile' if mobile else 'desktop'}): traveled {distance:.1f}px from ({first['x']:.1f}, {first['y']:.1f}) to ({second['x']:.1f}, {second['y']:.1f}); beady eyes, planted and lifted feet, no leg rotation, bounds, pause, tab cleanup.",flush=True)
    finally:
        context.close()

with sync_playwright() as p:
    chrome=shutil.which("google-chrome") or shutil.which("google-chrome-stable") or shutil.which("chromium")
    browser=p.chromium.launch(headless=True,executable_path=chrome)
    try:
        test_live(browser,1440,900,False)
        test_live(browser,390,844,True)
    finally:
        browser.close()
