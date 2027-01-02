"""Collect recent independent reading for the public edition. No reader data."""
import json
if __package__:
    from .security_scan import RULES as SECRET_RULES, unsafe_public_url
else:
    from security_scan import RULES as SECRET_RULES, unsafe_public_url


def publishable(post):
    # Quarantine individual external records without logging their contents.
    raw = json.dumps(post, ensure_ascii=False)
    return not unsafe_public_url(post["url"]) and not any(pattern.search(raw) for pattern in SECRET_RULES.values())

import re
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone, timedelta
from email.utils import parsedate_to_datetime
from html import unescape
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import Request, build_opener, HTTPRedirectHandler

DATA = Path(__file__).resolve().parents[1] / "public/data"
FEEDS = {
    "One Useful Thing": "https://www.oneusefulthing.org/feed",
    "Noahpinion": "https://www.noahpinion.blog/feed",
    "Platformer": "https://www.platformer.news/rss/",
    "Simon Willison’s Weblog": "https://simonwillison.net/atom/everything/",
    "Schneier on Security": "https://www.schneier.com/feed/atom/",
    "KrebsOnSecurity": "https://krebsonsecurity.com/feed/",
    "Liberty Street Economics": "https://libertystreeteconomics.newyorkfed.org/feed/",
    "Construction Physics": "https://www.construction-physics.com/feed",
    "Speedcuber’s Digest": "https://www.speedcubersdigest.com/feed",
    "Lichess Blog": "https://lichess.org/@/Lichess/blog.atom",
    "ChessBase": "https://en.chessbase.com/feed",
    "FIDE": "https://www.fide.com/feed/",
    "Game File": "https://www.gamefile.news/feed",
    "Blood in the Machine": "https://www.bloodinthemachine.com/feed",
    "John D. Cook": "https://www.johndcook.com/blog/feed/",
    "Jane Street Tech Blog": "https://blog.janestreet.com/feed.xml",
    "The Algorithmic Bridge": "https://www.thealgorithmicbridge.com/feed",
    "Interconnects": "https://www.interconnects.ai/feed",
    "The Planetary Society": "https://www.planetary.org/rss/articles",
    "Slow Boring": "https://www.slowboring.com/feed",
    "The Climbing Doctor": "https://theclimbingdoctor.com/feed/",
    "BIG": "https://www.thebignewsletter.com/feed",
    "Chipstrat": "https://newsletter.chipstrat.com/feed",
    "Training for Climbing": "https://trainingforclimbing.com/feed/",
    "Techdirt": "https://www.techdirt.com/feed/",
    "App Economy Insights": "https://www.appeconomyinsights.com/feed",
    "Big Technology": "https://www.bigtechnology.com/feed",
    "New In Chess": "https://www.newinchess.com/blog/rss",
    "Speedcubing.org": "https://speedcubing.org/blogs/news.atom",
    "Cubelelo": "https://www.cubelelo.com/blogs/cubing.atom",
    "ExplorersWeb": "https://explorersweb.com/feed/",
    "Fanatic Climbing": "https://fanatic-climbing.com/feed/",
    "Quantpedia": "https://quantpedia.com/feed/",
    "Alpha Architect": "https://alphaarchitect.com/feed/",
    "Quantitativo": "https://www.quantitativo.com/feed",
    "QuantSeeker": "https://www.quantseeker.com/feed",
    "All About Circuits": "https://www.allaboutcircuits.com/rss/technical-articles/",
    "RTL-SDR Blog": "https://www.rtl-sdr.com/feed/",
    "EarLevel Engineering": "https://www.earlevel.com/main/feed/",
    "Climbing": "https://www.climbing.com/feed/?scope=anon",
    "The Chess Drum": "https://thechessdrum.net/blog/feed/",
    "Chess-Network on Lichess": "https://lichess.org/@/Chess-Network/blog.atom",
    "Quant Beckman": "https://www.quantbeckman.com/feed",
    "AlgoSeek": "https://algoseek.com/feed/",
    "EDN": "https://www.edn.com/feed/",
    "Daniel Estévez": "https://destevez.net/feed/",
}
LIMIT = 4_000_000
WINDOW = timedelta(days=30)


def domain(url):
    parsed = urlsplit(url)
    if parsed.scheme == "https" and parsed.netloc == parsed.hostname:
        return parsed.hostname.removeprefix("www.")
    return None


class LocalRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if domain(newurl) != domain(req.full_url):
            raise ValueError("off-site redirect")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def download(url):
    req = Request(url, headers={"User-Agent": "TimesReading/1.0 (RSS reader)"})
    with build_opener(LocalRedirect()).open(req, timeout=9) as response:
        return response.read(LIMIT + 1)


