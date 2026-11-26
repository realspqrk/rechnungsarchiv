// Media kit for social posts: SM-* shots of the running app with sample data
// (RA_FAKE), see docs/media/README.md. Same server mode as screenshots.mjs.
// Run after `npm run build`:
//
//   npm run screenshots:media      # writes ../../docs/media/sm-*.png + manifest.json
//
// Every shot has two variants:
//   focus: one panel, viewport 600 CSS px wide, scale 3, 16 CSS px padding
//   full:  the window, viewport 1280x860 CSS px, scale 2 (full page unless modal)
//
// Native dialogs (folder picker) and drag & drop cannot be driven here: the
// archive folder of SM-01 is shown with the app's own path markup, the
// archive dialog is opened through the raDebug hook (sample data only).

import { spawn, execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const here = dirname(fileURLToPath(import.meta.url));
const appDir = resolve(here, "..", "..");
const root = resolve(appDir, "..");
const outDir = join(root, "docs", "media");
const exe = join(root, "bin", "rechnungsarchiv-media-server.exe");

const ARCHIVE_DIR = "D:\\Buchhaltung\\Archiv";
const FOLDER = "D:\\Buchhaltung\\Rechnungen\\2026-11 Eingangsrechnungen";
const PAD = 16;

const VARIANTS = {
  focus: { viewport: { width: 600, height: 1000 }, scale: 3 },
  full: { viewport: { width: 1280, height: 860 }, scale: 2 },
};

/** id, screen (for the manifest), RA_FAKE scenario, focus selector, staging note, steps(page) */
const shots = [
  {
    id: "sm-01",
    screen: "Start: Neues Archiv anlegen, Firma und Archivordner ausgefüllt",
    scenario: "start",
    focus: 'section[aria-labelledby="neu"]',
    staging: `Firma typed; archive folder ${ARCHIVE_DIR} set in the path box (the native folder picker cannot be driven)`,
    steps: async (p) => {
      await p.fill("#firma", "Musterfirma GmbH");
      await p.locator("#firma").blur();
      await p.evaluate((dir) => {
        // Same markup as ui.ts pathText().
        const box = document.querySelector("#archivordner-wert");
        const out = document.createElement("span");
        out.className = "path-text";
        for (const part of dir.split(/(?<=[\\/])/)) {
          if (out.childNodes.length) out.append(document.createElement("wbr"));
          const seg = document.createElement("span");
          seg.className = "path-seg";
          seg.textContent = part;
          out.append(seg);
        }
        box.replaceChildren(out);
      }, ARCHIVE_DIR);
    },
  },
  {
    id: "sm-02",
    screen: "Einstellungen: Zeitstempel-Dienst Mensatek, Zugangsdaten gespeichert (Passwort maskiert)",
    scenario: "leer",
    focus: 'section[aria-labelledby="s-ts"]',
    staging: "sample user 'musterfirma'; password field shows a masked dummy value (not sent anywhere)",
    steps: async (p) => {
      await p.evaluate(() => (location.hash = "#/einstellungen"));
      await p.waitForSelector("#tsa-pass");
      // Set the value without input/change events: the field renders as a
      // masked password, nothing is saved.
      await p.evaluate(() => (document.querySelector("#tsa-pass").value = "Demo-Passwort-123"));
    },
  },
  {
    id: "sm-03",
    screen: "Übersicht: leeres Archiv mit Drop-Zone „Ordner mit Rechnungen hierher ziehen“",
    scenario: "leer",
    focus: "#dropzone",
    staging: "",
    steps: async (p) => {
      await p.waitForSelector("#dropzone");
    },
  },
  {
    id: "sm-04",
    screen: "Ordner archivieren: Vorschau vor dem Archivieren (Ordner, Dateianzahl, Aufbewahrung 7 Jahre)",
    scenario: "leer",
    focus: "dialog[open]",
    staging: `archive dialog opened via raDebug.archiveFolder("${FOLDER}") instead of drag & drop`,
    steps: async (p) => {
      await openArchive(p);
    },
  },
  {
    id: "sm-05",
    screen: "Ordner archivieren: fertig, Zeitgestempelt",
    scenario: "leer",
    focus: "dialog[open]",
    staging: `as sm-04, then "Archivieren"; the sample-data service returns a qualified Mensatek stamp, no real timestamp is bought`,
    steps: async (p) => {
      await openArchive(p);
      await p.locator("dialog[open]").getByRole("button", { name: "Archivieren" }).click();
      await p.waitForSelector("dialog[open] .done-head");
    },
  },
];

async function openArchive(p) {
  await p.evaluate((f) => window.raDebug.archiveFolder(f), FOLDER);
  await p.waitForSelector("dialog[open] #dlg-title");
  await p.waitForFunction(() => /Jahre/.test(document.querySelector(".retention")?.textContent ?? ""));
}

async function waitFor(url) {
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`server not reachable: ${url}`);
}

