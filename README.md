# @md-code/config

ESLint, TypeScript and Stylelint presets shared by the `@md-code` packages —
installed from npm instead of being copied.

One package, three subpaths:

| Subpath                           | What it is                                                                                         |
| --------------------------------- | -------------------------------------------------------------------------------------------------- |
| `@md-code/config/eslint`          | ESLint flat configs (`base`, `browser`, `next`, `node`, `products`, `reactNative`)                 |
| `@md-code/config/tsconfig/*.json` | TypeScript configs (`base`, `react`, `next`, `react-native`)                                       |
| `@md-code/config/stylelint`       | Stylelint config for `styled-components` sources (`postcss-styled-syntax`)                         |

`@md-code/utils-uniqueness`, `@md-code/entities-uniqueness` and
`@md-code/component-uniqueness` are consumed from npm (`^0.3.0`) and are not part
of this repository. They are **optional peers**: this package is the config those
tools are linted _with_, so it does not depend on them. Installing `@md-code/config`
is enough for `tsconfig`, `stylelint` and the ESLint configs `base`, `browser`,
`node`, `next` and `reactNative`; the `products` config needs the tools installed
in the project that uses it.

The architecture rule (`@md-code/follow-architecture`) is **not** part of this
package. It is a plain ESLint plugin: a repository that wants it adds the plugin
and the rule in its own ESLint config.

## Install

```bash
pnpm add -D @md-code/config

# only for the `products` ESLint config
pnpm add -D @md-code/utils-uniqueness @md-code/entities-uniqueness @md-code/component-uniqueness
```

The repository has no build step — the presets are shipped as-is.

## eslint

CommonJS:

```js
// eslint.config.cjs
const { base, products } = require("@md-code/config/eslint");

module.exports = [...base, ...products];
```

ES modules:

```js
// eslint.config.mjs
import { base } from "@md-code/config/eslint";

export default [...base];
```

Names and what each one contains:

| Name           | Contents                                                                                                                                                                                                                                                                                                                         |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `base`         | The rules everyone gets: `eslint:recommended` + typescript-eslint `recommended-type-checked` and `stylistic-type-checked` (type-aware, `project: true`), the `anti-trojan-source` and `security` plugins, `import` ordering and type-import rules, the repo-wide `ignores` (build outputs and configs) |
| `browser`      | `base` + `globals.browser`                                                                                                                                                                                                                                                                                                       |
| `node`         | `base` + `globals.node`                                                                                                                                                                                                                                                                                                          |
| `next`         | `base` + `globals.browser`, for Next.js sources                                                                                                                                                                                                                                                                                  |
| `reactNative`  | `base`, for React Native sources (the RN preset itself is commented out)                                                                                                                                                                                                                                                         |
| `products`     | The three `@md-code/*-uniqueness` rules. Exposes `products.configure({ root, utilsFolder, componentsFolder, entitiesRoots, exportDir, indexPath })`. Empty (`[]`, and `configure()` returns `[]`) when the three tools are not installed, and always empty when `LINT_PRODUCTS=0`                                                                      |

The scan scope of a repository is stated in the **repository's own ESLint
config**: one list in its `eslint.config.js` / `eslint.config.cjs`, and whatever
else needs it reads it from there (a CLI run's `--ignore` flags, for instance).
`base` ships only generic ignores — build outputs, generated configs — and knows
nothing about any particular repository. `base` does not load
`@md-code/follow-architecture` at all.

### Index

The three products read and write ONE shared file index instead of walking the
repository on every lint. Where it lives is a config question, answered once:

```js
// eslint.config.cjs
module.exports = products.configure({
	root: __dirname,
	exportDir: "reports", // the folder the catalogues go to
	// indexPath: "reports/index/file-index.jsonl", // the default, spelled out
});
```

- **`indexPath`** — the index file, relative to `root` or absolute. It is passed to
  all three rules (a per-tool `indexPath` inside `utilsOptions` / `entitiesOptions` /
  `componentsOptions` still wins if a tool has to keep a file of its own).
  `indexPath: false` turns the index off.
- **The default** — `<exportDir>/index/file-index.jsonl`: the reports folder you
  passed, never a cache directory of ours (a project without turbo has no `.turbo`).
  A config that names **neither** `indexPath` nor a string `exportDir` gets the error
  ``no index path: set `indexPath` or `exportDir` in the ESLint config``, not a guessed
  path.
- **Warming it** — a cold index is not built inside the editor's ESLint server: each
  rule reports the file as unchecked and says so once per run
  (`… is not built or is out of date for this workspace; run "pnpm index:warm" …`).
  The warm run is `scripts/index-warm.mjs` in the repository that ships these tools:
  `node <tools>/scripts/index-warm.mjs --root <your repo>` (flags `--index <path|off>`,
  `--verbose`; no flag warms your repository by its own ESLint config). One run over a
  whole workspace, and every rule of every tool then answers from that one file — the
  tools' sections live side by side in it and a write of one keeps the others.

`LINT_PRODUCTS=0` (CI's per-package phase) turns the products off entirely: nothing is
read, nothing is written, and no warm run is asked for.

## tsconfig

```json
// tsconfig.json
{ "extends": "@md-code/config/tsconfig/react.json" }
```

Available: `base.json`, `react.json`, `next.json`, `react-native.json`.

## stylelint

```json
// .stylelintrc.json
{ "extends": "@md-code/config/stylelint" }
```

## License

Apache-2.0. See [LICENSE](./LICENSE).

## Repository

GitHub: <https://github.com/DrBoria/md-config> · License: Apache-2.0
