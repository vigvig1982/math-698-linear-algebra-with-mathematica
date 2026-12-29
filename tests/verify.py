"""Check the rendered files without opening a Wolfram kernel."""

import json
import re
from base64 import b64decode, b64encode
from hashlib import sha256
from zipfile import ZipFile

from lxml import html

from src.course import ALL_INPUTS, BASE, EXAMPLES, LINKS, ROOT, ZIP_NAME
from tests.mathematics import check_math


def parse(text):
    return html.fromstring(text)


def check_downloads(doc, files):
    anchors = doc.xpath("//a[@download]")
    assert len(anchors) == len(files)
    for anchor in anchors:
        payload = anchor.get("href").split(",", 1)[1]
        assert b64decode(payload, validate=True) == files[anchor.get("download")]


def balanced(code):
    cleaned = re.sub(r'"(?:[^"\\]|\\.)*"|\(\*[\s\S]*?\*\)', "", code)
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for token in cleaned:
        if token in pairs.values():
            stack.append(token)
        if token in pairs:
            assert stack.pop() == pairs[token]
    assert not stack


def check_release(folder):
    expected = {BASE + suffix for suffix in (".nb", ".wl", ".html")}
    sums = (folder / "SHA256SUMS").read_text("ascii").splitlines()
    assert {line.split()[1] for line in sums} == expected | {ZIP_NAME}
    for line in sums:
        digest, name = line.split()
        assert sha256((folder / name).read_bytes()).hexdigest() == digest, name
    with ZipFile(folder / ZIP_NAME) as bundle:
        assert bundle.testzip() is None
        assert len(bundle.namelist()) == 3 and set(bundle.namelist()) == expected
        for name in expected:
            assert bundle.read(name) == (folder / name).read_bytes(), name
    print("Checked manifest and ZIP in", folder.name)


