# Linear Algebra with Mathematica

**Developed by Vignon S. Oussa in collaboration with his student Emma Williams**

Bridgewater State University · MATH 698 · Fall 2026

[Open the interactive book](https://vignonoussa.com/linear-algebra-with-mathematica/) · [Download the course ZIP](https://github.com/vigvig1982/math-698-linear-algebra-with-mathematica/raw/refs/heads/main/release/Linear_Algebra_Course.zip) · [How the archive was made](PROCESS.md) · [Spring 2027 archive](https://vignonoussa.com/#past-courses)

[![The book opens with a function and its projection onto a span of five functions.](assets/cover.jpg)](https://vignonoussa.com/linear-algebra-with-mathematica/)

## Work through the [eight class investigations](class-notebooks/README.md)

[Download all eight notebooks and Wolfram Language files](https://github.com/vigvig1982/math-698-linear-algebra-with-mathematica/raw/refs/heads/main/class-notebooks/MATH_698_Class_Notebooks.zip) or read the lessons directly on GitHub. For classroom use, [start with the eight student workbooks](class-notebooks/starters).

- **Bases and linear maps.** [Translate a basis and find the exceptional shifts](class-notebooks/03-bases-and-coordinates.md), then [recover a linear map from the four images recorded in class](class-notebooks/04-kernels-and-range.md).
- **Eigenvalues and operators.** [Follow an arrow and its image](class-notebooks/06-eigenlines.md). [Recover the eigenvalues of a random 3 × 3 matrix](class-notebooks/07-operator-polynomials.md) and find a starting vector that hides some of them.
- **Geometry of functions.** [Construct a polynomial orthogonal to a prescribed one](class-notebooks/09-inner-products.md). [Compute the projection from ten functions onto five](class-notebooks/10-gram-schmidt.md) and plot the residual.
- **Spectral theorem.** [Classify complex normal matrices of order two](class-notebooks/12-spectral-theorem.md) and check the eigenbasis of a matrix chosen in class.
- **Positive operators.** [Classify positive real matrices of order two](class-notebooks/13-positive-operators.md), test the boundary case and construct a positive square root.

These edited materials pair the classroom questions with reproducible calculations, hints and mathematical arguments. The 14-chapter classroom edition brings together nine teaching notebooks. The October calculation in [Chapter 7](https://vignonoussa.com/linear-algebra-with-mathematica/#class-07) shows why a polynomial can miss an eigenvalue and introduce an extra root. [Chapter 13](https://vignonoussa.com/linear-algebra-with-mathematica/#class-13) follows the December investigation from the transpose to a test in every direction.

## Start with a question

How closely can five functions approximate a sixth? Select one of the ten homework graphs on the cover. Drag across the plot or focus it and use the arrow keys. Switch to **Error curve** and open [Chapter 10](https://vignonoussa.com/linear-algebra-with-mathematica/#class-10) with the link below the distance. Your function and view carry over.

Try **φ₂**, choose **Pin to compare**, then select **φ₁ + φ₂**. The input changes, yet the residual stays the same. Which part of the input already belongs to the target space? Use **Download samples** to check the values at 513 points. The book uses a finer grid for the integral.

Every chapter experiment has **Sweep** for a slider and **Restore pinned** for a saved comparison. Choose **Add both to notes** to record the settings and conclusions. Use **Export notes** before closing the tab. The notes and comparisons stay in the browser for the session.

**Pause scene** stops the silent autumn loop and the moving point. **Hide graph** leaves the river in view. Readers who prefer reduced motion start with a still image. These controls work offline.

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
2. For symbolic exploration, open the optional [Mathematica notebook](release/Linear_Algebra_with_Mathematica.nb) in a compatible Wolfram environment. Select an input and press **Shift+Enter**. The [full Wolfram Language script](release/Linear_Algebra_with_Mathematica.wl) contains all 28 guided examples and 27 additional investigation cells. The additional cells use full Mathematica.
3. Connect to the internet for the [three recorded lectures](https://vignonoussa.com/linear-algebra-with-mathematica/#recordings) and reference links. The ZIP preserves the links. The video files remain with their original host.

## Rebuild or inspect the source

With Python 3.10 or newer, run this from the root of the repository.

```sh
python build.py
python classwork.py
```

The build works offline using the Python standard library. The first command creates `build/`. The second regenerates `class-notebooks/` and its ZIP. Both leave the checked-in [release](release/) untouched. For the material behind each chapter, validation commands, WordPress installation and recovery steps, read [PROCESS.md](PROCESS.md).

| To change | Start here |
| --- | --- |
| Classroom questions, experiments and starter notebooks | [inquiries](content/inquiries/), [interactive models](web/classroom.js), [student inputs](starter.py) and [notebook builder](classwork.py) |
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
