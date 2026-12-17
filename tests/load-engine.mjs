// Loads the browser scripts into Node so the engine can be tested without a browser.
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const APP = join(dirname(fileURLToPath(import.meta.url)), "..", "app");
export function loadEngine() {
  const ctx = { window: {}, console };
  ctx.globalThis = ctx.window;
  vm.createContext(ctx);
  for (const f of ["data/app-data.js", "js/knowledge.js", "js/engine.js", "js/i18n.js"]) {
    try { vm.runInContext(readFileSync(join(APP, f), "utf8"), ctx, { filename: f }); }
    catch (e) { if (e.code !== "ENOENT") throw e; }
  }
  const w = ctx.window;
  return { engine: w.SA_ENGINE.createEngine(w.SA_DATA, w.SA_KNOWLEDGE), data: w.SA_DATA, K: w.SA_KNOWLEDGE, I18N: w.SA_I18N };
}