def plain(value):
    value = re.sub(r"<[^>]*>", " ", unescape(value))
    return " ".join(value.split())


def timestamp(value):
    try:
        dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        dt = parsedate_to_datetime(value)
    if not dt.tzinfo:
        raise ValueError("missing offset")
    return dt.astimezone(timezone.utc)


def parse(name, raw, now):
    if len(raw) > LIMIT or b"\x00" in raw or re.search(br"<!DOCTYPE|<!ENTITY", raw, re.I):
        raise ValueError("unsupported XML")
    root = ET.fromstring(raw)
    for node in root.iter():
        node.tag = node.tag.split("}")[-1]
    posts = []
    for item in (root.findall("./channel/item") or root.findall("entry"))[:50]:
        try:
            date = timestamp(item.findtext("pubDate") or item.findtext("published") or item.findtext("date") or item.findtext("updated") or "")
            url = next((n.get("href") or n.text or "" for n in item.findall("link")
                        if n.get("rel", "alternate") == "alternate"), "").strip()
            if not timedelta() <= now - date <= WINDOW or domain(url) != domain(FEEDS[name]):
                continue
            if not urlsplit(url).path.strip("/") or re.search(r"[\s\\]", url):
                continue
            title = re.sub(r"^[^\w\"“‘(]+ ", "", plain(item.findtext("title") or ""))
            if not title or re.search(
                r"^(Quoting |Reading List|Latest open artifacts|Weekly Research Recap|\[AINews\])"
                r"|\s\d+\.\d+(\.\d+|[ab]\d+)?$|round[- ]?up:|top articles of", title, re.I
            ):
                continue
            author = plain(item.findtext("creator") or item.findtext("author/name") or "")
            summary = plain(item.findtext("description") or item.findtext("summary") or "")
            # Some Atom blogs only supply full content. Index the opening locally.
            opening = summary
            if not opening and name in {"Cubelelo", "Speedcubing.org", "Chess-Network on Lichess"}:
                opening = plain((item.findtext("content") or "")[:3000])
            posts.append(dict(source=name, title=title[:240], url=url.split("#")[0],
                              author=author[:80] if "@" not in author else "",
                              published=date.isoformat(), intro=opening[:320],
                              subtitle=summary if 0 < len(summary) <= 175 and summary != title
                              and not re.search(r"https?://|@|subscribe|read more|\.\.\.|…", summary, re.I) else ""))
        except (TypeError, ValueError, OverflowError):
            continue
    return [post for post in posts if publishable(post)]


