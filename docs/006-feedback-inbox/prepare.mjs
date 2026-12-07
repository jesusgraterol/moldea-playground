import { execFileSync } from "node:child_process";
import { existsSync, lstatSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { cases as feedbackCases, followUps as feedbackFollowUps } from "./cases.mjs";

const feedbackBranchPrefix = "test/006-feedback-inbox-ai-sdk";

function changesFor(root) {
  const changes = new Map();
  function safePath(path) {
    const parts = path.split("/");
    if (isAbsolute(path) || parts.some((part) => !part || part === "." || part === ".." || part === ".git")) {
      throw new Error(`Invalid repository path ${path}`);
    }
    let current = root;
    for (const part of parts) {
      current = join(current, part);
      const stat = lstatSync(current, { throwIfNoEntry: false });
      if (stat?.isSymbolicLink()) throw new Error(`Linked path ${path}`);
    }
    return current;
  }
  function read(path) {
    const fullPath = safePath(path);
    if (changes.has(path)) {
      const content = changes.get(path);
      if (content === null) throw new Error(`Already removed ${path}`);
      return content;
    }
    return readFileSync(fullPath, "utf8");
  }
  const edit = {
    read,
    write(path, content) {
      read(path);
      changes.set(path, content);
    },
    add(path, content) {
      if (changes.has(path) || existsSync(safePath(path))) throw new Error(`Already exists ${path}`);
      changes.set(path, content);
    },
    append(path, content) {
      edit.write(path, read(path) + content);
    },
    remove(path) {
      read(path);
      changes.set(path, null);
    },
    rename(from, to) {
      edit.add(to, read(from));
      edit.remove(from);
    },
    replace(path, before, after) {
      const content = read(path);
      const matches = content.split(before).length - 1;
      if (matches !== 1) throw new Error(`Expected one matching block in ${path}, found ${matches}`);
      edit.write(path, content.replace(before, () => after));
    },
    replaceAll(path, before, after) {
      const content = read(path);
      if (!content.includes(before)) throw new Error(`Expected a matching block in ${path}`);
      edit.write(path, content.replaceAll(before, () => after));
    },
  };
  return {
    edit,
    apply() {
      for (const [path, content] of changes) {
        const file = safePath(path);
        if (content === null) rmSync(file);
        else {
          mkdirSync(dirname(file), { recursive: true });
          writeFileSync(file, content);
        }
      }
      return changes.size;
    },
  };
}

function run(branchPrefix, cases, followUps) {
  const candidateBranch = branchPrefix + "/candidate";
  const baseRef = "refs/heads/" + branchPrefix + "/base";
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { repo: { type: "string" }, repair: { type: "string" } },
  });
  if (positionals.length !== 1 || !values.repo) {
    throw new Error(`Usage: node prepare.mjs ${cases[0].id} --repo <candidate-worktree> [--repair <step>]`);
  }
  const scenario = cases.find((item) => item.id === positionals[0]);
  if (!scenario) throw new Error(`Unknown case ${positionals[0]}`);
  const repair = values.repair ? followUps[scenario.id]?.[values.repair] : undefined;
  if (values.repair && (!repair || !Object.hasOwn(followUps[scenario.id], values.repair))) {
    throw new Error(`Unknown repair for ${scenario.id}`);
  }

  const target = resolve(values.repo);
  const git = (...args) => execFileSync("git", ["-C", target, ...args], { encoding: "utf8" }).trim();
  const root = git("rev-parse", "--show-toplevel");
  if (root !== target || git("branch", "--show-current") !== candidateBranch) {
    throw new Error(`Use the worktree root on ${candidateBranch}`);
  }
  if (git("status", "--porcelain", "--untracked-files=all")) throw new Error("Candidate worktree is dirty");
  const base = git("rev-parse", "--verify", baseRef);
  const head = git("rev-parse", "HEAD");
  if (!repair && head !== base) throw new Error("Start the case after syncing candidate to base");
  if (repair && head === base) throw new Error("Apply and commit the case before preparing a repair");

  if (repair) {
    const [subject, files] = repair;
    const modified = new Set(git("diff", "--name-only", base, head).split("\n"));
    if (files.some((file) => !modified.has(file))) throw new Error("The expected case changes are missing");
    git("restore", `--source=${base}`, "--worktree", "--", ...files);
    console.log(`${scenario.id} prepared a repair across ${files.length} paths.`);
    console.log(`Suggested commit subject: ${subject}`);
    return;
  }

  const staged = changesFor(root);
  scenario.apply(staged.edit);
  const count = staged.apply();
  console.log(`${scenario.id} prepared across ${count} paths.`);
  console.log(`Suggested commit subject: ${scenario.subject}`);
}

export function prepare(branchPrefix, cases, followUps) {
  try {
    run(branchPrefix, cases, followUps);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}

if (import.meta.main) prepare(feedbackBranchPrefix, feedbackCases, feedbackFollowUps);
