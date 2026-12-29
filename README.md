# Linear Algebra with Mathematica

**Developed by Vignon S. Oussa in collaboration with his student Emma Williams**

Bridgewater State University · MATH 698 · Fall 2026

[Open the interactive book](https://vignonoussa.com/linear-algebra-with-mathematica/) · [Download the course ZIP](https://github.com/vigvig1982/math-698-linear-algebra-with-mathematica/raw/refs/heads/main/release/Linear_Algebra_Course.zip) · [How the archive was made](PROCESS.md) · [Spring 2027 archive](https://vignonoussa.com/#past-courses)

[![The opening experiment shows two vectors and the parallelogram they span. Its signed area changes as the height slider moves.](assets/cover.jpg)](https://vignonoussa.com/linear-algebra-with-mathematica/)

## Work through the [seven class notebooks](class-notebooks/README.md)

[Download all seven notebooks and Wolfram Language files](https://github.com/vigvig1982/math-698-linear-algebra-with-mathematica/raw/refs/heads/main/class-notebooks/MATH_698_Class_Notebooks.zip) or read the lessons directly on GitHub. For classroom use, [start with the seven student workbooks](class-notebooks/starters).

- **Bases and linear maps.** [Translate a basis and find the exceptional shifts](class-notebooks/03-bases-and-coordinates.md), then [recover a linear map from the four images recorded in class](class-notebooks/04-kernels-and-range.md).
- **Eigenvalues and operators.** [Follow an arrow and its image](class-notebooks/06-eigenlines.md). [Recover the eigenvalues of a random 3 × 3 matrix](class-notebooks/07-operator-polynomials.md) and find a starting vector that hides some of them.
- **Geometry of functions.** [Construct a polynomial orthogonal to a prescribed one](class-notebooks/09-inner-products.md). [Compute the projection from ten functions onto five](class-notebooks/10-gram-schmidt.md) and plot the residual.
- **Spectral theorem.** [Classify complex normal matrices of order two](class-notebooks/12-spectral-theorem.md) and check the eigenbasis of a matrix chosen in class.

These edited materials pair the classroom questions with reproducible calculations, hints and mathematical arguments. The original 14-chapter book and its bundled downloads remain available below.

## Start with a question

When do the vectors $(2,1)$ and $(1,s)$ fail to span the plane? Move the height slider on the cover. Find the value of $s$ where the parallelogram collapses, then explain why the determinant $2s-1$ changes sign there.

Across 14 chapters, the same sequence leads from complex numbers to singular values. Make a prediction, try an experiment, change a value in a worked example and supply the argument. Familiarity with matrices is useful. No programming background is assumed.

| Part | Chapters | Investigation |
| --- | --- | --- |
| [Vectors and coordinates](https://vignonoussa.com/linear-algebra-with-mathematica/#chapter-01) | 1–4 | Test subspaces, choose coordinates and find kernels. |
| [Operators and structure](https://vignonoussa.com/linear-algebra-with-mathematica/#chapter-05) | 5–8 | Change basis, find invariant directions and compare scalar fields. |
| [Orthogonality and approximation](https://vignonoussa.com/linear-algebra-with-mathematica/#chapter-09) | 9–11 | Compare functions, construct orthogonal vectors and fit data. |
| [Spectral geometry](https://vignonoussa.com/linear-algebra-with-mathematica/#chapter-12) | 12–14 | Recognize normal operators, separate rotation from stretch and approximate a matrix. |

The [final investigation](https://vignonoussa.com/linear-algebra-with-mathematica/#project) asks how a shear can change lengths while both eigenvalues stay fixed.

## Write a program

Open the Code lab on the [Spring 2027 schedule](https://vignonoussa.com/#code-lab) or [inside the ebook](https://vignonoussa.com/linear-algebra-with-mathematica/#code-lab). Choose **Blank program** and type the following. Select **Run code** or press **Shift + Enter**.

```wolfram
a = {{2, 1}, {1, 2}};
b = {7, 5};
x = LinearSolve[a, b];
{x, a . x == b}
```

The output `{{3, 1}, True}` gives a solution and checks it. Change the top left entry to `1/2`. Can you explain why that system has no solution? Use `{Det[a], MatrixRank[a]}` to investigate.

Each of the 28 chapter listings has **Edit and run**. It opens a copy with the current inputs. Change the code, define a function or plot a curve. Each run starts fresh. Each draft lasts until the tab reloads or closes. Choose **Save .wl** to keep your work. No installation or account is required.

The lab implements a **subset of the Wolfram Language** in a local browser worker. It uses floating-point arithmetic with limited symbolic operations. The command guide in the book lists the supported forms. For the full language, use the companion notebook with [Mathematica Online](https://www.wolfram.com/mathematica/online/) through a licensed account or a compatible installation.

## Calculate offline

All **28 worked examples** run inside the downloaded book. Change the numbers below a code listing. The numerical check and the Wolfram code update together. Choose **Save calculation** for a text copy of your inputs, code and results. **Reset** restores the original example.

- In [Chapter 13](https://vignonoussa.com/linear-algebra-with-mathematica/#chapter-13), change the second stretch from zero to one. Which two maps stop agreeing?
- In the [matrix lab](https://vignonoussa.com/linear-algebra-with-mathematica/#calculator), enter a real matrix up to 5 × 5. Find its rank, kernel and singular values. Add a right-hand side to solve a system. Try the **Dependent columns** example and change the second entry of the vector from 6 to 5. Why does the system become inconsistent?
- In the [shear experiment](https://vignonoussa.com/linear-algebra-with-mathematica/#project), move the slider through zero. Compare the image of the unit circle with the singular values and the eigenspace dimension.

The HTML contains its own JavaScript calculations. It needs no account, installation, server or network to compute. The controls support the specified examples. Use a Wolfram environment for arbitrary Wolfram Language programs and exact symbolic work.

## Use the backup

1. Download and extract [Linear_Algebra_Course.zip](release/Linear_Algebra_Course.zip). Open the **HTML file** in a browser. Its text, fonts, figures, controls and self-checks work offline. Use **Export notes** before leaving the page.
2. For symbolic exploration, open the optional [Mathematica notebook](release/Linear_Algebra_with_Mathematica.nb) in a compatible Wolfram environment. Select an input and press **Shift+Enter**. The [plain Wolfram Language script](content/examples.wl) contains the same 28 examples.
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
| Editable code, menu, output and plots | [panel](templates/code-panel.html), [shared builder](src/editor.py), [editor.js](web/editor.js) and [editor.css](web/editor.css) |
| Parsing, arithmetic, linear algebra and evaluation | [parser](web/wl-parser.js), [values](web/wl-values.js), [linear algebra](web/wl-linear.js), [evaluator](web/wl-evaluate.js) and [worker](web/wl-worker.js) |
| The 28 Wolfram listings and matching numerical models | [examples.wl](content/examples.wl) and [examples.js](web/examples.js) |
| Matrix algorithms, live controls and result downloads | [algebra.js](web/algebra.js), [workbench.js](web/workbench.js) and [compute.css](web/compute.css) |
| Experiment controls and mathematics | [experiments.json](content/experiments.json) and [plots.js](web/plots.js) |
| The reader, navigation and note export | [reader.js](web/reader.js) and [book.css](web/book.css) |
| Page templates, notebook generation and packaging | [templates](templates/), [src](src/) and [build.py](build.py) |
| The Spring 2027 course listing | [archive template](templates/archive.html), [styles](web/archive.css), [download control](web/archive.js) and [integration](tools/spring.py) |
| Integrity and functional checks | [tests](tests/) and [SHA256SUMS](release/SHA256SUMS) |

This is a public teaching archive. Student submissions, correspondence, attendance and grades are excluded. [Font notices](assets/FONT-LICENSES.txt) apply to the bundled fonts. No additional reuse license has been selected for the course materials.
