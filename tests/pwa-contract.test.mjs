import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("client uses Eve Connect only and never embeds the Eve runtime token", () => {
  const app = read("src/App.tsx");
  assert.match(app, /VITE_EVE_CONNECT_URL/);
  assert.match(app, /\/api\/health/);
  assert.match(app, /\/api\/infer/);
  assert.doesNotMatch(app, /EVE_ULTRA_API_TOKEN|\/circuit7/);
});

test("access token and conversation remain memory-only", () => {
  const app = read("src/App.tsx");
  assert.doesNotMatch(app, /(?:window\.)?(?:localStorage|sessionStorage)\s*\.|document\.cookie|indexedDB/);
});

test("service worker bypasses API and cross-origin traffic", () => {
  const worker = read("public/sw.js");
  assert.match(worker, /url\.origin !== self\.location\.origin/);
  assert.match(worker, /url\.pathname\.startsWith\("\/api\/"\)/);
  assert.match(worker, /Never intercept, cache, or replay API traffic/);
});

test("PWA is installable without offline conversation persistence", () => {
  const manifest = JSON.parse(read("public/manifest.webmanifest"));
  assert.equal(manifest.display, "standalone");
  assert.match(read("README.md"), /Conversation messages and access tokens are not persisted/);
});

test("Knowledge tab uses the authenticated read-only BSK endpoint", () => {
  const library = read("src/KnowledgeLibrary.tsx");
  const app = read("src/App.tsx");
  assert.match(library, /\/api\/knowledge/);
  assert.match(library, /target="_blank" rel="noopener noreferrer"/);
  assert.match(library, /Nothing is downloaded, installed, or executed/);
  assert.match(app, /KnowledgeLibrary/);
  assert.match(read("README.md"), /read-only curated index/);
});
