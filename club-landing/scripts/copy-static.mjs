// Copies the HTML and the self-hosted font into dist/. Works on Windows, macOS and Linux.
import { cpSync, mkdirSync } from "node:fs";
mkdirSync("dist/fonts", { recursive: true });
cpSync("src/index.html", "dist/index.html");
cpSync(
  "node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
  "dist/fonts/space-grotesk-latin-wght-normal.woff2"
);
console.log("Copied static files to dist/");
