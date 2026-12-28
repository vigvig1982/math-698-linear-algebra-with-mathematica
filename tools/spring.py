"""Insert or refresh the MATH 698 feature in a local copy of the Spring 2027 block.

Usage: python tools/spring.py path/to/exported-home-block.html
Only build/home-preview.html is written. This tool never signs in or publishes.
"""

import argparse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
START = "<!-- Begin MATH 698 archive -->"
END = "<!-- End MATH 698 archive -->"


def replace_one(page, old, new):
    if page.count(old) != 1:
        raise ValueError("Missing or ambiguous Spring page anchor. Review the export before editing.")
    return page.replace(old, new, 1)


def integrate(page):
    if page.count("<!-- wp:html -->") != 1 or page.count("<!-- /wp:html -->") != 1:
        raise ValueError("Pass only the Spring schedule's single Custom HTML block.")
    block = (ROOT / "build/spring-archive.html").read_text(encoding="utf-8").strip()
    block = block.removeprefix("<!-- wp:html -->").removesuffix("<!-- /wp:html -->").strip()
    if 'id="spring-2027-schedule"' in page:
        block = replace_one(block, 'href="https://vignonoussa.com/#spring-2027-schedule"',
                            'href="#spring-2027-schedule"')
    replacement = START + "\n" + block + "\n" + END
    jump = (ROOT / "templates/spring-link.html").read_text(encoding="utf-8").strip()
    if 'id="past-courses"' in page and jump not in page:
        label = '<a href="#past-courses">Past courses · Linear Algebra with Mathematica ↓</a>'
        legacy = '<div class="vos-archive-jump">' + label + '</div>'
        multiline = '<div class="vos-archive-jump">\n  ' + label + '\n</div>'
        if legacy in page or multiline in page:
            page = replace_one(page, legacy if legacy in page else multiline, jump)
        elif 'class="vos-archive-jump"' in page:
            raise ValueError("The archive navigation has been customized. Preserve it before adding the lab.")
        else:
            anchor = '<section aria-labelledby="vos-week-title" class="vos-planner">'
            page = replace_one(page, anchor, jump + "\n" + anchor)
    if START in page:
        if page.count(START) != 1 or page.count(END) != 1 or page.index(END) < page.index(START):
            raise ValueError("Unpaired archive markers")
        old = page[page.index(START):page.index(END) + len(END)]
        if old.count("<article ") != 1 or 'id="vos-math-698"' not in old:
            raise ValueError("This section contains additional courses or has been customized.")
        return replace_one(page, old, replacement)

    # The first published card used separate rules and a script at the end.
    # Refuse to replace a shared or unrecognized section.
    if 'id="past-courses"' in page:
        start = page.index('<section class="vos-course-section vos-past-courses"')
        end = page.index("</section>", start) + len("</section>")
        old = page[start:end]
        if old.count("<article ") != 1 or 'id="vos-math-698"' not in old:
            raise ValueError("Please preserve the other entries in the archive.")
        css = page.index(".vos-page .vos-archive-jump{display:flex;")
        last = "@media print{.vos-page #past-courses,.vos-page .vos-archive-jump{display:none!important}}"
        stop = page.index(last, css) + len(last)
        if "</style>" in page[css:stop] or len(page[css:stop]) > 4000:
            raise ValueError("Unexpected archive CSS")
        page = replace_one(page, page[css:stop], "")
        marker = "<script>\n(function(){\nconst link=document.getElementById('vos-la-zip');"
        start = page.index(marker)
        end = page.index("</script>", start) + len("</script>")
        if end - start > 550:
            raise ValueError("Unexpected archive script")
        page = replace_one(page, page[start:end], "")
        return replace_one(page, old, replacement)

    planner = '<section aria-labelledby="vos-week-title" class="vos-planner">'
    footer = '  </section>\n</div>\n<div class="vos-preview"'
    page = replace_one(page, planner, jump + "\n" + planner)
    return replace_one(page, footer, '  </section>\n' + replacement + '\n</div>\n<div class="vos-preview"')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("export", type=Path)
    args = parser.parse_args()
    target = ROOT / "build/home-preview.html"
    if args.export.resolve() == target.resolve():
        parser.error("Use a separate export as the input")
    page = integrate(args.export.read_text(encoding="utf-8"))
    if page.count('id="past-courses"') != 1 or integrate(page) != page:
        raise ValueError("The resulting page failed its duplicate check")
    target.write_bytes(page.encode())
    print("Review build/home-preview.html in a browser before publishing.")


if __name__ == "__main__":
    main()
