"""Exercise every newspaper route at real browser viewport widths; never sign in or book anything."""
import functools
import http.server
import os
from pathlib import Path
import re
import shutil
import tempfile
import threading

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT.name if ROOT.name in ("The-Ti-Times", "The-Solafliy-Times") else os.environ["GITHUB_REPOSITORY"].split("/")[-1]
TI = SITE == "The-Ti-Times"
TI_ROUTES = ["Feed", "Current Events", "Flight Tracker", "Cyber & Tech", "AI & Emerging Technology",
             "DoD · Space & Cyber", "Space & Aviation", "Climbing", "Learning", "ADHD", "Finance",
             "Restaurants of the Week", "Entertainment", "Streaming", "Weather", "Whiteboard", "Art Gallery", "Career",
             "Systems Engineering", "Technical Overview"]
CAM_ROUTES = ["Overview", "Current Events", "Digital Signal Processing", "Electrical Engineering",
              "Quantitative Finance", "AI & Emerging Technology", "Chess", "Speedcubing",
              "Daily Games", "Whiteboard", "Competition Climbing", "Gaming", "Learning",
              "Career Opportunities", "Restaurants of the Week", "The Human Element",
              "Streaming", "Weather", "Flight Tracker", "Technical Overview"]
LABELS = {"Overview": ["Feed"], "Digital Signal Processing": ["DSP", "Digital Signal Processing"],
          "Electrical Engineering": ["EE", "Electrical Engineering"],
          "Quantitative Finance": ["Quant Finance", "Quantitative Finance"],
          "Competition Climbing": ["Climbing & Culture"], "Career Opportunities": ["Career"],
          "The Human Element": ["Human Element", "The Human Element"]}


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def navigate(page, route):
    nav = page.get_by_role("navigation", name="Newspaper sections")
    labels = ["Cooking & Dining", "Dining"] if route == "Restaurants of the Week" else ([route] if TI else LABELS.get(route, [route]))
    drawer = page.locator("dialog.nav-drawer[open]")
    if drawer.count():
        drawer.get_by_role("button", name="Close navigation", exact=True).click()
    for label in labels:
        button = nav.get_by_role("button", name=label, exact=True)
        if button.count() and button.first.is_visible():
            button.first.click()
            break
    else:
        nav.get_by_role("button", name=re.compile(r"^More$|more topics", re.I)).click()
        expect(drawer).to_be_visible()
        for label in labels:
            button = drawer.get_by_role("button", name=label, exact=True)
            if button.count() and button.first.is_visible():
                button.first.click()
                break
        else:
            drawer.get_by_role("button", name="Close navigation", exact=True).click()
            raise AssertionError(f"Missing navigation route {route}")
    expect(drawer).to_have_count(0)
    expect(page.locator("main[data-topic]")).to_have_attribute("data-topic", route)
    page.wait_for_timeout(120)


def check_streaming(page, width):
    region = page.get_by_role("region", name="Streaming", exact=True)
    search = region.get_by_role("textbox", name="Search streaming")
    search.fill("Gravity Falls")
    expect(region.get_by_role("heading", name=re.compile("Gravity Falls"))).to_be_visible()
    expect(region.get_by_role("heading", name="The Family Holiday")).to_have_count(0)
    search.fill("")
    region.get_by_role("combobox", name="Platform", exact=True).select_option("YouTube")
    region.get_by_role("combobox", name="Type", exact=True).select_option("Movies")
    expect(region.get_by_role("heading", name="The Family Holiday")).to_be_visible()
    expect(region.get_by_role("heading", name=re.compile("Gravity Falls"))).to_have_count(0)
    region.get_by_role("combobox", name="Platform", exact=True).select_option("All")
    region.get_by_role("combobox", name="Type", exact=True).select_option("Climbing")
    nav = region.get_by_role("navigation", name="Streaming sections")
    nav.get_by_role("button", name="Competition broadcast calendar", exact=True).click()
    expect(region.get_by_role("heading", name="Competition broadcast calendar")).to_be_visible()
    nav.get_by_role("button", name="Climbing videos & competitions", exact=True).click()
    expect(region.get_by_role("heading", name="Competition broadcast calendar")).to_have_count(0)
    card = region.locator(".stream-card").first
    expect(card).to_be_visible()
    detail = card.locator(".stream-card-details")
    expect(detail).not_to_have_attribute("open", "")
    detail.locator("summary").click()
    expect(detail).to_have_attribute("open", "")
    detail.locator("summary").click()
    expect(detail).not_to_have_attribute("open", "")
    check_width(page, f"{width}px streaming filters")


def check_weather(page, width):
    nav = page.get_by_role("navigation", name="Weather sections")
    expect(page.get_by_role("heading", name="Weather & world clocks")).to_be_visible()
    expect(nav.get_by_role("button", name="Traffic cameras")).to_have_count(0)
    nav.get_by_role("button", name="Climbing", exact=True).click()
    expect(page.get_by_role("heading", name="Climbing conditions")).to_be_visible()
    expect(page.get_by_role("group", name="State")).to_be_visible()
    check_width(page, f"{width}px climbing weather")


def check_width(page, label):
    metrics = page.evaluate("""() => ({
        width: document.documentElement.clientWidth,
        scroll: document.documentElement.scrollWidth,
        navOverflow: (() => {
            const nav = document.querySelector('nav[aria-label="Newspaper sections"]');
            if (!nav) return false;
            const bounds = nav.getBoundingClientRect();
            return [...nav.querySelectorAll(':scope > div > button, :scope > div > div > button')]
                .filter(el => el.getClientRects().length)
                .some(el => { const r = el.getBoundingClientRect(); return r.right > bounds.right + 1 || r.left < bounds.left - 1 })
        })()
    })""")
    assert metrics["scroll"] <= metrics["width"] + 1, f"{label}: horizontal page overflow {metrics}"
    assert not metrics["navOverflow"], f"{label}: navigation extends beyond its container"


def check_month_memory(page, width):
    """Learning uses the Dominic code and PAO scenes, with no account required."""
    nav = page.get_by_role("navigation", name="Learning categories")
    expect(nav.get_by_role("button", name="Engineering pathways")).to_have_attribute("aria-pressed", "true")
    expect(page.locator(".month-memory")).to_have_count(0)
    guide = page.locator(".study-guide-card")
    guide.get_by_text("Test yourself", exact=True).click()
    guide.get_by_text("See one answer", exact=True).click()
    expect(guide.locator("details details p")).to_be_visible()
    check_width(page, f"{width}px expanded study guide")
    nav.get_by_role("button", name="Months of the year", exact=True).click()
    lesson = page.locator(".month-memory")
    expect(lesson.get_by_role("heading", name="Months of the year")).to_be_visible()
    lesson.get_by_text("How to build a memory palace in three steps",exact=True).click()
    lesson.get_by_text("Reveal the scene",exact=True).first.click()
    expect(lesson.locator(".month-story .month-pao").first).to_be_visible()
    expect(lesson.locator(".month-digit-code strong")).to_have_text(list("OABCDESGHN"))
    codes = ["OA", "OB", "OC", "OD", "OE", "OS", "OG", "OH", "ON", "AO", "AA", "AB"]
    months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
    expect(lesson.locator(".month-story .month-code")).to_have_text(codes)
    expect(lesson.locator(".month-story li").first).to_contain_text("Orion Astronaut")
    expect(lesson.locator(".month-story li").first).to_contain_text("a rocket")
    expect(lesson.get_by_role("link", name="Read Jonne’s original method at The Unlazy Way")).to_have_attribute(
        "href", "https://unlazyway.com/blog/i-memorized-1000-digits-of-pi-in-1-day-with-zero-practice-heres-how/")
    check_width(page, f"{width}px Dominic memory story")
    lesson.get_by_role("button", name="Code to month", exact=True).click()
    question = lesson.locator(".month-question").inner_text()
    code = re.search(r"[Mm]atches ([A-Z]{2})", question).group(1)
    lesson.get_by_role("button", name="Reveal memory cue", exact=True).click()
    expect(lesson.locator(".month-hint")).to_contain_text(code)
    lesson.get_by_role("button", name=months[codes.index(code)], exact=True).click()
    expect(lesson.locator(".month-feedback")).to_contain_text("Correct!")
    check_width(page, f"{width}px code recall")
    lesson.get_by_role("button", name="Months in order", exact=True).click()
    for month in months:
        lesson.get_by_role("button", name=month, exact=True).click()
    expect(lesson.get_by_text("All twelve months recalled.", exact=True)).to_be_visible()
    lesson.get_by_role("button", name="Review the story", exact=True).click()
    expect(lesson.locator(".month-story li")).to_have_count(12)


def check_rail_memory(page, width):
    nav = page.get_by_role("navigation", name="Learning categories")
    nav.get_by_role("button", name="Train lines", exact=True).click()
    expect(page.locator(".month-memory")).to_have_count(0)
    rail = page.get_by_role("region", name="Train lines")
    expect(rail.locator(".rail-stop")).to_have_count(33)
    expect(rail.get_by_role("link", name="Official CTA route")).to_have_attribute("href", "https://www.transitchicago.com/blueline/")
    expect(rail.get_by_role("button", name="Memory cue for Harlem (O’Hare branch)", exact=True)).to_be_visible()
    rail.get_by_role("button", name="Memory cue for Harlem (Forest Park branch)", exact=True).click()
    expect(rail.locator(".rail-inline-cue")).to_contain_text("oak tree")
    expect(rail.get_by_role("button", name="Sign in to save progress")).to_be_visible()
    expect(rail.locator("#rail-note")).to_have_count(0)
    check_width(page, f"{width}px Blue Line route schematic")
    rail.get_by_role("button", name="Forward recall", exact=True).click()
    expect(rail.locator(".rail-diagram")).to_have_count(0)
    rail.locator("#rail-guess").fill("Rosemont")
    rail.get_by_role("button", name="Check", exact=True).click()
    expect(rail.locator(".rail-feedback")).to_contain_text("Not quite")
    rail.get_by_role("button", name="Reveal hint").click()
    expect(rail.locator(".rail-hint")).to_contain_text("airplane")
    rail.locator("#rail-guess").fill("O'Hare")
    rail.get_by_role("button", name="Check", exact=True).click()
    expect(rail.locator(".rail-feedback")).to_contain_text("Correct!")
    rail.get_by_role("button", name="Next stop").click()
    expect(rail.get_by_role("heading", name=re.compile("Which stop follows O.Hare"))).to_be_visible()
    check_width(page, f"{width}px forward rail quiz")
    rail.get_by_role("button", name="Reverse recall", exact=True).click()
    rail.locator("#rail-guess").fill("Forest Park")
    rail.get_by_role("button", name="Check", exact=True).click()
    expect(rail.locator(".rail-feedback")).to_contain_text("Correct!")
    rail.get_by_role("button", name="Next stop").click()
    expect(rail.get_by_role("heading", name="Which stop follows Forest Park?")).to_be_visible()
    rail.get_by_role("button", name="Reveal answer").click()
    expect(rail.locator(".rail-feedback")).to_contain_text("Harlem (Forest Park branch)")
    check_width(page, f"{width}px reverse rail quiz")
    for route_id, count, first, last, clue in [
        ("singapore-changi", 32, "Changi Airport", "Tuas Link", "Tanah Merah"),
        ("seattle-link1", 27, "Lynnwood City Center", "Federal Way Downtown", "SeaTac/Airport"),
        ("denver-a", 8, "Union Station", "Denver Airport", "RTD"),
    ]:
        rail.get_by_label("Choose a line", exact=True).select_option(route_id)
        expect(rail.locator(".rail-stop")).to_have_count(count)
        expect(rail.locator(".rail-source-note")).to_contain_text(clue)
        expect(rail.locator(".rail-inline-cue").get_by_role("button", name="Edit mnemonic")).to_be_visible()
        expect(rail.locator(".personal-cue-input")).to_have_count(0)
        check_width(page, f"{width}px {route_id} route schematic")
        rail.get_by_role("button", name="Forward recall", exact=True).click()
        rail.locator("#rail-guess").fill(first)
        rail.get_by_role("button", name="Check", exact=True).click()
        expect(rail.locator(".rail-feedback")).to_contain_text("Correct!")
        rail.get_by_role("button", name="Reverse recall", exact=True).click()
        rail.locator("#rail-guess").fill(last)
        rail.get_by_role("button", name="Check", exact=True).click()
        expect(rail.locator(".rail-feedback")).to_contain_text("Correct!")
        check_width(page, f"{width}px {route_id} reverse recall")
    nav.get_by_role("button", name="Engineering pathways").click()
    expect(rail).to_have_count(0)
    expect(page.get_by_role("heading", name="From degree to industry")).to_be_visible()
    nav.get_by_role("button", name="Saved activities").click()
    expect(page.locator(".learning-activities")).to_be_visible()


def check_timmy(page, width):
    # Every breakpoint exercises the actual asset and reduced-motion behavior.
    companion = page.locator(".timmy-companion")
    expect(companion).to_have_count(1)
    expect(companion).to_be_visible()
    expect(companion.locator(".timmy-stage")).to_have_attribute("data-action", "idle")
    expect(companion.get_by_role("button", name="Pause Soup Timmy")).to_have_count(0)
    expect(companion.locator(".timmy-figure")).to_have_count(1)
    assert companion.locator(".timmy-stage").evaluate("e => getComputedStyle(e).pointerEvents") == "none"
    assert page.locator(".cube-trainer").count() == 1
    check_width(page, f"{width}px Speedcubing companion")

