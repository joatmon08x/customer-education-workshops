import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "../..");

function collectTsxFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      results.push(...collectTsxFiles(full));
    } else if (entry.endsWith(".tsx")) {
      results.push(full);
    }
  }
  return results;
}

describe("keyboard accessibility regressions", () => {
  it("does not register a keydown handler that calls preventDefault() on Tab", () => {
    const files = [
      ...collectTsxFiles(path.join(ROOT, "components")),
      ...collectTsxFiles(path.join(ROOT, "app")),
    ];

    const offenders: string[] = [];
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      if (
        /keydown/.test(source) &&
        /key\s*===\s*["']Tab["'][\s\S]{0,120}preventDefault\s*\(/.test(source)
      ) {
        offenders.push(path.relative(ROOT, file));
      }
    }

    expect(offenders).toEqual([]);
  });

  it("wires the skip-to-content link before the sidebar and targets #main-content", () => {
    const chrome = readFileSync(path.join(ROOT, "components/app-chrome.tsx"), "utf8");
    const skipIndex = chrome.indexOf('href="#main-content"');
    const asideIndex = chrome.indexOf("<aside");
    const mainIndex = chrome.indexOf('id="main-content"');

    expect(skipIndex).toBeGreaterThan(-1);
    expect(asideIndex).toBeGreaterThan(-1);
    expect(skipIndex).toBeLessThan(asideIndex);
    expect(mainIndex).toBeGreaterThan(-1);
  });

  it("renders a single link per invoice row in InvoiceTable", () => {
    const table = readFileSync(path.join(ROOT, "components/invoice-table.tsx"), "utf8");
    const linkMatches = table.match(/<Link\b/g) ?? [];
    expect(linkMatches).toHaveLength(1);
  });
});
