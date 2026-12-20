import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { generatedPaths, readSource } from "../scripts/build-plugin.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const skillDir = join(root, "skills", "browser-extension");

const skillFiles = [
  join(skillDir, "SKILL.md"),
  ...readdirSync(join(skillDir, "references"))
    .filter((f) => f.endsWith(".md"))
    .map((f) => join(skillDir, "references", f)),
  join(root, "README.md"),
];

const skillMd = readFileSync(join(skillDir, "SKILL.md"), "utf8");
const readmeMd = readFileSync(join(root, "README.md"), "utf8");
const pluginReadmeMd = readFileSync(join(root, "plugin", "README.md"), "utf8");
const skillOwnText = skillFiles
  .filter((f) => f !== join(root, "README.md"))
  .map((f) => readFileSync(f, "utf8"))
  .join("\n");
const allSkillText = skillFiles
  .map((f) => `\n<<<${f}>>>\n${readFileSync(f, "utf8")}`)
  .join("\n");

/* @invariant
 * An explicit override is authoritative. Falling back from a path someone set
 * by hand to whatever happens to sit next door is how a workflow keeps
 * reporting green against a repo it stopped reading. */
const resolveRepo = (override, fallbacks) => {
  if (override) return override;
  return fallbacks.find((c) => existsSync(c));
};

const mcpRepo = resolveRepo(process.env.EXTENSION_DEV_MCP_REPO, [
  join(here, "..", "..", "mcp"),
  join(here, "..", "..", "..", "..", "mcp"),
]);

const mcpToolsJson = mcpRepo ? join(mcpRepo, "docs", "tools.json") : null;
const mcpCountTest = mcpRepo
  ? join(mcpRepo, "src", "__tests__", "tool-count.test.ts")
  : null;
const mcpAvailable = Boolean(
  mcpToolsJson && existsSync(mcpToolsJson) && mcpCountTest && existsSync(mcpCountTest),
);

/* @invariant
 * The Extension.js checkout is reached exactly the way conventions-sync
 * reaches it, so both sync tests share one CI checkout step. Diverging the
 * fallback list here silently splits the two tests onto different repos. */
const cliRepo = resolveRepo(process.env.EXTENSION_JS_REPO, [
  join(here, "..", "..", "extension.js"),
  join(here, "..", "..", "..", "..", "extension.js"),
]);
const cliCommandsDir = cliRepo
  ? join(cliRepo, "programs", "extension", "commands")
  : null;
const cliAvailable = Boolean(cliCommandsDir && existsSync(cliCommandsDir));

/* @invariant
 * The live registry, read from the MCP's docs/tools.json rather than typed
 * here. That file is not prose: the MCP's own
 * src/__tests__/docs-match-the-code.test.ts asserts it is the rendering of
 * the tool array at import time, and the README no longer carries a table
 * (ledger 521 to 528 rewrote it as prose that points at the generated
 * reference). So reading it is reading the registry through an instrument the
 * other side already keeps honest. */
function liveTools() {
  const { tools } = JSON.parse(readFileSync(mcpToolsJson, "utf8"));
  const names = (Array.isArray(tools) ? tools : [])
    .map((tool) => tool.name)
    .filter((name) => /^extension_\w+$/.test(name));
  assert.ok(
    names.length > 0,
    "no tool names found in the MCP docs/tools.json; the file shape changed and this test can no longer read the registry",
  );
  return [...new Set(names)].sort();
}

/* @invariant
 * The retired names, read from the MCP's own retirement list. The MCP test
 * asserts that list stays disjoint from the live registry, so a name here is
 * a name the server really did drop. */
function retiredTools() {
  const source = readFileSync(mcpCountTest, "utf8");
  const block = source.match(
    /const RETIRED_TOOL_NAMES\s*=\s*\[([\s\S]*?)\]/,
  );
  assert.ok(
    block,
    "RETIRED_TOOL_NAMES not found in the MCP tool-count test; the retirement list moved",
  );
  const names = [...block[1].matchAll(/"(extension_\w+)"/g)].map((m) => m[1]);
  assert.ok(names.length > 0, "the MCP retirement list parsed as empty");
  return names;
}

function cliCommands() {
  const names = readdirSync(cliCommandsDir)
    .filter((f) => f.endsWith(".ts"))
    .flatMap((f) => [
      ...readFileSync(join(cliCommandsDir, f), "utf8").matchAll(
        /\.command\('([a-z][a-z-]*)'\)/g,
      ),
    ])
    .map((m) => m[1]);
  assert.ok(
    names.length > 0,
    "no .command('x') registrations found in the Extension.js CLI; the registration shape changed",
  );
  return [...new Set(names)].sort();
}

