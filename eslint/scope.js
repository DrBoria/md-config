"use strict";

// THE SCAN SCOPE OF THE md-starter REPOSITORY, stated once. The tool
// (`@md-code/follow-architecture`) ships none of it — `IGNORE_PATHS` there is
// empty — so the two callers that skip files read THIS list: the flat global
// `ignores` in `base.js` (every lint pass) and the architecture rule's `ignores`
// option (`packages/follow-architecture/eslint.products.config.mjs`); the CLI
// run gets the same entries as `--ignore` flags through
// `scripts/fa-ignore.mjs`. One list, three callers: a second copy would be a
// second scope, and a lint run and a scan run would quietly disagree.
//
// Paths and globs against the repo root: the deployable apps, the platform
// packages only they consume, the tooling scripts, and every JS file (the
// repository's sources are TypeScript — a `.js`, `.cjs` or `.mjs` here is a
// config or a build artifact, not contract code).
const REPOSITORY_IGNORE = Object.freeze([
	"apps/**",
	"packages/api/**",
	"packages/native/**",
	"packages/cli/**",
	"packages/infrastructure/**",
	"packages/stylelint/**",
	"scripts/**",
	"**/*.js",
	"**/*.cjs",
	"**/*.mjs",
]);

module.exports = { REPOSITORY_IGNORE };