def check_timmy_motion(page):
    navigate(page, "Speedcubing")
    page.locator(".timmy-companion").scroll_into_view_if_needed()
    stage = page.locator(".timmy-roamer")
    expect(stage).to_have_attribute("data-action", "walk", timeout=8000)
    before = stage.bounding_box()
    page.wait_for_timeout(600)
    after = stage.bounding_box()
    assert abs(after["x"] - before["x"]) + abs(after["y"] - before["y"]) > 10, "Timmy did not actually travel"
    # Feet are translated by the distance-driven gait, not rotated by CSS.
    samples = stage.evaluate("""async el => {
      const left=el.querySelector('.timmy-foot-left'),right=el.querySelector('.timmy-foot-right');
      const result=[],start=performance.now();
      await new Promise(resolve=>{function tick(now){
        result.push([left,right].map(foot=>{
          const m=new DOMMatrix(getComputedStyle(foot).transform);
          return {x:m.e,y:m.f,rotated:Math.abs(m.b)>.001||Math.abs(m.c)>.001};
        }));
        if(now-start<900)requestAnimationFrame(tick);else resolve();
      }requestAnimationFrame(tick)});
      return result;
    }""")
    for side in range(2):
        assert all(not sample[side]["rotated"] for sample in samples), "A foot rotated like a wing"
        assert max(sample[side]["y"] for sample in samples)-min(sample[side]["y"] for sample in samples)>3, "A foot never lifted"
        assert any(abs(sample[side]["y"])<.1 for sample in samples), "A foot never touched down"
    page.get_by_role("button", name="Pause Soup Timmy").click()
    expect(stage).to_have_count(0)
    expect(page.locator(".timmy-companion > .timmy-stage")).to_have_attribute("data-action","idle")
    page.get_by_role("button", name="Resume Soup Timmy").click()
    expect(stage).to_be_visible()
    page.evaluate("window.scrollBy(0, 500)")
    expect(stage).to_be_visible()
    bounds = stage.bounding_box()
    assert bounds["x"] >= 0 and bounds["x"] + bounds["width"] <= 1921
    assert bounds["y"] >= 0 and bounds["y"] + bounds["height"] <= 901
    # Idle sleep must occur wherever Timmy is, without a viewport jump.
    slept = stage.evaluate("""el => new Promise(resolve=>{
      let old=el.getBoundingClientRect(),started=performance.now();
      function tick(now){
        const rect=el.getBoundingClientRect();
        if(el.dataset.action==='sleep'){resolve({dx:Math.abs(rect.x-old.x),dy:Math.abs(rect.y-old.y),quilt:!!el.querySelector('svg.timmy-blanket')});return}
        if(now-started>18000){resolve(null);return}
        old=rect;requestAnimationFrame(tick);
      }requestAnimationFrame(tick);
    })""")
    assert slept and slept["dx"]+slept["dy"] < 12 and slept["quilt"], "Timmy changed location on falling asleep"
    page.mouse.move(1900,890)
    expect(stage).to_have_attribute("data-action","wake",timeout=3000)
    navigate(page, "Overview")
    expect(page.locator(".timmy-companion")).to_have_count(0)
    expect(stage).to_have_count(0)


def check_gaming(page, width):
    expect(page.locator(".mini-pitch output")).to_have_text("Level 1/20")
    expect(page.locator(".mini-pitch-pips i")).to_have_count(20)
    page.get_by_role("button", name="Play training course", exact=True).click()
    pitch = page.get_by_role("group", name=re.compile("Rocket League pitch"))
    expect(pitch).to_be_visible()
    check_width(page, f"{width}px expanded training course")
    assert pitch.bounding_box()["width"] <= 680, "Oversized pitch separates controls from the field"
    fire = page.get_by_role("button", name="Take shot", exact=True)
    # Actual default shot clears the introductory straight shot.
    fire.click()
    expect(page.locator(".mini-pitch output")).to_have_text("Goal! · 1/20")
    page.get_by_role("button", name="Next level", exact=True).click()
    expect(page.locator(".mini-pitch output")).to_have_text("Level 2/20")
    expect(page.locator(".mini-pitch-pips .cleared")).to_have_count(1)
    # This level cannot be cleared by simply striking straight ahead.
    fire.click()
    expect(page.locator(".mini-pitch output")).to_have_text("Level 2/20")
    page.get_by_role("button", name="Reset level", exact=True).click()
    # Aim with real screen coordinates and use keyboard power/accuracy controls.
    pitch.evaluate("el => el.scrollIntoView({block: 'center', inline: 'nearest'})")
    box = pitch.bounding_box()
    pitch.click(position={"x": box["width"] * 0.94, "y": box["height"] * 75/236})
    pitch.focus()
    page.keyboard.press("ArrowDown")
    expect(page.get_by_role("button", name="Medium", exact=True)).to_have_attribute("aria-pressed", "true")
    page.keyboard.press("ArrowUp")
    page.keyboard.press("Enter")
    expect(page.locator(".mini-pitch output")).to_have_text("Level 2/20")
    # The original heading remains selected, so the next touch continues
    # the diagonal approach without a fragile tap on the extreme border.
    fire.click()
    expect(page.locator(".mini-pitch output")).to_have_text("Goal! · 2/20", timeout=5000)
    page.get_by_role("button", name="Next level", exact=True).click()
    expect(page.get_by_role("button", name="Dribble", exact=True)).to_be_visible()
    page.get_by_role("button", name="Minimize", exact=True).click()
    expect(pitch).not_to_be_visible()
    page.get_by_role("button", name="Resume course", exact=True).click()
    expect(page.locator(".mini-pitch output")).to_have_text("Level 3/20")
    check_width(page, f"{width}px training progression")
    page.keyboard.press("Escape")
    expect(page.locator(".course-stage")).to_have_count(0)
    footer = page.locator(".gaming-footer-scene")
    button = footer.get_by_role("button", name="Cycle Counter-Strike 2 animation")
    for name in ("Smoke", "Flash", "Defuse", "Case reveal", "Round win", "Smoke"):
        button.click()
        expect(footer.locator("svg[data-scene]")).to_have_attribute("data-scene", name)
        expect(footer.locator(".cs-scene-label")).to_contain_text(name)
    # The title must be above and aligned with the centered vignette.
    layout = footer.evaluate("""el => {
        const t=el.querySelector(':scope > span').getBoundingClientRect();
        const b=el.querySelector('.cs-scene-button').getBoundingClientRect();
        const f=el.getBoundingClientRect();
        return {above:t.bottom<=b.top,centered:Math.abs((b.left+b.right-f.left-f.right)/2)<2};
    }""")
    assert layout["above"] and layout["centered"], layout
    check_width(page, f"{width}px gaming interactions")


def check_dining(page, width):
    cards = page.locator(".dining-region .dining-card")
    expect(cards).to_have_count(6)
    groups = page.locator(".dining-region .dining-grid").evaluate_all(r"""grids => grids.map(grid => ({
        columns: getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length,
        cards: [...grid.children].map(card => {
            const r = card.getBoundingClientRect();
            const badge = card.querySelector('.dining-preview').getBoundingClientRect();
            return {top:r.top,bottom:r.bottom,badge:badge.bottom};
        })
    }))""")
    for grid in groups:
        expected = 1 if width <= 600 else 2 if width <= 850 else 3
        assert grid["columns"] == expected, f"{width}px: dining column count"
        for i, card in enumerate(grid["cards"]):
            for peer in grid["cards"][i+1:]:
                if abs(card["top"] - peer["top"]) < 2:
                    assert abs(card["bottom"] - peer["bottom"]) < 2, f"{width}px: restaurant cards misaligned"
                    assert abs(card["badge"] - peer["badge"]) < 2, f"{width}px: restaurant badges misaligned"
    cards.first.locator("summary.dining-summary").click()
    expect(cards.first).to_have_attribute("open", "")
    check_width(page, f"{width}px expanded restaurant")
    form = cards.first.locator(".dining-calendar-form>summary")
    if form.count() and form.is_visible():
        form.click()
        check_width(page, f"{width}px expanded calendar form")
    cards.first.locator("summary.dining-summary").click()
    expect(cards.first).not_to_have_attribute("open", "")


def check_hidden_features(page, width):
    """Exercise the public discovery UI, without accepting or making a booking."""
    navigate(page, "Restaurants of the Week")
    spotlight = page.locator(".michelin-card")
    expect(spotlight).to_be_visible()
    expect(page.get_by_role("heading",name="Monthly Michelin pick")).to_be_visible()
    assert page.locator(".michelin-spotlight").evaluate("e => e.compareDocumentPosition(document.querySelector('.dining-region')) & Node.DOCUMENT_POSITION_FOLLOWING"), 'Monthly pick must precede weekly picks'
    expect(spotlight.locator(".dining-preview span")).to_have_count(3)
    spotlight.locator("summary.dining-summary").click()
    expect(spotlight.locator(".michelin-dishes .dining-dish")).to_have_count(3)
    check_width(page, f"{width}px Michelin spotlight")
    spotlight.locator("summary.dining-summary").click()

    spark=page.get_by_role("button", name="D flip-flop")
    expect(spark).to_be_visible()
    spark.click()
    fact=page.locator(".circuit-fact")
    expect(fact).to_be_visible()
    first=fact.locator("p").inner_text()
    spark.click()
    expect(fact.locator("p")).not_to_have_text(first)
    assert page.locator(".engineering-footer .circuit-symbol").evaluate_all("els=>new Set(els.map(el=>getComputedStyle(el).color)).size")==1
    expect(page.locator(".engineering-footer .circuit-sparks")).to_have_count(1)
    fact.get_by_role("button",name="Dismiss fact").click()
    expect(fact).to_have_count(0)
    expect(page.get_by_role("dialog",name="Private invitation")).to_have_count(0)
    expect(page.get_by_role("dialog",name="Private feature")).to_have_count(0)
    expect(page.locator(".gift-reservation")).to_have_count(0)

    # Reduced-motion mode intentionally starts with fireflies disabled. Opt in
    # through Appearance, just as a reader can, without changing OS preferences.
    singer = page.get_by_role("button", name="Singing firefly")
    if not singer.count():
        page.get_by_role("button", name="Appearance", exact=True).click()
        page.get_by_role("checkbox", name="Fireflies", exact=True).check()
        page.get_by_role("button", name="Close appearance", exact=True).click()
    expect(singer).to_be_visible()
    assert singer.evaluate("el => getComputedStyle(el).position") == "fixed"
    assert singer.evaluate("el => el.parentElement === document.body"), "Singer must be outside the scrolling app"
    shift = singer.evaluate("""async el => {const before=el.getBoundingClientRect();const y=scrollY;window.scrollTo(0,y>100?0:Math.min(650,document.documentElement.scrollHeight-innerHeight));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const after=el.getBoundingClientRect();return Math.hypot(before.left-after.left,before.top-after.top)}""")
    assert shift < 5, "Red firefly moved with document scrolling"
    # A settled scroll must not relocate the singer when controls pass underneath.
    jump = singer.evaluate("""async el => {let previous=null,max=0,active=true;const track=()=>{const r=el.getBoundingClientRect(),p=[r.x,r.y];if(previous)max=Math.max(max,Math.hypot(p[0]-previous[0],p[1]-previous[1]));previous=p;if(active)requestAnimationFrame(track)};track();for(const y of [500,1000,200,0]){scrollTo(0,y);await new Promise(r=>setTimeout(r,320));}active=false;return max}""")
    assert jump < 10, f"Red firefly jumped after scroll settled: {jump}"
    page.wait_for_timeout(230)
    expect(singer).to_be_visible()
    assert singer.evaluate("el => {const r=el.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}"), "Firefly target outside viewport"
    singer.press("Enter")
    arcade = page.get_by_role("dialog", name="Eat Your Playlist - Sky Force Edition")
    expect(arcade).to_be_visible()
    expect(arcade.get_by_role("heading", name="Congratulations, you found a hidden feature!")).to_be_visible()
    expect(arcade.locator(".orbit-tesla-tribute")).to_be_visible()
    metrics = arcade.evaluate("el => ({w:el.clientWidth,sw:el.scrollWidth,art:getComputedStyle(el.querySelector('.orbit-heading')).backgroundImage})")
    assert metrics["sw"] <= metrics["w"] + 1, f"{width}px arcade horizontal overflow {metrics}"
    assert "arcade-discovery-sky.webp" in metrics["art"], "Missing arcade title artwork"
    arcade.get_by_role("button", name="No, quiet please").click()
    expect(arcade.locator("canvas")).to_be_visible()
    coach = arcade.locator(".arcade-coach")
    expect(coach).to_be_visible()
    expect(coach).to_have_attribute("data-cue", "ready")
    assert coach.evaluate("el => el.getBoundingClientRect().bottom <= el.parentElement.querySelector('.orbit-board').getBoundingClientRect().top"), "Robot overlaps game board"
    assert coach.locator(".arcade-coach-bot").evaluate("el => getComputedStyle(el).animationName") == "none", "Robot moves with reduced motion enabled"
    arcade.get_by_role("button", name="Start game").click()
    expect(coach).to_have_attribute("data-playing", "true")
    expect(coach).to_have_attribute("data-cue", "start")
    arcade.get_by_role("button", name="Pause", exact=True).click()
    expect(coach).to_have_attribute("data-playing", "false")
    arcade.get_by_role("button", name="Restart", exact=True).click()
    expect(coach).to_have_attribute("data-cue", "ready")
    # Verify the embedded queue without contacting YouTube or starting actual audio.
    from urllib.parse import urlsplit, parse_qs
    iframe = arcade.locator(".orbit-music iframe")
    expect(iframe).to_have_count(0)
    arcade.get_by_role("button", name="Set up music", exact=True).click()
    expect(iframe).to_be_visible()
    first_url = iframe.get_attribute("src")
    assert parse_qs(urlsplit(first_url).query)["autoplay"] == ["0"], "Audio must not autoplay"
    expect(arcade.get_by_role("button", name=re.compile(r"Back to game"))).to_be_visible()
    arcade.get_by_role("button", name=re.compile(r"Back to game")).click()
    parts = urlsplit(first_url)
    ids = [parts.path.split("/")[-1]] + parse_qs(parts.query)["playlist"][0].split(",")
    assert parts.netloc == "www.youtube-nocookie.com" and len(ids) == len(set(ids)) == 42, "Invalid Joji album queue"
    arcade.get_by_role("button", name="Restart", exact=True).click()
    expect(iframe).to_have_attribute("src", first_url)
    arcade.get_by_role("button", name="Music off", exact=True).click()
    expect(iframe).to_have_count(0)
    arcade.get_by_role("button", name="Set up music", exact=True).click()
    expect(iframe).to_be_visible()
    new_url = iframe.get_attribute("src")
    new_parts = urlsplit(new_url)
    new_ids = [new_parts.path.split("/")[-1]] + parse_qs(new_parts.query)["playlist"][0].split(",")
    assert set(new_ids) == set(ids) and new_ids != ids, "Music did not reshuffle on opt-in"
    metrics = arcade.evaluate("el => ({w:el.clientWidth,sw:el.scrollWidth})")
    assert metrics["sw"] <= metrics["w"] + 1, f"{width}px arcade music layout overflow {metrics}"
    arcade.get_by_role("button", name="Close game").click()
    expect(arcade).not_to_be_visible()
    # Confirm the visible red firefly also opens the game via pointer/touch target.
    assert singer.evaluate("""el => {
        const r=el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
    }"""), "Visible singer must receive the tap"
    singer.click()
    expect(arcade).to_be_visible()
    secret = arcade.locator(".orbit-secret button")
    secret.focus()
    expect(arcade.get_by_role("tooltip")).to_contain_text("triple punch!")
    secret.click()
    expect(arcade.locator(".orbit-boss-state")).to_be_visible()
    expect(arcade.locator(".orbit-shields strong")).to_have_attribute("data-state", "armed")
    expect(arcade.locator(".orbit-stats")).to_contain_text("Scores off")
    expect(arcade.locator(".arcade-coach-name")).to_have_text("Tesla Bot")
    expect(iframe).to_have_count(0)
    arcade.locator(".orbit-pulse").click()
    expect(arcade.locator(".orbit-pulse")).to_be_disabled()
    arcade.get_by_role("button", name="Normal game", exact=True).click()
    expect(arcade.locator(".orbit-boss-state")).to_have_count(0)
    expect(arcade.get_by_role("button", name="Start game")).to_be_visible()
    arcade.get_by_role("button", name="Close game").click()
    expect(arcade).not_to_be_visible()