/* @invariant
 * A skipped sync test reads as a pass, and a checkout step that silently
 * stopped landing its repo would turn this whole file into decoration. Off a
 * developer machine the sources are mandatory, so a missing one fails loudly
 * instead of skipping quietly. */
test("the sync sources are present in CI", { skip: !process.env.CI }, () => {
  assert.ok(
    mcpAvailable,
    "no MCP checkout: set EXTENSION_DEV_MCP_REPO or check out extensiondev/mcp",
  );
  assert.ok(
    cliAvailable,
    "no Extension.js checkout: set EXTENSION_JS_REPO or check out extension-js/extension.js",
  );
});

/* @invariant
 * Tools the skill deliberately does not name, each with the reason. This list
 * is the reason the omission this test was written for cannot happen twice: a
 * tool that lands in the MCP and is neither taught nor written down here
 * reddens the build. Emptying it is allowed; deleting the check is not. */
const NOT_TAUGHT = {
  extension_try:
    "in the MCP's platform group, listed with --features=local,platform: runs a published build in a fresh profile on this machine with no install; teach it in the next skill pass",
};

/* @invariant
 * `extension_`-shaped identifiers in the skill that are not tool names. Every
 * one needs a reason, so a genuine typo or a retired tool cannot hide here. */
const NON_TOOL_IDENTIFIERS = {
  extension_pages:
    "the manifest key under content_security_policy, named by the WebAssembly rule",
};

function toolNamesIn(text) {
  return new Set(
    [...text.matchAll(/\bextension_[a-z_]+\b/g)]
      .map((m) => m[0])
      .filter((name) => !NON_TOOL_IDENTIFIERS[name]),
  );
}

function namedInSkill() {
  return toolNamesIn(allSkillText);
}

/* @invariant
 * A tool count in prose goes stale with every MCP release and never helps a
 * reader decide anything (ledger 522 and 524): the skill stated "38 tools (37
 * in the published 10.20.0)" while npm served 10.22.0. The registry is read
 * by name below; no file states how many names it holds. */
test("SKILL.md and README.md state no tool count", () => {
  for (const [label, text] of [
    ["SKILL.md", skillMd],
    ["README.md", readmeMd],
  ]) {
    const stated = [...text.matchAll(/\b\d+\s+(?:\w+\s+)?tools\b/g)].map(
      (m) => m[0],
    );
    assert.deepEqual(
      stated,
      [],
      `${label} states a tool count (${stated.join(", ")}); counts drift, name the tools instead`,
    );
  }
});

test(
  "every extension_ tool the skill names is one the server still registers",
  { skip: !mcpAvailable },
  () => {
    const live = new Set(liveTools());
    for (const name of namedInSkill()) {
      assert.ok(
        live.has(name),
        `the skill names ${name}, which the MCP does not register. If it is not a tool name, add it to NON_TOOL_IDENTIFIERS with the reason.`,
      );
    }
    for (const name of toolNamesIn(pluginReadmeMd)) {
      assert.ok(live.has(name), `plugin/README.md names ${name}, which the MCP does not register`);
    }
  },
);

test(
  "the Node.js floor the skill states is the one the MCP server declares",
  { skip: !mcpAvailable },
  () => {
    const { engines } = JSON.parse(readFileSync(join(mcpRepo, "package.json"), "utf8"));
    const floor = /^>=(\d+\.\d+)$/.exec(engines?.node ?? "")?.[1];

    assert.ok(floor, `the MCP's engines.node is "${engines?.node}", not a plain >=major.minor floor`);
    for (const [place, text] of [["SKILL.md", skillMd], ["plugin/README.md", pluginReadmeMd]]) {
      const stated = [...text.matchAll(/Node\.js (\d+\.\d+) or later/g)].map((m) => m[1]);

      assert.ok(stated.length > 0, `${place} states no Node.js floor`);
      assert.deepEqual([...new Set(stated)], [floor], `${place} states another Node.js floor than the MCP's ${floor}`);
    }
  },
);

function mockedTools(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (!entry.isDirectory()) return [];
    if (entry.name !== "mocks") return entry.name === "results" ? [] : mockedTools(full);

    return readdirSync(full, { withFileTypes: true })
      .filter((server) => server.isDirectory() && !server.name.startsWith("."))
      .flatMap((server) =>
        readdirSync(join(full, server.name))
          .filter((file) => file.endsWith(".md") && !file.startsWith("_"))
          .map((file) => ({ name: file.slice(0, -3), file: join(full, server.name, file) })),
      );
  });
}

/* @invariant
 * An eval mock stands in for one tool of the MCP server, under the tool's
 * own name. After a rename the old mock file still loads: the case hands the
 * agent a tool the released server no longer has and grades a call nobody
 * can make. */
