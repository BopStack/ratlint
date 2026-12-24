/**
 * Copies ratstack's rule sources into `vendor/ratstack` at the commit pinned in `upstream.json`.
 * `bun run sync` re-copies the pin; `bun run sync <commit>` moves it.
 *
 * Files are copied verbatim and then edited only by `edits` below. An edit whose text is missing
 * upstream stops the sync, so a changed rule can never be patched by accident.
 */
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { $, Glob } from "bun";

const root = join(import.meta.dir, "..");
const vendor = join(root, "vendor/ratstack");
const pinFile = Bun.file(join(root, "upstream.json"));

const copied = [
	"LICENSE",
	"scripts/oxlint-plugin-effect-tests.ts",
	"scripts/oxlint-plugin-no-comments.ts",
	"scripts/oxlint-plugin-patterns.ts",
	"tools/oxlint/anti-slop/**/*",
	"tools/oxlint/landmines/**/*",
];
const skipped = /\.test\.ts$|landmines\/baseline\.(?:ts|json)$/;

interface TextEdit {
	readonly file: string;
	readonly find: string;
	readonly replace: string;
	readonly times: number;
}

const patterns = "scripts/oxlint-plugin-patterns.ts";
const baselineAdvice = "record why it stays in `tools/oxlint/landmines/baseline.json`";
const ourBaselineAdvice = "disable it on that line with `-- <reason>`";

const edits: readonly TextEdit[] = [
	{
		file: patterns,
		find: 'import { auditedStringRegexes } from "../apps/site/scripts/source-regex-policy.ts";\n',
		replace: "const auditedStringRegexes: readonly { readonly expression: string }[] = [];\n",
		times: 1,
	},
	{
		// The preset's `source` globs decide which files these rules see, so the layout is not checked twice.
		file: patterns,
		find: "const isRuntimeSource = (filename: string) =>\n  /^(?:apps|packages)\\/[^/]+\\/src\\/.+/u.test(filename);",
		replace: "const isRuntimeSource = (_filename: string) => true;",
		times: 1,
	},
	{ file: patterns, find: baselineAdvice, replace: ourBaselineAdvice, times: 3 },
	{
		file: "tools/oxlint/landmines/rules/no-flake-masking.ts",
		find: "document the budget in `tools/oxlint/landmines/baseline.json`",
		replace: ourBaselineAdvice,
		times: 1,
	},
	{
		file: "tools/oxlint/anti-slop/rules/require-readable-spacing.ts",
		find: "run `pnpm fix`",
		replace: "run `ratlint --fix`",
		times: 2,
	},
];

const pin: { repository: string; commit: string } = await pinFile.json();
const commit = process.argv[2] ?? pin.commit;
if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error(`Pass a full 40-character commit, got "${commit}".`);

const checkout = await mkdtemp(join(tmpdir(), "ratlint-sync-"));
try {
	await $`git init -q ${checkout}`;
	await $`git -C ${checkout} fetch -q --depth 1 ${pin.repository} ${commit}`;
	await $`git -C ${checkout} checkout -q FETCH_HEAD`;
	await rm(vendor, { recursive: true, force: true });

	let count = 0;
	for (const pattern of copied) {
		for await (const file of new Glob(pattern).scan({ cwd: checkout })) {
			if (skipped.test(file)) continue;
			await Bun.write(join(vendor, file), Bun.file(join(checkout, file)));
			count += 1;
		}
	}

	for (const edit of edits) {
		const target = Bun.file(join(vendor, edit.file));
		const text = await target.text();
		const found = text.split(edit.find).length - 1;
		if (found !== edit.times) {
			throw new Error(
				`${edit.file}: expected ${edit.times} of ${JSON.stringify(edit.find.slice(0, 70))}, found ${found}. Upstream changed; review this edit.`,
			);
		}
		await Bun.write(target, text.replaceAll(edit.find, edit.replace));
	}

	await Bun.write(pinFile, `${JSON.stringify({ ...pin, commit }, null, "\t")}\n`);
	console.log(`Copied ${count} files from ${commit}.`);
} finally {
	await rm(checkout, { recursive: true, force: true });
}
