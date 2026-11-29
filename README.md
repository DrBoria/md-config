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
| `products`     | The three `@md-code/*-uniqueness` rules. Exposes `products.configure({ root, utilsFolder, componentsFolder, entitiesRoots })`. Empty (`[]`, and `configure()` returns `[]`) when the three tools are not installed, and always empty when `LINT_PRODUCTS=0`                                                                      |

The scan scope of a repository is stated in the **repository's own ESLint
config**: one list in its `eslint.config.js` / `eslint.config.cjs`, and whatever
else needs it reads it from there (a CLI run's `--ignore` flags, for instance).
`base` ships only generic ignores — build outputs, generated configs — and knows
nothing about any particular repository. `base` does not load
`@md-code/follow-architecture` at all.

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
