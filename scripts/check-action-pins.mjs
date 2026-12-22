// ███████╗██╗  ██╗████████╗███████╗███╗   ██╗███████╗██╗ ██████╗ ███╗   ██╗      ██████╗ ███████╗██╗   ██╗
// ██╔════╝╚██╗██╔╝╚══██╔══╝██╔════╝████╗  ██║██╔════╝██║██╔═══██╗████╗  ██║      ██╔══██╗██╔════╝██║   ██║
// █████╗   ╚███╔╝    ██║   █████╗  ██╔██╗ ██║███████╗██║██║   ██║██╔██╗ ██║█████╗██║  ██║█████╗  ██║   ██║
// ██╔══╝   ██╔██╗    ██║   ██╔══╝  ██║╚██╗██║╚════██║██║██║   ██║██║╚██╗██║╚════╝██║  ██║██╔══╝  ╚██╗ ██╔╝
// ███████╗██╔╝ ██╗   ██║   ███████╗██║ ╚████║███████║██║╚██████╔╝██║ ╚████║      ██████╔╝███████╗ ╚████╔╝
// ╚══════╝╚═╝  ╚═╝   ╚═╝   ╚══════╝╚═╝  ╚═══╝╚══════╝╚═╝ ╚═════╝ ╚═╝  ╚═══╝      ╚═════╝ ╚══════╝  ╚═══╝

import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WORKFLOWS = path.join(REPO, ".github/workflows");
const ACTIONS = path.join(REPO, ".github/actions");
const USES = /^\s*(?:- )?uses:\s+(\S+)/;
const PINNED = /@[0-9a-f]{40}$/;

const files = [
  ...readdirSync(WORKFLOWS)
    .filter((name) => /\.ya?ml$/.test(name))
    .map((name) => path.join(WORKFLOWS, name)),
  ...(existsSync(ACTIONS) ? readdirSync(ACTIONS) : [])
    .flatMap((name) => ["action.yml", "action.yaml"].map((file) => path.join(ACTIONS, name, file)))
    .filter((file) => existsSync(file)),
];

const references = files.flatMap((file) =>
  readFileSync(file, "utf8")
    .split("\n")
    .map((line, index) => ({ reference: USES.exec(line)?.[1], where: `${path.relative(REPO, file)}:${index + 1}` }))
    .filter(({ reference }) => reference && !reference.startsWith("./")),
);
const offenders = references.filter(({ reference }) => !PINNED.test(reference)).map(({ reference, where }) => `${where} ${reference}`);
const pinned = references.length - offenders.length;

if (offenders.length > 0) {
  console.error(`These actions are named by a tag or branch; name each by its 40 character commit id and keep the tag as a comment:\n${offenders.join("\n")}`);
  process.exit(1);
}

console.log(`${pinned} outside action references in ${files.length} files are each named by a commit id`);
