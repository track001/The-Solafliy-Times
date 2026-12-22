"""Render the publisher's publicly offered printable puzzle materials for this build.

The original PDF remains on Jane Street. Only current issue preview images are
generated in the Pages artifact. This never downloads a solution or a leaderboard.
"""
import json
from concurrent.futures import ThreadPoolExecutor
from http.client import HTTPException
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
from urllib.request import Request, urlopen
from urllib.parse import urlparse

from .jane_street_puzzle import official_asset, puzzle_assets, read_page, normalize, Page

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "public/data"
OUT = ROOT / "public/jane-street-sheets"
LOGO = "https://www.janestreet.com/assets/logo-icon-9e6fdb3acda4d55b6bd69fdbd70de6ee35c1e766594753226b6b144866872951.png"
MAX_PAGES = 12
MAX_BYTES = 15_000_000

def download(url, types, limit=MAX_BYTES):
    request = Request(url, headers={"User-Agent": "Solafliy Times puzzle preview (+https://track001.github.io/The-Solafliy-Times/)"})
    with urlopen(request, timeout=20) as response:
        if response.geturl() != url or urlparse(response.geturl()).netloc != "www.janestreet.com":
            raise ValueError("Unexpected asset redirect")
        if response.headers.get_content_type() not in types:
            raise ValueError("Unexpected media type")
        data = response.read(limit + 1)
        if not data or len(data) > limit:
            raise ValueError("Asset size limit exceeded")
        return data

def rasterize(pdf, output):
    info = subprocess.run(["pdfinfo", str(pdf)], check=True, capture_output=True, text=True, timeout=20)
    match = re.search(r"^Pages:\s+(\d+)\s*$", info.stdout, re.M)
    if not match or not 1 <= int(match[1]) <= MAX_PAGES:
        raise ValueError("Unexpected PDF page count")
    count = int(match[1])
    subprocess.run(["pdftoppm", "-png", "-scale-to", "2400", "-f", "1", "-l", str(count),
                    str(pdf), str(output / "sheet")], check=True, capture_output=True, timeout=75)
    generated = sorted(output.glob("sheet-*.png"), key=lambda p: int(p.stem.split("-")[-1]))
    if len(generated) != count:
        raise ValueError("Missing rasterized pages")
    results = []
    for i, file in enumerate(generated, 1):
        final = output / f"page-{i}.png"
        file.rename(final)
        results.append({"id": f"page-{i}", "label": f"Sheet {i}", "path": f"jane-street-sheets/{final.name}"})
    return results

def image_type(url):
    ext = urlparse(url).path.rsplit(".", 1)[-1].lower()
    return {"png": "image/png", "jpg": "image/jpeg", "jpeg": "image/jpeg", "webp": "image/webp"}[ext], ext

def build(puzzle, output, fetch=download, render=rasterize):
    output.mkdir(parents=True, exist_ok=True)
    assets = puzzle.get("assets") or {}
    source_pdf = official_asset(assets.get("pdf"), "pdf")
    images = [valid for value in assets.get("images", [])[:12] if (valid := official_asset(value, "image"))]
    manifest = {"schema": 1, "title": puzzle["title"], "month": puzzle["month"], "pdf": source_pdf,
                "sheets": [], "photos": [], "logo": None}
    try:
        logo = fetch(LOGO, {"image/png"}, 200_000)
        if not logo.startswith(b"\x89PNG\r\n\x1a\n"):
            raise ValueError("Unexpected logo bytes")
        (output / "logo.png").write_bytes(logo)
        manifest["logo"] = "jane-street-sheets/logo.png"
    except (OSError, ValueError, HTTPException) as error:
        print("Jane Street logo unavailable:", type(error).__name__)
    if source_pdf:
        try:
            with tempfile.TemporaryDirectory() as tmp:
                path = Path(tmp) / "puzzle.pdf"
                pdf = fetch(source_pdf, {"application/pdf"})
                if not pdf.startswith(b"%PDF-"):
                    raise ValueError("Invalid PDF header")
                path.write_bytes(pdf)
                # Copy only after all pages have rendered successfully.
                stage = Path(tmp) / "rendered"
                stage.mkdir()
                sheets = render(path, stage)
                for sheet in sheets:
                    name = Path(sheet["path"]).name
                    shutil.copyfile(stage / name, output / name)
                manifest["sheets"] = sheets
        except (OSError, ValueError, HTTPException, subprocess.SubprocessError) as error:
            print("Jane Street PDF preview unavailable:", type(error).__name__)
    for i, url in enumerate(images, 1):
        try:
            mime, ext = image_type(url)
            content = fetch(url, {mime})
            name = f"reference-{i}.{ext}"
            (output / name).write_bytes(content)
            manifest["photos"].append({"id": f"reference-{i}", "label": f"Original Image {i}", "path": f"jane-street-sheets/{name}", "source": url})
        except (OSError, ValueError, HTTPException) as error:
            print("Jane Street image unavailable:", type(error).__name__)
    # An image-only puzzle remains usable in the same workspace. If the PDF
    # exists but cannot be rendered, preserve its official link, rather than
    # misleadingly describing the original photograph as printable sheets.
    if not source_pdf:
        manifest["sheets"] = manifest["photos"]
        manifest["photos"] = []
    print(f"Jane Street assets: {len(manifest['sheets'])} sheets; {len(manifest['photos'])} reference images")
    return manifest

def archive_lab(item, output, fetch_page=read_page, build_assets=build):
    """Use only the published puzzle page, never its solution."""
    month = item.get("month", "")
    url = item.get("puzzleUrl", "")
    title = item.get("title", "")
    if not re.fullmatch(r"20\d{2}-(?:0[1-9]|1[0-2])", month) or not re.fullmatch(r"https://www\.janestreet\.com/puzzles/[A-Za-z0-9_-]+-index/?", url):
        return None
    try:
        html = fetch_page(url)
        headings = [normalize(h) for h in Page(html).headings]
        if not any(normalize(part) in headings for part in [title, *title.split(" / ")]):
            raise ValueError("Archive heading did not match")
        dest = output / month
        manifest = build_assets({"month":month,"title":title,"assets":puzzle_assets(html)}, dest)
        for item in manifest["sheets"] + manifest["photos"]:
            item["path"] = f"jane-street-sheets/{month}/" + Path(item["path"]).name
        if manifest["logo"]:
            manifest["logo"] = f"jane-street-sheets/{month}/logo.png"
        return manifest
    except (OSError, ValueError, HTTPException, subprocess.SubprocessError) as exc:
        print("Archived puzzle preview unavailable:", month, type(exc).__name__)
        return None

def archive_labs(current, archive, output, data):
    # Two years of published editions; older puzzles retain the original link
    # and manual import desk. Rebuild on publication, never download solutions.
    items = sorted((item for item in archive.get("items", []) if item.get("month", "") < current["month"]), key=lambda item:item["month"], reverse=True)[:23]
    target = data / "jane-street-labs"
    target.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(max_workers=4) as pool:
        for manifest in pool.map(lambda item:archive_lab(item, output), items):
            if manifest:
                (target / (manifest["month"] + ".json")).write_text(json.dumps(manifest, indent=2) + "\n")

def main():
    puzzle = json.loads((DATA / "jane-street-puzzle.json").read_text())
    shared = build(puzzle, OUT)
    (DATA / "jane-street-sheets.json").write_text(json.dumps(shared, indent=2) + "\n")

    archive_labs(puzzle, json.loads((DATA / "jane-street-archive.json").read_text()), OUT, DATA)

if __name__ == "__main__":
    main()
