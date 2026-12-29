# How the MATH 698 course was archived

[Open the book](https://vignonoussa.com/linear-algebra-with-mathematica/) · [Find the archive on the Spring 2027 page](https://vignonoussa.com/#past-courses) · [Return to the repository guide](README.md)

## 1. Establish what the archive represents

Vignon S. Oussa developed *Linear Algebra with Mathematica* in collaboration with his student **Emma Williams**. The course was **MATH 698-001, Fall 2026**, taught by Vignon S. Oussa at Bridgewater State University. Spring 2027 is where readers find the archive. The original [course outline](https://vignonoussa.com/math-698-001-advanced-topics-in-math-fall-2026/) supplied the sequence of topics. The [opening tutorial and recordings](https://vignonoussa.com/real-and-complex-scalars-vector-space-and-subspace-examples-polynomial-spaces-and-coordinate-lists/) supplied the first two chapters.

The instructor’s nine teaching notebooks and presentation provided examples, notation and questions. OpenAI Codex assisted with reviewing that material, adapting the exposition, writing the interactive diagrams, browser calculations and worked examples, and building and testing the public edition. New practice material, three extension chapters, a polar decomposition section and the final investigation were developed for the ebook. The public source starts with the edited lessons so that the book can be rebuilt without the instructor’s private teaching directory.

| Chapter | Teaching source or extension | What students investigate |
| --- | --- | --- |
| 1 | Opening tutorial and recordings | Multiplication by the imaginary unit and the reciprocal of a nonzero scalar |
| 2 | Opening tutorial and recordings | Closure under linear combinations, affine offsets and polynomial evaluation |
| 3 | Week 3 notebook | Difference bases and running totals |
| 4 | Linear operators notebook | Injectivity, range, nullity and free parameters |
| 5 | Extension | The same reflection in two bases |
| 6 | Eigenvalues notebook | Invariant directions and the two exact eigenlines |
| 7 | Calculus of operators and the October 20 and 22 notebook | Annihilating polynomials, repeated eigenvalues and a binary matrix whose orbit misses an eigenvalue |
| 8 | Operator polynomials presentation | Invariant flags and the role of the scalar field |
| 9 | Inner product notebook | Complex conjugation, integrals and angles between functions |
| 10 | Gram–Schmidt notebook | Projection, orthogonality and a zero residual |
| 11 | Extension | Least squares, residuals and adjoints |
| 12 | Spectral theorem notebook | Normality and orthogonal diagonalization |
| 13 | Positive operators notebook and an extension | Real positive matrices, square roots and polar decomposition |
| 14 | Extension | Singular values and the error of a rank-one approximation |

The capstone uses the family $B(t)=\begin{pmatrix}2&t\\0&2\end{pmatrix}$. Its characteristic polynomial stays fixed. The eigenspace dimension drops from two to one away from zero. Students derive the singular values, draw ellipses and explain why the area stays fixed.

## 2. Separate private material from public inputs

The October class notebook and the December positive operators notebook were read in Wolfram Cloud without changing them. The other seven notebooks were read as text. A cell inventory provided headings, short passages and input previews. The presentation supplied headings and explanatory text after scripts, styles and SVG markup were removed. These previews supported editorial review. They were never published as a dump of the teaching folder.

[tools/review_sources.py](tools/review_sources.py) provides a cleaned, optional version of that review step. It accepts explicit paths and never evaluates the supplied code. The extraction is approximate. Nested boxes, typesetting and graphics require manual interpretation. To see how it works on the **public** companion file, install the test dependencies below and run the following once.

```sh
python tools/review_sources.py release/Linear_Algebra_with_Mathematica.nb
```

The output goes into an ignored `review/` directory. The command refuses to overwrite an existing review file. Raw notebooks, cell histories, source filenames, private messages, student work, marks and commercial textbook files are outside the public edition. The cover, companion files and archive credit Emma Williams as a collaborator. The three public video links are the ones used in the original online lessons. Preserving those links cannot guarantee future availability of the recordings.

## 3. Create a single editable source for each item

The eight [investigations](content/inquiries/) combine overlapping sources by chapter. The October binary example retains the polynomial with roots 0, 2 and −2/3. The edited solution distinguishes a redundant factor from a missing direction. Chapter 13 retains the real classification and the final square-root problem. Its solution adds a universal quantifier and treats a zero diagonal entry separately.

The [classroom models](web/classroom.js) drive the eight experiments and the projection on the cover. Run `python classwork.py` to produce the standalone reference notebooks, student workbooks, Markdown lessons, Wolfram scripts and collection ZIP. The [workbook writer](starter.py) supplies the starting cells.

- [content/chapters.json](content/chapters.json) gives each chapter an integer ID, prompts, two worked explanations, expected results, a zero-based answer index, feedback, a proof problem, a hint, a solution and a short origin label.
- [content/examples.wl](content/examples.wl) contains labeled `Print` wrappers from `01A` through `14B`. Each wraps an independent `Module`. This file supplies the original code for all three formats. When a formula or an adjustable value changes, update its browser model too. Keep the labels, the newline before each module and the closing square brackets on their own lines. The build checks the complete order.
- [content/experiments.json](content/experiments.json) defines each control’s starting value, limits and step. Experiment 0 is the plane warm-up in Chapter 3. The cover now draws on Chapter 10. Experiments 1–14 match the chapters. [web/plots.js](web/plots.js) computes and draws their SVG geometry and returns a numerical caption. The plots use browser arithmetic. Chapter 9 uses 2,000 midpoint samples for an approximation. The chapter text explains the mathematical argument separately.
- [content/lectures.json](content/lectures.json) gives the title, duration, chapter and before/after questions for each video. [content/links.json](content/links.json) holds the public addresses. The videos load on demand. The reader pauses recordings when a student leaves that section.
- [web/reader.js](web/reader.js) controls navigation, keyboard search, reset, self-check feedback, copying code, printing and note export. Text in the notes fields stays in the current tab until exported. The book has no grading service or account requirement.
- [templates](templates/) contains the HTML, including the cover, resources and final project. [web/book.css](web/book.css) controls the responsive and print layouts. The two font files and their notices are in [assets](assets/).

### Follow a function from the cover into the assignment

The [opening scene](templates/river.html) uses the same original silent autumn river loop as the Math for Social Dynamics book. The builder embeds both [the video](assets/autumn.mp4) and [the still](assets/evening.webp) for offline use. [The trace](web/season.js) evaluates the function at the selected point and uses the projection coefficients from [the classroom model](web/classroom.js). Choosing a target passes one nonzero coefficient and the selected view to Chapter 10.

The [experiment controls](web/studio.js) read the settings and results from each of the 15 diagrams and eight investigations. They provide comparisons, saved observations and graphical controls for studying the original questions. The CSV in Chapter 10 includes every eighth point on the 4,096-interval integration grid. These presentation features are additions to the web edition. The Mathematica inputs remain in the source notebooks.

### Run the mathematics on the reader’s device

1. [src/book.py](src/book.py) places the same key on a Wolfram listing and its calculation panel. [web/examples.js](web/examples.js) defines each key’s input labels, bounds, increments, default values, numerical model and edits to the corresponding Wolfram listing. The displayed code starts from the original listing on every edit. Reset restores it.
2. [web/algebra.js](web/algebra.js) implements Gaussian elimination with partial pivoting and full reduction, complex inner products linear in the first argument, two passes of modified Gram–Schmidt and a one-sided Jacobi singular value decomposition. The Jacobi rotations act on columns and the right factor together, allowing reconstruction even for rank-deficient inputs. Example 09B uses 4,096 subintervals of composite Simpson quadrature. Its companion listing uses symbolic integration. Example 12A tests a specific matrix alongside the general normality conditions.
3. [web/workbench.js](web/workbench.js) reads numeric fields and computes the checks locally. It renders text and tables with DOM methods. These guided fields accept numbers only. The separate code lab parses programs. **Save calculation** creates a plain text file on the device. In a guided example the file includes the current Wolfram code. Original downloads always contain the defaults. Printing uses the original listings to match the written answers.
4. [The matrix lab](templates/calculator.html) accepts real matrices of at most five rows and five columns, with optional right-hand side. Use decimal numbers or simple fractions with magnitude at most 1,000. The pivot threshold is 1e-11 times the larger of one and the largest absolute matrix entry. For a consistent system the particular solution sets all free variables to zero. The lab reports rank, kernel basis, reduced form and singular values. Square matrices add a determinant and an inverse when available. Two-by-two matrices also have eigenvalues.
5. [The shear experiment](templates/shear.html) computes the circle image from 181 equally spaced angles including both endpoints. A single parameter drives the SVG curve, the image of the second basis vector, the shifted rank, the Gram matrix and the singular values. The axes have equal unit lengths. [web/compute.css](web/compute.css) controls the computation panels.

These routines use floating-point arithmetic. Small residuals can display as zero and simple fractions can be recognized by tolerance. Near singularity, numerical rank depends on the tolerance. The browser checks are evidence for the mathematical argument. To execute general Wolfram Language programs, use the companion files in an activated Wolfram environment.

### Write and execute a student program

The [code lab](templates/code-lab.html) implements a teaching subset of the Wolfram Language. A student can start from a blank program or open an editable copy of any chapter listing. The [interface](web/editor.js) tracks separate drafts in memory and offers a plain-text `.wl` download. Selecting a program never evaluates it. The student chooses **Run code** or presses **Shift + Enter**.

1. [src/editor.py](src/editor.py) joins the fixed numerical library, interpreter and [worker entry point](web/wl-worker.js) into one UTF-8 resource. Base64 encoding keeps its bytes intact inside the single-file reader and protects the operators from WordPress text formatting. [tests/verify.py](tests/verify.py) checks this payload against the reviewed source.
2. The editor decodes that resource into a local worker. Each run sends the student’s text as a message to a fresh worker. The student text never becomes JavaScript source. The worker has no file, networking, shell or browser commands in its supported language. Results are rendered with text nodes, tables and SVG. No code is submitted to a cloud service.
3. [wl-parser.js](web/wl-parser.js) tokenizes the source and builds a syntax tree with character offsets. It handles lists, indexing, assignments, comments, arithmetic, dot products, comparisons, simple definitions, replacement rules and function calls. [wl-evaluate.js](web/wl-evaluate.js) walks this tree using local scopes and explicit command tables. Source offsets allow the editor to locate an error.
4. [wl-values.js](web/wl-values.js) implements scalar, complex and list arithmetic. It also handles real polynomials, substitution, linear and quadratic equations and the linear-factor conditions used in Chapter 12. [wl-linear.js](web/wl-linear.js) shares the matrix library used in the guided activities. It adds complex systems through real block matrices, symmetric eigensystems through Jacobi rotations and reconstruction of full SVD factors. The code lab uses 32- and 64-point Gauss–Legendre rules for definite integrals. The independent projection display in the chapter uses a Simpson grid. Plots sample 321 points and break the curve at detected gaps.
5. The evaluator limits source length to 12,000 characters, token count to 5,000, iterator length to 1,000 and most matrix decompositions to 12 rows and columns. Work, recursion, nesting and output limits apply. **Stop** terminates the worker. The page also terminates the worker after 4.5 seconds. The book needs a browser that permits local blob workers.

Numerical outputs can differ from Mathematica in rounding, chosen bases, expression form and ordering. This implementation covers course examples and a documented range of student programs. It offers neither general symbolic equivalence nor arbitrary Mathematica packages. Readers with licensed access can copy their work into [Mathematica Online](https://www.wolfram.com/mathematica/online/). Opening that link leaves the editor and does not transfer code.

### Run the class notebook programs without a service

The [eight starter inputs](content/starters.json) and the 55 course cells are embedded directly in the reader. [The inline controls](web/inline-cells.js) and the editor use the same worker, so an edit triggers a new calculation on the supplied code. [Course operations](web/wl-course.js) include linear systems with symbolic right-hand sides, roots through cubics, complex two-by-two matrices, sampled real functions, gradients and the planar positivity criterion. [Output rendering](web/wl-output.js) draws the returned data. The [command guide](content/commands.json) includes short programs that can be evaluated offline.

Use `node tests/offline-cells.cjs --wordpress` to check the generated WordPress block in an offline preview. Omit the flag to check the standalone edition. [The offline tests](tests/offline-cells.cjs) run the 55 inputs, eight starters and 71 guide examples in a browser with the network disabled. They compare all 50 projection coefficients with the independent reference table and check the two complex reconstruction norms. A basis may change sign or phase. A requested Wolfram precision above machine precision is flagged in the local output.

### Use the lab on the Spring 2027 schedule

The [Spring page](https://vignonoussa.com/#code-lab) has an **Open Code lab** shortcut below the two Spring syllabus links. The lab sits in Past courses under the Fall 2026 MATH 698 archive. It shares [the controls](templates/code-panel.html), [editor](web/editor.js) and worker with the book. The [Spring menu](web/spring-programs.js) loads the 28 original code listings from the build. Selecting a chapter example also gives the reader a link to its explanation in the book. The [ebook menu](web/reader-programs.js) instead reads the current listing from each chapter so that guided changes carry into the editor.

The builder embeds the menu data and interpreter in the schedule block. No iframe or remote computation service is needed. Each page keeps drafts in its own tab. Save a .wl file to carry code between pages. The browser tests check the menu, direct links, keyboard shortcut, calculations, draft switching and course ZIP. With the complete schedule preview, they also check the two schedule views.

**Example of a change.** For the eigenline activity, edit the sixth chapter’s prompt, locate case 6 in `web/plots.js` and compare the displayed values with modules `06A` and `06B`. The determinant condition is $1+2m-2m^2=0$. The buttons use $(1\pm\sqrt{3})/2$ directly because a slider with step 0.01 cannot represent either root exactly.

## 4. Build a fresh copy

Use Python 3.10 or newer from the repository root. The reference build used Python 3.12. No web service or credentials are involved.

```sh
python build.py
```

[build.py](build.py) writes only to `build/`. It reads the validated data in [src/course.py](src/course.py), constructs the notebook using [src/notebook.py](src/notebook.py) and assembles the reader with [src/book.py](src/book.py).

1. Extract the 28 guided module bodies and add 27 Mathematica cells from the investigations. The same expressions appear in the HTML code blocks and Mathematica input cells. The plain script remains readable as written.
2. Tokenize the examples and group matching brackets into `RowBox` expressions. Create a fresh text-format `Notebook` with input cells, prompts and explanations. The converter supports the syntax used here. It is a limited writer for these examples.
3. Escape lesson text, render the templates and include the JavaScript, styles, fonts and font notices. Embed the notebook and script as base64 downloads. The reader turns them into file links locally.
4. Wrap the reader in a standalone HTML document. For WordPress, [encode the same reader and script separately](src/wordpress.py) so the site can display the large block reliably. This copy embeds a smaller 1280 × 608 version of the same silent autumn film. Write the HTML, notebook and script into a ZIP in a fixed order with a fixed file date and permissions. The three optional lecture recordings stay online.
5. Calculate SHA-256 digests of all four deliverables. Generate the Spring 2027 section, embedding the same ZIP in its download button. The course archive therefore still downloads if the repository is temporarily unavailable.

| Output in `build/` | Purpose |
| --- | --- |
| `Linear_Algebra_with_Mathematica.html` | Standalone ebook |
| `Linear_Algebra_with_Mathematica.nb` | Fresh Mathematica companion notebook |
| `Linear_Algebra_with_Mathematica.wl` | Executable text of all worked examples |
| `Linear_Algebra_Course.zip` | The three learner files above |
| `SHA256SUMS` | Integrity manifest for the four deliverables |
| `wordpress.html` | Complete WordPress Custom HTML block for the book |
| `reader-block.html` | Unwrapped reader used in the standalone edition |
| `spring-archive.html` | Self-contained archive card and live code lab for the Spring 2027 page |

## 5. Verify before publishing

Run the optional tests from the repository root. The reference checks used Python 3.12 with NumPy and lxml, Node.js 24 and Playwright with Chrome. Only dependency installation needs internet access.

```sh
python -m pip install -r requirements-test.txt
python -m tests.verify
python -m tests.engine
python -m tests.interpreter
python tests/check_class_math.py
npm install
npx playwright install chromium
npm test
```

An existing Chrome installation can be selected with the `CHROME_PATH` environment variable in place of installing Chromium. The browser suite disables network access for the test page.

- [tests/verify.py](tests/verify.py) checks both manifests and both ZIPs, compares rebuilt members byte for byte with the archived edition and reconstructs the notebook input tokens to check them against all 55 modules. It checks local fragment targets, embedded downloads and public media addresses. Compression libraries can produce different ZIP bytes, so compare the extracted files across environments.
- [tests/mathematics.py](tests/mathematics.py) checks selected calculations from all 14 chapters independently with NumPy. Examples include 256 real matrices for normality, 50,000 midpoint samples for the two integrals and 81 shear parameters for the capstone. These numerical checks supplement the written proofs.
- [tests/engine.py](tests/engine.py) feeds 250 deterministic real matrices to the same JavaScript used in the book. It checks ranks, solution residuals, kernel bases, determinants, inverses, singular values, reconstruction and the leading approximation against NumPy. It also checks 81 shears and reference results for all 28 default lessons. Set the environment variable `NODE` to the Node executable if needed.
- [tests/interpreter.py](tests/interpreter.py) executes the 28 examples from `content/examples.wl` in the course interpreter, runs 641 edited versions of the chapter examples and compares 60 additional matrix programs with NumPy. The [editor tests](tests/editor.cjs) exercise typing, all 28 examples, user-defined functions, invalid inputs, worker output, offline plots, draft recovery and downloads in the actual browser.
- [tests/browser.cjs](tests/browser.cjs) checks 641 input settings across the 28 examples with other fields at their defaults, invalid entries, resets, calculation downloads, the matrix lab and all 41 shear slider positions. It also checks chapter search, quiz feedback, hints, solutions, note export, code copying, 824 individual slider positions, reset behavior, print visibility and layouts from 320 to 1,350 pixels. It verifies the archive card and compares the downloaded ZIP bytes with the build. Preview files stay in `build/`.
- The initial public review also started each of the three recordings and verified playback. Repeat that check online if a video link changes.

[Offline interaction checks](tests/season.cjs) cover the video loop and reduced motion, ten targets, transfer into Chapter 10, all 513 CSV rows, the 23 comparison panels and the draggable plots.

[Classroom checks](tests/classroom.cjs) test the eight interactive activities, including the two October orbits and the positive square root. The [independent calculations](tests/check_class_math.py) include all 1,331 symmetric matrices in the slider range.

**Wolfram validation boundary.** The preparation machine did not have an activated Wolfram kernel. The structural and independent numerical checks do not establish that every cell executes in Mathematica. To complete that runtime check, open the released notebook in an activated installation, start a fresh kernel, evaluate the 55 inputs in order and compare them with the corresponding “What to expect” paragraphs. Then evaluate the `.wl` script in a fresh kernel and compare the 28 labels 01A–14B and the additional cells marked N. Equivalent exact forms or sign choices for singular vectors may differ.

## 6. Restore the archive or publish a revision

**For a reader**, [download the release](release/Linear_Algebra_Course.zip), extract it and open the HTML. If the ZIP is damaged, the three files also exist individually in [release/](release/). To verify a downloaded copy against the archive, compare its SHA-256 digest with the line for that filename in [SHA256SUMS](release/SHA256SUMS). From the repository root, for example, run the following.

```sh
python -c "import hashlib,pathlib; print(hashlib.sha256(pathlib.Path('release/Linear_Algebra_Course.zip').read_bytes()).hexdigest())"
```

**For a maintainer**, start at the commit you want to restore and run `python build.py`. To restore the exact archived release, use the files checked into `release/`. For a deliberate revision, review the changes in `build/`, copy only the four deliverables and `SHA256SUMS` into `release/` in a working branch, then repeat the tests. The comparison with the prior release is expected to flag intentional edits until the candidate files are in place. Keep the previous commit available for rollback.

1. Save a copy of the current WordPress blocks and check for concurrent edits. The public [ebook](https://vignonoussa.com/linear-algebra-with-mathematica/) uses a blank page template that permits scripts. Use the generated `wordpress.html` in the page’s code editor and preview it. For a site that strips inline scripts, the standalone HTML remains usable as a static page.
2. For an independent WordPress section, use `spring-archive.html` once and place [the jump link](templates/spring-link.html) above the schedule. On the existing single-block Spring schedule, use the integration command below with an exported copy of that block. It replaces the marked MATH 698 archive and recognizes the original archive shortcut above the schedule. Review any differences before saving.
3. Confirm the current semester’s sections, calendar links and schedule are intact. Test the reader, source links, downloads and the **How this course was archived** disclosure on desktop and mobile. Check the public page after publishing because WordPress can transform inline scripts.

```sh
python tools/spring.py path/to/exported-home-block.html
npm test
```

[tools/spring.py](tools/spring.py) writes `build/home-preview.html`. The browser suite uses this preview if it exists, otherwise it tests the standalone archive panel. These commands do not post anything, use account tokens or require access to the original course files.