def check_private_invitation(browser, url, width, height):
    """Exercise a fictional approved account without contacting Supabase."""
    import base64, json, time
    user = {"id": "00000000-0000-4000-8000-000000000021", "email": "invitation-fixture@example.test"}
    claims = base64.urlsafe_b64encode(json.dumps({"exp": int(time.time()) + 3600}).encode()).decode()
    session = {"access_token": "fixture." + claims + ".fixture", "user": user}
    payload = {"date":"Friday, January 8, 2027 · 7:00 PM","from":"A fictional invitation","title":"Fixture dining",
               "label":"Dinner for two","message":["A fictional first paragraph.","A fictional second paragraph."],
               "reservationTitle":"Fixture reservation","reservationName":"2 guests · Fixture guest",
               "address":"123 Example Street","phone":"555-0100","chefTitle":"Meet the fixture chef",
               "chefText":"A fictional description for layout testing.","greeting":"Enjoy your dinner"}
    context = browser.new_context(viewport={"width":width,"height":height}, reduced_motion="reduce", device_scale_factor=1)
    context.add_init_script("sessionStorage.setItem(" + json.dumps("newspaper-session:solafliy") + "," + json.dumps(json.dumps(session)) + ")")
    reads = []
    def mock(route):
        req = route.request
        if ".supabase.co/" not in req.url:
            route.abort()
            return
        headers = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET, POST, OPTIONS",
                   "Access-Control-Allow-Headers":"authorization, apikey, content-type, prefer"}
        if req.method == "OPTIONS":
            route.fulfill(status=204,headers=headers)
        elif "/auth/v1/user" in req.url:
            route.fulfill(json=user,headers=headers)
        elif "/rest/v1/rpc/newspaper_account_access" in req.url:
            route.fulfill(json=True,headers=headers)
        elif "/rest/v1/solafliy_private_invitation?select=can_accept:payload->>canAccept" in __import__("urllib.parse", fromlist=["unquote"]).unquote(req.url):
            assert req.headers.get("authorization","").startswith("Bearer ")
            route.fulfill(json=[{"can_accept":"false"}],headers=headers)
        elif "/rest/v1/solafliy_private_invitation" in req.url:
            reads.append(req.url)
            assert req.headers.get("authorization","").startswith("Bearer ")
            route.fulfill(json=[{"payload":payload}],headers=headers)
        elif "/rest/v1/newspaper_desk" in req.url and req.method == "GET":
            route.fulfill(json=[],headers=headers)
        else:
            route.abort()
    context.route("https://**/*",mock)
    page=context.new_page()
    page.set_default_timeout(8000)
    try:
        page.goto(url,wait_until="domcontentloaded")
        page.locator("main[data-topic]").wait_for()
        expect(page.locator(".masthead-account")).to_contain_text(user["email"])
        assert not reads, "Private invitation fetched before discovery"
        page.get_by_role("button",name="D flip-flop").click()
        invitation=page.get_by_role("dialog",name="Private invitation")
        expect(invitation.locator(".gift-date")).to_have_text(payload["date"])
        assert len(reads)==1
        expect(invitation.get_by_role("button",name="Accept invitation",exact=False)).to_have_count(0)
        expect(invitation.locator(".gift-message p").first).to_have_text(payload["message"][0])
        reservation=invitation.locator(".gift-reservation")
        expect(reservation.locator(".gift-reservation-details")).not_to_be_visible()
        card=invitation.locator(".christmas-card")
        metrics=card.evaluate("el => ({h:el.clientHeight,sh:el.scrollHeight,w:el.clientWidth,sw:el.scrollWidth})")
        assert metrics["sw"]<=metrics["w"]+1, f"{width}px private gift overflow {metrics}"
        if width>=1000:
            assert metrics["sh"]<=metrics["h"]+1, f"{width}px private gift requires scrolling {metrics}"
        reservation.locator("summary").click()
        expect(reservation).to_contain_text("Fixture guest")
        invitation.locator(".gift-chef summary").click()
        expect(invitation.locator(".gift-chef p")).to_be_visible()
        invitation.get_by_role("button",name="Close invitation").click()
        expect(invitation).not_to_be_visible()
        expect(page.locator(".gift-reservation")).to_have_count(0)
    finally:
        context.close()


def check_uat_navigation(page, width):
    nav=page.locator(".masthead-primary-nav")
    expect(nav).to_be_visible()
    page.get_by_role("button",name="Appearance",exact=True).click()
    # Mobile controls may scroll into view; compare document-relative positions,
    # not viewport bounding boxes that move when the page scrolls.
    geometry = "el=>{const r=el.getBoundingClientRect();return [r.left+scrollX,r.top+scrollY,r.width,r.height]}"
    before=nav.evaluate(geometry)
    for name in ("None","Scrungle Dog"):
        page.get_by_role("radio",name=name,exact=True).check()
        after=nav.evaluate(geometry)
        assert all(abs(a-b)<=1 for a,b in zip(before,after)), f"{width}px companion moved navigation: {before} -> {after}"
    colors=set()
    for name in ("Midnight","Forest","Graphite","Plum","Deep ocean","Espresso"):
        page.get_by_role("button",name=name,exact=True).click()
        colors.add(page.locator("html").evaluate("el => getComputedStyle(el).backgroundColor"))
        check_width(page,f"{width}px {name} palette")
    assert len(colors)==6, "Reading palettes do not produce distinct backgrounds"
    # Fireflies preference governs both particles and the red arcade entrance.
    page.get_by_role("button",name="Restore default appearance",exact=True).click()
    page.get_by_role("checkbox",name="Fireflies",exact=True).uncheck()
    page.get_by_role("checkbox",name="Rain",exact=True).check()
    page.get_by_role("button",name="Close appearance",exact=True).click()
    singer=page.get_by_role("button",name="Singing firefly")
    expect(singer).to_have_count(0)
    expect(page.locator(".firefly-field")).to_have_count(0)
    page.reload(wait_until="domcontentloaded")
    page.locator("main[data-topic]").wait_for()
    expect(singer).to_have_count(0)
    page.get_by_role("button",name="Appearance",exact=True).click()
    page.get_by_role("button",name="Turn effects off",exact=True).click()
    page.get_by_role("button",name="Close appearance",exact=True).click()
    expect(singer).to_have_count(0)
    page.get_by_role("button",name="Appearance",exact=True).click()
    page.get_by_role("checkbox",name="Fireflies",exact=True).check()
    page.get_by_role("button",name="Close appearance",exact=True).click()
    expect(singer).to_be_visible()
    page.reload(wait_until="domcontentloaded")
    page.locator("main[data-topic]").wait_for()
    expect(singer).to_be_visible()
    assert singer.evaluate("el=>{const r=el.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}"),f"{width}px red firefly not discoverable after reload"
    page.get_by_role("button",name="Appearance",exact=True).click()
    expect(page.get_by_role("checkbox",name="Fireflies",exact=True)).to_be_checked()
    page.get_by_role("checkbox",name="Fireflies",exact=True).uncheck()
    page.get_by_role("button",name="Close appearance",exact=True).click()
    expect(singer).to_have_count(0)
    page.reload(wait_until="domcontentloaded")
    page.locator("main[data-topic]").wait_for()
    expect(singer).to_have_count(0)
    page.get_by_role("button",name="Appearance",exact=True).click()
    page.get_by_role("button",name="Restore default appearance",exact=True).click()
    page.get_by_role("button",name="Close appearance",exact=True).click()


