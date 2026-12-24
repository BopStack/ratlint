#!/usr/bin/env node
// Runs the pinned oxlint with the pinned Effect rules. Every argument goes to oxlint.
import { spawnSync } from "node:child_process";
import { closeSync, mkdtempSync, openSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const folderOf = (name) => dirname(require.resolve(`${name}/package.json`));
const tsgo = join(folderOf("@effect/tsgo"), "dist/effect-tsgo.cjs");

// effect-tsgo looks for oxlint and tsrs from the linted project, where an isolated install does not
// expose them. NODE_PATH offers ratlint's own copies as the fallback.
const ownModules = ["oxlint", "tsrs"].map((name) => dirname(folderOf(name)));
const NODE_PATH = [...new Set([process.env.NODE_PATH, ...ownModules])].filter(Boolean).join(delimiter);

const run = (stdout) => {
	const args = [tsgo, "--tsrs-lint", "oxlint", "--type-aware", ...process.argv.slice(2)];
	const result = spawnSync(process.execPath, args, {
		stdio: ["inherit", stdout, "inherit"],
		env: { ...process.env, NODE_PATH },
	});
	if (result.error) throw result.error;
	return result.status ?? 1;
};

if (process.stdout.isTTY) {
	process.exitCode = run("inherit");
} else {
	// Under Bun, oxlint exits before a pipe is drained and the report loses its end. A file keeps all of it.
	const folder = mkdtempSync(join(tmpdir(), "ratlint-"));
	const report = join(folder, "report");
	const file = openSync(report, "w");
	process.exitCode = run(file);
	closeSync(file);
	process.stdout.write(readFileSync(report));
	rmSync(folder, { recursive: true, force: true });
}