test(
  "every tool an eval mocks is one the server still registers",
  { skip: !mcpAvailable },
  () => {
    const live = new Set(liveTools());
    const mocked = mockedTools(join(root, "evals"));

    assert.ok(mocked.length > 0, "no eval case mocks an MCP tool; the walk found no mocks/ folder");
    for (const { name, file } of mocked) {
      assert.ok(live.has(name), `${file} mocks ${name}, which the MCP does not register`);
    }
  },
);

/* @invariant
 * A mocked tool with no entry in the server folder's _tools.json reaches the
 * model with a permissive schema and no description, so the run grades a
 * call to a tool the agent was never shown. Each entry is written from the
 * MCP's docs/tools.json (WRITE_EVAL_MOCK_TOOLS=1 rewrites the files), and
 * what is held here is the part a stale copy breaks a case on: one entry
 * per mocked tool, under the inputs and the required list the server
 * lists. The descriptions are copied at write time and are not held, so a
 * reworded sentence on the server does not redden this suite. */
function schemaOfDocsType(type) {
  const list = type.match(/^array of (.+)$/);
  if (list) return { type: "array", items: schemaOfDocsType(list[1]) };

  const parts = type.split(" | ");
  if (parts.every((part) => /^".*"$/.test(part))) return { type: "string", enum: parts.map((part) => part.slice(1, -1)) };

  return { type: parts.length === 1 ? parts[0] : parts };
}

function listedTool(tool) {
  return {
    name: tool.name,
    description: tool.description,
    inputSchema: {
      type: "object",
      properties: Object.fromEntries(
        tool.inputs.map((input) => [
          input.name,
          {
            ...schemaOfDocsType(input.type),
            description: input.description,
            ...(input.default === undefined ? {} : { default: input.default }),
          },
        ]),
      ),
      required: tool.inputs.filter((input) => input.required).map((input) => input.name),
    },
  };
}

test(
  "every mocked tool is listed to the model with the inputs the server lists",
  { skip: !mcpAvailable },
  () => {
    const docs = new Map(JSON.parse(readFileSync(mcpToolsJson, "utf8")).tools.map((tool) => [tool.name, tool]));
    const all = mockedTools(join(root, "evals"));

    for (const folder of new Set(all.map(({ file }) => dirname(file)))) {
      const mocked = all.filter(({ file }) => dirname(file) === folder);
      const listing = join(folder, "_tools.json");
      const wanted = { tools: mocked.map(({ name }) => listedTool(docs.get(name))) };

      if (process.env.WRITE_EVAL_MOCK_TOOLS) writeFileSync(listing, `${JSON.stringify(wanted, null, 2)}\n`);
      assert.ok(existsSync(listing), `${folder} mocks ${mocked.length} tools and has no _tools.json, so the model sees them without a schema or a description`);

      const shape = ({ tools }) =>
        tools.map((tool) => [tool.name, Object.keys(tool.inputSchema.properties).sort(), [...tool.inputSchema.required].sort(), Boolean(tool.description)]);

      assert.deepEqual(
        shape(JSON.parse(readFileSync(listing, "utf8"))),
        shape(wanted),
        `${listing} does not list each mocked tool under the inputs the MCP's docs/tools.json lists; rewrite it with WRITE_EVAL_MOCK_TOOLS=1`,
      );
    }
  },
);

const HOSTED_PREFLIGHT = JSON.parse(readFileSync(join(here, "fixtures", "hosted-preflight.json"), "utf8"));
const HOSTED_PATHS = new Set(HOSTED_PREFLIGHT.paths);

function pathsOf(value, at = "") {
  if (Array.isArray(value)) return value.flatMap((item) => pathsOf(item, `${at}[]`));
  if (!value || typeof value !== "object") return [];

  return Object.entries(value).flatMap(([key, inner]) => {
    const path = `${at}${at ? "." : ""}${key}`;
    return [path, ...pathsOf(inner, path)];
  });
}

function leafNames(root) {
  return [...new Set(HOSTED_PREFLIGHT.paths.filter((path) => path.startsWith(`${root}.`)).map((path) => path.split(".").pop().replace(/\[\]$/, "")))].sort();
}