def check_private_travel(browser, url, width):
    # A fake account and fictional details; no real sign-in or network writes.
    import base64
    import json
    import time
    from datetime import datetime, timedelta, timezone
    site = "ti" if TI else "solafliy"
    key = "ti-flight-tracker" if TI else "solafliy:flight-tracker"
    user = {"id": "00000000-0000-4000-8000-000000000001", "email": "fixture@example.test"}
    claims = base64.urlsafe_b64encode(json.dumps({"exp": int(time.time()) + 3600}).encode()).decode()
    session = {"access_token": "fixture." + claims + ".fixture", "user": user}
    start = datetime.now(timezone.utc) + timedelta(days=10)
    flights = []
    for i, (a, b) in enumerate([("COS", "ATL"), ("ATL", "FCO"), ("FCO", "CTA"), ("CTA", "FCO"), ("FCO", "ATL")]):
        dep = start + timedelta(days=i)
        flights.append({"id": "fixture-" + str(i), "number": "AF" + str(200+i), "from": a, "to": b,
                        "departure": dep.isoformat(), "arrival": (dep + timedelta(hours=2)).isoformat(), "airline": "Fixture airline"})
    note = "Fictional fixture note. " * 25
    desk = {"version": 1, "trips": [{"id": "fixture", "name": "Long fictional itinerary name for a mobile wrapping check",
            "traveler": "Fixture traveler", "status": "Booked", "bookingNote": note, "flights": flights, "hotels":[{"id":"hotel-a","name":"Fixture Hotel","checkIn":"2027-02-07","checkOut":"2027-02-19"},{"id":"hotel-b","name":"Fixture Hotel","checkIn":"2027-02-07","checkOut":"2027-02-19"}]}]}
    rows = {key: json.dumps(desk)}
    pet = {"id":"fixture","synced":"2026-12-01","rows":[["Basic information"],["Microchip","SAMPLE" * 15],["Weight"],["2026-12-01","9 lb"]]}

    shared_record = None
    posts = []
    context = browser.new_context(viewport={"width": width, "height": 900}, reduced_motion="reduce", device_scale_factor=1)
    context.add_init_script("sessionStorage.setItem(" + json.dumps("newspaper-session:" + site) + "," + json.dumps(json.dumps(session)) + ")")
    def mock(route):
        request = route.request
        if ".supabase.co/" not in request.url:
            route.abort()
            return
        headers = {"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
                   "Access-Control-Allow-Headers": "authorization, apikey, content-type, prefer"}
        if request.method == "OPTIONS":
            route.fulfill(status=204, headers=headers)
        elif "/rest/v1/rpc/newspaper_account_access" in request.url:
            route.fulfill(json=True, headers=headers)
        elif "/rest/v1/rpc/paper_pet_record" in request.url:
            route.fulfill(json=pet, headers=headers)
        elif "/rest/v1/rpc/paper_travel_record" in request.url:
            route.fulfill(body=json.dumps(shared_record),content_type="application/json",headers=headers)
        elif "/auth/v1/user" in request.url:
            route.fulfill(json=user, headers=headers)
        elif "/rest/v1/newspaper_desk" in request.url and request.method == "GET":
            route.fulfill(json=[{"item_key": k, "payload": {"value": v}} for k, v in rows.items()], headers=headers)
        elif "/rest/v1/newspaper_desk" in request.url and request.method == "POST":
            records = request.post_data_json
            posts.extend(records)
            for r in records:
                rows[r["item_key"]] = r["payload"]["value"]
            route.fulfill(status=201, body="", headers=headers)
        else:
            route.abort()
    context.route("https://**/*", mock)
    page = context.new_page()
    page.set_default_timeout(8000)
    try:
        page.goto(url, wait_until="domcontentloaded")
        page.locator("main[data-topic]").wait_for()
        navigate(page, "Flight Tracker")
        expect(page.get_by_role("searchbox", name="Search", exact=True)).to_be_visible()
        finder=page.locator(".journey")
        finder.get_by_role("button",name="Hotels",exact=True).click()
        expect(finder.locator("summary").filter(has_text="Fixture Hotel")).to_have_count(1)
        finder.get_by_role("button",name="Past flights",exact=True).click()
        expect(finder.get_by_text("No matches. Try a different date or traveler.",exact=True)).to_be_visible()
        finder.get_by_role("button",name="Tools",exact=True).click()
        expect(page.locator(".ft-journey-route time")).to_have_count(10)
        expect(page.locator(".ft-booking-details")).not_to_have_attribute("open", "")
        expect(page.locator(".ft-booking-details p")).not_to_be_visible()
        globe = page.locator(".ft-panel-section").filter(has=page.locator("summary > strong", has_text="Route globe"))
        globe.locator(":scope > summary").click()
        globe.get_by_role("button", name="By flight", exact=True).click()
        choices = globe.locator(".ft-map-choice")
        expect(choices).to_have_count(4)
        globe.get_by_role("button", name=re.compile("^Show more flights")).click()
        expect(choices).to_have_count(5)
        assert choices.evaluate_all("""els => els.every(el => {
            const r=el.getBoundingClientRect();
            return [...el.querySelectorAll('b, small')].every(n=>{
                const c=n.getBoundingClientRect();
                return c.bottom<=r.bottom+1 && c.top>=r.top-1 && c.right<=r.right+1;
            });
        })"""), f"{width}px: flight selector text escapes its rows"
        check_width(page, f"{width}px private flight tracker")
        page.get_by_role("navigation", name="Flight Tracker sections").get_by_role("button", name="Travel information").click()
        search = page.locator(".travel-search")
        search.get_by_role("button", name="Set up private travel vault").click()
        sample = "GLOBAL ENTRY\nUsername: fixture-login@example.test\nfictional hint\nMembership number / PASSID: SAMPLE-ID\nExpiration Date: 2031-01-02\nhttps://ttp.dhs.gov/"
        phrase = "fixture only unique test passphrase"
        search.get_by_label("Paste travel document").fill(sample)
        search.get_by_label("Create a separate passphrase").fill(phrase)
        search.get_by_label("Confirm passphrase").fill(phrase)
        search.get_by_role("button", name="Encrypt & save vault").click()
        expect(search.get_by_text("Encrypted vault saved and unlocked.")).to_be_visible()
        assert key + "-travel-vault" in rows
        assert "ciphertext" in rows[key + "-travel-vault"]
        assert "fixture-login@example.test" not in json.dumps(posts)
        assert phrase not in json.dumps(posts)
        query = search.get_by_role("searchbox")
        query.fill("global entry")
        result = search.locator(".travel-private-result")
        expect(result.get_by_text("fixture-login@example.test", exact=True)).to_be_visible()
        expect(result.get_by_text("fictional hint", exact=True)).to_be_visible()
        expect(result.get_by_role("link", name=re.compile("Official Global Entry login"))).to_be_visible()
        check_width(page, f"{width}px private search results")
        search.get_by_role("button", name="Lock", exact=True).click()
        expect(result).to_have_count(0)
        search.get_by_label("Vault passphrase").fill(phrase)
        search.get_by_role("button", name="Unlock search").click()
        expect(search.get_by_text("Vault unlocked.", exact=True)).to_be_visible()
        query.fill("global entry")
        expect(result.get_by_text("fixture-login@example.test", exact=True)).to_be_visible()
        # Reload the page to prove hydration of ciphertext, not an in-memory-only search.
        page.reload(wait_until="domcontentloaded")
        page.locator("main[data-topic]").wait_for()
        navigate(page, "Flight Tracker")
        page.get_by_role("navigation", name="Flight Tracker sections").get_by_role("button", name="Travel information").click()
        expect(search.get_by_text("Encrypted vault locked", exact=True)).to_be_visible()
        search.get_by_label("Vault passphrase").fill(phrase)
        search.get_by_role("button", name="Unlock search").click()
        expect(search.get_by_text("Vault unlocked.", exact=True)).to_be_visible()
        query.fill("global entry")
        expect(result.get_by_text("fixture-login@example.test", exact=True)).to_be_visible()
        shared_record = {"synced":"2026-12-23","sections":[{"title":"TSA PreCheck","fields":[["Known Traveler Number (KTN)","FICTIONAL-KTN"]]},{"title":"Cameron · Passport","fields":[["Passport number","FICTIONAL-PASS"]]},{"title":"Ti · Global Entry","fields":[["Login provider","Login.gov"]]}]}
        navigate(page, "Pets")
        record = page.locator(".pet-record")
        expect(record).to_be_visible()
        record.locator('input[type="search"]').fill("microchip")
        expect(record.locator(".pet-row").first).to_be_visible()
        check_width(page, f"{width}px pet results")
        expect(record.locator("button .google-action-mark")).to_have_count(0)
        navigate(page, "Flight Tracker")
        page.get_by_role("navigation", name="Flight Tracker sections").get_by_role("button", name="Travel information").click()
        shared = page.locator(".household-travel")
        expect(shared).to_be_visible()
        expect(shared.get_by_text("FICTIONAL-KTN",exact=True)).not_to_be_visible()
        shared.get_by_role("button",name="KTN",exact=True).click()
        expect(shared.get_by_text("FICTIONAL-KTN",exact=True)).to_be_visible()
        shared.get_by_role("searchbox",name="Search travel records").fill("Cameron passport")
        expect(shared.get_by_text("FICTIONAL-PASS",exact=True)).to_be_visible()
        shared.get_by_role("searchbox",name="Search travel records").fill("Global Entry")
        expect(shared.get_by_role("link",name="Login.gov",exact=True)).to_have_attribute("href","https://secure.login.gov/")
        check_width(page,f"{width}px shared travel record")
        shared.get_by_role("button",name="Hide records").click()
        expect(shared).to_have_count(0)
    finally:
        context.close()


def check_auth_navigation(browser, url, width=390, masthead=False):
    # Browser-level PKCE redirect: synthetic identity, no real provider interaction.
    import base64
    import hashlib
    import json
    import time
    from urllib.parse import urlparse, parse_qs
    user = {"id": "00000000-0000-4000-8000-000000000002", "email": "auth-fixture@example.test"}
    claims = base64.urlsafe_b64encode(json.dumps({"exp": int(time.time()) + 3600}).encode()).decode()
    auth_token = "fixture." + claims + ".fixture"
    flow = {}
    context = browser.new_context(viewport={"width": width, "height": 844}, reduced_motion="reduce", device_scale_factor=1, is_mobile=width<600, has_touch=width<600)
    headers = {"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
               "Access-Control-Allow-Headers": "authorization, apikey, content-type, prefer"}
    def mock(route):
        request = route.request
        if ".supabase.co/" not in request.url:
            route.abort()
            return
        if request.method == "OPTIONS":
            route.fulfill(status=204, headers=headers)
        elif "/auth/v1/authorize?" in request.url:
            params = parse_qs(urlparse(request.url).query)
            flow["challenge"] = params["code_challenge"][0]
            assert params["code_challenge_method"] == ["s256"]
            assert params["prompt"] == ["select_account"]
            assert "scopes" not in params
            redirect = params["redirect_to"][0]
            assert redirect == url
            route.fulfill(status=302, headers={"Location": redirect + "?code=fictional-auth-code"})
        elif "grant_type=pkce" in request.url:
            data = request.post_data_json
            assert data["auth_code"] == "fictional-auth-code"
            actual = base64.urlsafe_b64encode(hashlib.sha256(data["code_verifier"].encode()).digest()).decode().rstrip("=")
            assert actual == flow["challenge"]
            flow["exchanged"] = True
            route.fulfill(json={"access_token": auth_token, "refresh_token": "fictional-refresh"}, headers=headers)
        elif "/rest/v1/rpc/newspaper_account_access" in request.url:
            route.fulfill(json=True, headers=headers)
        elif "/auth/v1/user" in request.url:
            route.fulfill(json=user, headers=headers)
        elif "/rest/v1/solafliy_ceremony?" in request.url:
            if request.method=="PATCH" and flow.get("pair"):
                flow["term"]=request.post_data_json["term"]
            route.fulfill(json=[{"term":flow.get("term","Spring 2027")}] if flow.get("pair") else [],headers=headers)
        elif "/rest/v1/newspaper_desk" in request.url:
            route.fulfill(json=[], headers=headers)
        else:
            route.abort()
    context.route("https://**/*", mock)
    page = context.new_page()
    page.set_default_timeout(8000)
    try:
        page.goto(url, wait_until="domcontentloaded")
        page.locator("main[data-topic]").wait_for()
        if masthead:
            login = page.locator(".masthead-account").get_by_role("button", name="Sign in with Google")
            # Simulate delayed browser scroll restoration after the auth redirect.
            context.add_init_script("""if(new URLSearchParams(location.search).has('code')){const watch=new MutationObserver(()=>{if(document.querySelector('.masthead-account .masthead-email')){watch.disconnect();setTimeout(()=>window.scrollTo(0,550),350)}});watch.observe(document,{childList:true,subtree:true})}""")
        else:
            navigate(page, "Flight Tracker")
            login = page.locator(".ft-private").get_by_role("button", name="Continue with Google")
        expect(login.locator("svg.google-action-mark")).to_be_visible()
        assert login.evaluate("b=>b.scrollWidth<=b.clientWidth+1"), "Google button overflowed"
        if width<600:
            assert login.evaluate("b=>b.getBoundingClientRect().height>=44"), "Google touch target below 44px"
        if width<600:
            login.tap()
        else:
            login.click()
        expect(page.locator(".masthead-account").filter(has_text="auth-fixture@example.test").first).to_contain_text("auth-fixture@example.test", timeout=10000)
        assert flow.get("exchanged"), "PKCE code exchange did not occur"
        assert "code=" not in page.url, "authorization code not removed from the address bar"
        assert page.evaluate("() => !Object.keys(sessionStorage).some(k => k.endsWith(':pkce'))"), "PKCE proof was not removed"
        if masthead:
            expect(page.locator("main[data-topic]")).to_have_attribute("data-topic", "Overview")
            page.wait_for_timeout(1700)
            assert page.evaluate("window.scrollY <= 1"), "Login did not stay at the masthead after delayed scroll restoration"
            tour=page.get_by_role("dialog",name="Newspaper tour")
            if tour.is_visible():
                tour.get_by_role("button",name="Skip tour").click()
            page.evaluate("window.scrollTo(0,700)")
            page.wait_for_function("window.scrollY > 100")
            assert page.evaluate("window.scrollY > 100"), "Reader could not scroll after startup"
            return
        expect(page.locator("main[data-topic]")).to_have_attribute("data-topic", "Flight Tracker")
        expect(page.get_by_role("navigation", name="Flight Tracker sections")).to_be_visible()
        page.wait_for_function("window.scrollY <= 1")
        if width>=600:
            check_width(page, f"{width}px after simulated secure sign-in")
            return
        if not TI:
            tour=page.get_by_role("dialog",name="Newspaper tour")
            expect(tour).to_be_visible()
            tour.get_by_role("button",name="Next",exact=True).click()
            expect(tour).to_contain_text("2 of 7")
            tour.get_by_role("button",name="Skip tour").click()
            expect(tour).to_have_count(0)
        check_width(page, f"{width}px after simulated secure sign-in")
        if not TI:
            navigate(page,"Overview")
            check_feature_discovery(page,390,member=True)
            term=page.get_by_label("Graduation term")
            expect(page.locator(".overview-metrics")).to_contain_text("News Sections")
            expect(term).to_have_count(0)
            flow["pair"]=True
            page.evaluate("window.dispatchEvent(new Event('focus'))")
            expect(term).to_have_value("Spring 2027")
            edition=page.locator("details.feed-disclosure").filter(has=page.get_by_text("Edition Overview",exact=True))
            expect(edition).to_have_count(1)
            if edition.get_attribute("open") is None:
                edition.locator(":scope > summary").click()
            expect(term).to_be_visible()
            term.select_option("Summer 2027")
            expect(page.locator(".overview-metrics")).to_contain_text("Dec 17, 2027")
            term.select_option("Fall 2027")
            expect(term).to_have_value("Fall 2027")
            check_width(page,"390px private ceremony")
            flow["pair"]=False
            page.evaluate("window.dispatchEvent(new Event('focus'))")
            expect(term).to_have_count(0)
            expect(page.locator(".overview-metrics")).to_contain_text("News Sections")
            print("PASS private ceremony terms and non-pair fallback",flush=True)
            navigate(page,"Flight Tracker")
        page.get_by_role("button",name="Customize tabs",exact=True).click()
        prefs=page.get_by_role("region",name="Navigation preferences")
        expect(prefs.get_by_label("Favorite tab 1")).to_be_visible()
        expect(prefs.locator(".navigation-bookmarks select")).to_have_count(6)
        prefs.get_by_label("Favorite tab 1").select_option("Weather")
        prefs.get_by_role("button",name="Save favorites").click()
        expect(prefs.get_by_role("status")).to_contain_text("Saved to your account.")
        expect(page.get_by_role("navigation",name="Newspaper sections").get_by_role("button",name="Weather",exact=True)).to_be_visible()
        prefs.get_by_role("button",name="Restore navigation defaults").click()
        expect(prefs.get_by_label("Active layout")).to_have_value("")
        check_width(page,"390px navigation favorites in separate control")

    finally:
        context.close()


