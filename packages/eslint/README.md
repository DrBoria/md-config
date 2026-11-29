# `@md/eslint`

Shared ESLint **flat** configs. Each entry is an array of config objects, used
directly:

```js
// eslint.config.cjs
const nextConfig = require("@md/eslint/next");

module.exports = [...nextConfig];
```

| Export | What it is |
| --- | --- |
| `@md/eslint/base` | `eslint:recommended`, `@typescript-eslint` recommended + stylistic (type-checked), `anti-trojan-source`, every `security/*` rule at `error`, `import` |
| `@md/eslint/node` | `base` + Node globals |
| `@md/eslint/next` | `base` + browser globals (what the React packages extend) |
| `@md/eslint/browser` | `base` + browser globals and `React`/`JSX` |
| `@md/eslint/react-native` | `base` only — the React Native preset (`@react-native-community/eslint-config`) is currently commented out |
| `@md/eslint/architecture` | The `@md-code/follow-architecture` rule pre-wired against `architecture.yaml` |
| `@md/eslint/products` | The three uniqueness rules (`utils`/`entities`/`components`) as one fragment, plus `products.configure()` |

## Install

```bash
pnpm add -D @md/eslint eslint
```

`@md/eslint/architecture` needs `@md-code/follow-architecture`; `products` needs
the three `@md-code/*-uniqueness` rules. All four are regular dependencies of
this package (`^0.3.0`).

## `architecture.js`

```js
const followArchitecture = require("@md-code/follow-architecture");

module.exports = [{
	files: ["**/*.ts", "**/*.tsx"],
	plugins: { "md-code": followArchitecture },
	rules: {
		"md-code/follow-architecture": ["error", {
			config: "architecture.yaml",   // resolved by walking up from each linted file
			ignoreDirs: [],                // FA's own IGNORE_DIRS
			exportPath: false,             // opt-in overview HTML
		}],
	},
}];
```

`architecture.yaml` is named **relative** to the project root on purpose: the
rule walks up from each linted file (`findRepoRoot`), so the same file works in
any project that installs this package.

## `products.js`

```js
// eslint.config.js of a consumer project
const products = require("@md/eslint/products");

module.exports = [
	...products.configure({
		root: __dirname,
		utilsFolder: ["src/lib"],
		componentsFolder: ["src/components"],
		entitiesRoots: ["src"],
	}),
];
```

Every rule option is forwarded through the `configure()` overrides
(`utilsOptions`, `entitiesOptions`, `componentsOptions`, `root`, `ignores`,
`utilsFolder`, `componentsFolder`, `entitiesRoots`, `exportDir`). Three things
are set for you and cannot be overridden by accident: `overviewPath: false`
(per-package lint never renders HTML), `exportPath` (catalogues land in
`exportDir`, skipped when `exportDir` is `false`) and `files`/parser (these
rules read the sources themselves; ESLint only parses the file in front of it).

`products.js` returns `[]` when `LINT_PRODUCTS=0`, which is how a repository
turns the per-package phase off and runs the rules once over the whole tree.