def main():
    if not __debug__:
        raise SystemExit("Run tests without Python optimization.")
    folder = ROOT / "build"
    check_release(folder)
    check_release(ROOT / "release")
    members = {BASE + ext: (folder / (BASE + ext)).read_bytes() for ext in (".html", ".nb", ".wl")}
    for name, data in members.items():
        assert data == (ROOT / "release" / name).read_bytes(), name + " differs from archived edition"
    text = members[BASE + ".html"].decode("utf-8")
    doc = parse(text)
    block = (folder / "reader-block.html").read_text("utf-8")
    assert block in text
    hosted = (folder / "wordpress.html").read_text("utf-8")
    payloads = re.findall(r'unpack\("([A-Za-z0-9+/=]+)"\)', hosted)
    assert len(payloads) == 2
    markup, script = (b64decode(src, validate=True).decode("utf-8") for src in payloads)
    assert '<div id="vos-la" class="la-book">' + markup + '</div>' in block
    js = block.split("<script>", 1)[1].split("</script>", 1)[0]
    assert re.sub(r'document\.getElementById\("la-film"\)\.src="data:video/mp4;base64,[A-Za-z0-9+/=]+";', '', js) == script
    video = b64encode((ROOT / "assets/autumn-web.mp4").read_bytes()).decode("ascii")
    assert "data:video/mp4;base64," + video in hosted
    ids = doc.xpath("//@id")
    assert len(ids) == len(set(ids))
    assert all(target[1:] in ids for target in doc.xpath('//a[starts-with(@href,"#")]/@href'))
    assert len(doc.xpath('//figure[@data-lab]')) == 15
    assert len(doc.xpath('//article[@data-index]')) == 14
    # WordPress can parse a compact less-than comparison as markup and
    # escape a following logical operator in the inline cover script.
    for script in doc.xpath("//script/text()"):
        assert not re.search(r"<\d+&&", script), "Space the comparison for WordPress"
    assert doc.xpath("//video/@src") == LINKS["films"]
    assert len(doc.xpath('//video[@id="la-film" and @muted and @loop and @playsinline]')) == 1
    for kind, asset in (("video/mp4", "autumn.mp4"), ("image/webp", "evening.webp")):
        payload = b64encode((ROOT / "assets" / asset).read_bytes()).decode("ascii")
        assert text.count(f"data:{kind};base64," + payload) == 1, asset
    assert LINKS["repository"] in doc.xpath("//a/@href")
    assert [tag.text_content() for tag in doc.xpath('//div[contains(@class,"snippet")]/pre/code')] == list(EXAMPLES.values())
    check_downloads(doc, {name: data for name, data in members.items() if not name.endswith(".html")})
    card = parse((folder / "spring-archive.html").read_text("utf-8"))
    check_downloads(card, {ZIP_NAME: (folder / ZIP_NAME).read_bytes()})
    assert LINKS["repository"] + "/blob/main/PROCESS.md" in card.xpath("//a/@href")

    nb = members[BASE + ".nb"].decode("ascii")
    wl = members[BASE + ".wl"].decode("ascii")
    for text_version in (text, card.text_content(), nb, wl):
        assert "Emma Williams" in text_version
    assert doc.xpath("//@data-example") == list(EXAMPLES)
    assert len(doc.xpath('//*[@id="code-lab"]')) == 1
    starters = json.loads((ROOT / "content/starters.json").read_text("utf8"))
    assert len(starters) == 8
    assert len(doc.xpath('//a[@class="wl-edit" and @href="#code-lab"]')) == len(ALL_INPUTS)+len(starters)
    for k, source in starters.items():
        assert doc.get_element_by_id("input-"+k).xpath("./pre/code")[0].text_content() == source
    assert LINKS["ebook"] + "#code-lab" in card.xpath("//a/@href")
    worker = re.search(r'const wlWorkerCode = "([A-Za-z0-9+/=]+)";', text)
    components = ("algebra", "wl-parser", "wl-values", "wl-linear", "wl-course", "wl-evaluate", "wl-worker")
    expected = "\n".join((ROOT / "web" / (part + ".js")).read_text("utf8") for part in components).encode("utf8")
    assert worker and b64decode(worker[1], validate=True) == expected
    archive = (folder / "spring-archive.html").read_text("utf-8")
    assert worker[0] in archive
    programs = re.search(r'const wlPrograms = JSON.parse\(atob\("([A-Za-z0-9+/=]+)"\)\);', archive)
    assert programs
    assert [(key, code) for key, _, code in json.loads(b64decode(programs[1], validate=True))] == list(EXAMPLES.items())
    assert len(card.xpath('//*[@id="code-lab"]')) == 1
    assert len(card.xpath('//*[@id="wl-source"]')) == 1
    assert len(doc.xpath('//*[@id="calculator"]')) == 1
    assert len(doc.xpath('//*[@id="la-shear"]')) == 1
    balanced(nb)
    balanced(wl)
    cells = [line for line in nb.splitlines() if line.startswith("Cell[BoxData[")]
    assert len(cells) == len(ALL_INPUTS)
    for line, (label, code) in zip(cells, ALL_INPUTS.items(), strict=True):
        strings = re.findall(r'"(?:[^"\\]|\\.)*"', line)
        assert strings[-1] == '"Input"'
        assert "".join(json.loads(s) for s in strings[:-1]) == "".join(code.split()), label
        assert code in wl
        balanced(code)
    for marker in ("CellChangeTimes", "ExpressionUUID", "NotebookFileOutline", "file:///", "C:\\Users\\"):
        assert all(marker.encode() not in data for data in members.values())
    assert len(doc.xpath('//*[@data-inquiry]')) == 9
    assert len(doc.xpath('//section[@class="nb-work"]')) == 8
    assert [e.text_content() for e in doc.xpath('//div[@class="nb-code"]/pre/code')] == [v for k,v in ALL_INPUTS.items() if k not in EXAMPLES]
    print("14 chapters, 8 class investigations, 3 media references,",len(ALL_INPUTS),"matching examples and all downloads verified.")
    check_math()


if __name__ == "__main__":
    main()
