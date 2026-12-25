"""The Garage public research, responsive layout, and account-safe persistence."""
import base64
import json
import time
from playwright.sync_api import expect

def check_garage(browser, url, width, check_width, navigate):
    def enter(page):
        page.goto(url, wait_until="domcontentloaded")
        page.locator("main[data-topic]").wait_for()
        navigate(page, "The Garage")
        return page.get_by_role("region", name="The Garage")
    for signed_in in (False, True):
        context = browser.new_context(viewport={"width":width,"height":900}, reduced_motion="reduce")
        key="solafliy:garage-v1"
        rows={}
        seed_requests=[]
        access="editor"
        user={"id":"00000000-0000-4000-8000-000000000079","email":"garage-fixture@example.test"}
        claims=base64.urlsafe_b64encode(json.dumps({"exp":int(time.time())+3600}).encode()).decode()
        if signed_in:
            session={"access_token":"fixture."+claims+".fixture","user":user}
            context.add_init_script("sessionStorage.setItem('newspaper-session:solafliy',"+json.dumps(json.dumps(session))+")")
        def mock(route):
            req=route.request
            headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type, prefer"}
            if req.method=="OPTIONS": route.fulfill(status=204,headers=headers)
            elif "vpic.nhtsa.dot.gov/api/vehicles/GetMakesForVehicleType/" in req.url: route.fulfill(json={"Results":[{"MakeId":441,"MakeName":"TESLA"},{"MakeId":448,"MakeName":"TOYOTA"}]},headers=headers)
            elif "vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMakeIdYear/makeId/441/" in req.url: route.fulfill(json={"Results":[{"Make_ID":441,"Model_Name":"Model Y"},{"Make_ID":441,"Model_Name":"Model 3"}]},headers=headers)
            elif "vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMakeIdYear/makeId/448/" in req.url: route.fulfill(json={"Results":[{"Make_ID":448,"Model_Name":"RAV4"}]},headers=headers)
            elif "api.nhtsa.gov/recalls/" in req.url: route.fulfill(json={"results":[{"Component":"Fixture brakes","Summary":"Fixture recall","NHTSACampaignNumber":"00V000000"}]},headers=headers)
            elif "api.nhtsa.gov/complaints/" in req.url: route.fulfill(json={"results":[{"components":"Fixture engine","summary":"Fixture owner complaint"}]},headers=headers)
            elif "fueleconomy.gov/ws/rest/vehicle/menu/options" in req.url: route.fulfill(json={"menuItem":[{"text":"Fixture automatic","value":"12345"}]},headers=headers)
            elif "fueleconomy.gov/ws/rest/vehicle/12345" in req.url: route.fulfill(json={"city08":25,"highway08":32,"comb08":28,"fuelType":"Regular Gasoline"},headers=headers)
            elif "/rest/v1/rpc/newspaper_account_access" in req.url: route.fulfill(json=True,headers=headers)
            elif "/auth/v1/user" in req.url: route.fulfill(json=user,headers=headers)
            elif "/rest/v1/rpc/solafliy_garage_view" in req.url:
                seed_requests.append(req.url)
                assert signed_in and req.headers.get("authorization","").startswith("Bearer fixture.")
                if access=="unrelated":
                    route.fulfill(body="null",content_type="application/json",headers=headers)
                    return
                route.fulfill(json={"editable":access=="editor","profiles":json.loads(rows.get("solafliy:garage-vehicles-v1","[]")),"jobs":json.loads(rows.get(key,"{}")).get("jobs",[]),"vehicles":[{"id":"fixture-car-a","title":"Fixture personal car","year":"2020","make":"Toyota","model":"RAV4","trim":"Fixture AWD"},{"id":"fixture-car-b","title":"Fixture second car","year":"2019","make":"Honda","model":"Civic","trim":""}]},headers=headers)
            elif "/rest/v1/newspaper_desk" in req.url and req.method=="GET": route.fulfill(json=[{"item_key":k,"payload":{"value":v}} for k,v in rows.items()],headers=headers)
            elif "/rest/v1/newspaper_desk" in req.url and req.method=="POST":
                for record in req.post_data_json:
                    assert record["user_id"]==user["id"]
                    rows[record["item_key"]]=record["payload"]["value"]
                route.fulfill(status=201,body="",headers=headers)
            else: route.abort()
        context.route("https://**/*",mock)
        page=context.new_page()
        try:
            g=enter(page)
            check_width(page,f"{width}px Garage lookup")
            controls=g.locator(".garage-workflow .garage-vehicle-fields input")
            boxes=[controls.nth(i).bounding_box() for i in range(controls.count())]
            assert all(abs(b["height"]-44)<1 for b in boxes), boxes
            columns=4 if width>800 else 1 if width<=560 else 2
            for i in range(0,len(boxes),columns):
                assert max(b["y"] for b in boxes[i:i+columns])-min(b["y"] for b in boxes[i:i+columns])<1, boxes
            # Exercise a real parts query without calling retailer APIs or writing public data.
            g.get_by_label("What are you diagnosing?").select_option("Door / body / window")
            g.get_by_label("What is not working?").select_option("Physical damage")
            g.get_by_label("Mileage (mi, optional)").fill("155000")
            g.get_by_label("Tests / observations (optional)").fill("Fixture evidence")
            g.get_by_label("Common parts").select_option("Door (no mirror)")
            g.get_by_label("Position / side (optional)").select_option("Driver front (left)")
            expect(g.get_by_text("$69.99",exact=True)).to_be_visible()
            expect(g.get_by_role("link",name="Open yard inventory").nth(1)).to_have_attribute("href","https://littletonupullit.com/vehicle-inventory")
            g.get_by_role("button",name="Use reference price").click()
            g.get_by_label("AutoZone / retail total ($)").fill("150")
            g.get_by_label("Yard tax, fees, travel, etc. ($)").fill("10")
            expect(g.get_by_text("Yard costs $60.01 less (40%)")).to_be_visible()
            g.get_by_label("Yard / donor vehicle / row / stock number (optional)").fill("Fixture row 20")
            g.get_by_label("Yard region").select_option("springs")
            expect(g.get_by_text("Littleton U-Pull-It",exact=True)).to_have_count(0)
            check_width(page,f"{width}px Garage parts and cost comparison")
            if signed_in:
                expect(g.get_by_role("button",name="Continue to private repair record")).to_be_visible()
                g.get_by_role("button",name="Continue to private repair record").click()
                expect(g.get_by_label("Mileage (mi)")).to_have_value("155000")
                expect(g.get_by_label("Parts used")).to_have_value("Door (no mirror)")
                assert "Fixture evidence" in g.get_by_label("Private notes").input_value()
                g.get_by_role("button",name="Save private record").click()
                expect(g.get_by_text("Saved privately to your account.")).to_be_visible()
                assert json.loads(rows[key])["jobs"][0]["mileage"]=="155000"
                assert "Fixture row 20" in json.loads(rows[key])["jobs"][0]["notes"]
            else:
                expect(g.get_by_role("button",name="Continue to private repair record")).to_have_count(0)
                g.get_by_role("button",name="Engineering lab").click()
            g.get_by_role("button",name="Find parts & diagnose").click()
            g.get_by_label("Symptom, repair, or fault code").fill("P0302")
            g.get_by_role("button",name="Search resources").click()
            g.get_by_text("Additional reference links",exact=True).click()
            expect(g.get_by_role("link",name="Cylinder 2 misfire (P0302)")).to_have_attribute("href","https://repairpal.com/obd-ii-code-p0302")
            g.get_by_label("Year",exact=True).click()
            expect(g.get_by_role("option",name="1995",exact=True)).to_have_count(1)
            suggestions=g.get_by_role("listbox",name="Year suggestions")
            suggestions.evaluate("el=>el.scrollTop=el.scrollHeight")
            expect(suggestions).to_be_visible()
            g.get_by_role("option",name="1995",exact=True).click()
            expect(g.get_by_label("Year",exact=True)).to_have_value("1995")
            assert g.get_by_label("Year",exact=True).evaluate("el=>parseFloat(getComputedStyle(el).fontSize)>=16")
            g.get_by_label("Year",exact=True).fill("1988")
            expect(g.get_by_label("Year",exact=True)).to_have_value("1988")
            g.get_by_label("Year",exact=True).fill("202")
            expect(g.get_by_role("option",name="2021",exact=True)).to_be_visible()
            g.get_by_label("Year",exact=True).fill("2021")
            g.get_by_label("Make",exact=True).fill("Tes")
            g.get_by_role("option",name="Tesla",exact=True).click()
            expect(g.get_by_label("Make",exact=True)).to_have_value("Tesla")
            g.get_by_label("Model",exact=True).fill("Model Y")
            g.get_by_role("option",name="Model Y",exact=True).click()
            expect(g.get_by_label("Model",exact=True)).to_have_value("Model Y")
            g.get_by_role("button",name="Search resources").click()
            expect(g.get_by_role("link",name="Tesla Model Y 2020–2024 service manual")).to_be_attached()
            expect(g.get_by_text("Check the vehicle and fault code",exact=True)).to_be_visible()
            g.get_by_label("Symptom, repair, or fault code").fill("won’t charge at any station")
            expect(g.get_by_text("Charging interrupted or unavailable",exact=True)).to_be_visible()
            g.get_by_label("Diagnostic finding").select_option("Multiple chargers")
            expect(g.get_by_text("Vehicle charge port / charging controls need diagnosis; no part is confirmed.",exact=True)).to_be_visible()
            check_width(page,f"{width}px Tesla guided diagnosis")
            g.get_by_label("Year",exact=True).fill("2020")
            g.get_by_label("Make",exact=True).fill("Toyota")
            g.get_by_label("Model",exact=True).fill("RAV4")
            g.get_by_role("button",name="Search resources").click()
            expect(g.get_by_text("Fixture brakes",exact=True)).to_be_visible()
            expect(g.get_by_text("Fixture engine",exact=True)).to_be_visible()
            g.get_by_label("EPA configuration").select_option("12345")
            expect(g.get_by_text("Combined MPG",exact=True)).to_be_visible()
            check_width(page,f"{width}px Garage results")
            g.get_by_role("button",name="Engineering lab").click()
            expect(g.get_by_text("Output: 2.50 V")).to_be_visible()
            g.get_by_role("button",name="Wheel Speed & Aliasing").click()
            expect(g.get_by_text("224.00 Hz",exact=True)).to_be_visible()
            g.get_by_label("Sampling rate",exact=True).fill("1600")
            expect(g.get_by_text("576.00 Hz",exact=True)).to_have_count(2)
            g.get_by_role("button",name="A5 Brakes",exact=True).click()
            expect(g.get_by_text("How does piston area amplify brake force?",exact=True)).to_be_visible()
            g.get_by_role("button",name="It has more area",exact=True).click()
            expect(g.get_by_role("status").filter(has_text="Correct: It has more area")).to_be_visible()
            g.get_by_role("button",name="A7 Heating & A/C",exact=True).click()
            g.get_by_role("button",name="Condenser",exact=True).click()
            expect(g.get_by_role("status").filter(has_text="Best answer: Evaporator")).to_be_visible()
            check_width(page,f"{width}px Garage academy")
            g.get_by_role("button",name="Quick Diagnosis").click()
            g.get_by_role("button",name="Reveal Next Clue").click()
            g.get_by_role("button",name="Limited battery charge acceptance").click()
            expect(g.get_by_role("status").filter(has_text="You Got It")).to_be_visible()
            g.get_by_role("button",name="Next Case").click()
            expect(g.get_by_text("The Fading Fan",exact=True)).to_be_visible()
            g.get_by_role("button",name="My garage").click()
            if signed_in:
                shelf=g.get_by_role("region",name="Saved vehicles")
                expect(shelf.get_by_text("Fixture personal car",exact=True)).to_be_visible()
                expect(shelf.get_by_text("Fixture second car",exact=True)).to_be_visible()
                shelf.get_by_role("button",name="Visualize Garage").click()
                expect(shelf.locator(".bay")).to_have_count(3)
                expect(shelf.get_by_text("Porsche 911 GT3 RS",exact=True)).to_be_visible()
                expect(shelf.locator(".bay").filter(has_text="Porsche 911 GT3 RS")).to_have_attribute("data-paint","Black")
                check_width(page,f"{width}px illustrated garage")
                shelf.get_by_role("button",name="Close Garage View").click()
                shelf.get_by_role("button",name="Edit vehicle").first.click()
                shelf.get_by_label("Owner (optional)").fill("Fixture owner")
                shelf.get_by_label("Relation (optional)").fill("Partner")
                shelf.get_by_label("Vehicle notes (private)").fill("Fixture vehicle note")
                shelf.get_by_role("button",name="Save vehicle").click()
                expect(shelf.get_by_text("Vehicle saved privately.")).to_be_visible()
                expect(shelf.get_by_text("Fixture owner",exact=True)).to_be_visible()
                shelf.get_by_text("Vehicle notes",exact=True).click()
                expect(shelf.get_by_text("Fixture vehicle note",exact=True)).to_be_visible()
                assert page.evaluate("localStorage.getItem('solafliy:garage-vehicles-v1')") is None
                assert json.loads(rows["solafliy:garage-vehicles-v1"])[0]["relation"]=="Partner"
                shelf.get_by_role("button",name="Add a vehicle").click()
                shelf.get_by_label("Vehicle nickname").fill("QA new vehicle")
                shelf.get_by_label("Year",exact=True).fill("2022")
                shelf.get_by_label("Make",exact=True).fill("Honda")
                shelf.get_by_label("Model",exact=True).fill("Civic")
                shelf.get_by_label("Owner (optional)").fill("QA owner")
                shelf.get_by_label("Relation (optional)").fill("Family")
                shelf.get_by_label("Body style").select_option("Compact car")
                shelf.get_by_label("Powertrain").select_option("Gasoline")
                shelf.get_by_label("Transmission").select_option("Manual / stick shift")
                shelf.get_by_label("Paint color").fill("Blue")
                shelf.get_by_label("Vehicle notes (private)").fill("QA note original")
                shelf.get_by_role("button",name="Save vehicle").click()
                card=shelf.locator("article").filter(has_text="QA new vehicle")
                expect(card).to_be_visible()
                expect(card.get_by_text("Manual / stick shift",exact=True)).to_be_visible()
                card.get_by_role("button",name="Edit vehicle").click()
                shelf.get_by_label("Vehicle notes (private)").fill("QA note revised")
                shelf.get_by_label("Relation (optional)").fill("Friend")
                shelf.get_by_role("button",name="Save vehicle").click()
                expect(card.get_by_text("Friend",exact=True)).to_be_visible()
                card.get_by_text("Vehicle notes",exact=True).click()
                expect(card.get_by_text("QA note revised",exact=True)).to_be_visible()
                check_width(page,f"{width}px new vehicle and notes")
                shelf.get_by_role("button",name="Use for a job").first.click()
                expect(g.get_by_label("Model",exact=True)).to_have_value("RAV4")
                expect(g.get_by_label("Engine / trim (optional)",exact=True)).to_have_value("Fixture AWD")
                check_width(page,f"{width}px saved vehicle cards")
                g.get_by_label("Job name / description").fill("Fixture oil change")
                g.get_by_label("Type of work").select_option("Maintenance")
                g.get_by_label("Private notes").fill("Private fixture note")
                g.get_by_role("button",name="Save private record").click()
                expect(g.get_by_text("Saved privately to your account.")).to_be_visible()
                assert json.loads(rows[key])["jobs"][0]["notes"]=="Private fixture note"
                assert page.evaluate("localStorage.getItem('solafliy:garage-v1')") is None
                check_width(page,f"{width}px Garage private history")
                g.get_by_role("button",name="Compare & wishlist").click()
                g.get_by_label("Nickname or listing title").fill("Fixture car")
                g.get_by_role("button",name="Save private record").click()
                expect(g.get_by_text("Saved privately to your account.")).to_be_visible()
                assert json.loads(rows[key])["jobs"][0]["title"]=="Fixture oil change"
                assert json.loads(rows[key])["wishlist"][0]["title"]=="Fixture car"
                check_width(page,f"{width}px Garage wishlist")
                page.reload(wait_until="domcontentloaded")
                page.locator("main[data-topic]").wait_for()
                navigate(page, "The Garage")
                g.get_by_role("button",name="My garage").click()
                expect(g.get_by_text("Fixture oil change",exact=True)).to_be_visible()
                expect(g.get_by_text("Fixture personal car",exact=True)).to_be_visible()
                expect(g.get_by_text("Fixture owner",exact=True)).to_be_visible()
                g.locator("article").filter(has_text="Fixture personal car").get_by_text("Vehicle notes",exact=True).click()
                expect(g.get_by_text("Fixture vehicle note",exact=True)).to_be_visible()
                card=g.locator("article").filter(has_text="QA new vehicle")
                expect(card.get_by_text("QA owner",exact=True)).to_be_visible()
                expect(card.get_by_text("Friend",exact=True)).to_be_visible()
                card.get_by_text("Vehicle notes",exact=True).click()
                expect(card.get_by_text("QA note revised",exact=True)).to_be_visible()
                for access in ("reader","unrelated"):
                    g.get_by_role("button",name="Quick Diagnosis").click()
                    g.get_by_role("button",name="My garage").click()
                    if access=="reader":
                        expect(g.get_by_text("QA new vehicle",exact=True)).to_be_visible()
                        expect(g.get_by_text("Fixture oil change",exact=True)).to_be_visible()
                        expect(g.get_by_role("button",name="Edit vehicle")).to_have_count(0)
                        expect(g.get_by_role("button",name="Save private record")).to_have_count(0)
                    else:
                        expect(g.get_by_text("This garage is private.",exact=False).first).to_be_visible()
                        expect(g.get_by_role("region",name="Saved vehicles")).to_have_count(0)
                page.get_by_role("button",name="Sign out",exact=True).first.click()
                expect(page.get_by_role("button",name="Sign in with Google",exact=True)).to_be_visible()
                navigate(page, "The Garage")
                g.get_by_role("button",name="My garage").click()
                expect(g.get_by_role("button",name="Sign in",exact=True)).to_be_visible()
                expect(g.get_by_role("region",name="Saved vehicles")).to_have_count(0)
                assert "QA note revised" not in g.inner_text()
                assert "Fixture personal car" not in g.inner_text()
                assert page.evaluate("localStorage.getItem('solafliy:garage-vehicles-v1')") is None
                print(f"PASS {width}px add/edit/reload/sign-out private profiles",flush=True)

            else:
                expect(g.get_by_role("button",name="Sign in",exact=True)).to_be_visible()
                expect(g.get_by_label("Private notes")).to_have_count(0)
                expect(g.get_by_role("region",name="Saved vehicles")).to_have_count(0)
                assert not seed_requests
                g.get_by_role("button",name="Compare & wishlist").click()
                expect(g.get_by_role("button",name="Sign in",exact=True)).to_be_visible()
                check_width(page,f"{width}px Garage comparison")
        finally:
            context.close()
    print(f"PASS {width}px Garage search, lab, comparison, and private records",flush=True)


