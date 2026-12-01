import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const skillDir = join(root, "skills", "browser-extension");
const evalsDir = join(root, "evals");
const referenceName = "references/migrating-from-frameworks.md";
const referencePath = join(skillDir, referenceName);
const skillMd = readFileSync(join(skillDir, "SKILL.md"), "utf8");
const reference = existsSync(referencePath)
  ? readFileSync(referencePath, "utf8")
  : "";

const migrationCases = readdirSync(evalsDir).filter(
  (name) => name.startsWith("migrate-") && existsSync(join(evalsDir, name, "prompt.md")),
);

const DETECTION_SIGNALS = [
  "wxt.config",
  "entrypoints/",
  "@plasmohq/",
  "`plasmo`",
];

const CONSTRUCTS = [
  "defineBackground",
  "defineContentScript",
  "ctx",
  "WXT_",
  "@wxt-dev/module-react",
  "PlasmoCSConfig",
  "PLASMO_PUBLIC_",
  "@plasmohq/messaging",
  "@plasmohq/storage",
  "getStyle",
];

const FRAMEWORK_WORD = /\b(?:wxt|plasmo|crxjs)\b/i;

const npmFacing = [
  join(root, "README.md"),
  join(root, "CHANGELOG.md"),
  join(root, "package.json"),
  join(root, ".claude-plugin", "marketplace.json"),
  join(root, "scripts", "plugin.source.json"),
  join(root, "plugin", "plugin.json"),
  join(root, "plugin", ".claude-plugin", "plugin.json"),
  join(root, "plugin", "README.md"),
];

function fixtureDir(caseName) {
  const script = readFileSync(join(evalsDir, caseName, "fixture.sh"), "utf8");
  const copied = script.match(/\/\.\.\/fixtures\/([\w-]+)\//);

  return copied ? join(evalsDir, "fixtures", copied[1]) : null;
}

function fixtureFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? fixtureFiles(join(dir, entry.name)) : [join(dir, entry.name)],
  );
}

function fixtureText(caseName) {
  return fixtureFiles(fixtureDir(caseName))
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
}

test("every framework migration case copies a fixture folder that ships", () => {
  assert.ok(
    migrationCases.length >= 2,
    `expected a migrate-* case per source framework, found ${migrationCases.length}`,
  );
  for (const caseName of migrationCases) {
    assert.ok(
      existsSync(join(evalsDir, caseName, "fixture.sh")),
      `${caseName} has no fixture.sh to stage its project`,
    );
    const dir = fixtureDir(caseName);
    assert.ok(dir, `${caseName}/fixture.sh copies no folder under evals/fixtures`);
    assert.ok(
      existsSync(dir) && fixtureFiles(dir).length > 0,
      `${caseName}/fixture.sh copies ${dir}, which does not exist or is empty`,
    );
  }
});

test("SKILL.md routes a framework project to the migration reference by its files", () => {
  const row = skillMd
    .split("\n")
    .find((line) => line.startsWith("|") && line.includes(`(${referenceName})`));
  assert.ok(row, `no reference table row links ${referenceName}`);
  for (const signal of DETECTION_SIGNALS) {
    assert.ok(row.includes(signal), `the routing row never names the signal ${signal}`);
  }
  const workflow = skillMd.split("## Workflow")[1].split("\n2. ")[0];
  assert.ok(
    workflow.includes(referenceName),
    "workflow step 1 does not send a framework project to the migration reference",
  );
});

test("every construct the fixtures use has a replacement in the reference", () => {
  assert.ok(reference.length > 0, `${referenceName} does not exist`);
  const fixtures = migrationCases.map(fixtureText).join("\n");
  for (const construct of CONSTRUCTS) {
    assert.ok(
      fixtures.includes(construct),
      `${construct} is in the construct list but no migration fixture uses it`,
    );
    assert.ok(
      reference.includes(`\`${construct}`),
      `the fixtures use ${construct} and ${referenceName} never says what replaces it`,
    );
  }
});

test("framework names stay out of every npm-facing file and the skill description", () => {
  for (const file of npmFacing) {
    assert.ok(
      !FRAMEWORK_WORD.test(readFileSync(file, "utf8")),
      `${file} names another extension framework; only agent-facing skill text may`,
    );
  }
  const frontmatter = skillMd.match(/^---\n([\s\S]*?)\n---\n/)[1];
  assert.ok(
    !FRAMEWORK_WORD.test(frontmatter),
    "the SKILL.md frontmatter names another extension framework",
  );
});

test("the migration reference moves a project over without comparing tools", () => {
  assert.ok(reference.length > 0, `${referenceName} does not exist`);
  assert.ok(
    !/\bvs\.?\b|\bversus\b|\bcompar/i.test(reference),
    `${referenceName} compares tools; it only says how to move a project over`,
  );
});
