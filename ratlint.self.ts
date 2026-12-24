/** ratlint on itself. Not named `oxlint.config.ts`: oxlint would load that file from a consumer's node_modules. */
import { ratlint } from "./lib/preset.js";

export default ratlint({ ignorePatterns: ["vendor/**", "lib/**", "test/plants.ts"] });
