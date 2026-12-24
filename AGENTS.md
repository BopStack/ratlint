# ratlint

Shared lint rules. Every BopStack repository pins a commit of this one, so a rule change reaches a repository only when it moves its pin. See `README.md`.

- Gate: `bun run check`, then commit `lib/` with the change that produced it. `bun run smoke` tests the last commit.
- Never edit `vendor/ratstack` by hand. Add the edit to `scripts/sync.ts` and run `bun run sync`.
- A rule enters `src/rules.ts` together with its violation in `test/plants.ts`.
- Turning a rule off or down to a warning is Bruno's decision.
