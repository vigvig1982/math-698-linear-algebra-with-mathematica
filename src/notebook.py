"""Generate the guided examples and the full class investigations."""

import json
import re

from .course import CHAPTERS, EXAMPLES, TITLE
from .inquiries import INQUIRIES, statements, more


def quote(text):
    """Translate JSON Unicode escapes to Wolfram's four-digit hexadecimal form."""
    return re.sub(r'\\u([0-9a-f]{4})', r'\\:\1', json.dumps(text, ensure_ascii=True))


def row(tokens):
    return tokens[0] if len(tokens) == 1 else "RowBox[{" + ",".join(tokens) + "}]"


def boxes(code):
    """Handle the token and bracket syntax of these cells, not arbitrary notebooks."""
    tokens = re.findall(r'[A-Za-z][a-zA-Z0-9]*|[0-9]+|==|->|/\.|&&|"[^"]*"|[^\s]', code)
    if "".join(tokens) != "".join(code.split()):
        raise ValueError("An unsupported code token was encountered")
    stack = [[]]
    pairs = {"[": "]", "{": "}", "(": ")"}
    for token in tokens:
        if token in pairs:
            stack.append([quote(token)])
        elif token in pairs.values():
            inner = stack.pop()
            if not stack or token != pairs[json.loads(inner[0])]:
                raise ValueError("Mismatched delimiter in a Wolfram example")
            items = inner[:1] + ([row(inner[1:])] if len(inner) > 1 else []) + [quote(token)]
            # Put a function name and its argument list in the same RowBox.
            if token == "]" and stack[-1] and re.match('"[A-Za-z]', stack[-1][-1]):
                items.insert(0, stack[-1].pop())
            stack[-1].append(row(items))
        else:
            stack[-1].append(quote(token))
    if len(stack) != 1:
        raise ValueError("Unclosed bracket")
    return row(stack[0])


def text(value, style="Text"):
    return f'Cell[{quote(value)}, "{style}"]'


def wl_cell(code):
    return 'Cell[BoxData[' + boxes(code) + '], "Input"]'

def inquiry_cells(a):
    cells=[text(a["title"], "Subsection")]
    cells += [text(p) for p in statements(a)]
    cells += [text("Write your prediction here before you evaluate the next cells.", "Text")]
    for item in more(a):
        cells.extend([text(item["title"], "Subsubsection"), wl_cell(item["code"]), text(item["result"])])
    cells.extend([text("A hint", "Subsubsection"),text(a["hint"])])
    return cells

def notebook():
    cells = [
        text(TITLE, "Title"),
        text("Vignon S. Oussa in collaboration with Emma Williams", "Subtitle"),
        text("MATH 698 · Fall 2026 · Classroom edition. The eight longer investigations follow the examples in Chapters 3, 4, 6, 7, 9, 10, 12 and 13. Arguments are collected at the end. Start in a fresh kernel. Evaluate each Input cell with Shift+Enter. "
             "Each example has local variables. Change one value, run the cell again, "
             "and record a reason for the result."),
    ]
    for ch in CHAPTERS:
        number = f"{ch['id']:02}"
        cells.extend([
            text(f"{number}   {ch['title']}", "Section"),
            text(ch["question"] + " " + ch["goal"]),
            text(ch["concept"]),
            text(ch["equation"]),
        ])
        for letter in "ab":
            code = EXAMPLES[number + letter.upper()]
            cells.extend([
                text(ch["title_" + letter], "Subsection"),
                text(ch["method" if letter == "a" else "method_b"]),
                'Cell[BoxData[' + boxes(code) + '], "Input"]',
                text(ch["result_" + letter]),
            ])
        cells.extend([
            text("Your investigation", "Subsection"),
            text(ch["problem"]),
            text("Write your prediction and argument here. Insert a new input cell to test a case."),
        ])
        if ch['id'] in INQUIRIES:
            cells.extend(inquiry_cells(INQUIRIES[ch['id']]))
    cells.extend([
        text("Final investigation", "Section"),
        text("Study the matrix with rows (2,t) and (0,2). Compare the cases t = 0 and t = 1. "
             "Compute eigenvalues, the dimension of the eigenspace, a polynomial that "
             "annihilates the matrix, and its singular values. State exactly which "
             "conclusions persist for all real t."),
    ])
    cells.append(text("Arguments for the eight class investigations", "Section"))
    for a in INQUIRIES.values():
        cells.append(text(a["title"], "Subsection"))
        cells.extend(text(p) for p in a["answer"])
    return ('(* Content-type: application/vnd.wolfram.mathematica *)\nNotebook[{\n'
            + ",\n".join(cells)
            + '\n}, WindowTitle -> "Linear Algebra with Mathematica", StyleDefinitions -> "Default.nb"]\n')
