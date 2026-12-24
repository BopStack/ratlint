import type { OxlintConfig } from "oxlint";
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
/** The whole oxlint config of a repository: `export default ratlint()` in `oxlint.config.ts`. */
export declare const ratlint: (options?: RatlintOptions) => OxlintConfig;
export default ratlint;
