/** One violation per enabled rule. Effect plants are adapted from ratstack's effect-fence-plants.ts and the @effect/tsgo rule previews (both MIT). */
export interface Plant {
	readonly rule: string;
	readonly kind: "src" | "test";
	readonly code: string;
}

export const plants: readonly Plant[] = [
	{
		rule: "effecttsgo/class-self-mismatch",
		kind: "src",
		code: `import { Context } from "effect";

class Other {}

export class Ledger extends Context.Service<Other, { readonly total: number }>()("ratlint/plants/Ledger") {}
`,
	},
	{
		rule: "effecttsgo/effect-fn-iife",
		kind: "src",
		code: `import * as Effect from "effect/Effect"

export const preview = Effect.fn("preview")(function*() {
  return yield* Effect.succeed(1)
})()
`,
	},
	{
		rule: "effecttsgo/effect-fn-implicit-any",
		kind: "src",
		code: `import { Effect } from "effect"

export const preview = Effect.fn("preview")((input) => Effect.succeed(input))
`,
	},
	{
		rule: "effecttsgo/effect-gen-uses-adapter",
		kind: "src",
		code: `import * as Effect from "effect/Effect"

export const preview = Effect.gen(function*(_) {
  return yield* Effect.succeed(1)
})
`,
	},
	{
		rule: "effecttsgo/effect-in-failure",
		kind: "src",
		code: `import { Effect } from "effect"

export const preview = Effect.try({
  try: () => JSON.parse("{"),
  catch: (error) => Effect.logError(error)
})
`,
	},
	{
		rule: "effecttsgo/effect-in-void-success",
		kind: "src",
		code: `import * as Effect from "effect/Effect"

export const preview: Effect.Effect<void> = Effect.succeed(
  Effect.log("nested")
)
`,
	},
	{
		rule: "effecttsgo/layer-merge-all-with-dependencies",
		kind: "src",
		code: `import { Effect, Layer, Context } from "effect"

class A extends Context.Service<A>()("A", { make: Effect.succeed({}) }) {
  static Default = Layer.effect(this, this.make)
}
class B extends Context.Service<B>()("B", { make: Effect.as(A, {}) }) {
  static Default = Layer.effect(this, this.make)
}
export const preview = Layer.mergeAll(A.Default, B.Default)
`,
	},
	{
		rule: "effecttsgo/lazy-promise-in-effect-sync",
		kind: "src",
		code: `import { Effect } from "effect"

export const preview = Effect.sync(() => Promise.resolve(1))
`,
	},
	{
		rule: "effecttsgo/missing-return-yield-star",
		kind: "src",
		code: `import * as Effect from "effect/Effect"

export const preview = Effect.gen(function*() {
  yield* Effect.log("before")
  yield* Effect.fail("boom")
})
`,
	},
	{
		rule: "effecttsgo/missing-star-in-yield-effect-gen",
		kind: "src",
		code: `import * as Effect from "effect/Effect"

export const preview = Effect.gen(function*() {
  const value = yield Effect.succeed(1)
  return value
})
`,
	},
	{
		rule: "effecttsgo/multiple-effect-provide",
		kind: "src",
		code: `import { Effect, Layer, Context } from "effect"

class A extends Context.Service<A>()("A", { make: Effect.succeed({}) }) {
  static Default = Layer.effect(this, this.make)
}
class B extends Context.Service<B>()("B", { make: Effect.succeed({}) }) {
  static Default = Layer.effect(this, this.make)
}
export const preview = Effect.void.pipe(Effect.provide(A.Default), Effect.provide(B.Default))
`,
	},
	{
		rule: "effecttsgo/obsolete-match-import",
		kind: "src",
		code: `import { Effect } from "effect"
// @ts-expect-error - @effect/match is obsolete in v4
import * as Match from "@effect/match"

export const preview = Effect.sync(() => Match)
`,
	},
	{
		rule: "effecttsgo/obsolete-schema-import",
		kind: "src",
		code: `import { Effect } from "effect"
// @ts-expect-error - @effect/schema is obsolete in v4
import * as S from "@effect/schema/Schema"

export const preview = Effect.sync(() => S)
`,
	},
	{
		rule: "effecttsgo/outdated-api",
		kind: "src",
		code: `import { Effect } from "effect"

export const preview = Effect.gen(function*() {
  // @ts-expect-error
  return yield* Effect.runtime()
})
`,
	},
	{
		rule: "effecttsgo/overridden-schema-constructor",
		kind: "src",
		code: `import * as Schema from "effect/Schema"

export class User extends Schema.Class<User>("User")({ name: Schema.String }) {
  constructor(readonly input: { name: string }) { super(input) }
}
`,
	},
	{
		rule: "effecttsgo/promise-in-effect-success",
		kind: "src",
		code: `import { Effect } from "effect"

declare const save: (value: number) => Promise<void>

export const preview = Effect.succeed(1).pipe(Effect.map(save))
`,
	},
	{
		rule: "effecttsgo/schema-class-object-literal",
		kind: "src",
		code: `import { Schema } from "effect"

export class User extends Schema.Class<User, { readonly brand: unique symbol }>("User")({ name: Schema.String }) {}
export const user = User.make({ name: "a" })
export const copy: User = { ...user }
export const renamed = User.make({ ...user, name: "b" })
`,
	},
	{
		rule: "effecttsgo/schema-literal-non-finite",
		kind: "src",
		code: `import { Schema } from "effect"

export const InvalidStatus = Schema.Literals([0, 1, NaN])
`,
	},
	{
		rule: "effecttsgo/schema-opaque-instance-member",
		kind: "src",
		code: `import { Schema } from "effect"

class User extends Schema.Opaque<User>()(Schema.Struct({ name: Schema.String })) {
  displayName = "User"
  greet() {
    return \`Hello, \${this.displayName}\`
  }
}
`,
	},
	{
		rule: "anti-slop-effect/no-manual-effect-error-tag",
		kind: "src",
		code: `import { Effect } from "effect";

declare const load: Effect.Effect<number, { readonly _tag: "Missing" } | { readonly _tag: "Denied" }>;

export const safe = load.pipe(
	Effect.catch((error) => (error._tag === "Missing" ? Effect.succeed(0) : Effect.fail(error))),
);
`,
	},
	{
		rule: "anti-slop-effect/no-manual-tag-comparison",
		kind: "src",
		code: `type Delivery = { readonly _tag: "Sent" } | { readonly _tag: "Lost" };

export const label = (delivery: Delivery) => {
	switch (delivery._tag) {
		case "Sent":
			return "sent";
		case "Lost":
			return "lost";
	}
};
`,
	},
	{
		rule: "anti-slop-effect/no-manual-tagged-construction",
		kind: "src",
		code: `export const sent = { _tag: "Sent", at: 1 };
`,
	},
	{
		rule: "anti-slop-effect/no-manual-tagged-type",
		kind: "src",
		code: `export type Sent = { readonly _tag: "Sent"; readonly at: number };
`,
	},
	{
		rule: "anti-slop-effect/no-service-constructor-imports",
		kind: "src",
		code: `import { makeLedger } from "./ledger-service.ts";

export const ledger = makeLedger();
`,
	},
	{
		rule: "anti-slop-effect/prefer-effect-match",
		kind: "src",
		code: `export const label = (state: "idle" | "busy" | "done") =>
	state === "idle" ? "Idle" : state === "busy" ? "Busy" : "Done";
`,
	},
	{
		rule: "anti-slop-effect/prefer-tagged-error-handling",
		kind: "src",
		code: `import { Effect, Predicate } from "effect";

declare const load: Effect.Effect<number, { readonly _tag: "Missing" } | { readonly _tag: "Denied" }>;

export const safe = load.pipe(
	Effect.catch((error) => (Predicate.isTagged(error, "Missing") ? Effect.succeed(0) : Effect.fail(error))),
);
`,
	},
	{
		rule: "anti-slop-effect/require-cause-when-narrowing",
		kind: "src",
		code: `import { Effect, Schema } from "effect";

class Offline extends Schema.TaggedError<Offline>()("Offline", {}) {}

declare const load: Effect.Effect<number, "down">;

export const safe = load.pipe(Effect.mapError(() => new Offline()));
`,
	},
	{
		rule: "anti-slop-effect/require-operation-span",
		kind: "src",
		code: `import { Context, Effect } from "effect";

interface LedgerApi {
	readonly total: (amount: number) => Effect.Effect<number>;
}

export class Ledger extends Context.Service<Ledger, LedgerApi>()("ratlint/Ledger", {
	make: Effect.gen(function* () {
		yield* Effect.void;
		return { total: (amount: number) => Effect.gen(function* () { return yield* Effect.succeed(amount); }) };
	}),
}) {}
`,
	},
	{
		rule: "anti-slop/max-ternary-depth",
		kind: "src",
		code: `export const size = (n: number) => (n > 9 ? "big" : n > 5 ? "mid" : n > 1 ? "small" : "none");
`,
	},
	{
		rule: "anti-slop/no-array-filter-map",
		kind: "src",
		code: `export const names = (users: readonly { on: boolean; name: string }[]) =>
	users.filter((user) => user.on).map((user) => user.name);
`,
	},
	{
		rule: "anti-slop/no-chained-type-assertions",
		kind: "src",
		code: `export const text = 1 as unknown as string;
`,
	},
	{
		rule: "anti-slop/no-conditional-empty-object-spread",
		kind: "src",
		code: `export const query = (page: number | undefined) => ({ sort: "new", ...(page === undefined ? {} : { page }) });
`,
	},
	{
		rule: "anti-slop/no-known-value-widening",
		kind: "src",
		code: `export const limits: Record<string, number> = { free: 1, paid: 10 };
const port: unknown = 8080;
export { port };
`,
	},
	{
		rule: "anti-slop/no-object-parameters",
		kind: "src",
		code: `export const keys = (value: object) => Object.keys(value);
`,
	},
	{
		rule: "anti-slop/no-reduce-accumulator-copy",
		kind: "src",
		code: `export const flat = (rows: readonly number[][]) => rows.reduce<number[]>((all, row) => all.concat(row), []);
`,
	},
	{
		rule: "anti-slop/no-reflect-apply",
		kind: "src",
		code: `export const call = (run: (n: number) => number) => Reflect.apply(run, undefined, [1]);
`,
	},
	{
		rule: "anti-slop/no-reflect-get",
		kind: "src",
		code: `export const read = (user: { name: string }) => Reflect.get(user, "name");
`,
	},
	{
		rule: "anti-slop/no-runtime-typeof",
		kind: "src",
		code: `export const isText = (value: string | number) => typeof value === "string";
`,
	},
	{
		rule: "anti-slop/no-shape-in-symbol-names",
		kind: "src",
		code: `export interface UserShape {
	readonly name: string;
}
`,
	},
	{
		rule: "anti-slop/no-unknown-parameters",
		kind: "src",
		code: `export const show = (value: unknown) => String(value);
`,
	},
	{
		rule: "anti-slop/no-unknown-returns",
		kind: "src",
		code: `export const parse = (text: string): unknown => JSON.parse(text);
`,
	},
	{
		rule: "anti-slop/no-unknown-type-aliases",
		kind: "src",
		code: `export type Payload = unknown;
`,
	},
	{
		rule: "anti-slop/no-unsafe-dictionary-type",
		kind: "src",
		code: `export type Headers = Record<string, unknown>;
`,
	},
	{
		rule: "anti-slop/no-widen-then-assert",
		kind: "src",
		code: `export const run = () => {
	const value: unknown = { id: "a" };
	return value as { id: string };
};
`,
	},
	{
		rule: "anti-slop/require-safety-comment-for-type-assertion",
		kind: "src",
		code: `declare const text: string;
export const id = text as "a";
`,
	},
	{
		rule: "effecttsgo/abort-controller-in-effect",
		kind: "src",
		code: `import { Effect } from "effect";

export const signal = Effect.fn("Canary.signal")(function* () {
  yield* Effect.void;
  return new AbortController().signal;
});
`,
	},
	{
		rule: "effecttsgo/any-unknown-in-error-context",
		kind: "src",
		code: `import { Effect } from "effect";

export const loose = Effect.fn("Canary.loose")(function* () {
  return yield* Effect.fail<any>("boom");
});
`,
	},
	{
		rule: "effecttsgo/async-function",
		kind: "src",
		code: `export const later = async (amount: number) => amount + 1;
`,
	},
	{
		rule: "effecttsgo/catch-die-to-or-die",
		kind: "src",
		code: `import { Effect } from "effect";

declare const readConfig: Effect.Effect<string, Error>;

export const program = readConfig.pipe(Effect.catch((error) => Effect.die(error)));
`,
	},
	{
		rule: "effecttsgo/catch-unfailable-effect",
		kind: "src",
		code: `import { Effect } from "effect";

export const preview = Effect.succeed(1).pipe(
  Effect.catch(() => Effect.fail("never" as const))
);
`,
	},
	{
		rule: "effecttsgo/crypto-random-uuid",
		kind: "src",
		code: `export const mint = () => crypto.randomUUID();
`,
	},
	{
		rule: "effecttsgo/crypto-random-uuid-in-effect",
		kind: "src",
		code: `import { Effect } from "effect";

export const mint = Effect.fn("Canary.mint")(function* () {
  yield* Effect.void;
  return crypto.randomUUID();
});
`,
	},
	{
		rule: "effecttsgo/deterministic-keys",
		kind: "src",
		code: `import { Context } from "effect";

export class Ledger extends Context.Service<Ledger, { readonly total: number }>()(
  "Canary/Ledger"
) {}
`,
	},
	{
		rule: "effecttsgo/error-payload-shadows-name",
		kind: "src",
		code: `import { Schema } from "effect";

export class ToolNotFound extends Schema.TaggedError<ToolNotFound>()(
  "ToolNotFound",
  { name: Schema.String }
) {}
`,
	},
	{
		rule: "effecttsgo/extends-native-error",
		kind: "src",
		code: `export class PlantedError extends Error {}
`,
	},
	{
		rule: "effecttsgo/floating-effect",
		kind: "src",
		code: `import { Effect } from "effect";

export const write = Effect.fn("Canary.write")(function* (
  update: Effect.Effect<void>
) {
  update;
  yield* Effect.void;
});
`,
	},
	{
		rule: "effecttsgo/floating-effect-in-vitest",
		kind: "test",
		code: `import { it } from "@effect/vitest";
import { Effect } from "effect";

it("never runs", () => Effect.void);
`,
	},
	{
		rule: "effecttsgo/global-console",
		kind: "src",
		code: `export const say = (text: string) => console.log(text);
`,
	},
	{
		rule: "effecttsgo/global-console-in-effect",
		kind: "src",
		code: `import { Effect } from "effect";

export const say = Effect.fn("Canary.say")(function* (text: string) {
  yield* Effect.void;
  console.log(text);
});
`,
	},
	{
		rule: "effecttsgo/global-date",
		kind: "src",
		code: `export const stamp = () => Date.now();
`,
	},
	{
		rule: "effecttsgo/global-date-in-effect",
		kind: "src",
		code: `import { Effect } from "effect";

export const stamp = Effect.fn("Canary.stamp")(function* () {
  yield* Effect.void;
  return Date.now();
});
`,
	},
	{
		rule: "effecttsgo/global-error-in-effect-catch",
		kind: "src",
		code: `import { Effect } from "effect";

declare const toError: (cause: unknown) => Error;

export const load = Effect.try({
  catch: (cause) => toError(cause),
  try: () => 1,
});
`,
	},
	{
		rule: "effecttsgo/global-error-in-effect-failure",
		kind: "src",
		code: `import { Effect } from "effect";

export const boom = Effect.fail(new Error("boom"));
`,
	},
	{
		rule: "effecttsgo/global-fetch",
		kind: "src",
		code: `export const load = (url: string) => fetch(url);
`,
	},
	{
		rule: "effecttsgo/global-fetch-in-effect",
		kind: "src",
		code: `import { Effect } from "effect";

export const load = Effect.fn("Canary.load")(function* (url: string) {
  return yield* Effect.promise(() => fetch(url));
});
`,
	},
	{
		rule: "effecttsgo/global-random",
		kind: "src",
		code: `export const roll = () => Math.random();
`,
	},
	{
		rule: "effecttsgo/global-random-in-effect",
		kind: "src",
		code: `import { Effect } from "effect";

export const roll = Effect.fn("Canary.roll")(function* () {
  yield* Effect.void;
  return Math.random();
});
`,
	},
	{
		rule: "effecttsgo/global-timers",
		kind: "src",
		code: `export const later = (run: () => void) => setTimeout(run, 100);
`,
	},
	{
		rule: "effecttsgo/global-timers-in-effect",
		kind: "src",
		code: `import { Effect } from "effect";

export const later = Effect.fn("Canary.later")(function* (run: () => void) {
  yield* Effect.void;
  setTimeout(run, 100);
});
`,
	},
	{
		rule: "effecttsgo/instance-of-schema",
		kind: "src",
		code: `import { Schema } from "effect";

class Person extends Schema.Class<Person>("Person")({ name: Schema.String }) {}

export const isPerson = (value: unknown) => value instanceof Person;
`,
	},
	{
		rule: "effecttsgo/leaking-requirements",
		kind: "src",
		code: `import { Context, type Effect } from "effect";

class Disk extends Context.Service<
  Disk,
  { readonly write: (text: string) => Effect.Effect<void> }
>()("ratlint/leakingRequirements/Disk") {}

export class Cache extends Context.Service<
  Cache,
  {
    readonly read: Effect.Effect<string, never, Disk>;
    readonly save: () => Effect.Effect<void, never, Disk>;
  }
>()("ratlint/leakingRequirements/Cache") {}
`,
	},
	{
		rule: "effecttsgo/missing-effect-context",
		kind: "src",
		code: `import { Context, Effect } from "effect";

class Ledger extends Context.Service<Ledger, { readonly total: number }>()(
  "ratlint/missingEffectContext/Ledger"
) {}

// @ts-expect-error -- planted missing requirement
export const total: Effect.Effect<number> = Ledger.pipe(Effect.map((ledger) => ledger.total));
`,
	},
	{
		rule: "effecttsgo/missing-effect-error",
		kind: "src",
		code: `import { type Effect, Schema } from "effect";

class Boom extends Schema.TaggedError<Boom>()("Boom", {}) {}

declare const risky: Effect.Effect<number, Boom>;

// @ts-expect-error -- planted missing error
export const safe: () => Effect.Effect<number> = () => risky;
`,
	},
	{
		rule: "effecttsgo/missing-layer-context",
		kind: "src",
		code: `import { Context, type Layer } from "effect";

class Ledger extends Context.Service<Ledger, { readonly total: number }>()(
  "ratlint/missingLayerContext/Ledger"
) {}

declare const layer: Layer.Layer<Ledger, never, Ledger>;

// @ts-expect-error -- planted missing layer requirement
export const provided: Layer.Layer<Ledger> = layer;
`,
	},
	{
		rule: "effecttsgo/new-promise",
		kind: "src",
		code: `export const settled = new Promise<number>((resolve) => resolve(1));
`,
	},
	{
		rule: "effecttsgo/node-builtin-import",
		kind: "src",
		code: `import { readFileSync } from "node:fs";

export const load = (file: string) => readFileSync(file, "utf-8");
`,
	},
	{
		rule: "effecttsgo/prefer-schema-tagged-error",
		kind: "src",
		code: `import { Data } from "effect";

export class NotFound extends Data.TaggedError("NotFound")<{
  readonly id: string;
}> {}
`,
	},
	{
		rule: "effecttsgo/process-env-in-effect",
		kind: "src",
		code: `import { Effect } from "effect";

export const port = Effect.fn("Canary.port")(function* () {
  yield* Effect.void;
  return process.env["PORT"];
});
`,
	},
	{
		rule: "effecttsgo/race-first-with-sleep-to-timeout",
		kind: "src",
		code: `import { Effect } from "effect";

declare const request: Effect.Effect<string, "failed">;

export const result = Effect.raceFirst(
  request,
  Effect.sleep("5 seconds").pipe(Effect.andThen(Effect.fail("late" as const)))
);
`,
	},
	{
		rule: "effecttsgo/redundant-map-error",
		kind: "src",
		code: `import { Effect, Schema } from "effect";

declare const first: Effect.Effect<number, "first">;
declare const second: Effect.Effect<string, "second">;

class RepoError extends Schema.TaggedError<RepoError>()("RepoError", {
  cause: Schema.String,
}) {}

export const program = Effect.gen(function* () {
  yield* first.pipe(Effect.mapError((cause) => new RepoError({ cause })));
  return yield* second.pipe(Effect.mapError((cause) => new RepoError({ cause })));
});
`,
	},
	{
		rule: "effecttsgo/redundant-or-die",
		kind: "src",
		code: `import { Effect } from "effect";

declare const first: Effect.Effect<number, "first">;
declare const second: Effect.Effect<string, "second">;

export const program = Effect.gen(function* () {
  yield* first.pipe(Effect.orDie);
  return yield* second.pipe(Effect.orDie);
});
`,
	},
	{
		rule: "effecttsgo/return-effect-in-gen",
		kind: "src",
		code: `import { Effect } from "effect";

export const nested = Effect.fn("Canary.nested")(function* () {
  yield* Effect.void;
  return Effect.succeed(1);
});
`,
	},
	{
		rule: "effecttsgo/run-effect-inside-effect",
		kind: "src",
		code: `import { Effect } from "effect";

export const nested = Effect.fn("Canary.nested")(function* () {
  yield* Effect.void;
  return Effect.runSync(Effect.succeed(1));
});
`,
	},
	{
		rule: "effecttsgo/schema-sync-in-effect",
		kind: "src",
		code: `import { Effect, Schema } from "effect";

const Amount = Schema.Struct({ amount: Schema.Finite });

export const parse = Effect.fn("Canary.parse")(function* (input: unknown) {
  yield* Effect.void;
  return Schema.decodeUnknownSync(Amount)(input);
});
`,
	},
	{
		rule: "effecttsgo/timeout-catch-tag-to-timeout-or-else",
		kind: "src",
		code: `import { Effect } from "effect";

declare const fetchQuote: Effect.Effect<string>;

export const quote = fetchQuote.pipe(
  Effect.timeout("5 seconds"),
  Effect.catchTag("TimeoutError", () => Effect.succeed("cached quote"))
);
`,
	},
	{
		rule: "effecttsgo/try-catch-in-effect-gen",
		kind: "src",
		code: `import { Effect } from "effect";

export const parse = Effect.fn("Canary.parse")(function* (text: string) {
  yield* Effect.void;
  try {
    return BigInt(text);
  } catch {
    return 0n;
  }
});
`,
	},
	{
		rule: "effecttsgo/unknown-in-effect-catch",
		kind: "src",
		code: `import { Effect } from "effect";

export const load: Effect.Effect<number, unknown> = Effect.try({
  catch: (cause) => cause,
  try: () => 1,
});
`,
	},
	{
		rule: "effecttsgo/unsafe-effect-type-assertion",
		kind: "src",
		code: `import type { Effect } from "effect";

declare const program: Effect.Effect<string, "boom">;

export const narrowed = program as Effect.Effect<string>;
`,
	},
	{
		rule: "no-comments/directive-reason",
		kind: "src",
		code: `// oxlint-disable-next-line no-debugger
debugger;
`,
	},
	{
		rule: "rat-stack-patterns/acquire-release-constructs-in-acquire-body",
		kind: "src",
		code: `import { Effect } from "effect";

declare const openPool: () => { readonly end: () => void };

export const pool = Effect.suspend(() => {
	const made = openPool();
	return Effect.acquireRelease(Effect.succeed(made), (open) => Effect.sync(() => open.end()));
});
`,
	},
	{
		rule: "rat-stack-patterns/effect-try-needs-catch",
		kind: "src",
		code: `import { Effect } from "effect";

export const parse = (text: string) => Effect.try(() => BigInt(text));
`,
	},
	{
		rule: "rat-stack-patterns/hoist-schema-compile",
		kind: "src",
		code: `import { Schema } from "effect";

export const isUser = (input: string) => Schema.is(Schema.Struct({ name: Schema.String }))(input);
`,
	},
	{
		rule: "rat-stack-patterns/no-hand-rolled-hex",
		kind: "src",
		code: `export const hex = (bytes: number[]) => bytes.map((byte) => byte.toString(16).padStart(2, "0"));
`,
	},
	{
		rule: "rat-stack-patterns/no-module-level-mutable-state",
		kind: "src",
		code: `let count = 0;
export const next = () => ++count;
`,
	},
	{
		rule: "rat-stack-patterns/no-sleep-in-loop",
		kind: "src",
		code: `import { Effect } from "effect";

export const poll = Effect.fn("poll")(function* () {
	for (;;) {
		yield* Effect.sleep("1 second");
	}
});
`,
	},
	{
		rule: "rat-stack-patterns/tagged-error-no-message-only",
		kind: "src",
		code: `import { Schema } from "effect";

export class Refused extends Schema.TaggedError<Refused>()("Refused", { message: Schema.String }) {}
`,
	},
	{
		rule: "anti-slop/no-module-mocking",
		kind: "test",
		code: `import { vi } from "vitest";

vi.mock("./ledger-service.ts");
`,
	},
	{
		rule: "effect-tests/no-manual-effect-runtime-in-tests",
		kind: "test",
		code: `import { Effect } from "effect";
import { expect, test } from "vitest";

test("runs by hand", async () => {
	expect(await Effect.runPromise(Effect.succeed(1))).toBe(1);
});
`,
	},
	{
		rule: "landmines/no-fixed-sleep",
		kind: "test",
		code: `import { test } from "vitest";

test("waits", async () => {
	await Bun.sleep(100);
});
`,
	},
	{
		rule: "landmines/no-flake-masking",
		kind: "test",
		code: `import { test } from "vitest";

test("retries", { retry: 2 }, async () => {});
`,
	},
	{
		rule: "landmines/no-flake-masking-timeout",
		kind: "test",
		code: `import { test } from "vitest";

test("is slow", async () => {}, 60_000);
`,
	},
	{
		rule: "landmines/no-test-doubles",
		kind: "test",
		code: `import { vi } from "vitest";

export const save = vi.fn(() => 1);
`,
	},
	{
		rule: "landmines/no-unsignaled-poll",
		kind: "test",
		code: `import { expect, vi } from "vitest";

declare const spy: () => void;

await vi.waitFor(() => expect(spy).toHaveBeenCalled());
`,
	},
];