# A specific shared subject must be explicit in both headlines or opening text.
TOPICS = {
    # Chess events and skills
    "Speed Chess Championship": r"speed chess championship",
    "World rapid and blitz": r"world (?:rapid|blitz)|world.{0,24}rapid and blitz",
    "Freestyle chess": r"freestyle chess|chess960|fischer random",
    "Chess training": r"chess(?:\.com)? (?:improvement|training)|chess coach|training.{0,16}chess",
    "Chess openings": r"opening repertoire|opening preparation|opening theory",
    "Chess middlegames": r"middlegames?",
    "Bullet chess": r"bullet chess|in bullet|bullet bash",
    # Cubing
    "Speedcubing regulations": r"wca (?:rules|regulations)|timer stop|wca (?:timer|delegate)",
    "Speedcubing records": r"(?:cubing|cube|[2-7][x×][2-7]).{0,20}world record",
    "Smart cubes": r"smart ?cubes?|smartcubing",
    "CFOP": r"cfop|cross and f2l|f2l",
    "Cubing practice": r"speedcubing (?:practice|training)|improve your speedcubing|advanced speedcuber",
    # Climbing
    "Mixed climbing": r"mixed (?:climb\w*|route\w*)|m[6-9][+ -]? (?:pitch|alpine|route)|m10 pitch",
    "Ice climbing": r"ice climbing|ice climbers?",
    "Climbing falls": r"(?:alpinist|climber|mountaineer).{0,42}fall|(?:meter|metre|foot) fall",
    "Climbing gyms": r"(?:bouldering|climbing) gyms?",
    "Climbing grades": r"(?:climb\w*|bouldering).{0,26}(?:above your grade|grading|grade debate)",
    "V15 bouldering": r"v15|8c boulder",
    "Trad climbing": r"trad (?:climb\w*|route\w*)|5\.14[a-d] trad|traditional climbing",
    "Climbing coaching": r"climbing coaches|climbing coach|climbingcoaches|climbing coaching",
    "Red River Gorge": r"red river gorge|rrg",
    # Signal processing
    "Signal quantization": r"quantization|quantisation|adc resolution|companding|quantization noise",
    "Analog-to-digital conversion": r"adcs?|analog.to.digital converters?",
    "Aliasing": r"signal aliases|aliasing|anti-alias|nyquist|undersampling",
    "Digital filters": r"butterworth|zero.phase filter\w*|digital filter\w*|(?:fir|iir) filters?|forward.backward filtering",
    "Fourier analysis": r"fourier (?:transform|analysis)|dft|fft",
    "Radar ranging": r"radar ranging|fmcw|mmwave radar",
    "Signal sampling": r"sampling (?:rate|frequency|theorem|instant)|modulo sampling|sample rate",
    "Software-defined radio": r"software.defined radio|rtl.sdr|gnuradio|gnu radio",
    # Quant research
    "Backtesting": r"backtest\w*|look.ahead bias",
    "Tail risk": r"tail risk|fat tails?|tail hedg\w*|extreme value theory",
    "Order books": r"order books?|order flow imbalance|limit orders?",
    "Market microstructure": r"market microstructure|bid.ask spread|tick data",
    "Model generalization": r"overfit\w*|out.of.sample|cross.validation|model generalization|measuring generalization|generalization error",
    "Normal distribution": r"normal distribution|gaussian distribution|normally distributed",
    "Mean reversion": r"mean.rever\w*",
    "Volatility trading": r"short volatility|volatility trading|volatility timing",
    "Factor investing": r"factor investing|factor portfolios?",
    "Momentum strategies": r"momentum (?:strategy|strategies|factor|investing|crashes)",
    "Perpetual futures": r"perpetuals|perpetual futures|perpetual swaps",

    "AI agents": r"ai agents?|agentic|agent[- ](?:mediated|generated|harness|written)|coding agents?|agent[- ]mode",
    "AI in games": r"fortnite ai|ai (?:in|for) (?:video )?games|ai[- ]generated (?:skins|game assets)",
    "AI coding tools": r"vibe[ -]coding|coding agents?|claude code|codex|ai coding|ai[- ]assisted coding",
    "Model evaluation": r"benchmarks?|model evals?|model evaluation|evaluating (?:llms|models)",
    "AI inference": r"inference|vllm",
    "Data centers": r"data cent(?:er|re)s?",
    "AI hardware": r"ai chips?|gpus?|ai accelerators?|ai hardware",
    "Memory chips": r"dram|hbm|memory chips?|micron technology",
    "Ransomware": r"ransomware",
    "Lunar exploration": r"artemis|moon landing|lunar",
    "NASA funding": r"nasa.{0,24}(?:budget|funding|cuts)|budget.{0,24}nasa",
    "Consumer prices": r"cpi|consumer price[s]?|core inflation|price inflation",
    "Interest rates": r"interest rates?|rate cuts?|rate hikes?|federal funds rate",
    "Route setting": r"route[ -]?sett(?:ing|ers?)",
    "Climbing injuries": r"finger injur(?:y|ies)|pulley injuries|climbing injuries",
    "Finger training": r"finger (?:training|strength)|hangboard(?:ing)?",
    "Olympic climbing": r"climbing.{0,50}(?:olympic|la28)|(?:la28|olympic).{0,50}climbing",
    "Chess ratings": r"(?:chess|fide|elo).{0,30}rating|rating.{0,30}(?:chess|fide|elo)",
    "Chess endgames": r"endgames?",
    "World Chess Championship": r"world chess championship|world championship match",
    "Blindfolded cubing": r"[345]bld|multi.?bld|blindfolded (?:solving|world record|national record)|cubes blindfolded|[345][×x][345] blindfolded",
}
ENTITIES = ("OpenAI", "Anthropic", "Nvidia", "Claude", "ChatGPT", "Gemini", "Qwen", "DeepSeek",
                "Starliner", "SpaceX", "Fortnite", "Roblox", "VMware", "Barracuda", "Carlsen",
                "Gukesh", "Sindarov", "Nakamura", "Praggnanandhaa", "Yiheng Wang", "Max Park", "Niemann", "Firouzja", "Abdusattorov",
            "Goryachkina", "Caruana", "Erigaisi", "Keymer", "GothamChess", "Kasparov", "Karpov",
            "Connor Herson", "Jakob Schubert", "Janja Garnbret", "Aidan Roberts", "Adam Ondra",
            "Michaela Kiersch", "Will Bosi", "Alex Megos", "Teodor Zajder", "Ezra Hirschi")
