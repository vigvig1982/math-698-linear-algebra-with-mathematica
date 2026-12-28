"""Make a private, approximate text inventory of teaching materials, without executing them.

Optional and separate from the published build. Review the output locally. The
extractor is intentionally limited to the syntax of the teaching files. It
cannot interpret arbitrary notebooks or decide what is safe to publish.
"""

import argparse
import json
import re
from pathlib import Path

from lxml import html

REVIEW = Path(__file__).resolve().parents[1] / "review"
STYLES = (
    "Input|Text|Section|Title|Subsection|Subsubsection|Chapter|Subchapter|"
    "Item|Subtitle|Subsubtitle|DisplayFormula|Code"
)
SYMBOLS = {
    "IndentingNewLine": "\n", "NoBreak": "", "Rule": "->", "Equal": "==",
    "Element": "∈", "DoubleStruckCapitalR": "ℝ", "DoubleStruckCapitalC": "ℂ",
    "Lambda": "λ", "Alpha": "α", "Beta": "β", "InvisibleSpace": "",
    "ConjugateTranspose": "†", "Times": "×",
}


def scan_notebook(path):
    source = path.read_text(encoding="utf-8", errors="replace")
    body = source.split("(* End of Notebook Content *)", 1)[0]
    for fragment in re.split(r"Cell\[", body)[1:]:
        match = re.search(r',\s*"(' + STYLES + r')"[, \]\n]', fragment)
        if not match:
            continue
        text = fragment[:match.start()].replace("\\\n", "")
        words = re.findall(r'"((?:[^"\\]|\\.)*)"', text)
        line = "".join(word for word in words if len(word) < 2900)
        for name, symbol in SYMBOLS.items():
            line = line.replace("\\[" + name + "]", symbol)
        yield {"style": match[1], "preview": re.sub(" +", " ", line).strip()[:850]}


def scan_slides(path):
    tree = html.fromstring(path.read_bytes().decode("utf-8"))
    for element in tree.xpath(".//style|.//script|.//svg"):
        element.drop_tree()
    return re.sub(r"\s+", " ", tree.text_content()).strip()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("files", nargs="+", type=Path, help="Explicit .nb or .html inputs")
    args = parser.parse_args()
    REVIEW.mkdir(exist_ok=True)
    for i, path in enumerate(args.files, 1):
        if path.suffix.lower() == ".nb":
            result = list(scan_notebook(path))
        elif path.suffix.lower() == ".html":
            result = scan_slides(path)
        else:
            parser.error("Only notebook and HTML inputs are supported")
        # Neither filenames nor local paths are needed for a reading inventory.
        out = REVIEW / f"review-{i:02}.json"
        with out.open("x", encoding="utf-8") as fp:
            json.dump(result, fp, ensure_ascii=False, indent=2)
        print(f"Input {i} saved to review/{out.name}")


if __name__ == "__main__":
    main()
