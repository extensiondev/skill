import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { generatedPaths, readSource, releasePaths, stalePaths } from "../scripts/build-plugin.mjs";
import { controlCases, headline, readResults, report } from "../scripts/eval-headline.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const skillDir = join(root, "skills", "browser-extension");
const skillMd = readFileSync(join(skillDir, "SKILL.md"), "utf8");

test("SKILL.md has valid frontmatter with name and description", () => {
  const match = skillMd.match(/^---\n([\s\S]*?)\n---\n/);
  assert.ok(match, "frontmatter block missing");

  const frontmatter = match[1];
  assert.match(frontmatter, /^name: browser-extension$/m);

  const description = frontmatter.match(/^description: (.+)$/m);
  assert.ok(description, "description missing");
  assert.ok(
    description[1].length > 100,
    "description should be substantive enough to drive triggering",
  );
});

test("every reference linked from SKILL.md exists", () => {
  const links = [...skillMd.matchAll(/\((references\/[\w-]+\.md)\)/g)].map(
    (m) => m[1],
  );
  assert.ok(links.length >= 6, "expected at least 6 reference links");

  for (const link of links) {
    assert.ok(existsSync(join(skillDir, link)), `missing file: ${link}`);
  }
});

test("every reference file is linked from SKILL.md", () => {
  const files = readdirSync(join(skillDir, "references")).filter((f) =>
    f.endsWith(".md"),
  );

  for (const file of files) {
    assert.ok(
      skillMd.includes(`references/${file}`),
      `orphaned reference: ${file}`,
    );
  }
});

test("SKILL.md stays within the progressive-disclosure budget", () => {
  const lines = skillMd.split("\n").length;
  assert.ok(lines < 500, `SKILL.md is ${lines} lines; keep it under 500`);
});

test("SKILL.md fits the 24000 bytes Antigravity loads", () => {
  const bytes = Buffer.byteLength(skillMd, "utf8");
  assert.ok(
    bytes <= 24000,
    `SKILL.md is ${bytes} bytes; Antigravity loads only the first 24000, so move detail into references`,
  );
});

test("version is in sync across package.json, SKILL.md, and plugin manifests", () => {
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const frontmatter = skillMd.match(/^---\n([\s\S]*?)\n---\n/)[1];
  const skillVersion = frontmatter.match(/^ {2}version: "([\d.]+)"$/m);
  assert.ok(skillVersion, "metadata.version missing from SKILL.md frontmatter, or not a quoted string");
  assert.equal(
    skillVersion[1],
    pkg.version,
    "SKILL.md metadata.version out of sync with package.json",
  );
  for (const manifest of [
    join("plugin", ".claude-plugin", "plugin.json"),
    join("plugin", "plugin.json"),
    join("plugin", ".cursor-plugin", "plugin.json"),
    join("plugin", ".antigravity-plugin", "plugin.json"),
    join("plugin-codex", "plugin.json"),
  ]) {
    const plugin = JSON.parse(readFileSync(join(root, manifest), "utf8"));
    assert.equal(
      plugin.version,
      pkg.version,
      `${manifest} version out of sync with package.json`,
    );
  }
  const marketplace = JSON.parse(
    readFileSync(join(root, ".claude-plugin", "marketplace.json"), "utf8"),
  );
  for (const entry of marketplace.plugins) {
    assert.equal(
      entry.version,
      pkg.version,
      `marketplace.json plugin ${entry.name} version out of sync with package.json`,
    );
  }
});

/* @invariant
 * plugin/, plugin-codex/, the marketplace manifests and gemini-extension.json
 * are generated from scripts/plugin.source.json and skills/ (ledger 523).
 * Copies of the skill and manifests edited by hand drift apart within a
 * release; the generator's own check is the one place that says whether they
 * match. */
test("the plugin folder and the marketplace manifests match their source", () => {
  assert.deepEqual(
    stalePaths(),
    [],
    "plugin/ is out of date; run npm run plugin:build",
  );
});

