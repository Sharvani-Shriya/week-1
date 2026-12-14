import { chromium } from "playwright";
import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import path from "node:path";

export const pageUrl = pathToFileURL(path.resolve("dist/index.html")).href;

// Playwright normally downloads its own Chromium. If you already have a browser,
// point CHROMIUM_PATH at it (the sandbox this was built in needed that).
export async function launch() {
  const candidates = [process.env.CHROMIUM_PATH, "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome"];
  const executablePath = candidates.find((p) => p && existsSync(p));
  return chromium.launch(executablePath ? { executablePath } : {});
}