function sectionOf(file, heading) {
  const text = readFileSync(join(skillDir, "references", file), "utf8");
  const start = text.indexOf(`\n${heading}\n`);
  assert.ok(start >= 0, `${file} has no "${heading}" section`);

  const level = heading.match(/^#+/)[0];
  const rest = text.slice(start + heading.length + 2);
  const end = rest.search(new RegExp(`\\n#{1,${level.length}} `));
  return end < 0 ? rest : rest.slice(0, end);
}

const PREFLIGHT_PROSE = [
  { root: "listingDraft", file: "store-md.md", heading: "## The STORE.md draft" },
  { root: "releaseLoop", file: "publishing.md", heading: "### What the next release costs: the release loop" },
];

test("every field an extension_submission_read eval mock carries is one the hosted preflight answers", () => {
  const mocks = mockedTools(join(root, "evals")).filter(({ name }) => name === "extension_submission_read");
  assert.ok(mocks.length > 0, "no eval mocks extension_submission_read; the walk found none");

  for (const { file } of mocks) {
    const { value } = JSON.parse(readFileSync(file, "utf8"));
    const carried = [
      ...pathsOf(value.releaseLoop ?? {}).map((path) => `releaseLoop.${path}`),
      ...pathsOf(value.readiness?.listingDraft ?? {}).map((path) => `listingDraft.${path}`),
    ];
    const unknown = carried.filter((path) => !HOSTED_PATHS.has(path));

    assert.deepEqual(unknown, [], `${file} carries fields the hosted preflight never answers: ${unknown.join(", ")}`);
  }
});

test("an eval's mocked release loop is the hosted answer under the least public defaults", () => {
  for (const { file } of mockedTools(join(root, "evals")).filter(({ name }) => name === "extension_submission_read")) {
    const mock = JSON.parse(readFileSync(file, "utf8"));
    if (!mock.value.releaseLoop) continue;

    if (process.env.WRITE_SKILL_PREFLIGHT) {
      mock.value.releaseLoop = HOSTED_PREFLIGHT.releaseLoop;
      writeFileSync(file, `${JSON.stringify(mock, null, 2)}\n`);
    }

    assert.deepEqual(mock.value.releaseLoop, HOSTED_PREFLIGHT.releaseLoop, `${file} mocks a release loop the hosted server does not answer; rewrite it with WRITE_SKILL_PREFLIGHT=1`);
  }
});

test("the release loop and listing draft prose names every field the hosted preflight answers, and only those", () => {
  for (const { root: object, file, heading } of PREFLIGHT_PROSE) {
    const section = sectionOf(file, heading);
    const fields = leafNames(object);
    const named = new Set([...section.matchAll(/`([A-Za-z][A-Za-z.[\]]*)(?=[`: ])/g)].flatMap((m) => m[1].replace(/\[\]/g, "").split(".")));
    const untaught = fields.filter((field) => !named.has(field));

    assert.deepEqual(untaught, [], `${file} "${heading}" never names these fields of ${object}: ${untaught.join(", ")}`);

    const bulleted = [...section.matchAll(/^\s*- `([A-Za-z]+)(?:\[\])?`:/gm)].map((m) => m[1]);
    const invented = bulleted.filter((field) => !fields.includes(field));

    assert.ok(bulleted.length > 0, `${file} "${heading}" lists no field; the scan is broken`);
    assert.deepEqual(invented, [], `${file} "${heading}" describes fields ${object} does not carry: ${invented.join(", ")}`);
  }

  for (const [, path] of allSkillText.matchAll(/`(?:value\.)?(?:readiness\.)?((?:releaseLoop|listingDraft)\.[A-Za-z.[\]]+)`/g)) {
    assert.ok(HOSTED_PATHS.has(path), `the skill names \`${path}\`, which the hosted preflight does not answer`);
  }
});

/* @invariant
 * The MCP's docs/network.json is the one list of hosts the server reaches,
 * and its own test fails when the source names a host the file does not
 * hold (ledger 1145). The plugin's network.hosts is that list, so a host the
 * server starts reaching reaches every plugin manifest through this test. */
test(
  "the plugin declares exactly the hosts the MCP's docs/network.json lists",
  { skip: !mcpAvailable },
  () => {
    const networkJson = join(mcpRepo, "docs", "network.json");
    assert.ok(existsSync(networkJson), "the MCP checkout has no docs/network.json");
    const { hosts } = JSON.parse(readFileSync(networkJson, "utf8"));
    assert.deepEqual(
      [...readSource().network.hosts].sort(),
      hosts.map((row) => row.host).sort(),
      "scripts/plugin.source.json network.hosts differs from the MCP's docs/network.json",
    );
  },
);

test(
  "the skill names no tool the MCP retired",
  { skip: !mcpAvailable },
  () => {
    for (const retired of retiredTools()) {
      assert.ok(
        !new RegExp(`\\b${retired}\\b`).test(allSkillText),
        `the skill still names the retired tool ${retired}`,
      );
    }
  },
);

test(
  "every registered tool is either taught or written off with a reason",
  { skip: !mcpAvailable },
  () => {
    const named = namedInSkill();
    const missing = liveTools().filter(
      (name) => !named.has(name) && !NOT_TAUGHT[name],
    );
    assert.deepEqual(
      missing,
      [],
      `the MCP registers these and the skill never names them: ${missing.join(", ")}. Teach them, or add each to NOT_TAUGHT with the reason.`,
    );
  },
);

