"""Guest-only check of the actual deployed GitHub Pages companion."""
import os
import base64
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
    expect(page.locator("main[data-topic]")).to_have_attribute("data-topic", "Overview" if route == "Feed" else route)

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
        expect(actor).to_have_attribute("data-action","wave",timeout=7000)
        bubble=actor.locator(".timmy-speech")
        expect(bubble).to_have_text("Hi Cameron!")
        assert float(bubble.evaluate("e=>parseFloat(getComputedStyle(e).fontSize)"))>=12
        actor.evaluate("""el=>{window.__timmySpeechTimes=[performance.now()];let prior=el.querySelector('.timmy-speech')?.textContent||'';new MutationObserver(()=>{let next=el.querySelector('.timmy-speech')?.textContent||'';if(next&&next!==prior)window.__timmySpeechTimes.push(performance.now());prior=next;}).observe(el,{subtree:true,childList:true,characterData:true});}""")
        bb=bubble.bounding_box()
        assert bb["x"]>=0 and bb["y"]>=0 and bb["x"]+bb["width"]<=width+1 and bb["y"]+bb["height"]<=height+1, bb
        assert actor.locator(".timmy-wave-hand").evaluate("e=>getComputedStyle(e).animationName")=="timmy-wave"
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
        # Scroll to a specific lesson paragraph; wait for Timmy to walk to
        # the visible lines rather than read in a random corner.
        page.locator(".cube-next").evaluate("e => e.scrollIntoView({block:'center'})")
        expect(actor).to_have_attribute("data-action","read",timeout=22000)
        focus=actor.evaluate("""e=>({x:Number(e.dataset.readingX),y:Number(e.dataset.readingY),face:Number(e.style.getPropertyValue('--timmy-face')),actorX:e.getBoundingClientRect().x,actorY:e.getBoundingClientRect().y,w:e.getBoundingClientRect().width})""")
        assert 90 < focus["y"] < height and 0 < focus["x"] < width, focus
        assert abs(focus["y"]-focus["actorY"])<170, focus
        assert focus["face"] == (1 if focus["x"]>=focus["actorX"]+focus["w"]/2 else -1),focus
        def assert_looking(target=None):
            gaze=actor.evaluate("""e=>{
              const r=e.getBoundingClientRect(),b=e.querySelector('.timmy-body').getBoundingClientRect(),eyes=e.querySelector('.timmy-pupils').getBoundingClientRect();
              return {x:Number(e.dataset.readingX),y:Number(e.dataset.readingY),face:Number(e.style.getPropertyValue('--timmy-face')),cx:r.x+r.width/2,ey:r.y+r.width*.46,bodyCenter:b.x+b.width/2,eyeCenter:eyes.x+eyes.width/2,gx:parseFloat(e.style.getPropertyValue('--timmy-gaze-x')),gy:parseFloat(e.style.getPropertyValue('--timmy-gaze-y'))}
            }""")
            if target:
                box=target.bounding_box()
                assert abs(gaze["x"]-(box["x"]+box["width"]/2))<6 and abs(gaze["y"]-(box["y"]+box["height"]/2))<6,gaze
            if abs(gaze["x"]-gaze["cx"])>5:
                assert gaze["face"]==(1 if gaze["x"]>gaze["cx"] else -1),gaze
                assert (gaze["eyeCenter"]-gaze["bodyCenter"])*gaze["face"]>0,gaze
            assert gaze["gx"]<=0,gaze
            if abs(gaze["y"]-gaze["ey"])>5: assert gaze["gy"]*(gaze["y"]-gaze["ey"])>=0,gaze
            return gaze
        assert_looking()
        trainer=page.locator(".cube-trainer")
        trainer.get_by_role("button",name=re.compile("^Sexy move")).click()
        # Jumping straight to the last move must not count as learning.
        move=trainer.locator(".cube-moves button").last
        if mobile: move.tap()
        else: move.click()
        expect(actor).to_have_attribute("data-focus-kind","move",timeout=3000)
        assert_looking(move)
        assert actor.get_attribute("data-action")!="cheer"
        trainer.get_by_role("button",name="Reset",exact=True).click()
        next_move=trainer.get_by_role("button",name="Next",exact=True)
        if mobile: next_move.tap()
        else: next_move.click()
        expect(actor).to_have_attribute("data-focus-kind","move",timeout=3000)
        assert_looking(next_move)
        for _ in range(3):next_move.click()
        expect(actor).to_have_attribute("data-action","cheer",timeout=3000)
        assert actor.locator(".timmy-puppet").evaluate("e=>getComputedStyle(e).animationName")=="timmy-jump"
        expect(actor).not_to_have_attribute("data-action","cheer",timeout=6000)
        trainer.get_by_role("button",name="Reset",exact=True).click()
        for _ in range(4):trainer.get_by_role("button",name="Next",exact=True).click()
        assert actor.get_attribute("data-action")!="cheer", "Same algorithm celebrated twice"
        times=page.evaluate("window.__timmySpeechTimes")
        assert all(b-a>=22000 for a,b in zip(times,times[1:])), times
        page.get_by_role("button",name="Mute Soup Timmy speech").click()
        expect(bubble).to_have_count(0)
        expect(page.get_by_role("button",name="Unmute Soup Timmy speech")).to_have_attribute("aria-pressed","true")
        page.get_by_role("button",name="Unmute Soup Timmy speech").click()
        slept=actor.evaluate("""el=>new Promise(resolve=>{let prior=el.getBoundingClientRect(),start=performance.now();function tick(now){let r=el.getBoundingClientRect();if(el.dataset.action==='sleep'){resolve({dx:Math.abs(r.x-prior.x),dy:Math.abs(r.y-prior.y),quilt:!!el.querySelector('svg.timmy-blanket')});return}if(now-start>20000){resolve(null);return}prior=r;requestAnimationFrame(tick)}requestAnimationFrame(tick)})""")
        assert slept and slept["dx"]<12 and slept["dy"]<12 and slept["quilt"], slept
        expect(actor.locator(".timmy-sleep-zs i")).to_have_count(3)
        if mobile: page.touchscreen.tap(5,height-15)
        else: page.mouse.move(width-5,height-15)
        expect(actor).to_have_attribute("data-action","wake",timeout=3000)
        expect(bubble).to_have_text("*yawn*")
        expect(actor.locator(".timmy-stretch-arms")).to_be_visible()
        rigid=actor.locator(".timmy-facing").evaluate("""el=>{const m=new DOMMatrix(getComputedStyle(el).transform);return [Math.hypot(m.a,m.b),Math.hypot(m.c,m.d)]}""")
        assert all(abs(v-1)<.025 for v in rigid), rigid
        widths=actor.locator(".timmy-quilt-silhouette").evaluate("""async e=>{const a=[];for(let i=0;i<8;i++){a.push(e.getBBox().width);await new Promise(r=>setTimeout(r,90));}return a}""")
        assert max(widths)-min(widths)>8, f"Quilt contour did not deform: {widths}"
        expect(actor).not_to_have_attribute("data-action","wake",timeout=6000)
        # Actual touch/small-viewport behavior and portal pause/cleanup.
        page.get_by_role("button",name="Pause Soup Timmy").click()
        expect(actor).to_have_count(0)
        expect(page.locator(".timmy-companion .timmy-bead-eye")).to_have_count(2)
        page.get_by_role("button",name="Resume Soup Timmy").click()
        expect(actor).to_be_visible()
        navigate(page,"Feed")
        expect(actor).to_have_count(0)
        print(f"PASS live {width}x{height} ({'touch/mobile' if mobile else 'desktop'}): traveled {distance:.1f}px from ({first['x']:.1f}, {first['y']:.1f}) to ({second['x']:.1f}, {second['y']:.1f}); beady eyes, planted and lifted feet, no leg rotation, reading focus, visible greeting and wave, actual move-control gaze, new algorithm cheer, replay dedupe, bounds, pause, tab cleanup.",flush=True)
    finally:
        context.close()

