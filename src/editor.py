"""Render one editor for the book and the Spring schedule with different menus."""

from base64 import b64encode
import json

from .course import CHAPTERS, EXAMPLES, LINKS, read


def worker_payload():
    worker = "\n".join(read("web/" + file + ".js") for file in (
        "algebra", "wl-parser", "wl-values", "wl-linear", "wl-course", "wl-evaluate", "wl-worker"))
    return b64encode(worker.encode("utf-8")).decode("ascii")


def editor_script(spring=False):
    code = read("web/editor.js")
    notes = "{}" if spring else read("content/cell-notes.json")
    code = code.replace("  /* Cell notes */", "  const explanations = " + notes + ";")
    code = code.replace("  /* Output tools */", read("web/wl-output.js"))
    menu = read("web/spring-programs.js" if spring else "web/reader-programs.js").rstrip()
    if not spring:
        menu += "\n" + read("web/inline-cells.js")
    if spring:
        link = ('    back.href = wlBook + (chapter ? "#input-"+key : "#code-lab");\n'
                '    back.textContent = chapter ? "Read example "+key+" in the ebook ↗" : "Code lab in the ebook ↗";')
    else:
        link = ('    back.href = chapter ? "#input-"+key : "#contents";\n'
                '    back.textContent = chapter ? "Return to example "+key+" ↑" : "Back to chapters ↑";')
    for marker, part in [("    /* Context link */", link), ("  /* Program menu */", menu)]:
        if code.count(marker) != 1:
            raise ValueError("Unexpected editor template")
        code = code.replace(marker, part)
    return code


def spring_script():
    programs = [[key, CHAPTERS[int(key[:2])-1]["title"], source]
                for key, source in EXAMPLES.items()]
    # Keep student-editable code separate from the trusted worker and host script.
    data = b64encode(json.dumps(programs, ensure_ascii=True).encode("ascii")).decode("ascii")
    return "\n".join([
        "(function () {", '"use strict";',
        'const root = document.getElementById("vos-spring-lab");',
        "if (!root || root.dataset.ready) return;",
        "const wlBook = " + json.dumps(LINKS["ebook"]) + ";",
        'const wlPrograms = JSON.parse(atob("' + data + '"));',
        'const wlWorkerCode = "' + worker_payload() + '";',
        editor_script(spring=True),
        'root.dataset.ready = "true";',
        "})();",
    ])