/* @invariant
 * The release run regenerates every manifest with the new version and then
 * commits what it staged. v1.4.2 staged plugin/ but not plugin-codex/, so the
 * Codex manifests shipped at 1.4.1 (ledger 1111). The staged paths come from
 * the generator, so a new output folder is committed with the rest. */
test("the release run stages every file the plugin build writes", () => {
  const workflow = readFileSync(join(root, ".github", "workflows", "release.yml"), "utf8");
  const adds = [...workflow.matchAll(/^\s*git add (.+)$/gm)].map((match) =>
    match[1].replace("$(node scripts/build-plugin.mjs --paths)", releasePaths().join(" ")).split(/\s+/),
  );
  assert.ok(adds.length > 0, "release.yml stages nothing");
  for (const staged of adds) {
    const missing = generatedPaths(readSource()).filter(
      (path) => !staged.some((entry) => path === entry || path.startsWith(`${entry}/`)),
    );
    assert.deepEqual(missing, [], `a git add line in release.yml leaves generated files unstaged`);
  }
});

/* @invariant
 * Kiro activates a power when a person's message contains one of its
 * keywords, and its examples are words people type ("database", "auth").
 * Nobody types "manifest-v3", so every manifest carries plain words and
 * phrases (ledger 1147); "add-on" is the one hyphen people write. */
test("every manifest's keywords are words people type, not hyphenated slugs", () => {
  const manifests = [...manifestKeywords()];
  assert.ok(manifests.length >= 5, "the plugin build writes the five manifests that carry keywords");
  for (const [path, keywords] of manifests) {
    const slugs = keywords.filter((keyword) => keyword.replace(/add-on/g, "addon").includes("-"));
    assert.deepEqual(slugs, [], `${path} carries hyphenated slugs`);
  }
  const source = readSource();
  for (const phrase of ["browser extension", "chrome extension", "manifest v3", "content script"]) {
    assert.ok(source.keywords.includes(phrase), `keywords name "${phrase}"`);
  }
});

function* manifestKeywords() {
  for (const path of generatedPaths(readSource())) {
    if (!path.endsWith(".json")) continue;
    const parsed = JSON.parse(readFileSync(join(root, path), "utf8"));
    if (Array.isArray(parsed.keywords)) yield [path, parsed.keywords];
  }
}

test("the Claude manifest declares every host the plugin reaches, and the README names the same hosts", () => {
  const manifest = JSON.parse(readFileSync(join(root, "plugin", ".claude-plugin", "plugin.json"), "utf8"));
  const readme = readFileSync(join(root, "plugin", "README.md"), "utf8");
  const section = readme.slice(readme.indexOf("## What it runs, sends and fetches"), readme.indexOf("## Privacy policy"));
  const named = [...new Set([...section.matchAll(/`([a-z0-9-]+(?:\.[a-z0-9-]+)+)`/g)].map((match) => match[1]))].filter((token) => !token.startsWith("@"));

  assert.ok(Array.isArray(manifest.network?.hosts), "plugin.json lists network.hosts");
  assert.deepEqual([...manifest.network.hosts].sort(), named.sort());
});

test("the Antigravity manifest meets the Marketplace listing values", () => {
  const manifest = JSON.parse(
    readFileSync(join(root, "plugin", ".antigravity-plugin", "plugin.json"), "utf8"),
  );
  const { length } = manifest.description;
  assert.ok(length >= 120 && length <= 160, `description is ${length} characters; Antigravity recommends 120 to 160`);
  assert.doesNotMatch(manifest.displayName, /\b(MCP|Plugin)$|^(Antigravity|Gemini|Claude|Cursor)\b/);
  assert.ok(manifest.suggestedPrompts.length >= 1 && manifest.suggestedPrompts.length <= 3);
  for (const key of ["name", "displayName", "version", "author", "logo"]) {
    assert.ok(manifest[key], `${key} missing; the Marketplace requires it`);
  }
  const logo = readFileSync(join(root, "plugin", manifest.logo));
  const [width, height] = [logo.readUInt32BE(16), logo.readUInt32BE(20)];
  assert.ok(width === height && width >= 128, `logo is ${width}x${height}; Antigravity wants 1:1 and at least 128 px`);
});

