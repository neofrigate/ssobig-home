import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
import yaml from "js-yaml";

const locales = ["en", "ja", "zh"];
const read = path => readFileSync(path, "utf8");
const catalogs = {};
for (const name of readdirSync("src/messages")) {
  catalogs[name.replace(/\.ts$/, "")] = (await import("../src/messages/" + name)).default;
}

test("Every public UI message has English, Japanese and Simplified Chinese copy", () => {
  for (const messages of Object.values(catalogs)) {
    for (const [key, translations] of Object.entries(messages)) {
      for (const locale of locales) {
        const value = translations[locale];
        assert.equal(typeof value, "string", key);
        // English does not use a counter after the participant total.
        if (!(key === "명" && locale === "en")) assert.ok(value.trim(), key);
        assert.doesNotMatch(value, /[가-힣]/, key);
      }
    }
  }
});

test("Static translation calls resolve in the page's catalog", () => {
  for (const path of readdirSync("src", { recursive: true }).filter(file => file.endsWith(".tsx"))) {
    const input = read("src/" + path);
    if (!input.includes("tr(")) continue;
    const name = input.match(/from "@\/messages\/(\w+)"/)?.[1];
    const messages = name ? catalogs[name] : path.includes("day-nammae/apply/") ? catalogs.apply : null;
    if (!messages) continue;
    const source = ts.createSourceFile(path, input, ts.ScriptTarget.Latest, true);
    function visit(node) {
      if (ts.isCallExpression(node) && node.expression.getText() === "tr" && ts.isStringLiteral(node.arguments[0])) {
        assert.ok(Object.hasOwn(messages, node.arguments[0].text), path + " " + node.getText());
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
});

test("Published project translations preserve links, assets and headings", () => {
  const root = "content/projects/";
  const structure = text => text.match(/^#{2,3} |\]\(.+?\)$|^\[VIDEO\].+$/gm) ?? [];
  for (const file of readdirSync(root).filter(file => file.endsWith(".yml"))) {
    const project = yaml.load(read(root + file));
    if (project.status !== "published") continue;
    for (const value of [project.title, project.description, project.partner, project.category, ...project.tags]) {
      if (/[가-힣]/.test(value)) assert.ok(catalogs.project[value], value);
    }
    const md = file.replace(/\.yml$/, ".md");
    const original = read(root + md);
    for (const locale of locales) {
      const path = root + locale + "/" + md;
      const translation = read(path);
      assert.deepEqual(structure(translation), structure(original), path);
      assert.doesNotMatch(translation.replace(/\]\(.+?\)$/gm, ""), /[가-힣]/, path);
    }
  }
});
