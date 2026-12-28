/* All input is parsed as bounded numbers or fractions. Text is rendered as text. */
(function () {
  const {rows, reduce, eigen2, norm, svd, minus, apply, shear} = algebra;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function scalar(value, decimal = false) {
    if (typeof value === "string") return value;
    if (typeof value === "boolean") return value ? "True" : "False";
    if (typeof value === "object") {
      if (Math.abs(value.im) < 1e-11) return scalar(value.re, decimal);
      const a = Math.abs(value.re) < 1e-11 ? "" : scalar(value.re, decimal);
      const sign = a ? (value.im < 0 ? " − " : " + ") : (value.im < 0 ? "−" : "");
      const b = Math.abs(Math.abs(value.im)-1) < 1e-11 ? "" : scalar(Math.abs(value.im), decimal);
      return a + sign + b + "i";
    }
    if (!Number.isFinite(value)) throw Error("Try smaller entries.");
    if (Math.abs(value) < 1e-11) return "0";
    const negative = value < 0 ? "−" : "";
    const x = Math.abs(value);
    const rounded = negative + String(Number(x.toPrecision(7)));
    if (decimal || x >= 1e9) return rounded;
    for (let q = 1; q <= 100; q++) {
      const p = Math.round(x*q);
      if (!p) continue;
      if (Math.abs(x*q-p) < 1e-10)
        return negative + (q === 1 ? String(p) : p + "/" + q);
    }
    return rounded;
  }

  function renderValue(value, decimal) {
    if (!Array.isArray(value)) {
      return el("span", typeof value === "string" ? "la-explain" : "", scalar(value, decimal));
    }
    if (!value.length) return el("span", "", "∅");
    if (!Array.isArray(value[0]))
      return el("span", "", "(" + value.map(x => scalar(x, decimal)).join(", ") + ")");
    const table = el("table", "la-array");
    const body = el("tbody");
    for (const row of value) {
      const tr = el("tr");
      for (const number of row) tr.append(el("td", "", scalar(number, decimal)));
      body.append(tr);
    }
    table.append(body);
    return table;
  }

  // Export the calculation from the current tab. No input is uploaded.
  function saveCalculation(target, entries) {
    const block = target.closest(".snippet");
    const title = block ? block.dataset.example : target.id === "la-shear-output" ? "Shear" : "Matrix";
    const lines = ["Linear Algebra with Mathematica", "Vignon S. Oussa in collaboration with Emma Williams",
                   "", title + " · numerical check", ""];
    if (block) {
      for (const input of block.querySelectorAll("input"))
        lines.push(input.parentElement.textContent + " = " + input.value);
      lines.push("", "Wolfram Language", block.querySelector("code").textContent);
    } else if (title === "Matrix") {
      lines.push("A", area.value);
      if (rhs.value.trim()) lines.push("b", rhs.value);
    } else {
      lines.push("B(t) = {{2,t},{0,2}}", "t = " + slider.value);
    }
    for (const [label, value, decimal] of entries) {
      lines.push("", label);
      if (Array.isArray(value) && Array.isArray(value[0])) {
        for (const row of value) lines.push(row.map(x => scalar(x,decimal)).join("\t"));
      } else {
        lines.push(renderValue(value, decimal).textContent);
      }
    }
    const file = new Blob([lines.join("\n") + "\n"], {type: "text/plain;charset=utf-8"});
    const link = el("a");
    link.href = URL.createObjectURL(file);
    link.download = "Linear_Algebra_" + title + ".txt";
    root.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 15000);
  }

  function output(target, entries) {
    const values = el("dl", "la-pairs");
    for (const [name, value, decimal] of entries) {
      const pair = el("div", "la-pair");
      const cell = el("dd");
      cell.append(renderValue(value, decimal));
      pair.append(el("dt", "", name), cell);
      values.append(pair);
    }
    const bar = el("div", "la-savebar");
    const save = el("button", "", "Save calculation ↓");
    save.type = "button";
    save.addEventListener("click", () => saveCalculation(target, entries));
    bar.append(save);
    target.replaceChildren(values, bar);
    target.classList.remove("la-error");
  }

  function warning(target, message) {
    target.replaceChildren(el("span", "la-warning", message));
    target.classList.add("la-error");
  }

  function attach(block) {
    const id = block.dataset.example, spec = exercises[id];
    const listing = block.querySelector("code"), original = listing.textContent;
    const solution = block.nextElementSibling.querySelector("b");
    const panel = el("section", "la-console");
    panel.setAttribute("aria-label", "Browser calculation " + id);
    const heading = el("div", "la-caption");
    heading.append(el("strong", "", "Try it here"), el("span", "", "Runs offline"));
    const controls = el("div", "la-actions");
    const inputs = spec.fields.map((field, j) => {
      const label = el("label", "", field.label);
      const input = el("input");
      input.type = "number";
      input.id = "la-num-" + id + "-" + j;
      input.min = String(field.min);
      input.max = String(field.max);
      input.step = String(field.step);
      input.defaultValue = String(field.start);
      input.value = String(field.start);
      input.required = true;
      label.htmlFor = input.id;
      label.append(input);
      controls.append(label);
      return input;
    });
    const run = el("button", "la-go", "Run");
    const reset = el("button", "la-again", "Reset");
    const status = el("span", "la-cell-status");
    status.setAttribute("role", "status");
    run.type = reset.type = "button";
    controls.append(run, reset);
    const results = el("div", "la-results");
    results.setAttribute("aria-live", "polite");
    const meta = el("div", "la-out-label");
    meta.append(el("span", "", "Out [" + id + "] · Numerical check"), status);
    panel.append(heading, controls, meta, results);
    block.append(panel);

    function compute(announce = "") {
      status.textContent = "";
      const args = inputs.map(input => input.valueAsNumber);
      const invalid = inputs.findIndex(input => !input.validity.valid || !Number.isFinite(input.valueAsNumber));
      inputs.forEach((input, j) => input.setAttribute("aria-invalid", String(j === invalid)));
      if (invalid >= 0) {
        const field = spec.fields[invalid];
        listing.textContent = original;
        solution.textContent = "What to expect";
        warning(results, field.label + " must run from " + field.min + " to " + field.max +
          " in steps of " + field.step + ". The code shows the original values.");
        return;
      }
      try {
        const changed = args.some((v, j) => v !== spec.fields[j].start);
        // The general symbolic reduction in 12A remains visible at its defaults.
        listing.textContent = changed ? spec.adapt(original, ...args) : original;
        solution.textContent = changed ? "With the original inputs" : "What to expect";
        output(results, spec.calculate(...args));
        status.textContent = announce || (changed ? "Updated" : "");
      } catch (error) {
        warning(results, error.message);
      }
    }
    inputs.forEach(input => {
      input.addEventListener("input", () => compute());
      input.addEventListener("keydown", e => {
        if (e.key === "Enter") { e.preventDefault(); compute("Calculated"); }
      });
    });
    // Paper always uses the same inputs as the printed explanations.
    window.addEventListener("beforeprint", () => {
      listing.textContent = original;
      solution.textContent = "What to expect";
    });
    window.addEventListener("afterprint", () => compute());
    run.addEventListener("click", () => compute("Calculated"));
    reset.addEventListener("click", () => {
      inputs.forEach(input => input.value = input.defaultValue);
      compute("Restored");
    });
    compute();
  }
  root.querySelectorAll("[data-example]").forEach(attach);

  // Matrix lab. Only plain real numbers and simple quotients are accepted.
  function entry(text) {
    const match = /^([+-]?(?:\d+(?:\.\d*)?|\.\d+))(?:\/([+-]?(?:\d+(?:\.\d*)?|\.\d+)))?$/.exec(text);
    if (!match) throw Error("Use decimal numbers or fractions such as 1/3.");
    const denominator = Number(match[2] || 1);
    if (denominator === 0) throw Error("A fraction cannot have a zero denominator.");
    const x = Number(match[1])/denominator;
    if (!Number.isFinite(x) || !Number.isFinite(denominator) || Math.abs(x) > 1000)
      throw Error("Use finite entries with magnitude at most 1,000.");
    return x;
  }
  const numbers = s => s.trim().replaceAll("−","-").split(/\s*,\s*|\s+/).map(entry);
  function matrix(text) {
    if (!text.trim()) throw Error("Enter a matrix first.");
    const input = text.trim().replace(/\}\s*,\s*\{/g, "\n").replace(/\]\s*,\s*\[/g, "\n")
      .replace(/[{}\[\]]/g, "").split(/[;\n]/).map(numbers);
    if (input.some(row => row.length !== input[0].length))
      throw Error("Each row needs the same number of entries.");
    if (input.length > 5 || input[0].length > 5) throw Error("Use at most five rows and five columns.");
    return input;
  }
  const area = root.querySelector("#la-matrix"), rhs = root.querySelector("#la-rhs");
  const result = root.querySelector("#la-matrix-results");
  function solve() {
    try {
      const a = matrix(area.value);
      const b = rhs.value.trim() ? numbers(rhs.value.replace(/[{}\[\]]/g, "")) : null;
      const m = a.length, n = a[0].length;
      if (b && b.length !== m) throw Error("Enter " + m + " entries for b, or leave b empty.");
      const info = reduce(a, b);
      const values = [["Rank · nullity", info.rank + " · " + (n - info.rank)],
        ["Reduced row echelon form", info.rref], ["Kernel basis (one vector per row)",info.nullBasis]];
      if (b) {
        if (!info.solution) values.unshift(["Ax = b","No solution. The system is inconsistent."]);
        else {
          values.unshift([info.rank === n ? "Unique solution" : "One solution · add any kernel vector",info.solution],
                         ["Residual length",norm(minus(apply(a,info.solution),b))]);
        }
      }
      if (m === n) {
        const determinant = info.det && Math.abs(info.det) < 1e-11 ? info.det.toExponential(6) : info.det;
        values.push(["Determinant",determinant],["Inverse",info.inverse || "Singular at the pivot tolerance."]);
        if (m === 2) values.push(["Eigenvalues",eigen2(a)]);
      }
      values.push(["Singular values",svd(a).values]);
      output(result, values);
    } catch (error) { warning(result, error.message); }
  }
  function load(a,b) { area.value = a; rhs.value = b; solve(); }
  const presets = {
    basis:["0 1\n1 0","3\n1"],
    singular:["1 2\n2 4","3\n6"],
    rotation:["0 -1\n1 0","1\n0"],
    rect:["1 0\n0 1\n1 1","1\n2\n3"]
  };
  root.querySelectorAll("[data-sample]").forEach(button => {
    button.addEventListener("click", () => load(...presets[button.dataset.sample]));
  });
  for (const input of [area, rhs]) {
    input.addEventListener("input", () => {
      result.classList.remove("la-error");
      result.textContent = "Select Calculate to see the new result.";
    });
    input.addEventListener("keydown", e => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); solve(); }
    });
  }
  root.querySelector("#la-solve").addEventListener("click", solve);
  root.querySelector("#la-matrix-reset").addEventListener("click", () => load(area.defaultValue,rhs.defaultValue));
  solve();

  // The same parameter controls the curve, the point B(t)e₂ and the invariants.
  const project = root.querySelector("#la-shear");
  const slider = project.querySelector("input");
  function updateShear() {
    const t = Number(slider.value), model = shear(t);
    project.querySelector("output").textContent = scalar(t,true);
    const path = rows(181, i => {
      const angle = i*Math.PI/90;
      const [x,y] = apply(model.matrix, [Math.cos(angle), Math.sin(angle)]);
      return (300+44*x).toFixed(3) + " " + (156-44*y).toFixed(3);
    });
    project.querySelector(".la-image").setAttribute("d", "M" + path.join(" L") + " Z");
    const x = 300+44*t;
    project.querySelector(".la-radius").setAttribute("x2",x);
    project.querySelector(".la-radius").setAttribute("y2",68);
    project.querySelector(".la-tip").setAttribute("cx",x);
    project.querySelector(".la-tip").setAttribute("cy",68);
    output(project.querySelector(".la-results"), [
      ["Image of e₂", "B(t)e₂ = (" + scalar(t) + ", 2)"],
      ["Rank of B − 2I", model.rank], ["Eigenspace dimension",2-model.rank],
      ["(B − 2I)²",model.square], ["BᵀB", model.gram], ["Singular values",model.values],
      ["Enclosed area", "4π ≈ " + scalar(model.area,true)]
    ]);
  }
  slider.addEventListener("input",updateShear);
  project.querySelector(".la-again").addEventListener("click", () => {slider.value = "1"; updateShear();});
  updateShear();
})();