/* @invariant
 * The server gives a Safari build 20 minutes. Gemini CLI cuts a tool call at
 * 10 minutes by default and counts in milliseconds; Antigravity cuts it at 3
 * and counts in seconds. Both manifests state a limit past the build's. */
test("Gemini CLI and Antigravity wait longer than the 20 minute build", () => {
  const read = (...path) => JSON.parse(readFileSync(join(root, ...path), "utf8"));
  const [gemini] = Object.values(read("gemini-extension.json").mcpServers);
  const [antigravity] = Object.values(read("plugin", "mcp_config.json").mcpServers);

  assert.ok(gemini.timeout > 20 * 60 * 1000, `Gemini CLI waits ${gemini.timeout} ms`);
  assert.ok(antigravity.timeoutSeconds > 20 * 60, `Antigravity waits ${antigravity.timeoutSeconds} s`);
  assert.equal(gemini.timeout, antigravity.timeoutSeconds * 1000);
});

/* @invariant
 * The schemas are the ones agent-plugins.org publishes for Agent Plugins
 * 1.0.0, vendored with their source and the day they were read, because a
 * test in this lane never reaches a host. Both are closed: a key the
 * specification does not define fails here. The validator reads only the
 * keywords these two schemas use and refuses any other, so a refreshed
 * schema cannot pass by being misread. OpenAI's plugin docs put a server's
 * sign-in under `extensions["com.openai"]` inside the server entry, which
 * the specification does not allow, so that one key is set aside for the
 * Codex bundle and nothing else is. */
const ANNOTATIONS = new Set(["$schema", "$id", "$defs", "title", "description"]);

function schemaErrors(schema, value, rootSchema = schema, at = "$") {
  const errors = [];
  const isObject = (candidate) => candidate !== null && typeof candidate === "object" && !Array.isArray(candidate);
  const check = {
    $ref: (ref) => schemaErrors(ref.split("/").slice(1).reduce((node, key) => node[key], rootSchema), value, rootSchema, at),
    type: (type) => {
      const actual = Array.isArray(value) ? "array" : value === null ? "null" : typeof value;
      return actual === type ? [] : [`${at} is ${actual}, not ${type}`];
    },
    const: (expected) => (value === expected ? [] : [`${at} is not ${JSON.stringify(expected)}`]),
    enum: (allowed) => (allowed.includes(value) ? [] : [`${at} is not one of ${allowed.join(", ")}`]),
    minLength: (min) => (typeof value !== "string" || value.length >= min ? [] : [`${at} is shorter than ${min}`]),
    maxLength: (max) => (typeof value !== "string" || value.length <= max ? [] : [`${at} is longer than ${max}`]),
    pattern: (pattern) => (typeof value !== "string" || new RegExp(pattern, "u").test(value) ? [] : [`${at} does not match ${pattern}`]),
    required: (keys) => (isObject(value) ? keys.filter((key) => !(key in value)).map((key) => `${at}.${key} is missing`) : []),
    properties: (properties) =>
      isObject(value)
        ? Object.entries(properties).flatMap(([key, child]) => (key in value ? schemaErrors(child, value[key], rootSchema, `${at}.${key}`) : []))
        : [],
    additionalProperties: (rule) => {
      if (!isObject(value)) return [];
      const extra = Object.keys(value).filter((key) => !(key in (schema.properties ?? {})));
      if (rule === false) return extra.map((key) => `${at}.${key} is not a key the schema defines`);
      return extra.flatMap((key) => schemaErrors(rule, value[key], rootSchema, `${at}.${key}`));
    },
    propertyNames: (rule) => (isObject(value) ? Object.keys(value).flatMap((key) => schemaErrors(rule, key, rootSchema, `${at} key ${key}`)) : []),
    items: (rule) => (Array.isArray(value) ? value.flatMap((item, index) => schemaErrors(rule, item, rootSchema, `${at}[${index}]`)) : []),
    not: (rule) => (schemaErrors(rule, value, rootSchema, at).length ? [] : [`${at} is not allowed`]),
    oneOf: (rules) => {
      const matching = rules.filter((rule) => schemaErrors(rule, value, rootSchema, at).length === 0);
      return matching.length === 1 ? [] : [`${at} matches ${matching.length} of the ${rules.length} allowed shapes`];
    },
  };

  for (const [keyword, argument] of Object.entries(schema)) {
    if (ANNOTATIONS.has(keyword)) continue;
    assert.ok(check[keyword], `the vendored schema uses "${keyword}", which this validator does not read`);
    errors.push(...check[keyword](argument));
  }

  return errors;
}

