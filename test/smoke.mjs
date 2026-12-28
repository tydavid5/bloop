// Smoke test for the single file app in index.html.
// Checks the page shell is intact and every inline script parses.
// It does not run the app, so browser APIs are not needed.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(root, "index.html"), "utf8");

let failures = 0;
function check(label, ok) {
  console.log(`${ok ? "ok" : "FAIL"} - ${label}`);
  if (!ok) failures += 1;
}

check("doctype present", /^<!doctype html>/i.test(html.trimStart()));
check("title present", html.includes("Bloop: Read, Play, Listen"));
for (const marker of ["id=\"authPanel\"", "id=\"bookList\"", "manifest.webmanifest"]) {
  check(`marker present: ${marker}`, html.includes(marker));
}
const manifest = JSON.parse(readFileSync(join(root, "manifest.webmanifest"), "utf8"));
check("manifest has a name", typeof manifest.name === "string" && manifest.name.length > 0);

const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)]
  .map((match) => match[1])
  .filter((code) => code.trim().length > 0);
check("inline scripts found", scripts.length > 0);
scripts.forEach((code, index) => {
  try {
    new Function(code);
    check(`inline script ${index + 1} parses`, true);
  } catch (error) {
    check(`inline script ${index + 1} parses (${error.message})`, false);
  }
});

if (failures > 0) {
  console.error(`${failures} smoke check(s) failed`);
  process.exit(1);
}
console.log("All smoke checks passed");
