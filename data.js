// Loads the two data files in either environment: browser (fetch) or Node (fs).
export async function loadData(opts = {}) {
  const isNode = typeof window === "undefined";
  if (!isNode) {
    const base = opts.base || "./";
    const [taxonomy, benchmarks] = await Promise.all([
      fetch(base + "services.json").then((r) => r.json()),
      fetch(base + "benchmarks.json").then((r) => r.json()),
    ]);
    return { taxonomy, benchmarks };
  }
  const fs = await import("node:fs/promises");
  const path = await import("node:path");
  const base = opts.base || process.cwd();
  const taxonomy = JSON.parse(await fs.readFile(path.join(base, "services.json"), "utf8"));
  const benchmarks = JSON.parse(await fs.readFile(path.join(base, "benchmarks.json"), "utf8"));
  return { taxonomy, benchmarks };
}