function pngSize(file) {
  const b = readFileSync(file);
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}

async function shoot(page, shot, variant, file) {
  rmSync(file, { force: true });
  if (variant === "full") {
    const modal = await page.locator("dialog[open]").count();
    await page.screenshot({ path: file, fullPage: modal === 0 });
    return;
  }
  if (shot.focus.startsWith("dialog")) {
    // The padding would catch cut-off slivers of the dimmed window: hide the
    // page behind the modal (dialogs sit directly in <body>, ui.ts). CSSOM,
    // because the app's CSP blocks injected <style>.
    await page.evaluate(() => document.querySelectorAll("body > :not(dialog)").forEach((e) => (e.style.visibility = "hidden")));
  }
  const el = page.locator(shot.focus).first();
  await el.scrollIntoViewIfNeeded();
  const box = await el.boundingBox();
  const vp = page.viewportSize();
  // Fit the viewport to the panel so the padded clip never leaves the page.
  if (box.y + box.height + PAD > vp.height) {
    await page.setViewportSize({ width: vp.width, height: Math.ceil(box.y + box.height + PAD * 2) });
    await page.waitForTimeout(150);
  }
  const b = await el.boundingBox();
  const x = Math.max(0, b.x - PAD);
  const y = Math.max(0, b.y - PAD);
  const w = Math.min(page.viewportSize().width, b.x + b.width + PAD) - x;
  await page.screenshot({ path: file, clip: { x, y, width: w, height: b.height + (b.y - y) + PAD } });
}

async function main() {
  // The app version is the last release tag (as the release build sets it).
  const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8" }).trim();
  const tag = git("describe", "--tags", "--abbrev=0").replace(/^v/, "");
  const ldflags = `-X github.com/realspqrk/rechnungsarchiv/internal/archive.Version=${tag}`;
  execFileSync("go", ["build", "-tags", "server", "-ldflags", ldflags, "-o", exe, "./cmd/rechnungsarchiv"], { cwd: root, stdio: "inherit" });
  const version = JSON.parse(execFileSync(exe, ["--version"], { encoding: "utf8" })).version;
  const commit = git("rev-parse", "--short", "HEAD");
  mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  const entries = [];
  let port = 18800;
  try {
    for (const shot of shots) {
      for (const [variant, v] of Object.entries(VARIANTS)) {
        port++;
        const server = spawn(exe, ["gui"], {
          env: { ...process.env, RA_FAKE: shot.scenario, RA_FAKE_DELAY_MS: "0", WAILS_SERVER_PORT: String(port) },
          stdio: "ignore",
        });
        try {
          const url = `http://localhost:${port}/`;
          await waitFor(url);
          const ctx = await browser.newContext({ viewport: v.viewport, deviceScaleFactor: v.scale, locale: "de-AT", timezoneId: "Europe/Vienna", colorScheme: "light" });
          const page = await ctx.newPage();
          page.on("pageerror", (e) => console.error(`[${shot.id}-${variant}] page error:`, e.message));
          await page.goto(url);
          await page.waitForSelector("main");
          await shot.steps(page);
          await page.mouse.move(0, 0);
          await page.evaluate(() => document.activeElement?.blur?.());
          await page.evaluate(() => document.fonts.ready);
          await page.waitForTimeout(200);
          const name = `${shot.id}-${variant}.png`;
          await shoot(page, shot, variant, join(outDir, name));
          const size = pngSize(join(outDir, name));
          entries.push({
            id: shot.id.toUpperCase(),
            file: name,
            variant,
            screen: shot.screen,
            scenario: `RA_FAKE=${shot.scenario} (sample data, no real timestamp service)`,
            staging: shot.staging || null,
            selector: variant === "focus" ? shot.focus : null,
            viewport: v.viewport,
            scale: v.scale,
            ...size,
          });
          console.log("wrote", name, `${size.width}x${size.height}`);
          await ctx.close();
        } finally {
          server.kill();
        }
      }
    }
  } finally {
    await browser.close();
    rmSync(exe, { force: true });
  }
  const manifest = {
    title: "Rechnungsarchiv media kit",
    generator: "app/frontend/scripts/screenshots-media.mjs (npm run screenshots:media)",
    appVersion: version,
    commit,
    generated: new Date().toISOString(),
    locale: "de-AT",
    demo: { company: "Musterfirma GmbH", archive: ARCHIVE_DIR, folder: FOLDER },
    shots: entries,
  };
  writeFileSync(join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  console.log("wrote manifest.json");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