def check_feature_discovery(page, width, member=False):
    directory=page.locator(".feature-discovery")
    directory.locator("summary").click()
    field=directory.get_by_role("searchbox",name="Find a feature")
    expect(field).to_be_visible()
    field.fill("Jane Street")
    expect(directory.get_by_role("button",name=re.compile("Quantitative Finance"))).to_be_visible()
    field.fill("vehicle repair")
    expect(directory.get_by_role("button",name=re.compile("The Garage"))).to_be_visible()
    field.fill("My Desk")
    expect(directory.get_by_role("button",name=re.compile("My Desk"))).to_have_count(1 if member else 0)
    field.fill("PDF")
    expect(directory.get_by_role("button",name=re.compile("Toolbelt"))).to_have_count(1 if member else 0)
    field.fill("unmatched xyz")
    expect(directory.get_by_text("No matching features.",exact=False)).to_be_visible()
    check_width(page,f"{width}px feature discovery")
    directory.locator("summary").click()
    page.get_by_role("button",name=re.compile("^Help")).click()
    help_dialog=page.get_by_role("dialog",name="Help and feedback")
    help_dialog.get_by_text("Explore features",exact=True).click()
    help_dialog.get_by_role("searchbox",name="Find a feature").fill("car repair")
    help_dialog.get_by_role("button",name=re.compile("The Garage")).click()
    expect(page.locator("main[data-topic]")).to_have_attribute("data-topic","The Garage")
    expect(help_dialog).not_to_be_visible()
    check_width(page,f"{width}px directory navigation")
    navigate(page,"Overview")


def check_nav_disclosure(page):
    trigger = page.locator(".compact-nav-trigger, .cam-nav-trigger")
    expect(trigger).to_have_attribute("aria-expanded", "false")
    trigger.hover()
    expect(trigger).to_have_attribute("aria-expanded", "false")
    trigger.click()
    drawer = page.locator("dialog.nav-drawer[open]")
    expect(drawer).to_be_visible()
    expect(trigger).to_have_attribute("aria-expanded", "true")
    assert page.evaluate("getComputedStyle(document.body).position") == "fixed"
    rect = drawer.bounding_box()
    point = next(((x,y) for x,y in [(1,1),(page.viewport_size["width"]-2,1),(1,page.viewport_size["height"]-2)] if not (rect["x"]<=x<=rect["x"]+rect["width"] and rect["y"]<=y<=rect["y"]+rect["height"])), None)
    if point:
        page.mouse.click(*point)
        expect(drawer).to_be_visible()
    drawer.get_by_role("button", name="Close navigation", exact=True).click()
    expect(drawer).to_have_count(0)
    expect(trigger).to_have_attribute("aria-expanded", "false")
    expect(trigger).to_be_focused()
    trigger.click()
    expect(drawer).to_be_visible()
    page.keyboard.press("Escape")
    expect(trigger).to_have_attribute("aria-expanded", "false")
    expect(trigger).to_be_focused()


def check_engineering_flow(page, width):
    flow = page.locator(".engineering-flow")
    expect(flow).to_have_count(1)
    expect(flow.locator(".engineering-flow-box strong")).to_have_text(
        ["INPUT", "CONDITION", "PROCESS", "OUTPUT", "VERIFY"])
    expect(flow.locator(".engineering-flow-link")).to_have_count(4)
    flow.scroll_into_view_if_needed()
    # The guest audit uses reduced motion; do not autoplay.
    expect(flow).to_have_attribute("data-phase", "-1")
    check_width(page, f"{width}px engineering flow")
    cards = flow.locator(".engineering-flow-box")
    first, second = cards.nth(0).bounding_box(), cards.nth(1).bounding_box()
    assert first and second
    if width <= 390:
        assert second["y"] > first["y"], "Mobile flow must read vertically"
    elif width == 1440:
        assert second["x"] > first["x"], "Desktop flow must read left-to-right"
    if width in (390, 1440):
        flow.get_by_role("button", name="Run flow").click()
        expect(cards.nth(0)).to_have_attribute("data-state", "active")
        expect(flow.locator(".engineering-flow-link").nth(0)).to_have_attribute("data-state", "active")
        expect(cards.nth(1)).to_have_attribute("data-state", "active")
        expect(cards.nth(0)).to_have_attribute("data-state", "complete")
        flow.get_by_role("button", name="Pause flow").click()
        expect(flow).to_have_attribute("data-running", "false")
        flow.get_by_role("button", name="Resume flow").click()
        expect(flow).to_have_attribute("data-phase", "10", timeout=10000)
        expect(flow.get_by_role("button", name="Replay flow")).to_be_visible()
        expect(cards.nth(4)).to_have_attribute("data-state", "complete")