test("the portable manifests carry only what the Agent Plugins 1.0 schemas define", () => {
  const schemas = JSON.parse(readFileSync(join(root, "test", "fixtures", "agent-plugins-1.0.0.json"), "utf8"));
  const read = (...path) => JSON.parse(readFileSync(join(root, ...path), "utf8"));
  const withoutOpenAiSignIn = (config) => ({
    ...config,
    mcpServers: Object.fromEntries(
      Object.entries(config.mcpServers).map(([name, { extensions, ...server }]) => {
        assert.deepEqual(Object.keys(extensions ?? {}), ["com.openai"], `${name} carries the OpenAI sign-in and no other extension`);
        return [name, server];
      }),
    ),
  });

  assert.match(schemas.source, /^https:\/\/agent-plugins\.org\//);
  assert.match(schemas.fetched, /^\d{4}-\d{2}-\d{2}$/);

  for (const [schema, manifest] of [
    ["plugin.schema.json", read("plugin", "plugin.json")],
    ["plugin.schema.json", read("plugin-codex", "plugin.json")],
    ["mcp.schema.json", read("plugin", "mcp.json")],
    ["mcp.schema.json", withoutOpenAiSignIn(read("plugin-codex", "mcp.json"))],
  ]) {
    assert.deepEqual(schemaErrors(schemas[schema], manifest), [], `${manifest.name ?? "mcp.json"} against ${schema}`);
  }

  assert.deepEqual(
    schemaErrors(schemas["plugin.schema.json"], { ...read("plugin", "plugin.json"), displayName: "extension.dev" }),
    ["$.displayName is not a key the schema defines"],
  );
});

/* @invariant
 * npm packs what `files` names and says nothing about a name that matches no
 * file. The package listed NOTICE and TRADEMARK.md, which never existed, and
 * shipped a marketplace manifest whose plugin folder stayed behind. */
test("the npm package ships only paths that exist and no marketplace without its plugin", () => {
  const { files } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const shipped = (path) => files.some((entry) => path === entry || path.startsWith(`${entry}/`));

  for (const entry of files) {
    assert.ok(existsSync(join(root, entry)), `package.json files names ${entry}, which does not exist`);
  }

  for (const path of generatedPaths(readSource()).filter((generated) => generated.endsWith("marketplace.json") && shipped(generated))) {
    for (const plugin of JSON.parse(readFileSync(join(root, path), "utf8")).plugins) {
      const folder = relative(root, join(root, plugin.source?.path ?? plugin.source)).split(sep).join("/");
      assert.ok(shipped(folder), `${path} ships in the npm package and its plugin folder ${folder} does not`);
    }
  }
});

test("the plugin pins the server launcher to an exact version", () => {
  const mcp = JSON.parse(readFileSync(join(root, "plugin", ".mcp.json"), "utf8"));
  const servers = Object.values(mcp.mcpServers);
  assert.equal(servers.length, 1, "the plugin declares one server");
  const launcher = servers[0].args.find((arg) => arg.startsWith("@extension.dev/mcp"));
  assert.match(
    launcher ?? "",
    /^@extension\.dev\/mcp@\d+\.\d+\.\d+$/,
    "the npx launcher must name @extension.dev/mcp at an exact version",
  );
});

/* @invariant
 * Cezar ruled on 2026-11-30 that the server serves the skill and the plugin,
 * which carries the skill as a file, starts the server with skill serving
 * off, so nobody gets the skill twice. */
test("every plugin launcher starts the server with skill serving off", () => {
  const launchers = {
    "plugin/.mcp.json": (j) => j.mcpServers,
    "plugin/mcp.json": (j) => j.mcpServers,
    "plugin/mcp_config.json": (j) => j.mcpServers,
    "plugin/.claude-plugin/plugin.json": (j) => j.mcpServers,
    "plugin/.cursor-plugin/plugin.json": (j) => j.mcpServers,
    "gemini-extension.json": (j) => j.mcpServers,
  };
  for (const [path, pick] of Object.entries(launchers)) {
    const servers = Object.values(pick(JSON.parse(readFileSync(join(root, path), "utf8"))));
    assert.ok(servers.length > 0, `${path} declares no server`);
    for (const server of servers) {
      assert.equal(server.env?.EXTENSION_DEV_NO_SKILL, "1", `${path} starts the server without EXTENSION_DEV_NO_SKILL=1`);
    }
  }
});

/* @invariant
 * Cezar ruled on 2026-11-24 (ledger 1127) that the OpenAI and Codex plugin
 * connects to the hosted server over OAuth and every other client keeps the
 * local npx launcher. Codex reads the root mcp.json of the plugin it loads,
 * and plugin/mcp.json is the same file GitHub Copilot reads, so the Codex
 * bundle is its own folder and the shared file stays the stdio launcher. */
test("the Codex bundle names only the hosted server and the shared mcp.json stays the stdio launcher", () => {
  const read = (...path) => JSON.parse(readFileSync(join(root, ...path), "utf8"));
  const source = read("scripts", "plugin.source.json");

  const codexServers = Object.values(read("plugin-codex", "mcp.json").mcpServers);
  assert.equal(codexServers.length, 1, "the Codex bundle declares one server");
  for (const server of codexServers) {
    assert.equal(server.type, "streamable-http");
    assert.equal(server.url, "https://mcp.extension.dev/mcp");
    assert.equal(server.command, undefined, "the Codex bundle must not launch a local server");
    assert.equal(server.args, undefined, "the Codex bundle must not launch a local server");
    assert.equal(server.extensions?.["com.openai"]?.auth?.type, "oauth");
    assert.equal(server.extensions["com.openai"].auth.client?.clientId, undefined);
  }
  assert.ok(!existsSync(join(root, "plugin-codex", ".mcp.json")), "the Codex bundle carries no second server file");

  assert.deepEqual(read("plugin", "mcp.json"), {
    $schema: "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json",
    mcpServers: {
      [source.server.name]: {
        type: "stdio",
        command: "npx",
        args: ["-y", `${source.server.package}@${source.server.version}`],
        env: { EXTENSION_DEV_NO_SKILL: "1" },
      },
    },
  });

  const sidecar = readFileSync(join(skillDir, "agents", "openai.yaml"), "utf8");
  assert.deepEqual(
    [...sidecar.matchAll(/^\s+url: "(.+)"$/gm)].map((match) => match[1]),
    [source.codex.server.url],
    "the skill's OpenAI sidecar depends on the hosted server and nothing else",
  );

  const codexMarketplace = read(".agents", "plugins", "marketplace.json");
  assert.deepEqual(
    codexMarketplace.plugins.map((entry) => entry.source.path),
    ["./plugin-codex"],
    "the Codex marketplace installs the hosted bundle",
  );
});

test("no em dashes in any skill content", () => {
  const files = [
    join(skillDir, "SKILL.md"),
    ...readdirSync(join(skillDir, "references")).map((f) =>
      join(skillDir, "references", f),
    ),
    join(root, "README.md"),
  ];

  for (const file of files) {
    assert.ok(
      !readFileSync(file, "utf8").includes("—"),
      `em dash found in ${file}`,
    );
  }
});

test("the share rule names the build link and the channel link and where visibility is set", () => {
  const publishing = readFileSync(join(skillDir, "references", "publishing.md"), "utf8");
  const flat = (text) => text.replace(/\s+/g, " ");

  for (const [name, text] of [["SKILL.md", flat(skillMd)], ["publishing.md", flat(publishing)]]) {
    assert.ok(text.includes("build link"), `${name} does not say build link`);
    assert.ok(text.includes("channel link"), `${name} does not say channel link`);
    assert.ok(text.includes("value.link.expiresAt"), `${name} does not name the expiry field`);
    assert.ok(
      text.includes("extension.dev project settings (not the GitHub repository)"),
      `${name} does not say where visibility is set`,
    );
    assert.ok(text.includes("On a public project, or a public channel, send the channel link"), `${name} gives unconditional channel advice`);
    assert.ok(!/public (build )?page/i.test(text), `${name} calls a link a public page`);
  }
});

function evalCaseDirs(dir) {
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== "results")
    .flatMap((entry) => {
      const full = join(dir, entry.name);
      const isCase = existsSync(join(full, "prompt.md")) || existsSync(join(full, "case.yaml"));

      return isCase ? [full] : evalCaseDirs(full);
    });
}

