import { mkdir, mkdtemp, realpath, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { everywhere, source, type RuleSetting } from "../src/rules.ts";
import { plants, type Plant } from "./plants.ts";

const root = join(import.meta.dirname, "..");
const enabled = new Map<string, RuleSetting>(Object.entries({ ...everywhere, ...source }));

interface Finding {
	readonly file: string;
	readonly rule: string;
	readonly severity: string;
}

interface Report {
	readonly number_of_files: number;
	readonly diagnostics: readonly { readonly code?: string; readonly severity: string; readonly filename: string }[];
}

const slug = (rule: string) => rule.replaceAll("/", "__");
const fileOf = (plant: Plant) => `src/${slug(plant.rule)}${plant.kind === "test" ? ".test" : ""}.ts`;

/** `effecttsgo(async-function)` in a report is `effecttsgo/async-function` in the config. */
const ruleOf = (code: string) => code.replace(/^(.+)\((.+)\)$/, "$1/$2");

const lint = async (cwd: string): Promise<readonly Finding[]> => {
	const run = Bun.spawn(["bun", join(root, "bin/ratlint.js"), "--format", "json", "."], {
		cwd,
		stdout: "pipe",
		stderr: "pipe",
	});
	const [out, err] = await Promise.all([new Response(run.stdout).text(), new Response(run.stderr).text()]);
	await run.exited;
	const start = out.indexOf("{");
	if (start < 0) throw new Error(`oxlint printed no JSON:\n${out}\n${err}`);
	const report: Report = JSON.parse(out.slice(start));
	if (report.number_of_files === 0) throw new Error(`oxlint looked at no files:\n${out}`);
	return report.diagnostics.map((d) => ({ file: d.filename, rule: ruleOf(d.code ?? "none"), severity: d.severity }));
};

const clean = `import { Effect, Schema } from "effect";

export class TooManyRows extends Schema.TaggedError<TooManyRows>()("TooManyRows", {
	limit: Schema.Int,
	rows: Schema.Int,
}) {}

/** A comment is allowed: this one says the limit comes from the import API. */
const limit = 10_000;

export const checkImport = Effect.fn("Import.check")(function* (rows: number) {
	if (rows > limit) return yield* new TooManyRows({ limit, rows });

	return rows;
});
`;

const cleanTest = `import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { checkImport } from "./clean.ts";

it.effect("given few rows: should accept them", () =>
	Effect.gen(function* () {
		expect(yield* checkImport(1)).toBe(1);
	}),
);
`;

let repo = "";
let findings: readonly Finding[] = [];

beforeAll(async () => {
	repo = await realpath(await mkdtemp(join(tmpdir(), "ratlint-canary-")));
	await mkdir(join(repo, "node_modules/@bopstack"), { recursive: true });
	await symlink(root, join(repo, "node_modules/@bopstack/ratlint"));
	for (const name of ["effect", "@effect", "vitest", "@types"]) {
		await symlink(join(root, "node_modules", name), join(repo, "node_modules", name));
	}

	const files = new Map([
		["package.json", JSON.stringify({ name: "ratlint-canary", type: "module" })],
		[
			"tsconfig.json",
			JSON.stringify({ extends: join(root, "tsconfig.json"), include: ["src/**/*.ts", "scripts/**/*.ts"] }),
		],
		["oxlint.config.ts", 'import { ratlint } from "@bopstack/ratlint";\n\nexport default ratlint();\n'],
		["src/clean.ts", clean],
		["src/clean.test.ts", cleanTest],
		["src/ledger-service.ts", "export const makeLedger = () => 1;\n"],
	]);
	for (const plant of plants) {
		files.set(fileOf(plant), plant.code);
		if (plant.rule in source) {
			files.set(`scripts/${slug(plant.rule)}.ts`, plant.code);
			files.set(`src/${slug(plant.rule)}.scope.test.ts`, plant.code);
		}
	}
	for (const [file, text] of files) await Bun.write(join(repo, file), text);

	findings = await lint(repo);
}, 60_000);

afterAll(() => rm(repo, { recursive: true, force: true }));

describe("given one planted violation per rule", () => {
	test("should have a plant for every enabled rule and no other", () => {
		expect(plants.map((plant) => plant.rule).sort()).toEqual([...enabled.keys()].sort());
	});

	for (const plant of plants) {
		test(`${plant.rule}: should fire at its severity`, () => {
			const expected = [enabled.get(plant.rule)].flat()[0];
			const hits = findings.filter((f) => f.file === fileOf(plant) && f.rule === plant.rule);
			expect(hits.map((f) => f.severity)).toContain(expected === "warn" ? "warning" : expected);
		});
	}
});

describe("given a rule for runtime source only", () => {
	for (const rule of Object.keys(source)) {
		test(`${rule}: should stay quiet in scripts and tests`, () => {
			const outside = [`scripts/${slug(rule)}.ts`, `src/${slug(rule)}.scope.test.ts`];
			expect(findings.filter((f) => f.rule === rule && outside.includes(f.file))).toEqual([]);
		});
	}
});

describe("given clean code", () => {
	test("should report nothing", () => {
		expect(findings.filter((f) => f.file.startsWith("src/clean"))).toEqual([]);
	});
});
