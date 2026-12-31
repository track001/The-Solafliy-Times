"""Check released Garage parts workflow as a guest, with no real account writes."""
import os
import shutil
from playwright.sync_api import sync_playwright, expect
from responsive_layout import navigate

URL = "https://track001.github.io/The-Solafliy-Times/"
def check(browser, width):
    context=browser.new_context(viewport={"width":width,"height":900},has_touch=width<600,is_mobile=width<600,service_workers="block")
    def intercept(route):
        request=route.request
        if request.url.startswith(URL) and request.method in ("GET","HEAD"):
            route.continue_()
        else:
            route.abort()
    context.route("**/*",intercept)
    page=context.new_page()
    try:
        page.goto(URL,wait_until="domcontentloaded",timeout=45000)
        page.locator("main[data-topic]").wait_for(timeout=45000)
        navigate(page,"The Garage")
        g=page.get_by_role("region",name="The Garage")
        expect(g.get_by_role("button",name="Find parts & diagnose")).to_be_visible(timeout=15000)
        g.get_by_label("Year",exact=True).fill("2008")
        g.get_by_label("Make",exact=True).fill("Toyota")
        g.get_by_label("Model",exact=True).fill("4Runner")
        g.get_by_label("What are you diagnosing?").select_option("Door / body / window")
        g.get_by_label("Common parts").select_option("Door (no mirror)")
        expect(g.get_by_text("$69.99",exact=True)).to_be_visible()
        g.get_by_role("button",name="Use reference price").click()
        g.get_by_label("AutoZone / retail total ($)").fill("150")
        g.get_by_label("Yard tax, fees, travel, etc. ($)").fill("10")
        expect(g.get_by_text("Yard costs $60.01 less (40%)")).to_be_visible()
        for provider, label, href in (
            ("Littleton U-Pull-It", "Open yard inventory", "https://littletonupullit.com/vehicle-inventory"),
            ("U-Pull-&-Pay", "Open yard inventory", "https://www.upullandpay.com/locations/colorado/colorado-springs/"),
            ("RockAuto", "Shop RockAuto", "https://www.rockauto.com/en/catalog/"),
        ):
            card = g.locator(".garage-provider").filter(has=page.get_by_role("heading",name=provider,exact=True))
            expect(card.get_by_role("link",name=label,exact=True)).to_have_attribute("href",href)
        g.get_by_label("Yard region").select_option("springs")
        expect(g.get_by_text("Littleton U-Pull-It",exact=True)).to_have_count(0)
        expect(g.get_by_role("button",name="Continue to private repair record")).to_have_count(0)
        assert page.evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1")
        g.get_by_label("Year",exact=True).fill("2021")
        g.get_by_label("Make",exact=True).fill("Tesla")
        g.get_by_label("Model",exact=True).fill("Model Y")
        g.get_by_label("Symptom, repair, or fault code").fill("Unable to charge")
        expect(g.get_by_text("Charging interrupted or unavailable",exact=True)).to_be_visible()
        g.get_by_label("Diagnostic finding").select_option("Multiple chargers")
        expect(g.get_by_text("Vehicle charge port / charging controls need diagnosis; no part is confirmed.",exact=True)).to_be_visible()
        g.get_by_role("button",name="Search resources").click()
        g.get_by_label("EPA configuration").select_option("43406")
        expect(g.get_by_text("Combined MPGe",exact=True)).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1")
        print(f"PASS live Garage {width}px: vehicle, diagnosis, quote, filters, guest isolation, width",flush=True)
    finally:
        context.close()
if __name__=="__main__":
    with sync_playwright() as p:
        executable=shutil.which("google-chrome") or shutil.which("google-chrome-stable")
        browser=p.chromium.launch(executable_path=executable,args=["--no-sandbox"])
        try:
            for width in (390,1440): check(browser,width)
        finally:
            browser.close()

