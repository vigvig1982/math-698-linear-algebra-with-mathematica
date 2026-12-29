"""Render the four parts, SVG controls, lectures and companion downloads."""

from html import escape
from .course import load
from .reader_inquiries import index, widget, inquiry, INQUIRIES

from .editor import editor_script, worker_payload
from .course import (BASE, CHAPTERS, EXAMPLES, LABS, LECTURES, LINKS, PARTS,
                     ROOT, data_uri, read, template)


def handbook():
    commands = load("commands")
    entries = []
    for cmd, (meaning, demo) in sorted(commands.items()):
        entries.append(f'<details class="wl-definition" id="ref-{cmd}" tabindex="-1">'
                       f'<summary>{cmd}</summary><p>{escape(meaning)}</p><samp>{escape(demo)}</samp>'
                       '<button type="button">Try example ↑</button></details>')
    return template("handbook", count=len(entries), entries="\n".join(entries))


def link(url, label):
    return f'<a href="{escape(url)}" target="_blank" rel="noopener noreferrer">{escape(label)}</a>'


def experiment(index):
    lab = LABS[index]
    controls = []
    for j, spec in enumerate(lab["sliders"]):
        key = f"la-r{index}-{j}"
        controls.append(
            f'<label for="{key}"><span>{escape(spec["label"])}</span>'
            f'<output for="{key}">{spec["start"]}</output>'
            f'<input type="range" id="{key}" min="{spec["min"]}" max="{spec["max"]}" '
            f'step="{spec["step"]}" value="{spec["start"]}"></label>'
        )
    eigenlines = ""
    if index == 6:
        eigenlines = (
            '<div class="exact">'
            '<button type="button" data-line="1" aria-pressed="false">Lower eigenline</button>'
            '<button type="button" data-line="2" aria-pressed="false">Upper eigenline</button></div>'
        )
    prompt = (CHAPTERS[index - 1]["experiment"] if index else
              "The arrows are u = (2, 1) and v = (1, s). Move s until the parallelogram flattens.")
    return template(
        "experiment", id=index, title=escape(lab["title"]), prompt=escape(prompt),
        label=f"Experiment {index:02}" if index else "Opening experiment",
        sliders="\n".join(controls), eigenlines=eigenlines,
    )


def example(key, expectation):
    return (
        f'<div class="snippet" tabindex="-1" id="input-{key}" data-example="{key}"><div class="codetop"><span>In [{key}] &nbsp; · &nbsp; Wolfram Language</span>'
        f'<a href="#code-lab" class="wl-edit" aria-label="Edit and run example {key}">Edit and run</a>'
        f'<button class="copy" type="button" aria-label="Copy input {key}">Copy code</button></div>\n'
        f'<pre tabindex="0"><code>{escape(EXAMPLES[key])}</code></pre></div>\n'
        f'<p class="expect"><b>What to expect</b> {escape(expectation)}</p>'
    )


def chapter(ch, part, section):
    i = ch["id"]
    number = f"{i:02}"
    fields = {k: escape(str(v)) for k, v in ch.items() if not isinstance(v, list)}
    if i == 7:
        # Use actual rows and columns here. The notebook has an equivalent text version.
        fields["equation"] = (
            'A = <span class="matrix"><span>2</span><span>1</span><span>0</span><span>3</span></span>'
            ' &nbsp; B = <span class="matrix"><span>2</span><span>1</span><span>0</span><span>2</span></span>'
        )
    options = "".join(
        f'<button data-option="{j}" aria-pressed="false"><span>{label}</span>{escape(option)}</button>'
        for j, (label, option) in enumerate(zip("ABC", ch["choices"], strict=True))
    )
    previous = (f'<a href="#chapter-{i-1:02}">← {escape(CHAPTERS[i-2]["short"])}</a>'
                if i > 1 else '<a href="#book">← Cover</a>')
    following = (f'<a href="#chapter-{i+1:02}">{escape(CHAPTERS[i]["short"])} →</a>'
                 if i < len(CHAPTERS) else '<a href="#project">Final project →</a>')
    opening = '<a class="mini" href="#recordings">Watch the opening recordings →</a>'
    docs = "#ref-"
    return template(
        "chapter", **fields, investigation=inquiry(i),
        prompt_link=f'<a href="#class-{number}" class="nb-jump">Class investigation &nbsp; ↓ &nbsp; {escape(INQUIRIES[i]["title"])}</a>' if i in INQUIRIES else (
          '<p class="nb-extra">Book extension · Developed from the Fall 2026 course plan</p>' if i in (5,11,14) else ""),
        prep=experiment(0).replace("Opening experiment","Start in the plane") if i==3 else "",
        practice_label="Warm-up" if i in INQUIRIES else "Notebook problem", number=number, part=part, section=section,
        opening_lectures=opening if i <= 2 else "", options=options,
        previous_link=previous, next_link=following, experiment_view=experiment(i),
        example_a=example(number + "A", ch["result_a"]),
        example_b=example(number + "B", ch["result_b"]),
        references="".join(f'<a href="{docs}{cmd}">{cmd}</a>' for cmd in ch["commands"]),
    )


