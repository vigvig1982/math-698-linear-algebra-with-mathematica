"""Read the curated public inputs. All file resolution starts at the project root."""

import json
import re
from base64 import b64encode
from pathlib import Path
from string import Template

ROOT = Path(__file__).resolve().parents[1]
BASE = "Linear_Algebra_with_Mathematica"
ZIP_NAME = "Linear_Algebra_Course.zip"
TITLE = "Linear Algebra with Mathematica"
PARTS = [
    (1, 4, "I", "Vectors and coordinates"),
    (5, 8, "II", "Operators and structure"),
    (9, 11, "III", "Orthogonality and approximation"),
    (12, 14, "IV", "Spectral geometry"),
]


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def template(name, **fields):
    return Template(read(f"templates/{name}.html")).substitute(fields)


def data_uri(mime, payload):
    return f"data:{mime};base64," + b64encode(payload).decode("ascii")


def load(name):
    return json.loads(read(f"content/{name}.json"))


CHAPTERS = load("chapters")
LABS = load("experiments")
LINKS = load("links")
LECTURES = load("lectures")
WOLFRAM = read("content/examples.wl")

# One source for the displayed text, downloadable script and notebook.
# Match only the labeled Print wrappers in this file. Never evaluate a cell.
blocks = re.findall(r'^Print\["(\d\d[AB])   ",\n(Module\[.*?^\])\n\];$', WOLFRAM, re.M | re.S)
if [key for key, _ in blocks] != [f"{i:02}{k}" for i in range(1, 15) for k in "AB"]:
    raise ValueError("Expected 28 ordered Module blocks, from 01A through 14B")
EXAMPLES = dict(blocks)
from .inquiries import INQUIRIES, additions, code_order
COMPANION = WOLFRAM + additions()
ALL_INPUTS = code_order(CHAPTERS, EXAMPLES)


def check_inputs():
    if [ch["id"] for ch in CHAPTERS] != list(range(1, 15)) or len(LABS) != 15:
        raise ValueError("Expected a cover experiment and 14 numbered chapters")
    if len(LECTURES) != 3 or len(LINKS["films"]) != len(LECTURES):
        raise ValueError("The lecture descriptions and media links must match")
    urls = LINKS["films"] + [value for key, value in LINKS.items() if key != "films"]
    if not all(url.startswith("https://") for url in urls):
        raise ValueError("Use HTTPS for all public links")
    for ch in CHAPTERS:
        if len(ch["choices"]) != 3 or ch["correct"] not in range(3):
            raise ValueError(ch["title"])
    for lab in LABS:
        for slider in lab["sliders"]:
            if not slider["min"] <= slider["start"] <= slider["max"] or slider["step"] <= 0:
                raise ValueError(slider["label"])
