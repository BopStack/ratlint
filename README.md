# ratlint

[Ratstack](https://github.com/joelhooks/rat-stack)'s TypeScript rules as one pinned oxlint setup for BopStack repositories. A repository installs one package and gets the rules, the linter and the Effect checks at versions that work together.

## Adopt it in a repository

1. Install a commit of this repository. Remove the repository's own `oxlint`, `oxlint-tsgolint` and `@effect/tsgo` first: ratlint brings the matching versions.

   ```sh
   bun add -d github:BopStack/ratlint#<commit>
   ```

2. Add `oxlint.config.ts`:

   ```ts
   import { ratlint } from "@bopstack/ratlint";

   export default ratlint();
   ```

3. Add the script `"lint": "ratlint ."` and run it in CI.
4. Record the existing violations once with `bun run lint --suppress-all`, and commit `oxlint-suppressions.json`.

From then on a new violation fails. A fixed one fails too, until `bun run lint --prune-suppressions` takes it out of the record, so the count only goes down.

## Options

| Option | Use |
| --- | --- |
| `source` | Globs of runtime source. Default `["**/src/**"]` |
| `ignorePatterns` | Generated code and installed components |
| `rules` | Repository rules, which win over ratlint's |
| `extends`, `plugins`, `jsPlugins`, `overrides` | Passed to oxlint |

## What it enforces

`src/rules.ts` is the list. Rules in `everywhere` cover the whole repository. Rules in `source` cover runtime source only: tests and scripts may use `async`, `node:` modules, `console` and `Date`.

These ratstack rules are left out on purpose:

| Rule | Reason |
| --- | --- |
| `no-comments/no-comments` | Our comments carry field meanings, ticket numbers and workarounds. Lint overrides and type assertions still need a reason |
| `anti-slop/require-readable-spacing` | The formatter owns layout |
| `xstate-effect/*`, `watch-effect-actors` | We use effect-machine |
| `rat-stack-boundaries/*` and the rest of `rat-stack-patterns` | Tied to ratstack's own packages, site or Workers |
| `effecttsgo/effect-fn-opportunity` | It depends on a compiler option that oxlint cannot pass, so it would never fire |
| `effecttsgo/unstable-api-usage`, `experimental-api-usage`, `duplicate-package` | They need a per-repository allow list that oxlint cannot pass |

## Change it

- `bun run check` builds, typechecks, lints and tests. Commit `lib/`: repositories install from git, where nothing builds it.
- `bun run sync <commit>` moves to another ratstack commit. It stops when upstream changed a line we edit.
- `test/canary.test.ts` plants one violation per rule and fails when a rule stops firing, or has no plant.
- `bun run smoke` installs the committed HEAD into an empty repository and walks it through the steps above.
- `@effect/tsgo` supports only certain `oxlint` and `tsrs` versions, listed in its README. Move the three together.