/* @invariant
 * `claude plugin eval` refuses a case with no grader and has nothing to send
 * for a case with no prompt, and it answers a mocked tool only from a folder
 * named after the server's key in the plugin's .mcp.json. A mock under any
 * other folder name is ignored without a word, and the case then runs with
 * the tool missing. */
test("every eval case has a prompt and a grader, and mocks the plugin's own server", () => {
  const evalsDir = join(root, "evals");
  const cases = evalCaseDirs(evalsDir);
  const server = readSource().server.name;

  assert.ok(cases.length > 0, "evals/ holds no case");

  for (const dir of cases) {
    const promptPath = join(dir, "prompt.md");
    assert.ok(existsSync(promptPath), `${dir} has no prompt.md`);

    const body = readFileSync(promptPath, "utf8").replace(/^---\n[\s\S]*?\n---\n/, "");
    assert.ok(body.trim().length > 0, `${promptPath} has no prompt below its frontmatter`);

    const gradersDir = join(dir, "graders");
    const graders = existsSync(gradersDir)
      ? readdirSync(gradersDir).filter((name) => name.endsWith(".md"))
      : [];
    assert.ok(graders.length > 0, `${dir} has no grader under graders/`);
    for (const grader of graders) {
      assert.match(
        readFileSync(join(gradersDir, grader), "utf8"),
        /^---\n[\s\S]*?^type: \w+$[\s\S]*?\n---\n/m,
        `${join(gradersDir, grader)} names no grader type in its frontmatter`,
      );
    }
  }

  for (const mocksDir of [evalsDir, ...cases].map((dir) => join(dir, "mocks"))) {
    if (!existsSync(mocksDir)) continue;
    const servers = readdirSync(mocksDir).filter((name) => !name.startsWith("."));
    assert.deepEqual(
      servers,
      [server],
      `${mocksDir} mocks a server the plugin's .mcp.json does not declare`,
    );
  }
});

