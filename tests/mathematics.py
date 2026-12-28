"""Independent numerical checks for selected calculations, not a proof engine."""

from math import cos, sin, sqrt

import numpy as np
from numpy.linalg import det, eigvals, lstsq, matrix_rank, norm, solve, svd


def same(x, y):
    np.testing.assert_allclose(x, y, atol=1e-9, rtol=1e-9)


def check_math():
    # 1–2. Complex arithmetic and a polynomial in the kernel of evaluation at 3.
    z = 2 + 1j
    same([1j**k * z for k in range(5)], [2+1j, -1+2j, -2-1j, 1-2j, z])
    same(np.conj(z) / abs(z)**2, 1/z)
    same(np.array([3, 2, -1]) @ [1, 3, 9], 0)

    # 3–4. A difference basis, one left null vector and a two-parameter fiber.
    p = np.eye(4) - np.diag([1, 1, 1], -1)
    same(solve(p, [2, -1, 3, 1]), [2, 1, 4, 5])
    same(det(p), 1)
    m = np.vstack([np.eye(4), np.ones(4)])
    same(m.T @ [-1, -1, -1, -1, 1], np.zeros(4))
    assert matrix_rank(m) == 4
    m = np.array([[1, 0, 0, 1, 0], [0, 1, 0, 0, 1], [0, 0, 1, 1, 1]])
    assert matrix_rank(m) == 3
    for s, t in [(0, 0), (-2, 8), (.5, .2)]:
        same(m @ [1-s, 2-t, 3-s-t, s, t], [1, 2, 3])

    # 5–6. Reflection, change of coordinates and both eigenlines.
    p = np.array([[1, 1], [1, -1]])
    a = np.array([[0, 1], [1, 0]])
    same(solve(p, a @ p), np.diag([1, -1]))
    same(solve(p, [3, 1]), [2, 1])
    a = np.array([[1, 2], [1, 3]])
    for eigenvalue in [2+sqrt(3), 2-sqrt(3)]:
        v = np.array([1, (eigenvalue-1)/2])
        same(a @ v, eigenvalue*v)

    # 7–8. Annihilating polynomials and the role of the field.
    a = np.array([[2, 1], [0, 3]])
    same(a @ a - 5*a + 6*np.eye(2), 0)
    m = np.array([[3, 4], [2, 1]])
    same(m @ m @ [1, 0], [17, 8])
    same(m @ m - 4*m - 5*np.eye(2), 0)
    same(sorted(eigvals(m)), [-1, 5])
    rotation = np.array([[0, -1], [1, 0]])
    basis = np.array([[1, 1], [-1j, 1j]])
    same(rotation @ basis, basis @ np.diag([1j, -1j]))

    # 9–11. Convention: linear in the first argument. Check integrals by midpoints.
    u, v = np.array([1, 1j]), np.array([1+1j, 2])
    same(u @ v.conj(), 1+1j)
    t = (np.arange(50000) + .5) / 50000
    f, g = t*t, t*np.cos(t)
    same(np.mean(f*g), 6-5*sin(1)-3*cos(1))
    same(np.mean(g*g), 1/6+sin(2)/8+cos(2)/4)
    u, v = np.array([-2, 3]), np.array([0, 1])
    proj = u * (u @ v) / (u @ u)
    same(proj, [-6/13, 9/13])
    same(u @ (v-proj), 0)
    x = np.array([[1, -1], [1, 0], [1, 1]])
    c = lstsq(x, [1, 2, 4], rcond=None)[0]
    same(c, [7/3, 1.5])
    residual = [1, 2, 4] - x @ c
    same(residual, [1/6, -1/3, 1/6])
    same(residual @ residual, 1/6)
    a = np.array([[1, 1j], [2, 0]])
    v, w = np.array([1, 2]), np.array([1j, 1])
    same((a @ v) @ w.conj(), 4-1j)
    same(v @ (a.conj().T @ w).conj(), 4-1j)

    # 12–14. Normal matrices, polar factors and the rank-one approximation.
    for a, b, c, d in np.ndindex((4, 4, 4, 4)):
        b, c = b-2, c-2
        matrix = np.array([[a, b], [c, d]])
        normal = np.array_equal(matrix @ matrix.T, matrix.T @ matrix)
        assert normal == (b == c or (b == -c and a == d))
    q = np.array([[1, 1], [1, -1]]) / sqrt(2)
    a = np.array([[2, 1], [1, 2]])
    same(q.T @ a @ q, np.diag([3, 1]))
    same(a @ a, [[5, 4], [4, 5]])
    same(rotation @ np.diag([3, 1]), [[0, -1], [3, 0]])
    u, s, vt = svd(a)
    same(s, [3, 1])
    same(s[0] * np.outer(u[:, 0], vt[0]), 1.5*np.ones([2, 2]))
    same(norm(a-1.5*np.ones([2, 2])), 1)

    # Capstone. Include zero and both signs. Compare with an independent SVD.
    for t in np.linspace(-5, 5, 81):
        b = np.array([[2, t], [0, 2]])
        nilpotent = b - 2*np.eye(2)
        same(nilpotent @ nilpotent, 0)
        assert matrix_rank(nilpotent) == int(t != 0)
        same(svd(b, compute_uv=False), [(sqrt(16+t*t)+abs(t))/2, (sqrt(16+t*t)-abs(t))/2])
    print("Selected calculations across 14 chapters and 81 capstone parameter values passed.")
