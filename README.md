# @md-code/config

ESLint, TypeScript and Stylelint presets shared by the `@md-code` packages —
installed from npm instead of being copied.

One package, three subpaths:

| Subpath                           | What it is                                                                                         |
| --------------------------------- | -------------------------------------------------------------------------------------------------- |
| `@md-code/config/eslint`          | ESLint flat configs (`base`, `architecture`, `browser`, `next`, `node`, `products`, `reactNative`) |
| `@md-code/config/tsconfig/*.json` | TypeScript configs (`base`, `react`, `next`, `react-native`)                                       |
| `@md-code/config/stylelint`       | Stylelint config for `styled-components` sources (`postcss-styled-syntax`)                         |

`@md-code/follow-architecture`, `@md-code/utils-uniqueness`,
`@md-code/entities-uniqueness` and `@md-code/component-uniqueness` are consumed
from npm (`^0.3.0`) and are not part of this repository. They are **optional
peers**: this package is the config those tools are linted _with_, so it does not
depend on them. Installing `@md-code/config` is enough for `tsconfig`, `stylelint` and
the ESLint configs `base`, `browser`, `node`, `next` and `reactNative`; the
`architecture` and `products` configs need the tools installed in the project
that uses them.

## Install

```bash
pnpm add -D @md-code/config

# only for the `architecture` / `products` ESLint configs
pnpm add -D @md-code/follow-architecture @md-code/utils-uniqueness @md-code/entities-uniqueness @md-code/component-uniqueness
```

The repository has no build step — the presets are shipped as-is.

## eslint

CommonJS:

```js
// eslint.config.cjs
const { base, architecture, products } = require("@md-code/config/eslint");

module.exports = [...base, ...architecture, ...products];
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
| `architecture` | The `md-code/follow-architecture` rule, reading `architecture.yaml` from the linted project root. Built lazily: reading it without `@md-code/follow-architecture` installed throws `Cannot load the architecture config: install @md-code/follow-architecture`                                                                   |
| `browser`      | `base` + `globals.browser`                                                                                                                                                                                                                                                                                                       |
| `node`         | `base` + `globals.node`                                                                                                                                                                                                                                                                                                          |
| `next`         | `base` + `globals.browser`, for Next.js sources                                                                                                                                                                                                                                                                                  |
| `reactNative`  | `base`, for React Native sources (the RN preset itself is commented out)                                                                                                                                                                                                                                                         |
| `products`     | The three `@md-code/*-uniqueness` rules. Exposes `products.configure({ root, utilsFolder, componentsFolder, entitiesRoots })`. Empty (`[]`, and `configure()` returns `[]`) when the three tools are not installed, and always empty when `LINT_PRODUCTS=0`                                                                      |

`architecture` expects an `architecture.yaml` next to the linted project (the
rule walks up from each file). The tool ships no repository scope; the md-code
repositories state theirs ONCE in `eslint/scope.js` (`REPOSITORY_IGNORE`: the
apps, the platform packages, the tooling scripts, every JS file): `base` spreads
it into the flat `ignores`, the architecture rule gets it as its `ignores`
option, and a CLI run passes it as `--ignore` flags (md-starter's
`scripts/fa-ignore.mjs` prints them). Another repository replaces the list there.
`base` does not load `@md-code/follow-architecture` at all any more.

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
