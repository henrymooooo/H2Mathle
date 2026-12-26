// Copies the web app into dist-desktop/ so Tauri embeds only the files the app needs.
import fs from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");
const out = path.join(root, "dist-desktop");
const entries = [
  "index.html", "styles.css", "app.js", "gc.js", "snapshot.js", "questions.js",
  "favicon.svg", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "manifest.json",
  "LICENSE", "banks", "labs", "vendor"
];

fs.rmSync(out, { recursive: true, force: true });
for (const entry of entries) {
  fs.cpSync(path.join(root, entry), path.join(out, entry), { recursive: true });
}
console.log(`Copied ${entries.length} entries to ${out}`);