def check_listening_player(browser, url):
    """Exercise production CSP with a mock public pick and both allowed player hosts."""
    from urllib.parse import urlparse, parse_qs
    context = browser.new_context(viewport={"width": 390, "height": 900}, reduced_motion="reduce", device_scale_factor=1)
    requested = []
    def mock(route):
        request = route.request
        parts = urlparse(request.url)
        if request.method == "OPTIONS" and ".supabase.co" in parts.netloc:
            route.fulfill(status=204, headers={"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "authorization, apikey, content-type, prefer"})
        elif "/rest/v1/newspaper_listening?" in request.url:
            route.fulfill(json=[{"newspaper": "ti" if TI else "solafliy", "track_keys": ["spotify:7hMBSsxqLhQi2stjZn9pVz"], "track_labels": ["Example song"], "track_artists": ["Example artist"], "track_notes": [""], "track_video_matches": {"spotify:7hMBSsxqLhQi2stjZn9pVz": "abcdefghijk"}, "version": 1}], headers={"Access-Control-Allow-Origin": "*"})
        elif parts.netloc in ("www.youtube-nocookie.com", "www.youtube.com") and parts.path == "/embed/abcdefghijk":
            requested.append(parts)
            route.fulfill(status=200, content_type="text/html", body="<html><body>Mock video controls</body></html>")
        else:
            route.abort()
    context.route("https://**/*", mock)
    page = context.new_page()
    try:
        page.goto(url, wait_until="domcontentloaded")
        rotation = page.locator(".listening-now")
        expect(rotation.locator(".listening-toggle")).to_contain_text("Example song")
        rotation.locator(".listening-toggle").click()
        rotation.get_by_role("button", name="Play Here", exact=True).click()
        frame = rotation.locator("iframe")
        expect(frame).to_be_visible()
        expect(page.frame_locator(".listening-now iframe").get_by_text("Mock video controls")).to_be_visible()
        assert requested and requested[-1].netloc == "www.youtube-nocookie.com", "Production CSP blocked privacy-enhanced YouTube"
        assert parse_qs(requested[-1].query)["playsinline"] == ["1"]
        assert parse_qs(requested[-1].query)["origin"] == [urlparse(url).scheme + "://" + urlparse(url).netloc]
        assert frame.get_attribute("referrerpolicy") == "strict-origin-when-cross-origin"
        assert frame.bounding_box()["height"] >= 200, "YouTube frame is too small"
        expect(rotation.get_by_role("link", name="Open YouTube", exact=True)).to_have_count(1)
        rotation.get_by_role("button", name="Retry Player").click()
        expect(frame).to_have_attribute("src", re.compile(r"^https://www\.youtube\.com/embed/"))
        expect(page.frame_locator(".listening-now iframe").get_by_text("Mock video controls")).to_be_visible()
        assert requested[-1].netloc == "www.youtube.com", "Production CSP blocked alternate YouTube"
        expect(rotation.get_by_role("link", name="Open YouTube", exact=True)).to_have_count(1)
        check_width(page, "390px current rotation player")
        rotation.get_by_role("button", name="Close Player").click()
        expect(frame).to_have_count(0)
    finally:
        context.close()


def check_job_application(browser, url):
    """Verify saved-job editing and account persistence with a fictional account."""
    import base64
    import json
    import time
    site = "ti" if TI else "solafliy"
    key = "ti-saved-jobs" if TI else "solafliy:saved"
    user = {"id": "00000000-0000-4000-8000-000000000001", "email": "fixture@example.test"}
    claims = base64.urlsafe_b64encode(json.dumps({"exp": int(time.time()) + 3600}).encode()).decode()
    session = {"access_token": "fixture." + claims + ".fixture", "user": user}
    job = {"title": "Fixture Engineer", "url": "https://example.test/role", "kind": "job", "manual": True, "note": "Original note"}
    other = {"title": "Another job", "url": "https://example.test/other", "kind": "job", "manual": True}
    rows = {key: json.dumps([job, other] if TI else {"job:fixture": job, "job:other": other})}
    context = browser.new_context(viewport={"width": 390, "height": 900}, reduced_motion="reduce", device_scale_factor=1)
    context.add_init_script("sessionStorage.setItem(" + json.dumps("newspaper-session:" + site) + "," + json.dumps(json.dumps(session)) + ")")
    def mock(route):
        request = route.request
        if ".supabase.co/" not in request.url:
            route.abort()
            return
        headers = {"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "authorization, apikey, content-type, prefer"}
        if request.method == "OPTIONS":
            route.fulfill(status=204, headers=headers)
        elif "/rest/v1/rpc/newspaper_account_access" in request.url:
            route.fulfill(json=True, headers=headers)
        elif "/auth/v1/user" in request.url:
            route.fulfill(json=user, headers=headers)
        elif "/rest/v1/newspaper_desk" in request.url and request.method == "GET":
            route.fulfill(json=[{"item_key": k, "payload": {"value": v}} for k, v in rows.items()], headers=headers)
        elif "/rest/v1/newspaper_desk" in request.url and request.method == "POST":
            for record in request.post_data_json:
                rows[record["item_key"]] = record["payload"]["value"]
            route.fulfill(status=201, body="", headers=headers)
        else:
            route.abort()
    context.route("https://**/*", mock)
    page = context.new_page()
    page.set_default_timeout(10000)
    try:
        page.goto(url, wait_until="domcontentloaded")
        page.locator("main[data-topic]").wait_for()
        page.get_by_role("button", name=re.compile("^My Desk")).first.click()
        editor = page.locator(".job-application").first
        expect(editor).to_contain_text("Not Started")
        editor.get_by_role("button", name="Edit Application").click()
        editor.get_by_label("Role Title").fill("Fixture Cyber Engineer")
        editor.get_by_label("Employer").fill("Fixture Employer")
        editor.get_by_label("Status").select_option("Applied")
        editor.get_by_label("Date Applied").fill("2020-01-02")
        editor.get_by_label("Requisition ID").fill("REQ-123")
        editor.get_by_label("Notes").fill("Updated note")
        for width in (320, 390, 768):
            page.set_viewport_size({"width": width, "height": 900})
            check_width(page, f"{width}px saved application editor")
            bounds = editor.locator(".application-form").evaluate("""form => {
              const f = form.getBoundingClientRect();
              return [...form.querySelectorAll('input,select,textarea')].map(e => {
                const r = e.getBoundingClientRect();
                const l = e.parentElement.getBoundingClientRect();
                return {label:e.parentElement.innerText, left:r.left, right:r.right, valid:r.left >= Math.max(f.left,l.left)-1 && r.right <= Math.min(f.right,l.right)+1};
              });
            }""")
            assert all(x["valid"] for x in bounds), f"Application controls overflow at {width}px: {bounds}"
        page.set_viewport_size({"width":390,"height":900})
        editor.get_by_role("button", name="Save Changes").click()
        expect(editor.get_by_text("Application updated.", exact=True)).to_be_visible()
        expect(editor).to_contain_text("Applied Jan 2, 2020")
        expect(editor).to_contain_text("REQ-123")
        persisted = json.loads(rows[key])
        saved = persisted[0] if TI else persisted["job:fixture"]
        peer = persisted[1] if TI else persisted["job:other"]
        assert saved["url"] == job["url"] and saved["title"] == "Fixture Cyber Engineer"
        assert saved["applicationStatus"] == "Applied" and saved["dateApplied"] == "2020-01-02" and saved["note"] == "Updated note"
        assert peer == other, "Updating one application modified another saved job"
        search = page.get_by_label("Search Applications")
        status_filter = page.get_by_label("Filter by Status")
        search.fill("REQ-123")
        expect(page.locator(".job-application")).to_have_count(1)
        expect(page.locator(".job-application").first).to_contain_text("REQ-123")
        status_filter.select_option("Expired")
        expect(page.locator(".job-application")).to_have_count(0)
        status_filter.select_option("Applied")
        expect(page.locator(".job-application")).to_have_count(1)
        page.get_by_role("button",name="Clear Filters").click()
        expect(page.locator(".job-application")).to_have_count(2)
        status_filter.select_option("Not Started")
        expect(page.locator(".job-application")).to_have_count(1)
        expect(page.locator(".job-application").first).to_contain_text("Not Started")
        page.get_by_role("button",name="Clear Filters").click()
        page.reload(wait_until="domcontentloaded")
        page.locator("main[data-topic]").wait_for()
        if not page.locator(".job-application").count():
            page.get_by_role("button", name=re.compile("^My Desk")).first.click()
        expect(page.locator(".job-application").first).to_contain_text("REQ-123")
    finally:
        context.close()



def check_archive_labs(browser, url, width):
    """Use actual built puzzle assets and a fictional account; never open a solution."""
    import base64
    import json
    import time
    user = {"id": "00000000-0000-4000-8000-000000000071", "email": "puzzle-fixture@example.test"}
    claims = base64.urlsafe_b64encode(json.dumps({"exp": int(time.time())+3600}).encode()).decode()
    session = {"access_token": "fixture."+claims+".fixture", "user": user}
    context = browser.new_context(viewport={"width":width,"height":900}, reduced_motion="reduce", device_scale_factor=1)
    context.add_init_script("sessionStorage.setItem(" + json.dumps("newspaper-session:solafliy") + "," + json.dumps(json.dumps(session)) + ")")
    rows = {}
    def mock(route):
        req = route.request
        if ".supabase.co/" not in req.url:
            route.abort()
            return
        headers = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type, prefer"}
        if req.method=="OPTIONS":
            route.fulfill(status=204,headers=headers)
        elif "/rest/v1/rpc/newspaper_account_access" in req.url:
            route.fulfill(json=True,headers=headers)
        elif "/auth/v1/user" in req.url:
            route.fulfill(json=user,headers=headers)
        elif "/rest/v1/newspaper_desk" in req.url and req.method=="GET":
            route.fulfill(json=[{"item_key":k,"payload":{"value":v}} for k,v in rows.items()],headers=headers)
        elif "/rest/v1/newspaper_desk" in req.url and req.method=="POST":
            for rec in req.post_data_json:
                rows[rec["item_key"]]=rec["payload"]["value"]
            route.fulfill(status=201,body="",headers=headers)
        else:
            route.abort()
    context.route("https://**/*",mock)
    page = context.new_page()
    page.set_default_timeout(15000)
    page.on("dialog", lambda dialog: dialog.accept())
    try:
        page.goto(url,wait_until="domcontentloaded")
        expect(page.locator(".masthead-account")).to_contain_text(user["email"])
        navigate(page,"Quantitative Finance")
        puzzle=page.locator(".jane-street-puzzle")
        expect(puzzle.get_by_text("The Art of Problem Solving",exact=True)).to_be_visible()
        archive=puzzle.locator(".jsp-archive")
        archive.locator(":scope > summary").click()
        data=json.loads((ROOT/"dist/data/jane-street-archive.json").read_text())
        entries={item["month"]:item for item in data["items"]}
        test_months=["2026-11","2026-07","2025-05","2024-12"]
        asset_count=0
        for month in test_months:
            item=entries.get(month)
            assert item, "Missing archive entry "+month
            archive.get_by_label("Search").fill(item["title"])
            row=archive.locator(".jsp-archive-row").filter(has_text=item["title"]).first
            expect(row).to_be_visible()
            expect(row.get_by_role("link",name="Open Official Solution")).to_have_count(0)
            row.get_by_role("button",name="Load Lab" if month>="2025-01" else "Load Puzzle",exact=True).click()
            expect(puzzle.locator(".jsp-title h4")).to_have_text(item["title"])
            expect(puzzle.get_by_role("link",name="Open Original Puzzle")).to_have_attribute("href",item["puzzleUrl"])
            workspace=puzzle.locator(".jsp-materials")
            expect(workspace).to_be_visible()
            path=ROOT/"dist/data/jane-street-labs"/(month+".json")
            manifest=json.loads(path.read_text()) if path.exists() else {}
            sheets=manifest.get("sheets",[])
            if sheets:
                expect(workspace.locator(".jsp-sheet")).to_have_count(len(sheets))
                workspace.locator(".jsp-sheet-library > summary").click()
                first=workspace.locator(".jsp-sheet img").first
                expect(first).to_be_visible()
                first.scroll_into_view_if_needed()
                page.wait_for_function("el=>el.complete&&el.naturalWidth>0",arg=first.element_handle(),timeout=15000)
                assert "/"+month+"/" in first.get_attribute("src"), "Wrong month's asset"
                asset_count+=1
                workspace.get_by_role("button",name="Move / edit sheet").first.click()
                expect(workspace.locator("canvas")).to_be_visible()
            else:
                expect(workspace.get_by_text("Open the original puzzle for its complete wording.",exact=False)).to_be_visible()
            guide=puzzle.locator(".jsp-guided-study")
            expect(puzzle.get_by_role("link",name="Open Official Solution")).to_have_count(0)
            if month>="2025-01":
                expect(guide.get_by_role("button",name="Load Guided Study")).to_be_visible()
                expect(guide.locator("table")).to_have_count(0)
                expect(guide.get_by_role("link",name="Read official solution")).to_have_count(0)
                guide.get_by_role("button",name="Load Guided Study").click()
                expect(guide.locator("table")).to_be_visible()
                inputs=guide.locator("tbody input")
                assert inputs.count()>0 and all(v=="" for v in inputs.evaluate_all("els=>els.map(e=>e.value)")), "Worksheet was not blank"
                expect(guide.get_by_role("link",name="Read official solution")).not_to_be_visible()
                check_width(page,f"{width}px {month} blank guided worksheet")
                guide.get_by_role("button",name="Return to Independent Solve").click()
                expect(guide.locator("table")).to_have_count(0)
            else:
                expect(guide).to_have_count(0)
            check_width(page,f"{width}px {month} independent archive puzzle")
            print(f"PASS {width}px archive {month}: {'source image loaded' if sheets else 'original puzzle link and blank desk'}; spoiler gate",flush=True)
        if (ROOT/"dist/data/jane-street-labs").exists():
            assert asset_count>=1,"Expected at least one actual archived puzzle image"
        puzzle.get_by_role("button",name="Return to Current Puzzle").click()
        expect(puzzle.get_by_role("link",name="Open Current Puzzle")).to_be_visible()
        expect(puzzle.locator(".jsp-guided-study")).to_have_count(0)
        print(f"PASS {width}px archive returned to independent current puzzle",flush=True)
    finally:
        context.close()


def check_puppy_meadow(browser, url, width):
    """Guest, other approved account, and invitation recipient, using only fixture data."""
    import base64, json, time
    for role in ("guest", "other", "recipient"):
        context = browser.new_context(viewport={"width":width,"height":900}, reduced_motion="reduce")
        user={"id":"00000000-0000-4000-8000-000000000031","email":"meadow-fixture@example.test"}
        if role != "guest":
            claims=base64.urlsafe_b64encode(json.dumps({"exp":int(time.time())+3600}).encode()).decode()
            session={"access_token":"fixture."+claims+".fixture","user":user}
            context.add_init_script("sessionStorage.setItem('newspaper-session:solafliy',"+json.dumps(json.dumps(session))+")")
        reads=[]
        def mock(route):
            req=route.request
            headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type, prefer"}
            if req.method=="OPTIONS": route.fulfill(status=204,headers=headers)
            elif "/auth/v1/user" in req.url: route.fulfill(json=user,headers=headers)
            elif "/rest/v1/rpc/newspaper_account_access" in req.url: route.fulfill(json=True,headers=headers)
            elif "/rest/v1/newspaper_desk" in req.url: route.fulfill(json=[],headers=headers)
            elif "/rest/v1/solafliy_private_invitation?select=recipient_email" in req.url:
                assert role!="guest" and req.headers.get("authorization","").startswith("Bearer ")
                reads.append(req.url)
                route.fulfill(json=[{"recipient_email":user["email"]}] if role=="recipient" else [],headers=headers)
            else: route.abort()
        context.route("https://**/*",mock)
        page=context.new_page()
        try:
            page.goto(url,wait_until="domcontentloaded")
            page.locator("main[data-topic]").wait_for()
            if role!="guest": expect(page.locator(".masthead-account")).to_contain_text(user["email"])
            navigate(page,"The Human Element")
            meadow=page.get_by_role("region",name="Puppy meadow",exact=True)
            scene=meadow.get_by_role("region",name="Animated Maltese meadow")
            expect(scene).to_be_visible()
            expect(scene.locator(".meadow-dog")).to_have_count(2)
            check_width(page,f"{width}px {role} puppy meadow")
            assert meadow.locator(".meadow-wrap").evaluate("el=>el.scrollWidth<=el.clientWidth+1"), "Meadow controls overflow the panel"
            meadow.get_by_role("button",name="Hide Puppies").click()
            expect(scene).to_have_count(0)
            meadow.get_by_role("button",name="Show Puppies").click()
            expect(scene).to_be_visible()
            meadow.locator(".meadow-settings summary").click()
            meadow.locator(".meadow-config select").nth(0).select_option("fall")
            meadow.locator(".meadow-config select").nth(1).select_option("rain")
            expect(scene).to_have_attribute("data-season","fall")
            expect(scene).to_have_attribute("data-weather","rain")
            meadow.locator(".meadow-config select").nth(0).select_option("winter")
            meadow.locator(".meadow-config select").nth(1).select_option("snow")
            expect(scene).to_have_attribute("data-frozen","true")
            expect(scene).to_have_attribute("data-season","winter")
            meadow.locator(".meadow-config select").nth(1).select_option("hail")
            expect(scene.locator(".howie-coat")).to_have_attribute("data-outfit","christmas")
            if role=="recipient":
                expect(meadow.get_by_role("button",name="Plushie",exact=True)).to_be_visible()
                expect(meadow.get_by_role("button",name="Give Howie a Treat",exact=True)).to_be_visible()
                assert reads
                page.get_by_role("button",name="Sign out",exact=True).first.click()
                expect(page.get_by_role("button",name="Sign in with Google",exact=True)).to_be_visible()
                navigate(page,"The Human Element")
                expect(meadow.get_by_role("button",name="Plushie",exact=True)).to_have_count(0)
            else:
                expect(meadow.get_by_role("button",name="Plushie",exact=True)).to_have_count(0)
                expect(meadow.get_by_role("button",name="Give little dog a treat",exact=True)).to_be_visible()
                if role=="guest": assert not reads
        finally: context.close()
        print(f"PASS {width}px {role} meadow visibility, seasons, collapse, and privacy",flush=True)

def main():
    with tempfile.TemporaryDirectory() as tmp:
        Path(tmp, SITE).symlink_to(ROOT / "dist", target_is_directory=True)
        handler = functools.partial(QuietHandler, directory=tmp)
        with http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            url = f"http://127.0.0.1:{server.server_port}/{SITE}/"
            with sync_playwright() as pw:
                chrome = shutil.which("google-chrome") or shutil.which("google-chrome-stable")
                browser = pw.chromium.launch(executable_path=chrome, headless=True)
                if "--meadow-only" in __import__("sys").argv:
                    for width in (390,1440):
                        check_puppy_meadow(browser,url,width)
                    browser.close()
                    return
                if "--garage-only" in __import__("sys").argv:
                    from garage_browser import check_garage
                    for width in (390, 1440):
                        check_garage(browser,url,width,check_width,navigate)
                    browser.close()
                    return
                failures = []
                for width in (320, 390, 768, 1440):
                    context = browser.new_context(viewport={"width": width, "height": 900},
                                                  reduced_motion="reduce", device_scale_factor=1)
                    # Deterministic, guest-only layout: no real calendar/account requests.
                    context.route("https://**/*", lambda route: route.abort())
                    page = context.new_page()
                    page.set_default_timeout(8000)
                    page.goto(url, wait_until="domcontentloaded")
                    page.locator("main[data-topic]").wait_for()
                    try:
                        navigate(page, "Feed" if TI else "Overview")
                        feed_edges = page.locator('main[data-topic] > :is(.cam-topic-nav,.edition-status,.feed-disclosure,.section-guide,.feature-discovery,.priority-brief,.brief-layout,.pair-recommendations,.reading-filter)').evaluate_all("""els => els
                            .filter(el => el.getClientRects().length && el.offsetHeight)
                            .map(el => [el.className, el.getBoundingClientRect().left, el.getBoundingClientRect().width])""")
                        assert len(feed_edges) >= 2, feed_edges
                        for _, left, span in feed_edges:
                            assert abs(left - feed_edges[0][1]) < 2 and abs(span - feed_edges[0][2]) < 2, feed_edges
                            assert span >= width * 0.90 and left >= 0 and left + span <= width + 1, feed_edges
                            assert abs(left - (width - left - span)) < 2, feed_edges
                        print(f"PASS {width}px aligned feed {feed_edges}", flush=True)
                        check_nav_disclosure(page)
                        if not TI:
                            expect(page.locator("details.feed-disclosure:has(.overview-metrics) > summary")).to_have_text("Edition Overview")
                            expect(page.locator(".overview-metrics")).not_to_contain_text("commencement")
                            expect(page.get_by_label("Graduation term")).to_have_count(0)
                            check_uat_navigation(page,width)
                            navigate(page,"Overview")
                            check_feature_discovery(page,width)
                        print(f"PASS {width}px intuitive navigation disclosure", flush=True)
                    except Exception as exc:
                        failures.append(f"{width}px navigation disclosure: {exc}")
                    try:
                        help_button=page.get_by_role("button",name=re.compile(r"^Help.*Updates"))
                        expect(help_button).to_be_visible()
                        help_button.click()
                        dialog=page.get_by_role("dialog",name="Help and feedback")
                        expect(dialog).to_be_visible()
                        dev_notes=dialog.get_by_role("region",name="Development Notes")
                        expect(dev_notes.get_by_role("heading",name="Feature freeze")).to_be_visible()
                        expect(dev_notes.locator("time")).to_have_text("December 22, 2026")
                        expect(dev_notes).to_contain_text("Daily editions, security updates, and essential fixes")
                        assert dialog.evaluate("el => el.scrollWidth <= el.clientWidth + 1 && el.getBoundingClientRect().width <= innerWidth - 16")
                        dialog.get_by_role("button",name="Close",exact=True).click()
                        expect(dialog).not_to_be_visible()
                        print(f"PASS {width}px public Help development notes",flush=True)
                    except Exception as exc:
                        failures.append(f"{width}px Help development notes: {exc}")
                        print(f"FAIL {failures[-1]}",flush=True)
                    for route in (TI_ROUTES if TI else CAM_ROUTES):
                        try:
                            navigate(page, route)
                            check_width(page, f"{width}px {route}")
                            # New readers start with learning aids hidden; an article override must stay local.
                            learning = page.locator(".article-learning-toggle:visible input[type=checkbox]")
                            if learning.count():
                                first_learning = learning.first
                                expect(first_learning).not_to_be_checked()
                                first_learning.check()
                                expect(first_learning).to_be_checked()
                                group = page.locator(".article-learning-sections:has(.article-learning-toggle input:checked)").first
                                expect(group.locator(":scope > div")).to_be_visible()
                                if learning.count() > 1:
                                    expect(learning.nth(1)).not_to_be_checked()
                                first_learning.uncheck()
                                expect(first_learning).not_to_be_checked()
                                check_width(page, f"{width}px article learning preference")
                            reading_cards = page.locator(".edition-news.compact-news > .edition-story:has(.article-reading-context)")
                            if reading_cards.count() and reading_cards.first.is_visible():
                                card = reading_cards.first
                                assert card.evaluate("el => getComputedStyle(el.parentElement).gridTemplateColumns.trim().split(/\\s+/).length") == 1, "Reading articles must be one column"
                                assert card.locator(".reading-excerpt").evaluate("el => parseFloat(getComputedStyle(el).fontSize)>=16 && parseFloat(getComputedStyle(el).lineHeight)>=27"), "Reading text too tight"
                                star = card.locator(":scope > button.save-star")
                                meta = card.locator(":scope > a .story-meta")
                                if star.count() and meta.count():
                                    assert star.evaluate("el=>getComputedStyle(el).position") == "absolute", "Bookmark consumed its own row"
                                    assert abs(star.bounding_box()["y"]-meta.bounding_box()["y"])<14, "Bookmark and article header are not aligned"
                                card_learning = card.locator(".article-learning-toggle input")
                                expect(card_learning).not_to_be_checked()
                                card_learning.check()
                                why = card.locator("details.article-why").first
                                if why.count():
                                    expect(why.locator("summary")).to_be_visible()
                                    assert why.locator("summary").evaluate("el => el.getBoundingClientRect().height>=54"), "Disclosure target too small"
                                    why.locator("summary").click()
                                    expect(why).to_have_attribute("open", "")
                                    check_width(page, f"{width}px expanded reading")
                                    why.locator("summary").click()
                                card_learning.uncheck()

                            if route in ("Climbing","Competition Climbing"):
                                local = page.locator(".shared-comp-filters").get_by_role("checkbox",name="Colorado only")
                                expect(local).not_to_be_checked()
                                local.check()
                                expect(local).to_be_checked()
                                check_width(page, f"{width}px Colorado calendar")
                                local.uncheck()
                                news = page.get_by_role("navigation",name="Climbing news filters")
                                # Exercise the actual navigation with remote website favicons blocked.
                                regions = page.locator(".climb-news-nav, .climb-resource-nav")
                                for region in regions.all():
                                    assert region.evaluate("""nav => {
                                        const bounds=nav.getBoundingClientRect();
                                        const items=[...nav.children].map(el=>{
                                            const r=el.getBoundingClientRect(), icon=el.querySelector('.climb-nav-icon,.climb-logo-slot'), label=el.querySelector('.climb-nav-label');
                                            const i=icon.getBoundingClientRect(), l=label.getBoundingClientRect();
                                            return {r,i,l,font:getComputedStyle(label).fontSize,overflow:el.scrollWidth>el.clientWidth+1};
                                        });
                                        return items.every(({r,i,l,font,overflow})=>
                                            r.left>=bounds.left-1 && r.right<=bounds.right+1 && r.height>=44 && !overflow &&
                                            i.width===18 && i.height===18 && Math.abs(i.top+i.height/2-l.top-l.height/2)<2 &&
                                            font===items[0].font && items.every(b=>Math.abs(b.r.top-r.top)>1 || Math.abs(b.r.height-r.height)<2));
                                    }"""), f"{width}px climbing tab alignment"
                                if not TI:
                                    source=page.get_by_role("navigation",name="Climbing community and media sources")
                                    expect(source.get_by_role("link")).to_have_count(7)
                                    expect(source.locator(".climb-logo-slot>svg")).to_have_count(7)
                                expect(news.get_by_role("button",name="Front Range events",exact=True)).to_have_count(0)
                                focus = news.get_by_role("button",name="Competition highlights",exact=True)
                                if focus.count():
                                    focus.click()
                                    expect(focus).to_have_attribute("aria-pressed","true")
                                    check_width(page, f"{width}px competition highlights")
                                    mixed = news.get_by_role("button",name="Outdoor & comps",exact=True)
                                    if mixed.count():
                                        mixed.click()
                                        expect(mixed).to_have_attribute("aria-pressed","true")
                                print(f"PASS {width}px Colorado only and climbing news filters",flush=True)
                            if route == "Streaming":
                                check_streaming(page, width)
                            if route == "Weather":
                                check_weather(page, width)
                            if route == "Technical Overview":
                                check_engineering_flow(page, width)
                            if route == "Restaurants of the Week":
                                check_dining(page, width)
                            if not TI and route == "Quantitative Finance":
                                puzzle = page.locator(".jane-street-puzzle")
                                expect(puzzle).to_be_visible()
                                expect(puzzle.get_by_role("link", name="Open Current Puzzle")).to_have_attribute("href", "https://www.janestreet.com/puzzles/current-puzzle/")
                                hint = puzzle.locator(".jsp-hints")
                                expect(hint).not_to_have_attribute("open", "")
                                expect(puzzle.locator(".jsp-hint")).to_have_count(0)
                                hint.locator(":scope > summary").click()
                                expect(hint.get_by_text("Want to submit",exact=False)).to_be_visible()
                                expect(puzzle.locator(".jsp-hint")).to_have_count(0)
                                hint.get_by_role("button",name="Keep solving independently").click()
                                expect(puzzle.get_by_role("link",name="Open Current Puzzle")).to_be_visible()
                                hint.locator(":scope > summary").click()
                                hint.get_by_role("button",name=re.compile("Unlock hints")).click()
                                expect(puzzle.get_by_role("link",name="Open Current Puzzle")).to_have_count(0)
                                expect(puzzle.locator(".jsp-practice")).to_be_visible()
                                first = puzzle.locator(".jsp-hint").first
                                expect(first.locator("p")).not_to_be_visible()
                                first.locator("summary").click()
                                expect(first.locator("p")).to_be_visible()
                                expect(puzzle.locator(".jsp-hint").nth(1).locator("p")).not_to_be_visible()
                                check_width(page, f"{width}px expanded puzzle hints")
                                hint.locator(":scope > summary").click()
                                archive = puzzle.locator(".jsp-archive")
                                archive.locator(":scope > summary").click()
                                expect(archive.get_by_role("link", name="Open Official Solution")).to_have_count(0)
                                archive.get_by_role("button", name="Reveal Solution").first.click()
                                expect(archive.get_by_role("link", name="Open Official Solution")).to_be_visible()
                                archive.get_by_role("button", name="Hide Solution").click()
                                expect(archive.get_by_role("link", name="Open Official Solution")).to_have_count(0)
                                check_width(page, f"{width}px puzzle archive")
                                archive.locator(":scope > summary").click()
                                notebook = puzzle.locator(".jsp-notebook")
                                notebook.locator(":scope > summary").click()
                                expect(notebook.get_by_role("button", name="Sign In to Save Progress")).to_be_visible()
                                expect(notebook.locator("textarea")).to_have_count(0)
                                check_width(page, f"{width}px guest puzzle notebook")
                                notebook.locator(":scope > summary").click()
                                # The deployment build generates source-derived materials.
                                # The isolated responsive build may omit online downloads.
                                manifest = ROOT / "dist/data/jane-street-sheets.json"
                                if manifest.exists():
                                    import json
                                    material = json.loads(manifest.read_text())
                                    sheets = material.get("sheets", [])
                                    if sheets:
                                        workspace = puzzle.locator(".jsp-materials")
                                        expect(workspace).to_be_visible()
                                        expect(workspace.locator(".jsp-sheet")).to_have_count(len(sheets))
                                        workspace.locator(".jsp-sheet-library > summary").click()
                                        expect(workspace.locator(".jsp-sheet img").first).to_be_visible()
                                        print_btn = workspace.get_by_role("button", name=re.compile("^Print Selected"))
                                        expect(print_btn).to_be_enabled(timeout=15000)
                                        first_sheet = workspace.get_by_role("checkbox", name=sheets[0]["label"], exact=True)
                                        first_sheet.uncheck()
                                        expect(first_sheet).not_to_be_checked()
                                        expect(page.locator(".jsp-print-target [data-selection-print] .jsp-print-page")).to_have_count(0)
                                        first_sheet.check()
                                        if len(sheets) > 1:
                                            if workspace.get_by_role("button", name="Layer Sheets").count():
                                                workspace.get_by_role("button", name="Layer Sheets").click()
                                            layer = workspace.locator(".jsp-layer-workspace")
                                            expect(layer.locator("canvas")).to_be_visible()
                                            expect(layer.get_by_role("button", name="Save Layered PNG")).to_be_enabled()
                                            opacity = layer.get_by_role("slider", name="Opacity", exact=True)
                                            opacity.fill("42")
                                            expect(opacity).to_have_value("42")
                                            layer.get_by_role("button", name="Reset Layers").click()
                                            expect(opacity).to_have_value("75")
                                            check_width(page, f"{width}px layered puzzle canvas")
                                            workspace.get_by_role("button", name="Back to Sheets").click()
                                        check_width(page, f"{width}px puzzle materials")
                                if width == 1440:
                                    import base64
                                    workspace = puzzle.locator(".jsp-materials")
                                    expect(workspace.get_by_role("button", name="Import PDF / images")).to_be_visible()
                                    if workspace.locator(".jsp-sheet").count() < 12:
                                        png = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAIElEQVR4nGP8//8/AzbAhFUUIcHIyIhdAtNAQkZRQwIAti4GDXEEWegAAAAASUVORK5CYII=")
                                        workspace.locator('input[type="file"]').set_input_files({"name":"local-sheet.png","mimeType":"image/png","buffer":png})
                                        layer = workspace.locator(".jsp-layer-workspace")
                                        expect(layer.locator("canvas")).to_be_visible()
                                        expect(layer.get_by_role("button", name="Ink blue")).to_be_visible()
                                        layer.get_by_role("button", name="Ink blue").click()
                                        expect(layer.get_by_role("button", name="Ink blue")).to_have_attribute("aria-pressed", "true")
                                        expect(layer.get_by_role("button", name="Save Layered PNG")).to_be_enabled(timeout=15000)
                                        layer.get_by_role("button", name="Flip horizontal").click()
                                        check_width(page, "1440px imported puzzle layer")
                                        layer.get_by_role("button",name="Center all",exact=True).click()
                                        layer.get_by_label("Stack position (1 = bottom)").fill("1")
                                        layer.get_by_role("button",name="Move to position").click()
                                        layer.get_by_role("button",name="Type text",exact=True).click()
                                        layer.get_by_label("Text to place").fill("Puzzle note")
                                        layer.locator("canvas").click(position={"x":50,"y":50})
                                        expect(layer.get_by_role("button",name="Undo",exact=True)).to_be_enabled()
                                        layer.get_by_role("button",name="Undo",exact=True).click()
                                        layer.get_by_role("button",name="Redo",exact=True).click()
                                        layer.get_by_role("button",name="Move layers",exact=True).click()
                                        canvas=layer.locator("canvas")
                                        canvas.scroll_into_view_if_needed()
                                        canvas.click(position={"x":52,"y":53})
                                        picked=layer.locator(".jsp-selection")
                                        expect(picked).to_be_visible()
                                        def slide(x,y,dx,dy):
                                            page.mouse.move(x,y)
                                            page.mouse.down()
                                            page.mouse.move(x+dx,y+dy,steps=5)
                                            page.mouse.up()
                                        b=picked.bounding_box()
                                        slide(b["x"]+2,b["y"]+2,30,30)
                                        c=picked.bounding_box()
                                        assert c["x"]>b["x"]+20
                                        slide(c["x"]+c["width"],c["y"]+c["height"],30,15)
                                        assert picked.bounding_box()["width"]>c["width"]
                                        print("PASS puzzle redo, drag and corner resize",flush=True)
                                        layer.get_by_role("button",name="Write / draw").click()
                                        layer.locator("canvas").click(position={"x":70,"y":70})
                                        expect(layer.get_by_role("button",name="Undo",exact=True)).to_be_enabled()
                                        layer.get_by_role("button",name="Delete layer",exact=True).click()
                                        expect(workspace.locator(".jsp-sheet").filter(has_text="local-sheet.png")).to_have_count(0)

                            if not TI and route == "Chess":
                                expect(page.get_by_role("heading",name="Upcoming chess events")).to_be_visible()
                                expect(page.locator(".chess-lab")).to_have_count(0)
                                page.get_by_role("button",name="Chess lab & game review").click()
                                lab=page.locator(".chess-lab")
                                expect(lab).to_be_visible(timeout=12000)
                                expect(lab.locator(".chess-board button")).to_have_count(64)
                                check_width(page,f"{width}px chess lab")
                                if width in (390,1440):
                                    lab.get_by_role("button",name="Openings",exact=True).click()
                                    lab.get_by_label("Choose a lesson").select_option("italian")
                                    expect(lab.locator(".chess-lesson strong").get_by_text("Italian Game",exact=True)).to_be_visible()
                                    lab.get_by_role("button",name="Start",exact=True).click()
                                    lab.get_by_label("Enter one move").fill("pawn from e2 to e4")
                                    lab.get_by_role("button",name="Play move").click()
                                    expect(lab.get_by_role("button",name="e4 white pawn",exact=True)).to_be_visible()
                                    lab.get_by_role("button",name="Analyze position",exact=True).click()
                                    expect(lab.get_by_text(re.compile("Engine preference")).first).to_be_visible(timeout=25000)
                                    lab.get_by_role("button",name="My games",exact=True).click()
                                    expect(lab.get_by_label("Upload scorecard photo")).to_be_visible()
                                    expect(lab.get_by_label("Take scorecard picture")).to_be_visible()
                                    lab.get_by_label("I played").select_option("b")
                                    expect(lab.get_by_role("button",name="a1 white rook",exact=True)).to_be_visible()
                                    lab.get_by_label("Enter one move").fill("e4")
                                    lab.get_by_role("button",name="Save move & next").click()
                                    expect(lab.get_by_role("button",name="e4 white pawn",exact=True)).to_be_visible()
                                    lab.get_by_label("Editable game notation").fill("1. e4 e5 2. Qz9")
                                    expect(lab.get_by_role("button",name="Import notation")).to_be_disabled()
                                    expect(lab.get_by_label("Editable game notation")).to_have_attribute("aria-invalid","true")
                                    lab.get_by_label("Editable game notation").fill("1. e4 e5 2. Nf3 Nc6")
                                    expect(lab.get_by_label("Editable game notation")).to_have_attribute("aria-invalid","false")
                                    lab.get_by_role("button",name="Import notation").click()
                                    expect(lab.get_by_role("button",name="Next",exact=True)).to_be_enabled()
                                    check_width(page,f"{width}px game entry")
                                    print(f"PASS {width}px chess board, English move, PGN import and local Stockfish analysis",flush=True)
                            if not TI and route == "Learning":
                                check_month_memory(page, width)
                                print(f"PASS {width}px Dominic month memory", flush=True)
                                check_rail_memory(page, width)
                                print(f"PASS {width}px airport train memory", flush=True)
                            if not TI and route == "Gaming":
                                check_gaming(page, width)
                            if not TI and route == "Speedcubing":
                                check_timmy(page, width)
                            print(f"PASS {width}px {route}", flush=True)
                        except Exception as exc:
                            failures.append(f"{width}px {route}: {exc}")
                            print(f"FAIL {failures[-1]}", flush=True)
                            page.goto(url, wait_until="domcontentloaded")
                            page.locator("main[data-topic]").wait_for()
                    # The independent Desk route is part of the guest audit too.
                    try:
                        page.get_by_role("button", name=re.compile("^My Desk")).first.click()
                        expect(page.locator("main[data-topic]")).to_have_attribute("data-topic", "My Desk" if TI else re.compile("Saved|Personal workspace"))
                        check_width(page, f"{width}px My Desk")
                        print(f"PASS {width}px My Desk", flush=True)
                    except Exception as exc:
                        failures.append(f"{width}px My Desk: {exc}")
                    if not TI:
                        try:
                            # My Desk intentionally hides the topic bar. Reopen the public edition.
                            page.goto(url, wait_until="domcontentloaded")
                            page.locator("main[data-topic]").wait_for()
                            check_hidden_features(page, width)
                            print(f"PASS {width}px Michelin and hidden features", flush=True)
                            if width == 1440:
                                page.set_viewport_size({"width": 1280, "height": 720})
                                check_hidden_features(page, 1280)
                                print("PASS 1280x720 desktop gift and hidden features", flush=True)
                        except Exception as exc:
                            failures.append(f"{width}px hidden features: {exc}")
                            print(f"FAIL {failures[-1]}", flush=True)
                    context.close()
                if not TI:
                    motion = browser.new_context(viewport={"width": 1920, "height": 900}, reduced_motion="no-preference", device_scale_factor=1)
                    motion.route("https://**/*", lambda route: route.abort())
                    page = motion.new_page()
                    try:
                        page.goto(url, wait_until="domcontentloaded")
                        page.locator("main[data-topic]").wait_for()
                        expect(page.locator(".dash-strip")).to_be_visible()
                        expect(page.locator(".dash-cube")).to_have_count(1)
                        expect(page.locator(".gt-car")).to_have_count(0)
                        singer = page.get_by_role("button", name="Singing firefly")
                        assert page.locator(".circuit-sparks i").first.evaluate("el=>getComputedStyle(el).animationDuration")=="2.7s", "Invitation spark cadence"
                        assert page.locator(".circuit-sparks svg").first.evaluate("el=>getComputedStyle(el).animationName")=="arc-light", "Electrical arc missing"
                        for symbol in page.locator(".engineering-footer .circuit-symbol").all():
                            symbol.hover()
                            expect(symbol.locator(".circuit-explanation")).to_be_visible()
                        page.evaluate("window.scrollTo(0,0)")
                        page.get_by_role("button",name="Appearance",exact=True).click()
                        page.get_by_role("checkbox",name="Fireflies",exact=True).uncheck()
                        page.get_by_role("button",name="Close appearance",exact=True).click()
                        expect(page.locator(".firefly-field")).to_have_count(0)
                        expect(singer).to_have_count(0)
                        page.get_by_role("button",name="Appearance",exact=True).click()
                        page.get_by_role("checkbox",name="Fireflies",exact=True).check()
                        page.get_by_role("button",name="Close appearance",exact=True).click()
                        expect(singer).to_be_visible()
                        page.mouse.move(0,0)
                        position=singer.evaluate("el=>el.style.transform")
                        page.wait_for_function("(before)=>document.querySelector('.secret-singer').style.transform!==before",arg=position)
                        singer.press("Enter")
                        arcade = page.get_by_role("dialog", name="Eat Your Playlist - Sky Force Edition")
                        arcade.get_by_role("button", name="No, quiet please").click()
                        arcade.get_by_role("button", name="Start game").click()
                        bot = arcade.locator(".arcade-coach-bot")
                        expect(arcade.locator(".arcade-coach")).to_have_attribute("data-playing", "true")
                        assert bot.evaluate("el => getComputedStyle(el).animationName") == "coach-step"
                        arcade.get_by_role("button", name="Pause", exact=True).click()
                        expect(arcade.locator(".arcade-coach")).to_have_attribute("data-playing", "false")
                        assert bot.evaluate("el => getComputedStyle(el).animationName") == "none"
                        arcade.get_by_role("button", name="Close game").click()
                        print("PASS default Geometry Dash and actual arcade robot movement policy", flush=True)
                        check_timmy_motion(page)
                        print("PASS Timmy actual walking, pause, and tab cleanup", flush=True)
                    except Exception as exc:
                        failures.append(f"Timmy motion: {exc}")
                        print(f"FAIL {failures[-1]}", flush=True)
                    finally:
                        motion.close()
                if not TI:
                    for width in (390,1440):
                        try:
                            check_puppy_meadow(browser,url,width)
                        except Exception as exc:
                            failures.append(f'{width}px puppy meadow: {exc}')
                            print(f'FAIL {failures[-1]}',flush=True)
                    for width in (390,1440):
                        try:
                            from garage_browser import check_garage
                            check_garage(browser,url,width,check_width,navigate)
                        except Exception as exc:
                            failures.append(f'{width}px Garage: {exc}')
                            print(f'FAIL {failures[-1]}',flush=True)
                    for width in (390,1440):
                        try:
                            check_archive_labs(browser,url,width)
                        except Exception as exc:
                            failures.append(f'{width}px archive lab: {exc}')
                            print(f'FAIL {failures[-1]}',flush=True)
                    for width,height in ((320,740),(390,844),(1440,900),(1280,720)):
                        try:
                            check_private_invitation(browser,url,width,height)
                            print(f"PASS {width}x{height} authenticated fictional invitation",flush=True)
                        except Exception as exc:
                            failures.append(f"{width}px private invitation: {exc}")
                            print(f"FAIL {failures[-1]}",flush=True)
                for width in (390, 1440):
                    try:
                        check_private_travel(browser, url, width)
                        print(f"PASS {width}px private travel layout and encrypted vault", flush=True)
                    except Exception as exc:
                        failures.append(f"{width}px private travel: {exc}")
                        print(f"FAIL {failures[-1]}", flush=True)
                try:
                    check_auth_navigation(browser, url)
                    print("PASS mobile touch PKCE authorization-code redirect", flush=True)
                    check_auth_navigation(browser, url, 1440)
                    print("PASS desktop PKCE authorization-code redirect", flush=True)
                    for landing_width in (390, 1440):
                        check_auth_navigation(browser, url, landing_width, masthead=True)
                        print(f"PASS {landing_width}px masthead sign-in landing and scrolling", flush=True)
                except Exception as exc:
                    import traceback
                    failures.append(f"PKCE browser flow: {exc}\n{traceback.format_exc()}")
                    print(f"FAIL {failures[-1]}", flush=True)
                try:
                    check_listening_player(browser, url)
                    print("PASS mobile current rotation player, CSP, and retry", flush=True)
                except Exception as exc:
                    failures.append(f"Listening player: {exc}")
                    print(f"FAIL {failures[-1]}", flush=True)
                try:
                    check_job_application(browser, url)
                    print("PASS mobile saved job application editing and account persistence", flush=True)
                except Exception as exc:
                    failures.append(f"Job application tracker: {exc}")
                    print(f"FAIL {failures[-1]}", flush=True)
                try:
                    from toolbelt_browser import check_toolbelt
                    check_toolbelt(browser,url,check_width)
                except Exception as exc:
                    import traceback
                    failures.append(f"Toolbelt: {exc}\n{traceback.format_exc()}")
                    print(f"FAIL {failures[-1]}", flush=True)
                for width in (390,1440):
                    try:
                        from recipe_browser import check_shared_recipes
                        check_shared_recipes(browser,url,width,"ti" if TI else "solafliy",navigate,check_width)
                    except Exception as exc:
                        import traceback
                        failures.append(f"{width}px recipes and learning: {exc}\n{traceback.format_exc()}")
                        print(f"FAIL {failures[-1]}",flush=True)
                browser.close()
                if failures:
                    raise AssertionError("\n".join(failures))


if __name__ == "__main__":
    main()
