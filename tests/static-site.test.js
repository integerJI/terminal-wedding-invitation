const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

test("HTML loads config before the app and exposes accessible terminal regions", () => {
  const html = fs.readFileSync("index.html", "utf8");
  assert.ok(html.indexOf("wedding.config.js") < html.indexOf("app.js"));
  assert.match(html, /id="terminal-output"[^>]*aria-live="polite"/);
  assert.match(html, /id="terminal-prompt"/);
  assert.match(html, /id="command-list"/);
  assert.match(html, /data-command="cat invitation\.txt"/);
  assert.match(html, /data-command="clear"/);
});

test("CSS contains small-screen and reduced-motion rules", () => {
  const css = fs.readFileSync("styles.css", "utf8");
  assert.match(css, /@media\s*\(max-width:\s*360px\)/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(css, /overflow-wrap:\s*anywhere/);
});

test("README documents the public config and GitHub Pages workflow", () => {
  const readme = fs.readFileSync("README.md", "utf8");
  assert.match(readme, /wedding\.config\.js/);
  assert.match(readme, /공개/);
  assert.match(readme, /GitHub Pages/);
  assert.match(readme, /node --test/);
  assert.match(readme, /main.*master|master.*main/);
});
