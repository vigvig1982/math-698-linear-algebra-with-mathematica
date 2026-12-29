/* Exercise the book with networking disabled. Set CHROME_PATH to use an installed Chrome. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

const directory = path.join(__dirname, "..", "build");
const file = (name) => path.join(directory, name);
const url = (name) => pathToFileURL(file(name)).href;
const base = "Linear_Algebra_with_Mathematica";
const links = require("../content/links.json");
const widths = [1350, 1050, 951, 801, 768, 630, 495, 390, 360, 320];

async function download(page, selector, name) {
  const [item] = await Promise.all([
    page.waitForEvent("download"),
    page.locator(selector).click()
  ]);
  assert.equal(item.suggestedFilename(), name);
  return fs.readFileSync(await item.path());
}

async function navigation(page) {
  const $ = (selector) => page.locator(selector);
  await page.goto(url(base + ".html"));
  await page.evaluate(() => document.fonts.ready);
  await $("#vos-la[data-ready]").waitFor();
  assert.equal(await $("article:visible").count(), 1);
  assert.match(await $(".collaboration").innerText(), /In collaboration with Emma Williams/);
  const opening = await $(".opening").boundingBox();
  await page.screenshot({
    path: file("cover.jpg"), type: "jpeg", quality: 90,
    clip: { x: 0, y: opening.y, width: page.viewportSize().width, height: opening.height }
  });
  await $("#book input").focus();
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowRight");
  await $("#book .reset").click();
  await $("#book .mainbtn").click();
  await $("#la-menu").click();
  await $("#la-find").fill("MatrixRank");
  assert.ok(await $(".navgroup a:visible").count() >= 2);
  await page.keyboard.press("Escape");
  assert.ok(await $("#la-toc").isHidden());
  await $("#la-menu").click();
  await $("#la-find").fill("SingularValueDecomposition");
  await page.keyboard.press("Enter");
  assert.ok(await $("#chapter-14").isVisible());
  await $("article:visible .turn a:last-child").click();
  assert.ok(await $("#project").isVisible());
  await $("article:visible .turn a:last-child").click();
  assert.ok(await $("#calculator").isVisible());
  await $("article:visible .turn a:last-child").click();
  assert.ok(await $("#resources").isVisible());
  for (const ext of ["nb", "wl"]) {
    const name = base + "." + ext;
    const bytes = await download(page, 'a[download="' + name + '"]', name);
    assert.deepEqual(bytes, fs.readFileSync(file(name)));
  }
  assert.equal(await $("#resources a[href$='PROCESS.md']").count(), 1);
  await $("nav [href='#recordings']:visible").click();
  assert.equal(await $("video:visible").count(), 3);
  await $(".wordmark").click();
  await $("#book .mainbtn").click();
  console.log("Search, chapter links, downloads and lecture controls passed.");
}

async function computations(page) {
  const results = await page.evaluate(() => {
    let count = 0;
    const failures = [];
    for (const block of document.querySelectorAll(".snippet")) {
      const code = block.querySelector("code"), original = code.textContent;
      const out = block.querySelector(".la-results");
      const start = out.textContent;
      const check = name => {
        if (!out.querySelector("dl") || /NaN|undefined|Infinity/.test(out.textContent))
          failures.push([block.dataset.example, name, out.textContent]);
      };
      check("initial");
      for (const input of block.querySelectorAll("input")) {
        const edit = value => {
          input.value = value;
          input.dispatchEvent(new Event("input", { bubbles: true }));
        };
        for (let value = +input.min; value <= +input.max; value += +input.step) {
          edit(String(value));
          check("edit " + input.id + " = " + value);
          if (+input.defaultValue !== value && original === code.textContent)
            failures.push([input.id, "unchanged code", value]);
          count++;
        }
        edit("");
        if (!out.querySelector(".la-warning") || code.textContent !== original)
          failures.push([input.id, "invalid input"]);
        block.querySelector(".la-again").click();
        if (out.textContent !== start || original !== code.textContent)
          failures.push([input.id, "reset"]);
      }
    }
    return { count, failures, cells: document.querySelectorAll(".la-console").length };
  });
  assert.equal(results.cells, 28);
  assert.deepEqual(results.failures, []);
  const $ = s => page.locator(s);
  await $("#la-num-01B-0").fill("0");
  await $("#la-num-01B-1").fill("0");
  assert.match(await $('[data-example="01B"] .la-results').innerText(), /Undefined/);
  await $('[data-example="01B"] .la-again').click();
  await page.goto(url(base + ".html") + "#chapter-13");
  const cell = '[data-example="13A"]';
  const preview = { style: "#vos-la .mast { visibility: hidden!important }" };
  await $(cell).screenshot({ ...preview, path: file("cell-13.png") });
  await $("#la-num-13A-0").fill("6");
  await $(cell + " .la-go").click();
  assert.match(await $(cell + " .la-cell-status").textContent(), /Calculated/);
  assert.match(await $(cell + " code").textContent(), /\{6, 0\}/);
  assert.equal(await $(cell + " .la-array td").first().innerText(), "6");
  const saved = await download(page, cell + " .la-savebar button", "Linear_Algebra_13A.txt");
  assert.match(saved.toString(), /First stretch = 6/);
  assert.match(saved.toString(), /Positive factor H\n6\t0/);
  assert.match(saved.toString(), /\{6, 0\}/);
  await $(cell + " .la-again").click();
  await $("#chapter-13 .la-tipline a").click();
  const answer = () => $("#la-matrix-results").innerText();
  assert.match(await answer(), /\(1, 1\)/);
  await $('[data-sample="rotation"]').click();
  assert.match(await answer(), /\(i, −i\)/);
  await $('[data-sample="singular"]').click();
  assert.match(await answer(), /One solution/);
  await $("#la-rhs").fill("3 5");
  await $("#la-rhs").press("Control+Enter");
  assert.match(await answer(), /inconsistent/);
  await $('[data-sample="rect"]').click();
  assert.match(await answer(), /\(1, 2\)/);
  await $("#la-rhs").fill("");
  const matrix = async value => {
    await $("#la-matrix").fill(value);
    await $("#la-solve").click();
    return answer();
  };
  assert.match(await matrix("1/3 0\n0 1"), /1\/3/);
  assert.match(await matrix("0.000001 0\n0 0.000001"), /1\.000000e-12/);
  for (const invalid of ["", "1/0", "1 2\n3", "1 2 3 4 5 6", "1001", "<script>", "2+3"])
    await matrix(invalid).then(async () => assert.equal(await $("#la-matrix-results.la-error").count(), 1));
  await $("#la-matrix-reset").click();
  assert.match(await answer(), /\(1, 1\)/);
  await page.setViewportSize({ width: 390, height: 900 });
  const own = await download(page, "#calculator .la-savebar button", "Linear_Algebra_Matrix.txt");
  assert.match(own.toString(), /Unique solution\n\(1, 1\)/);
  assert.ok((await $("#la-matrix").boundingBox()).width > 280);
  await $("#calculator .matrix-lab").screenshot({ ...preview, path: file("matrix-390.png") });
  await page.setViewportSize({ width: 1310, height: 820 });
  await $("#calculator a[href='#project']").click();
  const pathAtOne = await $(".la-image").getAttribute("d");
  for (let i = -20; i <= 20; i++) {
    const t = i/4;
    await $("#la-shear-control").fill(String(t));
    const output = await $("#la-shear-output dd").allTextContents();
    assert.equal(output[1], t ? "1" : "0");
    assert.equal(output[2], t ? "1" : "2");
    assert.match(output[6], /^4π/);
    assert.equal(await $(".la-tip").getAttribute("cx"), String(300+44*t));
    assert.equal(pathAtOne === await $(".la-image").getAttribute("d"), t === 1);
  }
  await $("#la-shear .la-again").click();
  assert.equal(pathAtOne, await $(".la-image").getAttribute("d"));
  const sheared = await download(page, "#la-shear .la-savebar button", "Linear_Algebra_Shear.txt");
  assert.match(sheared.toString(), /t = 1\n/);
  await $("#la-shear").screenshot({ ...preview, path: file("shear.png") });
  await $(".wordmark").click();
  await $("#book .mainbtn").click();
  console.log("Checked all 28 models,", results.count, "input values, the matrix lab and 41 shear positions.");
}

async function chapters(page) {
  for (let n = 1; n <= 14; n++) {
    const article = page.locator("#chapter-" + String(n).padStart(2, "0"));
    const $ = (selector) => article.locator(selector);
    await $(".check").waitFor();
    const answer = Number(await $(".check").getAttribute("data-key"));
    const choose = (i) => $('[data-option="' + i + '"]').click();
    await choose((answer + 1) % 3);
    assert.match(await $(".feedback").innerText(), /again/);
    await choose(answer);
    assert.match(await $(".feedback").innerText(), /Correct/);
    await $(".practice details:first-of-type summary").click();
    await $(".practice details:last-of-type summary").click();
    assert.equal(await $(".practice details[open]").count(), 2);
    if (n === 1) {
      await $(".scratch summary").click();
      await $("textarea").fill("A test prediction");
      const note = await download(page, "#chapter-01 .export", "My_linear_algebra_notes.md");
      assert.match(note.toString(), /A test prediction/);
      await $(".copy").first().click();
      await page.waitForFunction(() => document.querySelector(".copy").textContent !== "Copy code");
    }
    if (n === 6) {
      for (const root of [1, 2]) {
        await $('button[data-line="' + root + '"]').click();
        assert.match(await $(".lab figcaption").textContent(), /align/);
      }
      await $(".reset").click();
    }
    await $(".turn a:last-child").click();
  }
  console.log("Checked both quiz responses, hints and solutions in all 14 chapters.");
}

async function diagrams(page) {
  const results = await page.evaluate(() => {
    let samples = 0;
    const errors = [];
    const labs = document.querySelectorAll(".lab");
    for (const lab of labs) {
      const caption = lab.querySelector("figcaption");
      const initial = caption.textContent;
      for (const input of lab.querySelectorAll("input")) {
        const step = Number(input.step);
        for (let v = Number(input.min); v <= Number(input.max) + 1e-6; v += step) {
          input.value = String(v);
          input.dispatchEvent(new Event("input", { bubbles: true }));
          const svg = lab.querySelector("svg");
          if (!svg.childElementCount || /NaN|undefined|Infinity/.test(svg.outerHTML + caption.textContent))
            errors.push(lab.dataset.lab);
          if (lab.dataset.lab === "0" && Math.abs(v - 0.5) < 1e-8 &&
              !caption.textContent.includes("area is zero")) errors.push("singular basis");
          samples++;
        }
      }
      lab.querySelector(".reset").click();
      if (caption.textContent !== initial) errors.push("reset " + lab.dataset.lab);
    }
    return { samples, labs: labs.length, errors };
  });
  assert.deepEqual(results, { samples: 824, labs: 15, errors: [] });
  console.log("Checked", results.samples, "individual slider positions and all resets.");
}

async function layouts(page) {
  await page.locator(".wordmark").click();
  for (const width of widths) {
    await page.setViewportSize({ width, height: 844 });
    const overflows = await page.evaluate(() => {
      const articles = Array.from(document.querySelectorAll(".spread>article"));
      const errors = [];
      for (const current of articles) {
        articles.forEach(el => el.hidden = el !== current);
        if (document.documentElement.scrollWidth > innerWidth + 1) errors.push(current.id);
      }
      articles.forEach(el => el.hidden = el.id !== "book");
      return errors;
    });
    assert.deepEqual(overflows, [], "Page overflow at " + width + ": " + overflows);
    if (width === 390) {
      await page.locator("#book .mainbtn").click();
      await page.locator("#la-menu").click();
      await page.keyboard.press("Escape");
      await page.locator(".wordmark").click();
    }
  }
  await page.setViewportSize({ width: 1250, height: 800 });
  await page.goto(url(base + ".html") + "#chapter-12");
  await page.locator("#chapter-12:visible").waitFor();
  await page.emulateMedia({ media: "print" });
  await page.pdf({ path: file("print-check.pdf"), preferCSSPageSize: true, printBackground: true });
  assert.equal(await page.locator(".chapter:visible").count(), 14);
  assert.equal(await page.locator(".la-console:visible,.matrix-lab:visible,#calculator:visible,#code-lab:visible,.wl-edit:visible").count(), 0);
  assert.equal(await page.locator(".practice details:visible").count(), 0);
  await page.emulateMedia({ media: "screen" });
  console.log("Checked ten widths, deep linking and the print view.");
}

async function archive(page) {
  // A maintainer can also run this test against a local copy of the full schedule.
  const home = fs.existsSync(file("home-preview.html")) ? "home-preview.html" : "spring-archive.html";
  await page.goto(url(home) + "#past-courses");
  const card = page.locator("#vos-math-698");
  await card.waitFor();
  assert.match(await card.locator(".vos-collaboration").innerText(), /Emma Williams/);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await card.locator('a[href="' + links.repository + '"]').count(), 1);
  assert.equal(await card.locator('a[href="' + links.ebook + '"]').count(), 1);
  await card.locator("summary").click();
  assert.equal(await card.locator("details[open] li").count(), 4);
  for (const width of [1280, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 940 });
    const bounds = await card.boundingBox();
    assert.ok(bounds.x >= -1 && bounds.x + bounds.width <= width + 1);
    assert.ok(await card.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    if (width === 1280 || width === 390)
      await card.screenshot({ path: file("archive-" + width + ".png") });
  }
  const lab = page.locator("#vos-spring-lab");
  const editor = lab.locator("#wl-source");
  const result = lab.locator("#wl-output");
  assert.equal(await lab.locator("#wl-chapters option").count(),28);
  assert.equal(await card.locator('a[href="#code-lab"]').count(),1);
  await card.locator("summary").click();
  const jump = page.locator(".vos-archive-jump");
  for (const width of [1280, 960, 768, 610, 490, 390, 360, 320]) {
    await page.setViewportSize({width,height:950});
    if (home==="home-preview.html") {
      await jump.locator('[href="#code-lab"]').click();
      assert.equal(await page.locator("#vos-261-syllabus,#vos-401-syllabus").count(),2);
      if (width===1280 || width===390) await jump.screenshot({path:file("jump-"+width+".png")});
    } else await card.locator('a[href="#code-lab"]').click();
    assert.ok(page.url().endsWith("#code-lab"));
    await lab.locator("#wl-select").selectOption("own");
    await editor.fill("a = {{4, 1}, {1, 4}};\n{Det[a], Eigenvalues[a], LinearSolve[a, {9, 6}]}");
    await lab.locator("#wl-run").click();
    await page.waitForFunction(()=>document.querySelector("#wl-status").textContent==="Completed");
    assert.equal(await result.textContent(),"{15, {5, 3}, {2, 1}}");
    const overflow = await lab.evaluate(el=>[el,...el.querySelectorAll("section, .wl-head, .wl-tools, .wl-controls")]
      .filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.className || x.id));
    assert.deepEqual(overflow,[],"Editor overflow at "+width+" pixels: "+overflow);
    if (width===1280 || width===390) await lab.screenshot({path:file("spring-lab-"+width+".png")});
  }
  await lab.locator("#wl-select").selectOption("13A");
  await editor.press("Shift+Enter");
  await page.waitForFunction(()=>document.querySelector("#wl-status").textContent==="Completed");
  assert.match(await result.textContent(),/True/);
  assert.equal(await lab.locator("#wl-return").getAttribute("href"),links.ebook+"#input-13A");
  await lab.locator("#wl-select").selectOption("own");
  assert.match(await editor.inputValue(),/Det\[a\]/);
  if (home==="home-preview.html") {
    await lab.locator(".vos-schedule-back").click();
    assert.ok(page.url().endsWith("#spring-2027-schedule"));
    await page.locator('button[data-vos-view="dated"]').click();
    assert.equal(await page.locator('button[data-vos-view="dated"]').getAttribute("aria-pressed"),"true");
    await page.locator('button[data-vos-view="typical"]').click();
    assert.equal(await page.locator('button[data-vos-view="typical"]').getAttribute("aria-pressed"),"true");
  }
  console.log("Spring Code lab ran student code and example 13A offline at eight widths.");
  const name = "Linear_Algebra_Course.zip";
  assert.deepEqual(await download(page, "#vos-la-zip", name), fs.readFileSync(file(name)));
  console.log("Verified the archive panel and the ZIP download on", home);
}

async function run() {
  const browser = await chromium.launch({
    headless: true, executablePath: process.env.CHROME_PATH || undefined
  });
  try {
    const page = await browser.newPage({
      offline: true, reducedMotion: "reduce", acceptDownloads: true,
      viewport: { width: 1310, height: 820 }
    });
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await navigation(page);
    await require("./editor.cjs")(page, file, download);
    await computations(page);
    await chapters(page);
    await diagrams(page);
    await layouts(page);
    await archive(page);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