function graderFields(file) {
  const front = readFileSync(file, "utf8").match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";

  return Object.fromEntries(
    front
      .split("\n")
      .map((line) => line.match(/^(\w+):\s*(.*)$/))
      .filter(Boolean)
      .map((match) => [match[1], match[2].replace(/^'(.*)'$/, "$1")]),
  );
}

/* @invariant
 * A tool_used grader counts calls of one tool by name. A file changes
 * through Write or through Edit, so a "never wrote X" grader on Write alone
 * passes whatever an Edit leaves behind; and the arm without the plugin has
 * no plugin tool to call, so a grader that asks for such a call fails there
 * every time and reads as the plugin's gain. */
test("a tool_used grader can fail for the reason it names", () => {
  for (const dir of evalCaseDirs(join(root, "evals"))) {
    const gradersDir = join(dir, "graders");
    const graders = Object.fromEntries(
      readdirSync(gradersDir)
        .filter((name) => name.endsWith(".md"))
        .map((name) => [name.slice(0, -3), graderFields(join(gradersDir, name))])
        .filter(([, fields]) => fields.type === "tool_used"),
    );

    for (const [name, fields] of Object.entries(graders)) {
      const where = join(gradersDir, `${name}.md`);
      const forbids = fields.max === "0";

      if (fields.tool.startsWith("mcp__") && !forbids) {
        assert.equal(fields.arm, "with-only", `${where} asks for a plugin tool call and is scored in the arm that has no such tool`);
      }

      if (!forbids) continue;

      assert.equal(fields.min, "0", `${where} forbids a call and leaves min at its default of 1`);
      assert.equal(fields.arm, "both", `${where} forbids a call and does not say arm: both`);

      if (fields.tool !== "Write") continue;

      const twin = graders[`${name}-in-edits`];

      assert.ok(twin, `${where} forbids text in a Write and no ${name}-in-edits grader reads what an Edit writes`);
      assert.equal(twin.tool, "Edit", `${name}-in-edits does not grade the Edit tool`);
      assert.equal(twin.max, "0", `${name}-in-edits does not forbid the text`);
      assert.ok(twin.input_match.startsWith('"new_string"'), `${name}-in-edits does not read the text an Edit writes`);
    }
  }
});