def sample_pdf():
    streams=[b"0 0 0 rg 10 10 40 40 re f\n",b"0 0 0 rg 25 20 20 60 re f\n"]
    objs=[b"<< /Type /Catalog /Pages 2 0 R >>", b"<< /Type /Pages /Kids [3 0 R 5 0 R] /Count 2 >>"]
    for i,stream in enumerate(streams):
        objs.extend([f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 100 100] /Contents {4+i*2} 0 R >>".encode(),f"<< /Length {len(stream)} >>\nstream\n".encode()+stream+b"endstream"])
    data=bytearray(b"%PDF-1.4\n"); offsets=[0]
    for i,obj in enumerate(objs,1):
        offsets.append(len(data)); data.extend(f"{i} 0 obj\n".encode()+obj+b"\nendobj\n")
    xref=len(data);data.extend(f"xref\n0 {len(offsets)}\n0000000000 65535 f \n".encode())
    for offset in offsets[1:]:data.extend(f"{offset:010d} 00000 n \n".encode())
    data.extend(f"trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode())
    return bytes(data)

def test_lab(browser,width,height,mobile):
    context=browser.new_context(viewport={"width":width,"height":height},is_mobile=mobile,has_touch=mobile,device_scale_factor=1)
    page=context.new_page()
    try:
        page.goto(URL,wait_until="domcontentloaded",timeout=45000)
        page.locator("main[data-topic]").wait_for(timeout=45000)
        navigate(page,"Quantitative Finance")
        workspace=page.locator(".jsp-materials")
        expect(workspace).to_be_visible(timeout=15000)
        workspace.locator('input[type="file"]').set_input_files({"name":"local-sheet.png","mimeType":"image/png","buffer":base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAIElEQVR4nGP8//8/AzbAhFUUIcHIyIhdAtNAQkZRQwIAti4GDXEEWegAAAAASUVORK5CYII=")})
        expect(workspace.locator(".jsp-stack-list").get_by_role("button",name=re.compile("local-sheet"))).to_be_visible(timeout=15000)
        canvas=workspace.locator("canvas")
        expect(canvas).to_be_visible()
        workspace.get_by_role("button",name="Ink blue").click()
        expect(workspace.get_by_role("button",name="Ink blue")).to_have_attribute("aria-pressed","true")
        workspace.get_by_role("slider",name="Opacity").fill("42")
        expect(workspace.get_by_role("slider",name="Opacity")).to_have_value("42")
        workspace.get_by_role("button",name="Flip horizontal").click()
        workspace.get_by_role("slider",name="Rotation").fill("30")
        expect(workspace.get_by_role("slider",name="Rotation")).to_have_value("30")
        expect(workspace.get_by_role("button",name="Save Layered PNG")).to_be_enabled(timeout=15000)
        with page.expect_download() as download:
            workspace.get_by_role("button",name="Save Layered PNG").click()
        assert os.path.getsize(download.value.path())>0
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
        workspace.locator('input[type="file"]').set_input_files({"name":"sample-material.pdf","mimeType":"application/pdf","buffer":sample_pdf()})
        workspace.locator(".jsp-sheet-library > summary").click()
        for number in (1,2):
            sheet=workspace.locator(".jsp-sheet").filter(has_text=f"sample-material.pdf · page {number}")
            expect(sheet).to_be_visible(timeout=20000)
            image=sheet.locator("img")
            expect(image).to_be_visible()
            image.evaluate("e=>e.decode()")
            assert image.evaluate("""e=>{const c=document.createElement('canvas');c.width=e.naturalWidth;c.height=e.naturalHeight;const x=c.getContext('2d');x.drawImage(e,0,0);const d=x.getImageData(0,0,c.width,c.height).data;return d.some((v,i)=>i%4===0&&v<100)}"""), "PDF page rendered blank"
        workspace.locator(".jsp-sheet-library > summary").click()
        expect(workspace.get_by_role("button",name="Save Layered PNG")).to_be_enabled(timeout=15000)
        with page.expect_download() as download:
            workspace.get_by_role("button",name="Save Layered PNG").click()
        assert os.path.getsize(download.value.path())>0
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
        print(f"PASS live {width}x{height}: Jane Street PNG and two-page PDF import, nonblank rendered pages, layer color, opacity, rotation, flip, export and responsive bounds.",flush=True)

    finally:
        context.close()

with sync_playwright() as p:
    chrome=shutil.which("google-chrome") or shutil.which("google-chrome-stable") or shutil.which("chromium")
    browser=p.chromium.launch(headless=True,executable_path=chrome)
    try:
        failures=[]
        for width,height,mobile in [(1440,900,False),(390,844,True)]:
            for check in (test_lab,test_live):
                try: check(browser,width,height,mobile)
                except Exception as exc:
                    import traceback
                    traceback.print_exc()
                    failures.append(f"{check.__name__} {width}: {exc}")
        if failures: raise AssertionError("\\n".join(failures))
    finally:
        browser.close()
