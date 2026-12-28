# Linear Algebra with Mathematica

**Vignon S. Oussa · Bridgewater State University · MATH 698 · Fall 2026**

[Open the interactive book](https://vignonoussa.com/linear-algebra-with-mathematica/) · [Download the course ZIP](https://github.com/vigvig1982/math-698-linear-algebra-with-mathematica/raw/refs/heads/main/release/Linear_Algebra_Course.zip) · [How the archive was made](PROCESS.md) · [Spring 2027 archive](https://vignonoussa.com/#past-courses)

[![The opening experiment shows two vectors and the parallelogram they span. Its signed area changes as the height slider moves.](assets/cover.jpg)](https://vignonoussa.com/linear-algebra-with-mathematica/)

## Start with a question

When do the vectors $(2,1)$ and $(1,s)$ fail to span the plane? Move the height slider on the cover. Find the value of $s$ where the parallelogram collapses, then explain why the determinant $2s-1$ changes sign there.

Across 14 chapters, the same sequence leads from complex numbers to singular values. Make a prediction, try an experiment, run an example in Mathematica and supply the argument. Familiarity with matrices is useful. No programming background is assumed.

| Part | Chapters | Investigation |
| --- | --- | --- |
| [Vectors and coordinates](https://vignonoussa.com/linear-algebra-with-mathematica/#chapter-01) | 1–4 | Test subspaces, choose coordinates and find kernels. |
| [Operators and structure](https://vignonoussa.com/linear-algebra-with-mathematica/#chapter-05) | 5–8 | Change basis, find invariant directions and compare scalar fields. |
| [Orthogonality and approximation](https://vignonoussa.com/linear-algebra-with-mathematica/#chapter-09) | 9–11 | Compare functions, construct orthogonal vectors and fit data. |
| [Spectral geometry](https://vignonoussa.com/linear-algebra-with-mathematica/#chapter-12) | 12–14 | Recognize normal operators, separate rotation from stretch and approximate a matrix. |

The [final investigation](https://vignonoussa.com/linear-algebra-with-mathematica/#project) asks how a shear can change lengths while both eigenvalues stay fixed.

## Use the backup

1. Download and extract [Linear_Algebra_Course.zip](release/Linear_Algebra_Course.zip). Open the **HTML file** in a browser. Its text, fonts, figures, controls and self-checks work offline. Use **Export notes** before leaving the page.
2. Open the [Mathematica notebook](release/Linear_Algebra_with_Mathematica.nb) in a compatible Wolfram environment. Select an input and press **Shift+Enter**. The [plain Wolfram Language script](content/examples.wl) contains the same 28 examples.
3. Connect to the internet for the [three recorded lectures](https://vignonoussa.com/linear-algebra-with-mathematica/#recordings) and reference links. The ZIP preserves the links. The video files remain with their original host.

## Rebuild or inspect the source

With Python 3.10 or newer, run this from the root of the repository.

```sh
python build.py
```

The build works offline using the Python standard library. It creates `build/` and leaves the checked-in [release](release/) untouched. For the material behind each chapter, validation commands, WordPress installation and recovery steps, read [PROCESS.md](PROCESS.md).

| To change | Start here |
| --- | --- |
| Lesson text, hints, answers and teaching sources | [chapters.json](content/chapters.json) |
| The 28 computations | [examples.wl](content/examples.wl) |
| Experiment controls and mathematics | [experiments.json](content/experiments.json) and [plots.js](web/plots.js) |
| The reader, navigation and note export | [reader.js](web/reader.js) and [book.css](web/book.css) |
| Page templates, notebook generation and packaging | [templates](templates/), [src](src/) and [build.py](build.py) |
| The Spring 2027 course listing | [archive template](templates/archive.html), [styles](web/archive.css), [download control](web/archive.js) and [integration](tools/spring.py) |
| Integrity and functional checks | [tests](tests/) and [SHA256SUMS](release/SHA256SUMS) |

This is a public teaching archive. Student submissions, correspondence, attendance and grades are excluded. The course materials are credited to Vignon S. Oussa. [Font notices](assets/FONT-LICENSES.txt) apply to the bundled fonts. No additional reuse license has been selected for the course materials.
