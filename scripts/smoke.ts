/**
 * Installs ratlint into an empty repository as a consumer would, with an empty HOME (no tokens, no
 * cache), and walks that repository through adopting it. Tests the committed local HEAD, or the
 * package given as the first argument, such as `github:BopStack/ratlint#<commit>`.
 */
import { mkdtemp, realpath, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { $ } from "bun";

const root = join(import.meta.dir, "..");
const localHead = async () => `git+file://${root}#${(await $`git -C ${root} rev-parse HEAD`.text()).trim()}`;
const source = process.argv[2] ?? (await localHead());
const work = await realpath(await mkdtemp(join(tmpdir(), "ratlint-smoke-")));
const repo = join(work, "repo");
const env = { ...process.env, HOME: join(work, "home"), BUN_INSTALL_CACHE_DIR: join(work, "cache") };

const lint = async (...args: string[]) => {
	const result = await $`bun run lint ${args}`.cwd(repo).env(env).nothrow().quiet();
	return { code: result.exitCode, text: result.stdout.toString() + result.stderr.toString() };
};

const expectLint = async (step: string, code: number, text: string, ...args: string[]) => {
	const result = await lint(...args);
	if (result.code !== code || !result.text.includes(text)) {
		throw new Error(`${step}: expected exit ${code} and "${text}", got exit ${result.code}:\n${result.text}`);
	}
	console.log(`ok  ${step}`);
};

const old = 'declare const text: string;\nexport const id = text as "a";\n';
const planted = 'import { Effect } from "effect";\n\nEffect.succeed(1);\n';

try {
	const files = {
		"package.json": JSON.stringify({ name: "smoke", private: true, type: "module", scripts: { lint: "ratlint ." } }),
		".git/HEAD": "ref: refs/heads/main\n",
		".gitignore": "node_modules/\n",
		"tsconfig.json": JSON.stringify({
			compilerOptions: {
				target: "ES2023",
				module: "ESNext",
				moduleResolution: "Bundler",
				strict: true,
				noEmit: true,
				skipLibCheck: true,
				types: [],
			},
			include: ["src", "oxlint.config.ts"],
		}),
		"oxlint.config.ts": 'import { ratlint } from "@bopstack/ratlint";\n\nexport default ratlint();\n',
		"src/old.ts": old,
	};
	for (const [file, text] of Object.entries(files)) await Bun.write(join(repo, file), text);
	await $`bun add -d effect@4.2.0 ${`@bopstack/ratlint@${source}`}`.cwd(repo).env(env).quiet();
	await rm(join(repo, "node_modules"), { recursive: true, force: true });
	await $`bun install --frozen-lockfile`.cwd(repo).env(env).quiet();
	console.log(`ok  installed ${source}`);

	await $`./node_modules/.bin/tsrs --noEmit`.cwd(repo).env(env).quiet();
	console.log("ok  oxlint.config.ts typechecks");

	await expectLint("an old violation fails before it is recorded", 1, "require-safety-comment-for-type-assertion");
	await expectLint("recording it succeeds", 0, "", "--suppress-all");
	await expectLint("a recorded violation passes", 0, "");
	await Bun.write(join(repo, "src/new.ts"), planted);
	await expectLint("a new violation fails", 1, "effecttsgo(floating-effect)");
	await rm(join(repo, "src/new.ts"));
	await Bun.write(join(repo, "src/old.ts"), 'export const id = "a";\n');
	await expectLint("a fixed violation must leave the record", 1, "suppressions that do not occur anymore");
	await expectLint("pruning succeeds", 0, "", "--prune-suppressions");
	await expectLint("a clean repository passes", 0, "");
	await Bun.write(join(repo, "src/old.ts"), old);
	await expectLint("a pruned violation cannot come back", 1, "require-safety-comment-for-type-assertion");
} finally {
	await rm(work, { recursive: true, force: true });
}