/* @invariant
 * A headline figure for what the skill adds is the mean over the cases not
 * tagged `control`, each case counted once by the mean of its runs, with the
 * sample variance and standard error of the per-case differences. The eval
 * CLI's own aggregate counts the control case, so the number quoted anywhere
 * comes from this script and a results directory. */
test("the eval headline leaves control cases out and counts each case once", () => {
  const directory = mkdtempSync(join(tmpdir(), "skill-headline-"));
  const run = (score) => ({ score });
  const write = (folder, cases) => {
    mkdirSync(join(directory, "results", folder), { recursive: true });
    writeFileSync(
      join(directory, "results", folder, "results.json"),
      JSON.stringify({ costUsd: 1, suite: { threshold: 0.8 }, cases }),
    );
  };
  const tag = (name, tags) => {
    mkdirSync(join(directory, "evals", name), { recursive: true });
    writeFileSync(join(directory, "evals", name, "prompt.md"), `---\ntags: [${tags}]\n---\n\nAsk.\n`);
  };

  try {
    write("first", [
      { name: "alpha", arms: { with: [run(1), run(1)], without: [run(0.5), run(0.5)] } },
      { name: "beta", arms: { with: [run(0.6), run(0.8)], without: [run(0.4), run(0.4)] } },
    ]);
    write("second", [{ name: "steady", arms: { with: [run(1)], without: [run(1)] } }]);
    tag("alpha", "build");
    tag("beta", "publish, mcp");
    tag("steady", "debug, control");

    const evalsDir = join(directory, "evals");
    const results = join(directory, "results");
    const { cases, threshold } = readResults(results);
    const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);

    assert.deepEqual(controlCases(evalsDir), ["steady"]);

    const scored = headline(cases.filter((entry) => entry.name !== "steady"), threshold);

    assert.equal(scored.cases, 2);
    near(scored.with, 0.85);
    near(scored.without, 0.45);
    near(scored.difference, 0.4);
    near(scored.variance, 0.02);
    near(scored.standardError, 0.1);
    assert.deepEqual(scored.runsOver, { with: [3, 4], without: [0, 4] });
    assert.deepEqual(scored.casesOver, { with: [1, 2], without: [0, 2] });

    const text = report(results, { evalsDir });

    assert.match(text, /\| steady \(control\) \| 1\.0000 \| 1\.0000 \|/);
    assert.match(text, /HEADLINE non-control cases \(n=2 cases\)\n {2}with 0\.8500 {2}without 0\.4500 {2}mean difference \+0\.4000/);
    assert.match(text, /HEADLINE all cases, control included \(n=3 cases\)\n {2}with 0\.9000 {2}without 0\.6333/);

    write("third", [{ name: "alpha", arms: { with: [run(0)], without: [run(0)] } }]);
    assert.throws(() => readResults(results), /alpha is in .* a headline counts each case once/);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }

  assert.deepEqual(controlCases(), ["service-worker-state"]);
});

