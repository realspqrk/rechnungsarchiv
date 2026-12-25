// App icon, SPQRK family: the same plate as PhraseVault and PraxChat, white
// front shape, tinted companion straight behind it, details in ink #ca3f00.
//
//   npm run icons    # needs Microsoft Edge (playwright-core) and ImageMagick 7
//
// MARK is the only thing to edit. Shapes are [tone, x, y, w, h, radius], back
// to front. `tile` lives in plate space 0..100; 32, 24 and 16 px are drawn by
// hand on whole pixels, never scaled down. Tones: front, mid and back
// (companions; back only with a third shape), ink and ink2 (details). The
// printed optical centre should be near 50 / 49-52.

import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const app = fileURLToPath(new URL("../..", import.meta.url));
const OUT = {
  svg: join(app, "build", "logo"),                // masters: tile, 32, 24, 16
  png: join(app, "build", "appicon.png"),         // 1024, transparent corners
  ico: join(app, "build", "windows", "icon.ico"), // 16-256
  ui: join(app, "frontend", "src", "logo.svg"),   // mark inside the window
};

// Rechnungsarchiv: an invoice in the archive box.
const MARK = {
  tile: [["mid", 27, 13, 46, 42, 7], ["ink2", 36, 23, 28, 6, 3], ["front", 19, 39, 62, 40, 10], ["ink", 38, 55, 24, 8, 4]],
  32: [["mid", 9, 5, 14, 12, 2], ["ink2", 12, 8, 8, 2, 1], ["front", 6, 13, 20, 13, 3], ["ink", 12, 18, 8, 2, 1]],
  24: [["mid", 7, 3, 10, 9, 1.5], ["ink2", 9, 5, 6, 2, 0], ["front", 4, 9, 16, 11, 2], ["ink", 9, 13, 6, 2, 0]],
  16: [["mid", 5, 2, 6, 6, 1], ["ink2", 6, 4, 4, 1, 0], ["front", 2, 6, 12, 8, 1.5], ["ink", 6, 9, 4, 1, 0]],
};

const FILL = { front: "#fff", mid: "#f3cab5", back: "#e79970", ink: "#ca3f00", ink2: "#ca3f00" };
const n = (v) => String(+v.toFixed(2));

/** Continuous-corner plate (superellipse, exponent 3.3). */
function plate(x, y, w, h, r, steps) {
  const e = Math.min(1.52866 * r, w / 2, h / 2);
  const pts = [];
  for (const [cx, cy, sx, sy, flip] of [
    [x + w - e, y + e, 1, -1, 0], [x + w - e, y + h - e, 1, 1, 1],
    [x + e, y + h - e, -1, 1, 0], [x + e, y + e, -1, -1, 1],
  ]) {
    for (let i = 0; i <= steps; i++) {
      const t = ((i / steps) * Math.PI) / 2;
      const [u, v] = flip ? [Math.cos(t), Math.sin(t)] : [Math.sin(t), Math.cos(t)];
      pts.push(`${n(cx + sx * e * u ** (2 / 3.3))} ${n(cy + sy * e * v ** (2 / 3.3))}`);
    }
  }
  return `M${pts.join(" L")} Z`;
}

const rect = ([, x, y, w, h, r], fill, opacity = 1) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(r)}" fill="${fill}"${opacity < 1 ? ` opacity="${opacity}"` : ""}/>`;
const PLATE = '<linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2560a"/><stop offset="1" stop-color="#a52205"/></linearGradient>';
const svg = (size, viewBox, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${viewBox}">${body}</svg>\n`;

/** Hand-drawn small master: opaque tints, no effects. */
function small(px) {
  const [at, side, r] = { 16: [0, 16, 3.5], 24: [1, 22, 5], 32: [1, 30, 7] }[px];
  return svg(px, `0 0 ${px} ${px}`, `<defs>${PLATE}</defs><path d="${plate(at, at, side, side, r, 24)}" fill="url(#p)"/>` +
    MARK[px].map((s) => rect(s, FILL[s[0]], s[0] === "ink2" ? 0.55 : 1)).join(""));
}

/** Large tile: sheen, hairline, soft card shadow. The view box is the plate; use "0 0 1024 1024" for macOS. */
function tile(shapes = MARK.tile) {
  const p = plate(100, 100, 824, 824, 185.4, 48);
  const draw = (tones, opacity = {}) => shapes.filter((s) => tones.includes(s[0])).map((s) => rect(s, tones[0].startsWith("ink") ? FILL.ink : "#fff", opacity[s[0]])).join("");
  return svg(1024, "100 100 824 824", `<defs>${PLATE}
<linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".5" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#3d0f02" stop-opacity=".22"/></linearGradient>
<clipPath id="shape"><path d="${p}"/></clipPath>
<filter id="card" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="1" stdDeviation="1.1" flood-color="#631a00" flood-opacity=".3"/></filter></defs>
<path d="${p}" fill="url(#p)"/><path d="${p}" fill="url(#sheen)"/><path d="${p}" fill="none" stroke="url(#hair)" stroke-width="4" clip-path="url(#shape)"/>
<g transform="translate(100 100) scale(8.24)">${draw(["back", "mid"], { back: 0.42, mid: 0.7 })}${draw(["ink2"], { ink2: 0.5 })}<g filter="url(#card)">${draw(["front"])}</g>${draw(["ink"])}</g>`);
}

const masters = { tile: tile(), 32: small(32), 24: small(24), 16: small(16) };
mkdirSync(OUT.svg, { recursive: true });
for (const [name, text] of Object.entries(masters)) writeFileSync(join(OUT.svg, `${name}.svg`), text);
writeFileSync(OUT.ui, masters[32]);

const tmp = mkdtempSync(join(tmpdir(), "ra-icons-"));
const browser = await chromium.launch({ channel: "msedge" });
try {
  const page = await browser.newPage();
  const render = async (source, size, file) => {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${source}`);
    await page.screenshot({ path: file, omitBackground: true });
    return file;
  };
  await render(masters.tile, 1024, OUT.png);
  const frames = [];
  for (const size of [16, 24, 32, 48, 64, 128, 256]) frames.push(await render(masters[size] ?? masters.tile, size, join(tmp, `${size}.png`)));
  execFileSync("magick", [...frames, OUT.ico]);
  // Optical centre of the mark: contrast-weighted difference to the bare plate.
  const centre = await page.evaluate(async (urls) => {
    const [a, b] = await Promise.all(urls.map(async (src) => {
      const img = Object.assign(new Image(), { src });
      await img.decode();
      const c = Object.assign(document.createElement("canvas"), { width: 400, height: 400 }).getContext("2d");
      c.drawImage(img, 0, 0, 400, 400);
      return c.getImageData(0, 0, 400, 400).data;
    }));
    let sum = 0, x = 0, y = 0;
    for (let i = 0; i < a.length; i += 4) {
      const w = Math.abs(0.2126 * (a[i] - b[i]) + 0.7152 * (a[i + 1] - b[i + 1]) + 0.0722 * (a[i + 2] - b[i + 2]));
      sum += w; x += w * ((i / 4) % 400); y += w * Math.floor(i / 1600);
    }
    return [x / sum / 4, y / sum / 4];
  }, [masters.tile, tile([])].map((s) => `data:image/svg+xml;base64,${Buffer.from(s).toString("base64")}`));
  console.log("optical centre", centre.map((v) => v.toFixed(1)).join(" / "));
} finally {
  await browser.close();
  rmSync(tmp, { recursive: true, force: true });
}
console.log(Object.values(OUT).join("\n"));
