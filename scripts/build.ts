/** Bundles the preset and one file per plugin into `lib/`. `lib/` is committed: consumers install from git. */
import { rm } from "node:fs/promises";
import { join } from "node:path";
import { $ } from "bun";

const root = join(import.meta.dir, "..");
const lib = join(root, "lib");
const vendor = join(root, "vendor/ratstack");

const plugins = {
	"anti-slop": "tools/oxlint/anti-slop/index.ts",
	"anti-slop-effect": "tools/oxlint/anti-slop/effect/index.ts",
	"effect-tests": "scripts/oxlint-plugin-effect-tests.ts",
	landmines: "tools/oxlint/landmines/index.ts",
	"no-comments": "scripts/oxlint-plugin-no-comments.ts",
	"rat-stack-patterns": "scripts/oxlint-plugin-patterns.ts",
};

const bundle = async (entry: string, outdir: string, name: string) => {
	const result = await Bun.build({
		entrypoints: [entry],
		outdir,
		naming: `${name}.js`,
		target: "node",
		format: "esm",
		minify: { syntax: true, whitespace: true },
		external: ["oxlint"],
	});
	if (!result.success) throw new AggregateError(result.logs, `Bundling ${entry} failed.`);
};

await rm(lib, { recursive: true, force: true });
await bundle(join(root, "src/preset.ts"), lib, "preset");
for (const [name, entry] of Object.entries(plugins)) {
	await bundle(join(vendor, entry), join(lib, "plugins"), name);
}

const typeFlags = "--ignoreConfig --declaration --emitDeclarationOnly --rewriteRelativeImportExtensions --strict --skipLibCheck";
const target = "--target ES2023 --module ESNext --moduleResolution bundler --types bun";
await $`${join(root, "node_modules/.bin/tsrs")} ${typeFlags.split(" ")} ${target.split(" ")} --rootDir ${join(root, "src")} --outDir ${lib} ${join(root, "src/preset.ts")}`;
