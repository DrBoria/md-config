// The three UNIQUENESS products, wired as ESLint rules for one package.
//
// Why these three and not the architecture rule: the architecture rule builds a
// repo-wide ts-morph state per PROCESS, so wiring it here would scan the whole
// workspace once per package — that is why it is a separate plugin a repository
// wires ONCE, in its own root ESLint config, which is what `lint` / `lint:overview`
// run. The uniqueness rules build their
// catalogues once per process too, but the catalogue itself is the shared file
// index, so a warm index makes the per-package cost a stat walk.
//
// Imported through the package entry point (`const { products } =
// require("@md-code/config/eslint")`), so a package config gets it from its
// devDependency, with no dependency edge inside a workspace.
//
// NO `root` IS PASSED. Each rule anchors the repository root on the file it is
// linting (`options.root || findRepoRoot(dirname(filename)) || findRepoRoot(cwd)`),
// which is the only value that is right in both worlds: the editor starts the
// eslint server in a package directory, the CLI may run anywhere, and the same
// `products.js` is consumed from `node_modules/@md-code/config/eslint/`. Deriving the
// root from THIS file worked only inside our monorepo: installed as
// `node_modules/@md-code/config/eslint/products.js` three levels up is the consumer's
// project root, not ours. A repository whose packages are repositories of their own
// says so where it is known — each package's `eslint.config.cjs` passes
// `products.configure({ root })`.
"use strict";

// The editor runs with the rules ON: a package config that spreads this file is
// what makes `@md-code/*-uniqueness` show up in VS Code out of the box.
//
// CI turns them OFF for the per-package phase (`LINT_PRODUCTS=0`, set by the
// root `lint` script and declared in `turbo.json`): in a fresh process every
// package would rebuild the catalogue from the 582 MB file index and parse the
// canon again — measured +30…72 s per package, +3.5 min for `pnpm lint`. The
// repo-wide products pass (`lint:products`) covers the same rules once, over the
// whole workspace, and writes the shared `reports/*-catalog.json`/HTML.
if (process.env.LINT_PRODUCTS === "0") {
	module.exports = [];
	module.exports.configure = () => [];
	return;
}

const fs = require("node:fs");
const path = require("node:path");

const tsParser = require("@typescript-eslint/parser");

// The three uniqueness tools are OPTIONAL peers (see `README.md`): this package is
// the config those tools are linted WITH, so it loads without them. With any of
// them missing there is nothing to wire, so `products` is an empty array and
// `configure()` returns one — a consumer that does not use these rules never has
// to install the tools.
const loadTools = () => {
	try {
		return {
			utilsUniqueness: require("@md-code/utils-uniqueness"),
			entitiesUniqueness: require("@md-code/entities-uniqueness"),
			componentUniqueness: require("@md-code/component-uniqueness"),
		};
	} catch {
		return null;
	}
};

const TOOLS = loadTools();

// `node_modules/@md-code/config/eslint/products.js` → three levels up is the consumer's
// project root. Used only to
// RECOGNISE the monorepo: `packages/utils` next to it exists here and nowhere
// else, so it tells "our workspace" apart from "installed into somebody's
// node_modules" without guessing from cwd.
const PACKAGE_ROOT = path.resolve(__dirname, "..", "..", "..");
const IN_MONOREPO = fs.existsSync(path.join(PACKAGE_ROOT, "packages", "utils"));

// One writer per artifact. The catalogues are repo-wide whatever package is being
// linted, so every package lint would write the SAME `reports/*-catalog.json` —
// and turbo runs the packages in parallel. The reports belong to the full-repo
// products pass; here each package gets a private file it may overwrite at will.
const packageName = () => {
	const rel = path.relative(PACKAGE_ROOT, process.cwd());
	const outside = rel === "" || rel.startsWith("..") || path.isAbsolute(rel);

	return outside ? "workspace" : rel.split(path.sep).join("-");
};

// Fixtures are INPUT to these rules, not product code: a deliberately duplicated
// sample in `tests/` must never be reported as a finding. Scoped to this fragment
// (`ignores` next to `files`), so the package's own rules still lint `tests/`.
// The consumer list is shorter on purpose: it must not silence the consumer's own
// test suites, and `reports/`/`.turbo/` are ours.
const MONOREPO = {
	ignores: [
		"**/node_modules/**",
		"**/dist/**",
		"**/build/**",
		"**/out/**",
		"**/coverage/**",
		"**/.turbo/**",
		"**/reports/**",
		"**/tests/**",
	],
	// The scan scope of the products config, verbatim: utils live in
	// `packages/utils`, components in the three UI layers, entities anywhere.
	utilsFolder: ["packages/utils"],
	componentsFolder: ["packages/components/atoms", "packages/components/molecules", "packages/sections"],
	entitiesRoots: ["."],
	// A per-package directory: the shared `reports/` belong to the full-repo pass.
	exportDir: `.turbo/lint/${packageName()}`,
};

