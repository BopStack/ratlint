/**
 * Which ratstack rules we run, how hard, and where.
 * `everywhere` covers the whole repository, `source` only runtime source, never tests or scripts.
 */
export type Severity = "error" | "warn";
export type RuleSetting = Severity | readonly [Severity, Readonly<Record<string, string>>];
export type RuleTable = Readonly<Record<string, RuleSetting>>;

/** A wrong Effect program: work that never runs, lost failures, missing services. */
const effectCorrectness = {
	"effecttsgo/any-unknown-in-error-context": "error",
	"effecttsgo/catch-unfailable-effect": "error",
	"effecttsgo/deterministic-keys": "error",
	"effecttsgo/error-payload-shadows-name": "error",
	"effecttsgo/floating-effect": "error",
	"effecttsgo/floating-effect-in-vitest": "error",
	"effecttsgo/global-error-in-effect-catch": "error",
	"effecttsgo/global-error-in-effect-failure": "error",
	"effecttsgo/instance-of-schema": "error",
	"effecttsgo/leaking-requirements": "error",
	"effecttsgo/missing-effect-context": "error",
	"effecttsgo/missing-effect-error": "error",
	"effecttsgo/missing-layer-context": "error",
	"effecttsgo/prefer-schema-tagged-error": "error",
	"effecttsgo/return-effect-in-gen": "error",
	"effecttsgo/run-effect-inside-effect": "error",
	"effecttsgo/schema-sync-in-effect": "error",
	"effecttsgo/try-catch-in-effect-gen": "error",
	"effecttsgo/unknown-in-effect-catch": "error",
	"effecttsgo/unsafe-effect-type-assertion": "error",
} satisfies RuleTable;

/** Active in ratstack through the checker's own defaults rather than its config. */
const effectDefaults = {
	"effecttsgo/class-self-mismatch": "error",
	"effecttsgo/effect-fn-iife": "error",
	"effecttsgo/effect-fn-implicit-any": "error",
	"effecttsgo/effect-gen-uses-adapter": "error",
	"effecttsgo/effect-in-failure": "error",
	"effecttsgo/effect-in-void-success": "error",
	"effecttsgo/layer-merge-all-with-dependencies": "error",
	"effecttsgo/lazy-promise-in-effect-sync": "error",
	"effecttsgo/missing-return-yield-star": "error",
	"effecttsgo/missing-star-in-yield-effect-gen": "error",
	"effecttsgo/multiple-effect-provide": "error",
	"effecttsgo/obsolete-match-import": "error",
	"effecttsgo/obsolete-schema-import": "error",
	"effecttsgo/outdated-api": "error",
	"effecttsgo/overridden-schema-constructor": "error",
	"effecttsgo/promise-in-effect-success": "error",
	"effecttsgo/schema-class-object-literal": "error",
	"effecttsgo/schema-literal-non-finite": "error",
	"effecttsgo/schema-opaque-instance-member": "error",
} satisfies RuleTable;

/** Correct but roundabout Effect code with a direct replacement. */
const effectIdiom = {
	"effecttsgo/abort-controller-in-effect": "error",
	"effecttsgo/catch-die-to-or-die": "error",
	"effecttsgo/race-first-with-sleep-to-timeout": "error",
	"effecttsgo/redundant-map-error": "error",
	"effecttsgo/redundant-or-die": "error",
	"effecttsgo/timeout-catch-tag-to-timeout-or-else": "error",
} satisfies RuleTable;

/** Host APIs that Effect replaces with a service. Tests and scripts may use them directly. */
const effectServices = {
	"effecttsgo/async-function": "error",
	"effecttsgo/crypto-random-uuid": "error",
	"effecttsgo/crypto-random-uuid-in-effect": "error",
	"effecttsgo/extends-native-error": "error",
	"effecttsgo/global-console": "error",
	"effecttsgo/global-console-in-effect": "error",
	"effecttsgo/global-date": "error",
	"effecttsgo/global-date-in-effect": "error",
	"effecttsgo/global-fetch": "error",
	"effecttsgo/global-fetch-in-effect": "error",
	"effecttsgo/global-random": "error",
	"effecttsgo/global-random-in-effect": "error",
	"effecttsgo/global-timers": "error",
	"effecttsgo/global-timers-in-effect": "error",
	"effecttsgo/new-promise": "error",
	"effecttsgo/node-builtin-import": "error",
	"effecttsgo/process-env-in-effect": "error",
} satisfies RuleTable;

export const everywhere = {
	...effectCorrectness,
	...effectDefaults,
	...effectIdiom,
	"anti-slop/max-ternary-depth": "error",
	"anti-slop/no-array-filter-map": "error",
	"anti-slop/no-chained-type-assertions": "error",
	"anti-slop/no-conditional-empty-object-spread": "error",
	"anti-slop/no-known-value-widening": "error",
	"anti-slop/no-module-mocking": "error",
	"anti-slop/no-object-parameters": "error",
	"anti-slop/no-reduce-accumulator-copy": "error",
	"anti-slop/no-reflect-apply": "error",
	"anti-slop/no-reflect-get": "error",
	"anti-slop/no-shape-in-symbol-names": "error",
	"anti-slop/no-unknown-parameters": "error",
	"anti-slop/no-unknown-returns": "error",
	"anti-slop/no-unknown-type-aliases": "error",
	"anti-slop/no-unsafe-dictionary-type": "error",
	"anti-slop/no-widen-then-assert": "error",
	"anti-slop/require-safety-comment-for-type-assertion": "error",
	"anti-slop-effect/no-manual-effect-error-tag": "error",
	"anti-slop-effect/no-manual-tag-comparison": "error",
	"anti-slop-effect/no-manual-tagged-construction": "error",
	"anti-slop-effect/no-manual-tagged-type": "error",
	"anti-slop-effect/no-service-constructor-imports": "error",
	"anti-slop-effect/prefer-effect-match": "error",
	"anti-slop-effect/prefer-tagged-error-handling": "error",
	"anti-slop-effect/require-cause-when-narrowing": "error",
	"effect-tests/no-manual-effect-runtime-in-tests": "error",
	"landmines/no-fixed-sleep": "warn",
	"landmines/no-flake-masking": "warn",
	"landmines/no-flake-masking-timeout": ["warn", { check: "timeout" }],
	"landmines/no-test-doubles": "warn",
	"landmines/no-unsignaled-poll": "warn",
	"no-comments/directive-reason": "error",
} satisfies RuleTable;

export const source = {
	...effectServices,
	"anti-slop/no-runtime-typeof": "warn",
	"anti-slop-effect/require-operation-span": "error",
	"rat-stack-patterns/acquire-release-constructs-in-acquire-body": "error",
	"rat-stack-patterns/effect-try-needs-catch": "error",
	"rat-stack-patterns/hoist-schema-compile": "warn",
	"rat-stack-patterns/no-hand-rolled-hex": "error",
	"rat-stack-patterns/no-module-level-mutable-state": "error",
	"rat-stack-patterns/no-sleep-in-loop": "error",
	"rat-stack-patterns/tagged-error-no-message-only": "error",
} satisfies RuleTable;
