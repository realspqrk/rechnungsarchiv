// Shared by the screenshot scripts: one picture of the whole screen.
import { rmSync } from "node:fs";

/** The inside of the window as it opens (app/run.go) at 100 % scaling. */
export const WINDOW = { width: 1048, height: 841 };

/**
 * Only the content area scrolls, so the window is made as high as the
 * content first. Behind a modal dialog the window is shot as it is: the
 * backdrop covers the window only.
 */
export async function shootScreen(page, file) {
  rmSync(file, { force: true });
  const size = page.viewportSize();
  if (!(await page.locator("dialog[open]").count())) {
    const hidden = await page.evaluate(() => {
      const m = document.querySelector("main.page") ?? document.documentElement;
      return m.scrollHeight - m.clientHeight;
    });
    if (hidden > 0) await page.setViewportSize({ width: size.width, height: size.height + hidden });
  }
  await page.screenshot({ path: file });
  await page.setViewportSize(size);
}