// Installed as a dependency there is no `packages/utils` and no `.turbo/lint`:
// the catalogues go to a cache directory that every consumer ignores by default,
// and the canon folders are only a starting point — a real consumer names its own
// through `configure()` below, because no generic guess can be right.
const CONSUMER = {
	ignores: ["**/node_modules/**", "**/dist/**", "**/build/**", "**/out/**", "**/coverage/**", "**/.next/**"],
	utilsFolder: ["packages/utils"],
	componentsFolder: ["packages/components"],
	entitiesRoots: ["."],
	exportDir: "node_modules/.cache/@md-code/config",
};

const DEFAULTS = IN_MONOREPO ? MONOREPO : CONSUMER;

// Where the shared index lives when the caller names no path: inside the reports
// folder THEY passed (`exportDir`), never a `.turbo` directory of our own — a project
// without turbo has none, and a project that keeps its catalogues in `reports/` expects
// its index next to them. Same rule as `indexPathOf` in `@md-code/utils/node/index-cache`,
// spelled out here because this file must load on its own: the tools are optional peers and
// `@md-code/utils` is not a dependency of this package. It reads `overrides`, not the merged
// defaults on purpose — a DEFAULTS `exportDir` is a place we chose, not one the caller named.
const INDEX_SUBDIR = "index/file-index.jsonl";
// `false` is the way a repository spells "no index" for the architecture rule; the three
// uniqueness rules (whose schema this file must satisfy) spell it `"off"` — see the
// `indexPath` description in each rule. One spelling in the config, the right one per rule.
const indexPathOf = (overrides) => {
	const named = overrides.indexPath;
	if (named === false) return "off";
	if (typeof named === "string" && named.trim()) return named;
	const dir = typeof overrides.exportDir === "string" ? overrides.exportDir.trim().replace(/[\\/]+$/, "") : "";

	return dir ? `${dir}/${INDEX_SUBDIR}` : undefined;
};

// `configure()` is the seam for an outside consumer: everything repo-shaped
// (folders, where the catalogues go, an explicit `root`) is passed in, and the
// rest of the wiring — parser, plugin names, severities, one fragment — stays
// ours. `root` stays optional: the rules find it from the linted file.
const build = (overrides = {}) => {
	const opts = { ...DEFAULTS, ...overrides };
	// Decided once, for all three tools: one index per repository, or none. A per-tool
	// `indexPath` in `utilsOptions`/`entitiesOptions`/`componentsOptions` still wins — that
	// is the escape hatch for a tool kept on a file of its own.
	const indexPath = indexPathOf(overrides);
	const catalog = (name) => (opts.exportDir === false ? null : `${opts.exportDir}/${name}`);
	// The overview page of each product, when the caller asks for one — the repo-wide
	// pass wants all three (or none) from one switch. `overview` is a directory;
	// `false` (the default) writes no page.
	const overview = (name) => (opts.overview ? `${opts.overview}/${name}-overview.html` : false);
	const ruleOptions = (extra, name) => {
		const options = { ...extra, overviewPath: overview(name.replace("-catalog.json", "")) };

		if (opts.root) options.root = opts.root;
		if (options.indexPath === undefined && indexPath !== undefined) options.indexPath = indexPath;
		const exportPath = catalog(name);

		if (exportPath) options.exportPath = exportPath;

		return ["error", options];
	};

	return [
		{
			files: ["**/*.ts", "**/*.tsx"],
			ignores: opts.ignores,
			// No type-aware parserOptions on purpose: these rules read the sources
			// themselves, so ESLint only has to PARSE the file in front of it.
			languageOptions: {
				parser: tsParser,
				parserOptions: { ecmaVersion: "latest", sourceType: "module" },
			},
			plugins: {
				"md-code-utils": TOOLS.utilsUniqueness,
				"md-code-entities": TOOLS.entitiesUniqueness,
				"md-code-components": TOOLS.componentUniqueness,
			},
			rules: {
				"md-code-utils/utils-uniqueness": ruleOptions(
					{ ...opts.utilsOptions, utilsFolder: opts.utilsFolder },
					"utils-catalog.json",
				),
				"md-code-entities/entities-uniqueness": ruleOptions(
					{ ...opts.entitiesOptions, roots: opts.entitiesRoots, exclude: [] },
					"entities-catalog.json",
				),
				"md-code-components/component-uniqueness": ruleOptions(
					{ ...opts.componentsOptions, componentsFolder: opts.componentsFolder },
					"component-catalog.json",
				),
			},
		},
	];
};

const products = TOOLS ? build() : [];

// `products.configure({ root, utilsFolder, componentsFolder, exportDir, indexPath, ... })`
// returns a new flat-config array; the plain array export is the zero-config form.
products.configure = (overrides) => (TOOLS ? build(overrides) : []);

module.exports = products;