const PRELOAD = "test/setup/network-guard.preload.mjs";
const LIVE_LANES = ["node --test test/templates-sync.test.mjs test/mcp-sync.test.mjs"];

test("this file runs under the network guard", () => {
  assert.equal(
    globalThis[Symbol.for("extension.dev/skill/network-guard")],
    true,
    `run the suite with npm test, or pass --import ./${PRELOAD}`,
  );
});

test("the guard fails a test whose refused call the caller swallowed", () => {
  const directory = mkdtempSync(join(tmpdir(), "skill-guard-"));

  const run = (name, body, guarded = true) => {
    const file = join(directory, name);

    writeFileSync(file, `import test from "node:test";\n${body}\n`);

    const result = spawnSync(
      process.execPath,
      ["--test", ...(guarded ? ["--import", join(root, PRELOAD)] : []), file],
      {
        encoding: "utf8",
        env: Object.fromEntries(
          Object.entries(process.env).filter(([key]) => key !== "NODE_TEST_CONTEXT"),
        ),
      },
    );

    return { status: result.status, output: `${result.stdout}${result.stderr}` };
  };

  const leak = (host) =>
    `test("leaks", async () => { await fetch("https://${host}/soft").catch(() => "fail-soft"); });`;

  try {
    const swallowed = run("swallowed.test.mjs", leak("unstubbed.invalid"));

    assert.equal(swallowed.status, 1, swallowed.output);
    assert.match(swallowed.output, /UNSTUBBED NETWORK CALL: fetch https:\/\/unstubbed\.invalid\/soft/);

    const socket = run(
      "socket.test.mjs",
      [
        'import net from "node:net";',
        'test("dials", () => { try { net.connect(443, "unstubbed.invalid"); } catch { return; } });',
      ].join("\n"),
    );

    assert.equal(socket.status, 1, socket.output);
    assert.match(socket.output, /UNSTUBBED NETWORK CALL: socket unstubbed\.invalid:443/);

    const quiet = run("quiet.test.mjs", 'test("clean", () => {});');

    assert.equal(quiet.status, 0, quiet.output);

    const unguarded = run("unguarded.test.mjs", leak("unstubbed.invalid"), false);

    assert.equal(unguarded.status, 0, unguarded.output);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("every node --test lane names the guard, except the live registry steps", () => {
  const lanes = [JSON.parse(readFileSync(join(root, "package.json"), "utf8")).scripts.test];
  const workflows = join(root, ".github", "workflows");

  for (const workflow of readdirSync(workflows)) {
    for (const line of readFileSync(join(workflows, workflow), "utf8").split("\n")) {
      if (/\bnode --test\b/.test(line)) lanes.push(line.replace(/^\s*run:\s*/, "").trim());
    }
  }

  const guarded = lanes.filter((lane) => !LIVE_LANES.includes(lane));

  assert.equal(guarded.length, 3, lanes.join("\n"));
  assert.equal(lanes.length - guarded.length, 2, lanes.join("\n"));

  for (const lane of guarded) {
    assert.ok(lane.startsWith(`node --test --import ./${PRELOAD} `), lane);
  }
});