for subject in ENTITIES:
    TOPICS[subject] = re.escape(subject) + (r"\d*" if subject == "Qwen" else "")
HEADLINE_ONLY = set(ENTITIES) | {"Climbing gyms", "Order books", "Climbing falls", "Market microstructure"}
RULES = {key: re.compile(r"\b(?:" + pattern + r")\b", re.I) for key, pattern in TOPICS.items()}


def features(title, intro):
    return {key: 2 if rule.search(title) else 1 for key, rule in RULES.items()
            if rule.search(title) or rule.search(intro)}


def key(value):
    return " ".join(re.findall(r"\w+", value.casefold()))


def match(story, posts, usage=None):
    usage = usage or {}
    title = story.get("title") or ""
    topics = features(title, (story.get("summary") or story.get("description") or "")[:320])
    url = story.get("url", "")
    candidates = []
    for post in posts:
        if not topics.keys() & post["topics"].keys():
            continue
        if domain(url) == domain(post["url"]) or key(post["source"]) == key(story.get("source") or ""):
            continue
        if key(title) in key(post["title"]) or key(post["title"]) in key(title):
            continue
        shared = [k for k in topics if k in post["topics"] and topics[k]+post["topics"][k] >= 3
                  and (k not in HEADLINE_ONLY or topics[k] == post["topics"][k] == 2)]
        if shared:
            shared.sort(key=lambda k: topics[k]+post["topics"][k], reverse=True)
            score = sum(topics[k]+post["topics"][k] for k in shared)
            candidates.append((score, post["published"], shared[0], post))
    picks = []
    # Spread equally strong matches across different writers in the same edition.
    ranked = sorted(candidates, key=lambda c: (c[0], -usage.get(c[3]["url"], 0), c[1]), reverse=True)
    for _, _, subject, post in ranked:
        if any(domain(p["url"]) == domain(post["url"]) or key(p["title"]) == key(post["title"]) for p in picks):
            continue
        picks.append(dict(subject=subject, **{k: post[k] for k in ("title","url","author","source","published","subtitle")}))
        if len(picks) == 2:
            break
    return picks


def collect(data=DATA, fetch=download):
    now = datetime.now(timezone.utc)
    output = data / "perspectives.json"
    previous = json.loads(output.read_text()).get("byUrl", {}) if output.exists() else {}

    def read(name):
        try:
            batch = parse(name, fetch(FEEDS[name]), now)
            if name in {"ChessBase", "FIDE"}:
                print(name, len(batch), "recent reports")
            return batch
        except Exception as error:
            print(name, type(error).__name__)
            return None

    posts, failed = [], set()
    with ThreadPoolExecutor(max_workers=6) as pool:
        for name, batch in zip(FEEDS, pool.map(read, FEEDS)):
            if batch is None:
                failed.add(name)
                continue
            for post in batch:
                post["topics"] = features(post["title"], post.pop("intro"))
                posts.append(post)

    results, usage = {}, {}
    for filename in ("feed", "edition", "current-events", "research", "gaming"):
        path = data / (filename + ".json")
        if not path.exists():
            continue
        doc = json.loads(path.read_text())
        if not isinstance(doc, dict):
            continue
        groups = [doc.get("items"), doc.get("stories")]
        if isinstance(doc.get("sections"), dict):
            groups.extend(v for k, v in doc["sections"].items() if "career" not in k.lower())
        for group in groups:
            if not isinstance(group, list):
                continue
            for story in group:
                if not isinstance(story, dict) or not story.get("url") or not story.get("title"):
                    continue
                url = story["url"]
                if url in results or not publishable({"url": url}):
                    continue
                picks = match(story, posts, usage)
                for old in previous.get(url, []):
                    if (len(picks) < 2 and old["source"] in failed and publishable(old)
                            and timedelta() <= now - timestamp(old["published"]) <= WINDOW
                            and domain(old["url"]) == domain(FEEDS[old["source"]])
                            and not any(domain(p["url"]) == domain(old["url"]) for p in picks)):
                        picks.append(old)
                if picks:
                    results[url] = picks
                    for pick in picks:
                        usage[pick["url"]] = usage.get(pick["url"], 0) + 1
    print(f"{len(posts)} recent posts, {len(failed)} unavailable feeds, {len(results)} matched articles")
    output.write_text(json.dumps({"byUrl": results}, ensure_ascii=False, indent=2, sort_keys=True) + "\n")


if __name__ == "__main__":
    collect()