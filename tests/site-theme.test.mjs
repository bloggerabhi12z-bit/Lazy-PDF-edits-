import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import { resolveTheme, THEME_BOOTSTRAP, THEME_STORAGE_KEY } from "../src/lib/site-theme.ts";

test("light is default and invalid stored choices fall back to light", () => {
  for (const value of [null, undefined, "", "system", "invalid", "light"]) assert.equal(resolveTheme(value), "light");
  assert.equal(resolveTheme("dark"), "dark");
});

test("head bootstrap restores explicit dark or light without asking OS preference", () => {
  for (const [saved, expected] of [[null, false], ["dark", true], ["light", false], ["system", false]]) {
    let applied;
    vm.runInNewContext(THEME_BOOTSTRAP, {
      localStorage: { getItem(key) { assert.equal(key, THEME_STORAGE_KEY); return saved; } },
      document: { documentElement: { classList: { toggle(name, value) { assert.equal(name, "dark"); applied = value; } } } },
    });
    assert.equal(applied, expected);
  }
});

test("head bootstrap uses light when storage is blocked", () => {
  let applied;
  vm.runInNewContext(THEME_BOOTSTRAP, {
    localStorage: { getItem() { throw new Error("blocked"); } },
    document: { documentElement: { classList: { toggle(_name, value) { applied = value; } } } },
  });
  assert.equal(applied, false);
});
