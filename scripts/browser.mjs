import { chromium } from "playwright-core";
import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";
import lighthouse from "lighthouse";
const base = (process.env.BASE_PATH || "").replace(/\/$/, ""),
  root = path.resolve("dist");
const server = http.createServer(async (req, res) => {
  try {
    let file = decodeURIComponent(
      new URL(req.url, "http://localhost").pathname,
    );
    if (base && !file.startsWith(base + "/")) throw Error();
    file = file.slice(base.length);
    if (file.endsWith("/")) file += "index.html";
    const actual = path.resolve(root, "." + file);
    if (!actual.startsWith(root + path.sep)) throw Error();
    const content = await fs.readFile(actual);
    res.setHeader(
      "Content-Type",
      {
        ".html": "text/html; charset=utf-8",
        ".css": "text/css",
        ".js": "application/javascript",
        ".json": "application/json",
        ".svg": "image/svg+xml",
        ".webp": "image/webp",
        ".woff2": "font/woff2",
      }[path.extname(actual)] || "application/octet-stream",
    );
    res.end(content);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const site = "http://127.0.0.1:" + server.address().port + base;
let browser;
try {
  browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH ||
      "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
    args: ["--enable-automation", "--remote-debugging-port=0"],
  });
  const context = await browser.newContext({
    locale: "zh-CN",
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage(),
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text() + " " + m.location().url);
  });
  await page.goto(site + "/");
  await page.waitForURL("**/zh/");
  // Check the QAZAQ SKY palette through the same controls readers use.
  const themeSelect = page.locator("#theme");
  const background = () =>
    page.locator("body").evaluate((el) => getComputedStyle(el).backgroundColor);
  for (const mode of ["light", "dark"]) {
    await themeSelect.selectOption(mode);
    assert.equal(
      await background(),
      mode === "dark" ? "rgb(8, 30, 41)" : "rgb(242, 250, 252)",
    );
    const contrast = await page.evaluate(() => {
      const context = document.createElement("canvas").getContext("2d");
      function luminance(color) {
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const [r, g, b] = Array.from(context.getImageData(0, 0, 1, 1).data).map(
          (value) => {
            const c = value / 255;
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          },
        );
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      }
      function ratio(fg, bg) {
        const a = luminance(fg),
          b = luminance(bg);
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      }
      function token(name) {
        const el = document.createElement("i");
        el.style.color = "var(--" + name + ")";
        document.body.append(el);
        const v = getComputedStyle(el).color;
        el.remove();
        return v;
      }
      const pairs = [
        ["text", "bg"],
        ["muted", "bg"],
        ["primary", "footer"],
        ["on-primary", "primary"],
        ["deep-ink", "accent"],
        ...["success", "warning", "error", "info", "expired"].map((k) => [
          k,
          "surface",
        ]),
      ];
      return {
        text: Math.min(...pairs.map(([a, b]) => ratio(token(a), token(b)))),
        controls: ratio(token("control"), token("surface")),
        icons: Math.min(
          ...Array.from(document.querySelectorAll(".tile .iconbox")).map(
            (el) => {
              const style = getComputedStyle(el);
              return ratio(style.color, style.backgroundColor);
            },
          ),
        ),
      };
    });
    console.log("Theme contrast", mode, contrast);
    assert.ok(
      contrast.text >= 4.5 && contrast.controls >= 3 && contrast.icons >= 3,
    );
    assert.equal(await page.locator(".partner + footer").count(), 1);
    assert.equal(
      await page.locator(".partner a").getAttribute("href"),
      "https://farabi.university/",
    );
  }
  await themeSelect.selectOption("system");
  for (const colorScheme of ["dark", "light"]) {
    await page.emulateMedia({ colorScheme });
    assert.equal(
      await background(),
      colorScheme === "dark" ? "rgb(8, 30, 41)" : "rgb(242, 250, 252)",
    );
  }
  await page.locator("#theme").selectOption("dark");
  await page.reload();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  await page.locator("#theme").selectOption("system");
  await page.locator("#lang").selectOption(base + "/en/");
  await page.waitForURL("**/en/");
  await page.keyboard.press("Control+k");
  assert.ok(
    await page.locator("#search").evaluate((e) => document.activeElement === e),
  );
  await page.goto(site + "/en/tools/rent-calculator/");
  await page.locator(".outputs strong").first().waitFor();
  await page.locator("[name=rent]").fill("100000");
  assert.match(await page.locator(".outputs").innerText(), /271,000/);
  await page.reload();
  await page.waitForFunction(
    () => document.querySelector("[name=rent]").value === "100000",
  );
  await page.goto(site + "/en/tools/checklist/");
  await page.locator(".task input").first().check();
  assert.equal(await page.locator("output").innerText(), "7%");
  await page.goto(site + "/ru/tools/checklist/");
  await page.waitForFunction(
    () => document.querySelector("output").textContent === "7%",
  );
  await page.goto(site + "/zh/tools/phrasebook/");
  await page.locator("#phrase-q").fill("ATM");
  assert.equal(await page.locator(".phrase:visible").count(), 1);
  await page.locator(".phrase:visible .copy").click();
  assert.ok(await page.evaluate(() => navigator.clipboard.readText()));
  await page.locator(".phrase:visible .save").click();
  await page.goto(site + "/en/bookmarks/");
  await page.locator("#results a").first().waitFor();
  assert.match(await page.locator("#results").innerText(), /ATM/);
  const bookmarkFile = Buffer.from(
    JSON.stringify({
      version: 1,
      items: [
        { id: "phrase-21", time: 1 },
        { id: "phrase-21", time: 2 },
      ],
    }),
  );
  await page.locator("#import").setInputFiles({
    name: "test.json",
    mimeType: "application/json",
    buffer: bookmarkFile,
  });
  await page.waitForFunction(
    () => document.querySelectorAll("#results .entry").length === 2,
  );
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#export").click();
  assert.equal(
    (await downloadPromise).suggestedFilename(),
    "jolserik-bookmarks.json",
  );
  page.once("dialog", (d) => d.dismiss());
  await page.locator("#clear").click();
  assert.equal(await page.locator("#results .entry").count(), 2);
  await page.goto(site + "/ru/search/?q=" + encodeURIComponent("银行卡"));
  await page.locator("#results a").first().waitFor();
  await page.locator("#search").focus();
  await page.keyboard.press("ArrowDown");
  assert.ok(
    await page
      .locator("#results a")
      .first()
      .evaluate((e) => e === document.activeElement),
  );
  await page.goto(site + "/en/exchange/");
  await page.locator("#archive").check();
  await page.locator("[data-facet=countries]").selectOption("SE");
  await page.locator("[data-facet=language]").selectOption("English B2");
  await page.locator(".listing:visible a").click();
  assert.ok(page.url().includes("/listing/"));
  assert.equal(await page.locator("[data-status]").innerText(), "Closed");
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto(site + "/zh/");
  await page.locator("#menu").click();
  assert.ok(await page.locator("dialog").isVisible());
  await page.keyboard.press("Escape");
  assert.ok(!(await page.locator("dialog").isVisible()));
  await page.goto(site + "/zh/exchange/");
  await page.locator("#open-filters").click();
  assert.ok(await page.locator("#filter-dialog").isVisible());
  await page.locator("#archive").check();
  await page.keyboard.press("Escape");
  await page.locator(".listing:visible").waitFor();
  for (const width of [375, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(site + "/kk/");
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "Home overflow " + width,
    );
  }
  await page.setViewportSize({ width: 320, height: 740 });
  const files = (await fs.readdir(root, { recursive: true })).filter((x) =>
    x.endsWith(".html"),
  );
  const checked = new Set();
  for (const file of files) {
    const route = "/" + file.replaceAll("\\", "/").replace(/index\.html$/, "");
    await page.goto(site + route);
    if (route === "/") await page.waitForURL(/\/(kk|zh|ru|en)\/$/);
    const broken = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > innerWidth,
      images: [...document.images]
        .filter((i) => i.complete && !i.naturalWidth)
        .map((i) => i.src),
      links: [
        ...document.querySelectorAll(
          "a[href],link[rel=stylesheet],script[src],img[src]",
        ),
      ]
        .map((e) => e.href || e.src)
        .filter((u) => u && u.startsWith(location.origin + "/")),
    }));
    assert.ok(!broken.overflow, "320px overflow " + route);
    assert.deepEqual(broken.images, []);
    for (const u of broken.links) {
      const pathname = new URL(u).pathname;
      if (checked.has(pathname)) continue;
      checked.add(pathname);
      if (!pathname.startsWith(base + "/")) throw Error("Base escape " + u);
      await fs.access(
        path.join(
          root,
          decodeURIComponent(pathname.slice(base.length)),
          pathname.endsWith("/") ? "index.html" : "",
        ),
      );
    }
  }
  for (const f of ["search-index.json", "sitemap-0.xml", ...files])
    assert.ok(
      !(await fs.readFile(path.join(root, f), "utf8")).includes(
        "unpublished-example",
      ),
      f,
    );
  assert.deepEqual(errors, []);
  console.log(
    "Browser checks passed:",
    files.length,
    "HTML pages, base",
    base || "/",
  );
  if (process.env.LIGHTHOUSE === "1") {
    const cdp = await browser.newBrowserCDPSession();
    const cmd = await cdp.send("Browser.getBrowserCommandLine");
    const profile = cmd.arguments
      .find((x) => x.startsWith("--user-data-dir="))
      .slice(16);
    const port = Number(
      (
        await fs.readFile(path.join(profile, "DevToolsActivePort"), "utf8")
      ).split("\n")[0],
    );
    const report = await lighthouse(site + "/kk/", {
      port,
      output: "json",
      logLevel: "error",
      onlyCategories: ["performance", "accessibility"],
    });
    console.log(
      "Mobile Lighthouse",
      Object.fromEntries(
        Object.entries(report.lhr.categories).map(([k, v]) => [
          k,
          v.score * 100,
        ]),
      ),
    );
    for (const [id, a] of Object.entries(report.lhr.audits))
      if (
        a.score !== null &&
        a.score < 0.9 &&
        [
          "color-contrast",
          "label",
          "heading-order",
          "button-name",
          "link-name",
          "largest-contentful-paint",
          "speed-index",
          "total-blocking-time",
        ].includes(id)
      )
        console.log(
          id,
          a.displayValue || "",
          a.details?.items?.map((i) => i.node?.snippet).filter(Boolean),
        );
  }
} finally {
  await browser?.close();
  server.closeAllConnections();
  server.close();
}
