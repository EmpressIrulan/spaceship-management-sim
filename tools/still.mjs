// node tools/still.mjs tools/stills/<name>.ts <out.png>
// Opens the real app on a prepared world, clicks what the fixture names and
// saves a still. PLAYWRIGHT_CORE points at a playwright-core install.
import { build } from "esbuild";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [fixture, out] = process.argv.slice(2).map((file) => path.resolve(file));
const core = process.env.PLAYWRIGHT_CORE
  ?? path.join(process.env.HOME, ".cache/spaceship-management-sim-133/node_modules/playwright-core");
const { default: playwright } = await import(pathToFileURL(path.join(core, "index.js")).href);

const entry = `
  import { startSpectator } from "./app/src/spectator/start";
  import { fitView, toScreen } from "./app/src/spectator/view";
  import { world, clicks } from ${JSON.stringify(fixture)};
  window.stillClicks = clicks.map((click) => typeof click === "string" ? click
    : toScreen(fitView(world, { width: innerWidth, height: innerHeight }), click));
  startSpectator(world);`;
const bundle = await build({ stdin: { contents: entry, resolveDir: process.cwd(), loader: "ts" }, bundle: true, format: "esm", write: false });
const html = (await readFile("app/index.html", "utf8")).replace(
  '<script type="module" src="./main.js"></script>',
  () => `<script type="module">${bundle.outputFiles[0].text}</script>`,
);
const folder = await mkdtemp(path.join(tmpdir(), "still-"));
const browser = await playwright.chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome" });
try {
  await writeFile(path.join(folder, "index.html"), html);
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(pathToFileURL(path.join(folder, "index.html")).href);
  for (const click of await page.evaluate(() => window.stillClicks)) {
    if (typeof click === "string") await page.click(click, { timeout: 5000 });
    else await page.mouse.click(click.x, click.y);
  }
  await page.waitForTimeout(200);
  await page.screenshot({ path: out });
  if (errors.length) throw new Error(errors.join("\n"));
} finally {
  await browser.close();
  await rm(folder, { recursive: true, force: true });
}