def recordings():
    rows = []
    for i, (lecture, url) in enumerate(zip(LECTURES, LINKS["films"], strict=True), 1):
        rows.append(template(
            "lecture", **{k: escape(str(v)) for k, v in lecture.items()},
            number=i, url=escape(url), chapter_number=f"{lecture['chapter']:02}",
            lesson_link=link(LINKS["week2"] + "#" + lecture["anchor"], "Written tutorial"),
            video_link=link(url.replace("raw=1", "dl=0"), "Original video"),
        ))
    return template("recordings", recordings="\n".join(rows), tutorial=link(LINKS["week2"], "written lesson"))


def resources(nb, wl):
    files = []
    for ext, title, mime, value in [
        ("nb", "Notebook", "application/vnd.wolfram.mathematica", nb),
        ("wl", "Plain source", "application/octet-stream", wl),
    ]:
        files.append(
            f'<a class="download" download="{BASE}.{ext}" href="{data_uri(mime, value)}">'
            f'{title} · .{ext} <span aria-hidden="true">↓</span></a>'
        )
    return template("resources", downloads="".join(files), **{
        key: escape(LINKS[key]) for key in ("outline", "week2", "repository")
    })


def body(nb, wl):
    menu, contents, lessons = [], [], []
    for start, end, part, title in PARTS:
        links, rows = [], []
        for ch in CHAPTERS[start-1:end]:
            number = f"{ch['id']:02}"
            opening = f'<a href="#chapter-{number}"><span>{number}</span>'
            links.append(opening + f' {escape(ch["short"])}</a>')
            rows.append(opening + f'<span>{escape(ch["title"])}</span><span aria-hidden="true">↗</span></a>')
            lessons.append(chapter(ch, part, title))
        menu.append(f'<div class="navgroup"><b>{part} &nbsp; {title}</b>' + "".join(links) + "</div>")
        contents.append(f'<section><div class="cap">Part {part}</div><h3>{title}</h3>' + "".join(rows) + "</section>")
    pages = [
        template("cover", opening=widget(0), class_index=index(), chapter_list="\n".join(contents)),
        *lessons, recordings(), template("project", shear=read("templates/shear.html")),
        read("templates/calculator.html"), template("code-lab", handbook=handbook(), controls=read("templates/code-panel.html").rstrip()), resources(nb, wl),
    ]
    return template("reader", mark=read("assets/mark.svg").strip(),
                    chapter_menu="\n".join(menu), pages="\n".join(pages))


def wordpress(nb, wl):
    payload = worker_payload()
    fonts = []
    for file, family, weight in [
        ("newsreader", "Vos Newsreader", "500"), ("source-sans", "Vos Source Sans", "200 900")
    ]:
        url = data_uri("font/woff2", (ROOT / f"assets/{file}.woff2").read_bytes())
        fonts.append(f'@font-face{{font-family:"{family}";font-style:normal;font-weight:{weight};'
                     f'font-display:swap;src:url("{url}") format("woff2")}}')
    return "\n".join([
        "<!-- wp:html -->", "<style>", *fonts, read("web/book.css"), read("web/compute.css"),
        read("web/editor.css"), read("web/classroom.css"), read("web/cells.css"), read("web/studio.css"), read("web/season.css").replace("LA_POSTER",data_uri("image/webp",(ROOT / "assets/evening.webp").read_bytes())), "</style>",
        body(nb, wl), "<script>", "(function () {", '"use strict";',
        'const root = document.getElementById("vos-la");',
        "if (!root || root.dataset.ready) return;",
        'document.getElementById("la-film").src="'+data_uri("video/mp4",(ROOT / "assets/autumn.mp4").read_bytes())+'";',
        read("web/plots.js"), read("web/algebra.js"), read("web/examples.js"),
        read("web/workbench.js"), f'const wlWorkerCode = "{payload}";',
        editor_script(), read("web/classroom.js"), read("web/reader.js"), read("web/season.js"), read("web/studio.js"), "})();", "</script>",
        "<!-- Font credits and licenses", read("assets/FONT-LICENSES.txt"), "-->",
        "<!-- /wp:html -->", "",
    ])
