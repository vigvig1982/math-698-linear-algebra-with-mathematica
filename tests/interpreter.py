"""Exercise the packaged interpreter with real course listings and independent matrices."""

import json
import os
import subprocess

import numpy as np

from src.course import EXAMPLES, WOLFRAM, read


def compare():
    parts = ("algebra", "examples", "wl-parser", "wl-values", "wl-linear", "wl-course", "wl-evaluate")
    program = "\n".join(read(f"web/{name}.js") for name in parts) + "\n"
    program += "const defaults = " + json.dumps(EXAMPLES) + ";\n"
    program += "const file = " + json.dumps(WOLFRAM) + ";\n"
    inputs, expected = [], []
    rng = np.random.default_rng(698)
    for n in range(1, 7):
        for _ in range(10):
            x = rng.integers(-4, 5, (n, n))
            a = x.T @ x + np.eye(n, dtype=int)
            b = rng.integers(-9, 10, n)
            as_list = lambda value: json.dumps(value.tolist()).replace("[", "{").replace("]", "}")
            inputs.append(f"a={as_list(a)}; b={as_list(b)}; "
                          "{Det[a],LinearSolve[a,b],Eigenvalues[a],SingularValueList[a]}")
            expected.append((np.linalg.det(a), np.linalg.solve(a, b),
                             np.linalg.eigvalsh(a)[::-1], np.linalg.svd(a, compute_uv=False)))
    program += "const programs = " + json.dumps(inputs) + ";\n"
    program += r"""
const check = require("node:assert/strict");
let settings = 0;
const full = runWL(file);
check.ok(!full.error, full.error);
check.equal(full.printed.length,28);
for (const [key,code] of Object.entries(defaults)) {
  const spec = exercises[key], start = spec.fields.map(f=>f.start);
  spec.fields.forEach((f,j)=>{
    for (let value=f.min;value<=f.max;value+=f.step) {
      const args = start.slice();
      args[j] = value;
      const modified = value===f.start ? code : spec.adapt(code,...args);
      const result = runWL(modified);
      check.ok(!result.error, key+" "+value+" "+result.error);
      check.ok(result.text && !/NaN|undefined|Infinity/.test(result.text), key);
      settings++;
    }
  });
}
check.equal(settings,641);
console.log(JSON.stringify(programs.map(code=>runWL(code).text)));
"""
    proc = subprocess.run([os.environ.get("NODE", "node"), "-"], input=program, encoding="utf-8",
                          capture_output=True)
    if proc.returncode:
        raise RuntimeError(proc.stderr[-1500:])
    for actual, reference in zip(json.loads(proc.stdout), expected, strict=True):
        fields = json.loads(actual.replace("{", "[").replace("}", "]").replace("*^", "e"))
        for a, b in zip(fields, reference, strict=True):
            np.testing.assert_allclose(a, b, rtol=2e-9, atol=1e-9)
    print("Interpreter passed the 28 guided examples in content/examples.wl, 641 edited cases and 60 NumPy comparisons.")


if __name__ == "__main__":
    compare()
