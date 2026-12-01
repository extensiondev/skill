// ███████╗██╗  ██╗██╗██╗     ██╗
// ██╔════╝██║ ██╔╝██║██║     ██║
// ███████╗█████╔╝ ██║██║     ██║
// ╚════██║██╔═██╗ ██║██║     ██║
// ███████║██║  ██╗██║███████╗███████╗
// ╚══════╝╚═╝  ╚═╝╚═╝╚══════╝╚══════╝
// Apache License 2.0 (c) 2026 Cezar Augusto and the extension.dev collaborators

import { existsSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARMS = ["with", "without"];

const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

function sampleVariance(values) {
  if (values.length < 2) return 0;

  const center = mean(values);

  return values.reduce((sum, value) => sum + (value - center) ** 2, 0) / (values.length - 1);
}

function resultFiles(dir) {
  const nested = readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(dir, entry.name, "results.json"));

  return [join(dir, "results.json"), ...nested.sort()].filter((file) => existsSync(file));
}

export function controlCases(evalsDir = join(root, "evals")) {
  if (!existsSync(evalsDir)) return [];

  return readdirSync(evalsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(evalsDir, entry.name, "prompt.md")))
    .filter((entry) => {
      const front = readFileSync(join(evalsDir, entry.name, "prompt.md"), "utf8").match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
      const tags = front.match(/^tags:\s*\[(.*)\]\s*$/m)?.[1] ?? "";

      return tags.split(",").some((tag) => tag.trim() === "control");
    })
    .map((entry) => entry.name);
}

export function readResults(dir) {
  const files = resultFiles(dir);
  if (!files.length) throw new Error(`${dir} holds no results.json, at its root or one folder down`);

  const cases = new Map();
  const thresholds = new Set();
  let costUsd = 0;

  for (const file of files) {
    const results = JSON.parse(readFileSync(file, "utf8"));

    costUsd += results.costUsd ?? 0;
    thresholds.add(results.suite?.threshold ?? 0.8);

    for (const entry of results.cases) {
      if (cases.has(entry.name)) throw new Error(`${entry.name} is in ${cases.get(entry.name).file} and in ${file}; a headline counts each case once`);

      const scores = Object.fromEntries(ARMS.map((arm) => [arm, (entry.arms?.[arm] ?? []).map((run) => run.score)]));

      cases.set(entry.name, { name: entry.name, file, ...scores });
    }
  }

  if (thresholds.size > 1) throw new Error(`${dir} mixes runs with different thresholds: ${[...thresholds].join(", ")}`);

  return { cases: [...cases.values()], threshold: [...thresholds][0], costUsd };
}

export function headline(cases, threshold = 0.8) {
  const complete = cases.filter((entry) => entry.with.length && entry.without.length);
  if (!complete.length) return null;

  const withMeans = complete.map((entry) => mean(entry.with));
  const withoutMeans = complete.map((entry) => mean(entry.without));
  const differences = complete.map((_, index) => withMeans[index] - withoutMeans[index]);
  const variance = sampleVariance(differences);
  const standardError = Math.sqrt(variance / differences.length);
  const over = (values) => values.filter((value) => value >= threshold).length;
  const withRuns = complete.flatMap((entry) => entry.with);
  const withoutRuns = complete.flatMap((entry) => entry.without);

  return {
    cases: complete.length,
    with: mean(withMeans),
    without: mean(withoutMeans),
    difference: mean(differences),
    differences,
    variance,
    standardDeviation: Math.sqrt(variance),
    standardError,
    low: mean(differences) - 2 * standardError,
    high: mean(differences) + 2 * standardError,
    runsOver: { with: [over(withRuns), withRuns.length], without: [over(withoutRuns), withoutRuns.length] },
    casesOver: { with: [over(withMeans), complete.length], without: [over(withoutMeans), complete.length] },
  };
}

const fixed = (value, digits = 4) => value.toFixed(digits);
const signed = (value) => `${value >= 0 ? "+" : ""}${fixed(value)}`;
const runs = (values) => `[${values.map((value) => fixed(value)).join(", ")}]`;

function headlineLines(label, figures, threshold) {
  if (!figures) return [`HEADLINE ${label}: no case has runs in both arms`];

  return [
    `HEADLINE ${label} (n=${figures.cases} cases)`,
    `  with ${fixed(figures.with)}  without ${fixed(figures.without)}  mean difference ${signed(figures.difference)}`,
    `  per-case differences: [${figures.differences.map((value) => fixed(value)).join(", ")}]`,
    `  sample variance ${fixed(figures.variance, 6)}  sample sd ${fixed(figures.standardDeviation)}  standard error ${fixed(figures.standardError)}`,
    `  mean difference minus/plus 2 SE: ${signed(figures.low)} to ${signed(figures.high)}`,
    `  runs at or over ${threshold}: with ${figures.runsOver.with.join("/")}, without ${figures.runsOver.without.join("/")}`,
    `  cases with mean at or over ${threshold}: with ${figures.casesOver.with.join("/")}, without ${figures.casesOver.without.join("/")}`,
  ];
}

export function report(dir, { evalsDir } = {}) {
  const { cases, threshold, costUsd } = readResults(dir);
  const control = new Set(controlCases(evalsDir));
  const scored = cases.filter((entry) => !control.has(entry.name));
  const lines = [
    `Results: ${dir}`,
    `Cases: ${cases.length}, control: ${cases.filter((entry) => control.has(entry.name)).map((entry) => entry.name).join(", ") || "none"}; cost $${fixed(costUsd)}`,
    "",
    "| case | with | without | difference | with runs | without runs |",
    "| --- | --- | --- | --- | --- | --- |",
  ];

  for (const entry of cases) {
    const name = `${entry.name}${control.has(entry.name) ? " (control)" : ""}`;

    lines.push(
      entry.with.length && entry.without.length
        ? `| ${name} | ${fixed(mean(entry.with))} | ${fixed(mean(entry.without))} | ${signed(mean(entry.with) - mean(entry.without))} | ${runs(entry.with)} | ${runs(entry.without)} |`
        : `| ${name} | incomplete, left out | | | ${runs(entry.with)} | ${runs(entry.without)} |`,
    );
  }

  lines.push("", ...headlineLines("non-control cases", headline(scored, threshold), threshold));
  lines.push("", ...headlineLines("all cases, control included", headline(cases, threshold), threshold));

  return lines.join("\n");
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2];

  if (!dir) {
    console.error("usage: node scripts/eval-headline.mjs <results directory>");
    process.exit(1);
  }

  try {
    console.log(report(dir));
  } catch (error) {
    console.error(`eval-headline: ${error.message}`);
    process.exit(1);
  }
}
