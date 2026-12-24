import { fileURLToPath } from "node:url";
import { presets as effectPresets } from "@effect/tsgo/oxlint-presets";
import type { OxlintConfig } from "oxlint";
import { everywhere, source } from "./rules.ts";

export interface RatlintOptions {
	/** Globs of runtime source, where the strictest rules apply. Default: every `src` folder. */
	readonly source?: readonly string[];
	/** Files no rule looks at: generated code and installed components. */
	readonly ignorePatterns?: readonly string[];
	/** Repository rules on top of ratlint's. They win over every ratlint rule. */
	readonly rules?: OxlintConfig["rules"];
	/** Other shared configs, applied before ratlint's rules. */
	readonly extends?: OxlintConfig["extends"];
	readonly plugins?: OxlintConfig["plugins"];
	readonly jsPlugins?: OxlintConfig["jsPlugins"];
	/** Per-file settings, applied last. */
	readonly overrides?: OxlintConfig["overrides"];
}

const testFiles = [
	"**/*.{test,spec}.{ts,tsx,mts,cts}",
	"**/{test,tests,__tests__,e2e}/**",
];

const jsPlugins = ["anti-slop", "anti-slop-effect", "effect-tests", "landmines", "no-comments", "rat-stack-patterns"].map(
	(name) => ({ name, specifier: fileURLToPath(new URL(`./plugins/${name}.js`, import.meta.url)) }),
);

// SAFETY: the pinned effect-tsgo build of oxlint registers this plugin; only oxlint's published types lack the name.
const effectPlugin = "effecttsgo" as "typescript";

const off = (rules: readonly string[]) => Object.fromEntries(rules.map((rule) => [rule, "off" as const]));

/** oxlint's "correctness" category would switch on Effect rules this package never chose. */
const unlistedEffectRules = off(
	Object.values(effectPresets)
		.flatMap((preset) => Object.keys(preset.rules ?? {}))
		.filter((rule) => !(rule in everywhere) && !(rule in source)),
);

/** The whole oxlint config of a repository: `export default ratlint()` in `oxlint.config.ts`. */
export const ratlint = (options: RatlintOptions = {}): OxlintConfig => {
	const local = options.rules ?? {};

	return {
		extends: [...(options.extends ?? [])],
		options: { typeAware: true, reportUnusedDisableDirectives: "error" },
		plugins: ["typescript", "unicorn", "oxc", effectPlugin, ...(options.plugins ?? [])],
		jsPlugins: [...jsPlugins, ...(options.jsPlugins ?? [])],
		categories: { correctness: "error" },
		ignorePatterns: ["**/dist/**", ...(options.ignorePatterns ?? [])],
		rules: { ...unlistedEffectRules, ...everywhere, ...local },
		overrides: [
			{ files: [...(options.source ?? ["**/src/**"])], rules: { ...source, ...local } },
			{ files: testFiles, rules: { ...off(Object.keys(source)), ...local } },
			...(options.overrides ?? []),
		],
	};
};

export default ratlint;
