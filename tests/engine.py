"""Compare the reader's JavaScript calculations with independent NumPy results."""

import json
import os
import subprocess

import numpy as np

from src.course import read
from tests.mathematics import same


def cases():
    rng = np.random.default_rng(698)
    for m in range(1, 6):
        for n in range(1, 6):
            a = rng.integers(-5, 6, size=(m, n))
            yield a
            yield np.zeros((m, n))
            yield np.outer(rng.integers(-4, 5, m), rng.integers(-4, 5, n))
            for _ in range(7):
                yield rng.normal(size=(m, n))


def run():
    matrices = list(cases())
    script = read("web/algebra.js") + "\n" + read("web/examples.js") + "\n"
    script += "const samples = " + json.dumps([a.tolist() for a in matrices]) + ";\n"
    script += """
const records = samples.map(a => {
  const b = algebra.apply(a, a[0].map((_, j) => j+1));
  return [algebra.reduce(a,b), algebra.svd(a), a.length === 2 && a[0].length === 2 ? algebra.eigen2(a) : null];
});
const shear = Array.from({length: 81}, (_, i) => algebra.shear((i-40)/8));
const lessons = Object.fromEntries(Object.entries(exercises).map(([id, spec]) =>
  [id, spec.calculate(...spec.fields.map(f => f.start)).map(x => x[1])]));
console.log(JSON.stringify({records, shear, lessons}));
"""
    proc = subprocess.run([os.environ.get("NODE", "node"), "-"], input=script, encoding="utf-8",
                          capture_output=True, check=True)
    data = json.loads(proc.stdout)
    for a, (row, singular, eigen) in zip(matrices, data["records"], strict=True):
        m, n = a.shape
        rank = np.linalg.matrix_rank(a)
        assert row["rank"] == rank and len(row["nullBasis"]) == n - rank
        if n > rank:
            k = np.array(row["nullBasis"])
            same(a @ k.T, 0)
            assert np.linalg.matrix_rank(k) == n - rank
        same(a @ row["solution"], a @ np.arange(1, n+1))
        if m == n:
            same(row["det"], np.linalg.det(a))
            if rank == n:
                same(row["inverse"], np.linalg.inv(a))
            else:
                assert row["inverse"] is None
        if eigen:
            roots = [complex(z["re"], z["im"]) if isinstance(z, dict) else z for z in eigen]
            same(sum(roots), np.trace(a))
            same(np.prod(roots), np.linalg.det(a))
        values = np.linalg.svd(a, compute_uv=False)
        same(singular["values"], values)
        same(singular["reconstruction"], a)
        same(np.linalg.norm(a - singular["leading"]), np.linalg.norm(values[1:]))
    for t, model in zip(np.arange(-40, 41)/8, data["shear"], strict=True):
        same(model["rank"], int(t != 0))
        same(model["square"], np.zeros((2, 2)))
        same(model["gram"], [[4, 2*t], [2*t, 4+t*t]])
        same(model["values"], (np.sqrt(16 + t*t) + np.array([abs(t), -abs(t)]))/2)
        same(model["area"], np.pi*4)

    cells = data["lessons"]
    assert len(cells) == 28
    assert cells["01A"][0][1] == {"re": -1, "im": 2}
    same(cells["01B"][0]["re"], .4)
    assert cells["02A"][0] == "x₃ = b + 5x₄"
    same(cells["02B"][0], [3, 2, -1])
    same(cells["03A"][0], [2, 1, 4, 5])
    same(cells["03B"][1], np.zeros(4))
    same(cells["04A"][0], [5, 4])
    same(cells["04B"][3], np.zeros((3, 2)))
    same(cells["05A"][1], np.diag([1, -1]))
    same(cells["05B"][2], [1, 3])
    same(cells["06A"][1], [2+np.sqrt(3), 2-np.sqrt(3)])
    same(cells["06B"][2], np.zeros(2))
    same(cells["07A"][2], np.zeros((2, 2)))
    same(cells["07B"][1], [5, 4])
    same(cells["08A"][1:], [1, 2])
    same(cells["08B"][1][0][0]["im"], 1)
    assert cells["09A"][2] == {"re": 1, "im": 1} == cells["09A"][3]
    t = (np.arange(50000)+.5)/50000
    f, g = t*t, t*np.cos(t)
    same(cells["09B"][1], np.mean(f*g))
    np.testing.assert_allclose(cells["09B"][2], np.degrees(np.arccos(np.dot(f, g) /
                               (np.linalg.norm(f)*np.linalg.norm(g)))), atol=1e-7)
    same(cells["10A"][0], [-6/13, 9/13])
    same(cells["10B"][1], np.eye(3))
    same(cells["11A"][0], [7/3, 1.5])
    assert cells["11B"][0] == cells["11B"][1] == {"re": 4, "im": -1}
    assert cells["12A"][1] is False
    same(cells["12B"][1], np.diag([3, 1]))
    same(cells["13A"][0], np.diag([3, 1]))
    assert cells["13B"][2] is True
    same(cells["14A"][3], 1)
    same(cells["14B"][1], [3, 1])
    print("JavaScript checked against 250 matrices, 81 shears and all 28 lesson defaults.")


if __name__ == "__main__":
    run()
