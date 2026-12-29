import re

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