/* @invariant
 * The parity claim in SKILL.md is two lists, and both are checkable. The
 * claim it replaced was wrong in both directions at once: it promised a CLI
 * path for tools that have none, which is how an agent ends up telling a user
 * to run a command that was never registered. */
function statedCliCommands() {
  const sentence = skillMd.match(/The commands\s+are\s+([\s\S]*?)\.\s/);
  assert.ok(
    sentence,
    "the SKILL.md sentence listing the CLI commands is gone; parity is no longer checkable",
  );
  const names = [...sentence[1].matchAll(/`([a-z][a-z-]*)`/g)].map((m) => m[1]);
  assert.ok(names.length > 0, "the stated CLI command list parsed as empty");
  return names;
}

function statedMcpOnlyTools() {
  const paragraph = skillMd.match(
    /\*\*Everything else is MCP-only\.\*\*([\s\S]*?)\n\n/,
  );
  assert.ok(
    paragraph,
    "the SKILL.md MCP-only paragraph is gone; parity is no longer checkable",
  );
  const names = [
    ...paragraph[1].matchAll(/`(extension_[a-z_]+)`/g),
  ].map((m) => m[1]);
  assert.ok(names.length > 0, "the stated MCP-only list parsed as empty");
  return names;
}

test(
  "every CLI command SKILL.md promises is registered by the CLI",
  { skip: !cliAvailable },
  () => {
    const registered = new Set(cliCommands());
    for (const name of statedCliCommands()) {
      assert.ok(
        registered.has(name),
        `SKILL.md tells agents to run \`extension ${name}\`, which the CLI does not register`,
      );
    }
  },
);

test(
  "every tool SKILL.md calls MCP-only really has no CLI command",
  { skip: !cliAvailable },
  () => {
    const registered = new Set(cliCommands());
    for (const tool of statedMcpOnlyTools()) {
      const tail = tool.replace(/^extension_/, "");
      for (const candidate of [tail, tail.replace(/_/g, "-")]) {
        assert.ok(
          !registered.has(candidate),
          `SKILL.md calls ${tool} MCP-only, but \`extension ${candidate}\` is a registered CLI command`,
        );
      }
    }
  },
);

/* @invariant
 * Every `--flag` the skill teaches is an option some Extension.js command
 * registers. Tool names and command names were pinned above and flags were
 * not, which is how the `--source` family, removed from the CLI on
 * 2026-07-01, stayed in SKILL.md, debugging.md, README.md and the evals for
 * three months with every run green. A flag that belongs to another program
 * is written off here with that program's name. The README is a page about
 * several programs and is held to its own rule below, which reads no
 * checkout, so an edit there goes red on a laptop the way it does in CI. */
const FLAGS_OF_OTHER_TOOLS = {
  "--features":
    "npx @extension.dev/mcp --features=local,platform, the MCP server's own flag (SKILL.md)",
  "--help": "commander's built-in on every command (-h, --help in every --help output)",
  "--mcp": "safaridriver --mcp, Apple's Safari MCP server (cross-browser.md)",
  "--project":
    "npx @extension.dev/mcp login --project, the MCP package's own bin (publishing.md)",
  "--build":
    "extension-mcp release promote --build, the MCP package's own bin (publishing.md)",
  "--channel":
    "extension-mcp release promote --channel, the MCP package's own bin (publishing.md)",
  "--load-extension":
    "Chromium's own launch flag, named as the way never to load src/ (SKILL.md, cross-browser.md)",
  "--check": "node --check, named as a check that compiles nothing (project-structure.md)",
};

const README_FLAGS_BY_PROGRAM = {
  "claude plugin eval": ["--ablation", "--allow-tools", "--case", "--max-cost-usd", "--no-publish", "--scaffold"],
  "grok plugin install": ["--trust"],
};

function cliFlags() {
  const names = readdirSync(cliCommandsDir)
    .filter((f) => f.endsWith(".ts"))
    .flatMap((f) => [
      ...readFileSync(join(cliCommandsDir, f), "utf8").matchAll(
        /(?:\.option\(|new Option\()\s*['"`](?:-[a-z], )?(--[a-z][a-z-]*)/g,
      ),
    ])
    .map((m) => m[1]);
  assert.ok(
    names.length > 0,
    "no .option('--x') registrations found in the Extension.js CLI; the registration shape changed",
  );
  return new Set(names);
}

function flagsIn(text) {
  return [...new Set(
    [...text.matchAll(/(?<![\w-])(--[a-z][a-z-]*)/g)].map((m) => m[1]),
  )].sort();
}

test(
  "every --flag the skill teaches is registered by the CLI",
  { skip: !cliAvailable },
  () => {
    const registered = cliFlags();
    const taught = flagsIn(skillOwnText);
    assert.ok(taught.length > 0, "the skill teaches no --flag; the scan is broken");
    const unknown = taught.filter(
      (flag) => !registered.has(flag) && !FLAGS_OF_OTHER_TOOLS[flag],
    );
    assert.deepEqual(
      unknown,
      [],
      `the skill teaches these flags and no Extension.js command registers them: ${unknown.join(", ")}. Fix the text, or add each to FLAGS_OF_OTHER_TOOLS with the program it belongs to.`,
    );
  },
);

test("every --flag the README names is one the skill teaches or another named program's", () => {
  const taught = new Set(flagsIn(skillOwnText));
  const named = flagsIn(readmeMd);

  for (const [program, flags] of Object.entries(README_FLAGS_BY_PROGRAM)) {
    assert.ok(readmeMd.includes(program), `README_FLAGS_BY_PROGRAM lists ${program}, which the README no longer names`);
    for (const flag of flags) {
      assert.ok(named.includes(flag), `README_FLAGS_BY_PROGRAM lists ${flag} of ${program}, which the README no longer names`);
    }
  }

  const ofOthers = new Set(Object.values(README_FLAGS_BY_PROGRAM).flat());
  const unknown = named.filter((flag) => !taught.has(flag) && !ofOthers.has(flag));

  assert.deepEqual(
    unknown,
    [],
    `the README names these flags, the skill teaches none of them and no other program is on record for them: ${unknown.join(", ")}. Fix the text, or add each to README_FLAGS_BY_PROGRAM under the program it belongs to.`,
  );
});

/* @invariant
 * C11: extensiondev-config, extensiondev-deploy, extensiondev-executables,
 * extensiondev-session, extensiondev-ui and registry-template are private
 * packages. This skill is public and npm-installable, so a reader who follows
 * it must never be sent to a bin they cannot install. publishing.md named the
 * private deploy CLI for months; that package publishes with
 * access:restricted, so the command answered 404 for everyone outside the
 * company. The scope is every file this package publishes, changelog
 * included, because npm ships all of them. This check needs no external
 * checkout, on purpose: it is the one that must never be skippable. */
const PRIVATE_BINS = [
  "extension-deploy",
  "extension-config",
  "extension-session",
  "extension-executables",
  "@extension.dev/deploy",
  "@extension.dev/config",
  "@extension.dev/session",
  "@extension.dev/ui",
  "@extension.dev/executables",
  "@extension.dev/preview-verdict",
  "registry-template",
];

test("the skill never sends a reader to a private package", () => {
  for (const file of [...skillFiles, join(root, "CHANGELOG.md")]) {
    const text = readFileSync(file, "utf8");
    for (const bin of PRIVATE_BINS) {
      assert.ok(
        !text.includes(bin),
        `${file} names the private package ${bin}; public docs never teach the private surface (canon C11)`,
      );
    }
  }
});

/* @invariant
 * Standing direction 2026-10-17 (MCP ledger entry 190): every share, publish,
 * distribute or store ask leads with extension.dev. Asked how to share builds,
 * an agent that read only the old row (`extension_preview_web` alone) sent the
 * person to a zip and a GitHub Release. The row names the order Cezar ruled:
 * `extension_publish` first, the emulator share after it, `extension_submit`
 * for the stores. This check needs no external checkout. */
const SHARE_ASKS = ["Share it", "Send it to testers", "Give me a link", "Distribute it"];

function shareRow() {
  const rows = skillMd
    .split("\n")
    .filter((line) => line.startsWith("| ") && line.includes('"Share it"'));
  assert.equal(
    rows.length,
    1,
    "expected exactly one row in SKILL.md's ask table that starts with \"Share it\"",
  );
  const cells = rows[0].split(" | ");
  return { ask: cells[0], reach: cells[cells.length - 1] };
}

test("the share row leads with extension_publish and names extension_submit", () => {
  const { ask, reach } = shareRow();
  for (const phrase of SHARE_ASKS) {
    assert.ok(ask.includes(`"${phrase}"`), `the share row's ask column lacks "${phrase}"`);
  }
  const tools = [...reach.matchAll(/`(extension_[a-z_]+)/g)].map((m) => m[1]);
  assert.ok(tools.includes("extension_publish"), "the share row does not name extension_publish");
  assert.ok(tools.includes("extension_submit"), "the share row does not name extension_submit");
  const firstAct = tools.find((name) => name !== "extension_project_create" && name !== "extension_auth_login");
  assert.equal(
    firstAct,
    "extension_publish",
    `the share row leads with ${firstAct}; extension_publish comes first, after project creation and login`,
  );
  assert.ok(
    tools.indexOf("extension_publish") < tools.indexOf("extension_preview_web"),
    "the emulator share must come after extension_publish in the share row",
  );
});

test("the skill never steers a share to a hand-built route", () => {
  for (const file of skillFiles) {
    const text = readFileSync(file, "utf8");
    assert.ok(!/TestFlight/i.test(text), `${file} names TestFlight; the skill makes no TestFlight claim`);
    assert.ok(
      !/\b(email|e-mail)(ed|ing)? (the |a )?zip/i.test(text),
      `${file} tells the agent to email a zip; share through extension_publish`,
    );
  }
});

const pluginSource = readSource();
const serverPackage = pluginSource.server.package;
const serverPin = pluginSource.server.version;
const LIVE = process.env.SKILL_LIVE_REGISTRY === "1";
const mcpPackageJson = mcpRepo ? join(mcpRepo, "package.json") : null;
const mcpVersionAvailable = Boolean(mcpPackageJson && existsSync(mcpPackageJson));

function pinnedServerVersions() {
  const pattern = new RegExp(
    `${serverPackage.replace(/[./]/g, "\\$&")}@([0-9A-Za-z][0-9A-Za-z.+-]*)`,
    "g",
  );
  const candidates = [
    ...generatedPaths(pluginSource).filter((path) => /\.(json|md)$/.test(path)),
    "README.md",
    "plugin/README.md",
  ];
  const found = [];
  for (const path of new Set(candidates)) {
    const full = join(root, path);
    if (!existsSync(full)) continue;
    for (const match of readFileSync(full, "utf8").matchAll(pattern)) {
      if (match[1] === "latest" && /(^|\/)skills\//.test(path)) continue;
      found.push({ path, version: match[1] });
    }
  }
  return found;
}

const versionParts = (version) => {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  assert.ok(match, `"${version}" is not a plain semver version of ${serverPackage}`);
  return match.slice(1).map(Number);
};

function isNewer(candidate, base) {
  const a = versionParts(candidate);
  const b = versionParts(base);
  for (let i = 0; i < 3; i += 1) {
    if (a[i] !== b[i]) return a[i] > b[i];
  }
  return false;
}

let publishedVersionsRead;

function publishedServerVersions() {
  publishedVersionsRead ??= (async () => {
    const url = `https://registry.npmjs.org/${serverPackage.replace("/", "%2f")}`;
    const res = await fetch(url, {
      headers: { Accept: "application/vnd.npm.install-v1+json" },
      redirect: "follow",
      signal: AbortSignal.timeout(20_000),
    });

    if (!res.ok) throw new Error(`${url} answered HTTP ${res.status}`);

    return new Set(Object.keys((await res.json()).versions ?? {}));
  })();
  return publishedVersionsRead;
}

async function publishedOrSkip(t) {
  try {
    const published = await publishedServerVersions();
    assert.ok(published.size > 0, `npm lists no version of ${serverPackage}`);
    return published;
  } catch (err) {
    if (err instanceof assert.AssertionError) throw err;

    t.skip(`npm registry unreachable: ${err.message}`);
    return null;
  }
}

test("every plugin file starts the MCP server at the one pinned version", () => {
  versionParts(serverPin);
  const found = pinnedServerVersions();
  const files = new Set(found.map((entry) => entry.path));
  for (const path of [
    "plugin/.mcp.json",
    "plugin/mcp.json",
    "plugin/mcp_config.json",
    "plugin/.cursor-plugin/plugin.json",
    "gemini-extension.json",
  ]) {
    assert.ok(files.has(path), `${path} names no ${serverPackage} version; the launcher scan is broken`);
  }
  const disagreeing = found
    .filter((entry) => entry.version !== serverPin)
    .map((entry) => `${entry.path} (${entry.version})`);
  assert.deepEqual(
    disagreeing,
    [],
    `these files start ${serverPackage} at a version other than the ${serverPin} in scripts/plugin.source.json: ${disagreeing.join(", ")}. Run \`npm run plugin:build\`.`,
  );
});

test("the pinned MCP server version is on npm", { skip: !LIVE }, async (t) => {
  const published = await publishedOrSkip(t);
  if (!published) return;

  assert.ok(
    published.has(serverPin),
    `the plugin pins ${serverPackage}@${serverPin}, which npm does not have; pin a published version with \`npm run plugin:pin -- <version>\``,
  );
});

test(
  "the pin is not behind an MCP release that is already on npm",
  { skip: !LIVE || !mcpVersionAvailable },
  async (t) => {
    const checkout = JSON.parse(readFileSync(mcpPackageJson, "utf8")).version;
    if (!isNewer(checkout, serverPin)) return;

    const published = await publishedOrSkip(t);
    if (!published) return;

    if (!published.has(checkout)) {
      t.diagnostic(
        `the MCP checkout is at ${checkout}, which is not on npm yet; the pin stays at ${serverPin} until it is published`,
      );
      return;
    }

    assert.fail(
      `${serverPackage}@${checkout} is on npm and the plugin still pins ${serverPin}. Move the pin: run \`npm run plugin:pin -- ${checkout}\`, add the CHANGELOG line and commit the regenerated files.`,
    );
  },
);

/* @invariant
 * The sync tests above read the MCP checkout at its head, and the plugin
 * starts the server at a version npm already serves. Between two MCP
 * releases the skill may teach a tool only the head has, and a release cut
 * then would send agents to a tool their server does not list. The release
 * run moves the pin to the newest published version and then sets
 * SKILL_RELEASE_PIN, so this reads the tool list that version was tagged
 * with. It never skips there: an unread list is a failed gate. */
test(
  "the skill teaches no tool the pinned MCP release does not list",
  { skip: !LIVE || process.env.SKILL_RELEASE_PIN !== "1" },
  async () => {
    const url = `https://raw.githubusercontent.com/extensiondev/mcp/v${serverPin}/docs/tools.json`;
    const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(20_000) });

    assert.ok(res.ok, `${url} answered HTTP ${res.status}; the tool list of ${serverPackage}@${serverPin} could not be read`);

    const { version, tools } = await res.json();

    assert.equal(version, serverPin, `${url} is the tool list of another version`);

    const listed = new Set(tools.map((tool) => tool.name));
    const ahead = [...namedInSkill()].filter((name) => !listed.has(name)).sort();

    assert.deepEqual(
      ahead,
      [],
      `the skill teaches these tools and ${serverPackage}@${serverPin}, the version the plugin starts, does not list them: ${ahead.join(", ")}. Release the MCP server first, so the pin moves to a version that has them.`,
    );
  },
);

const SERVER_DISPLAY_NAME = "extension.dev";

test("the skill calls the server by the name the MCP gives itself", () => {
  if (mcpRepo && existsSync(join(mcpRepo, "server.json"))) {
    const { title } = JSON.parse(readFileSync(join(mcpRepo, "server.json"), "utf8"));
    assert.equal(title, SERVER_DISPLAY_NAME, "the MCP's server.json title moved; follow it here");
  }
  const places = {
    "README.md": readmeMd,
    "plugin/README.md": readFileSync(join(root, "plugin", "README.md"), "utf8"),
    "skills/browser-extension/SKILL.md": skillMd,
    "skills/browser-extension/references/cross-browser.md": readFileSync(
      join(skillDir, "references", "cross-browser.md"),
      "utf8",
    ),
    "scripts/plugin.source.json longDescription": pluginSource.longDescription,
  };
  for (const [place, text] of Object.entries(places)) {
    assert.ok(text.includes(SERVER_DISPLAY_NAME), `${place} never names the server "${SERVER_DISPLAY_NAME}"`);
    assert.ok(
      !/extension\.dev MCP(?! server)|Extension\.js MCP|\[MCP server\]|\(MCP server\)/i.test(text),
      `${place} calls the server something other than "${SERVER_DISPLAY_NAME}"`,
    );
  }
});

/* @invariant
 * A cold first read of a live session cost a refusal and a retry, because
 * nothing said a session must run first (MCP ledger 1965). The MCP marks
 * every such tool with one clause in its description; the runtime table
 * says the same before any of them, and names the call that starts a session
 * and the one that checks it. The tools are read from the MCP's
 * docs/tools.json, so the row follows the server's own list. */
const LIVE_SESSION_CLAUSE = "Needs a running session; extension_dev starts one.";

test(
  "the runtime table says to start or check a session before the tools the MCP says need one",
  { skip: !mcpAvailable },
  () => {
    const { tools } = JSON.parse(readFileSync(mcpToolsJson, "utf8"));
    const needing = tools.filter((tool) => String(tool.description ?? "").includes(LIVE_SESSION_CLAUSE)).map((tool) => tool.name);
    const table = skillMd.slice(skillMd.indexOf("| Question | Tool |"));
    const rows = table.slice(0, table.indexOf("\n\n")).split("\n").slice(2);
    const first = rows.findIndex((row) => needing.some((name) => row.includes(`\`${name}\``)));
    const sessionRow = rows.findIndex((row) => row.includes("Needs a running session") && row.includes("`extension_dev`") && row.includes("`extension_wait`"));

    assert.ok(needing.includes("extension_storage_read") && needing.includes("extension_element_read"), "the MCP's tools.json marks no live-session read with the session clause");
    assert.ok(first >= 0, "the runtime table names none of the live-session tools");
    assert.ok(sessionRow >= 0 && sessionRow <= first, "the runtime table must say to start or check a session, with extension_dev and extension_wait, before its first live-session tool");
  },
);
