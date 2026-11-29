# md-config

Shared configuration presets used by the `@md` / `@md-code` packages, extracted
from `md-starter` so they can be installed from npm instead of being copied.

One package, three subpaths:

| Subpath | What it is |
| --- | --- |
| `@md-code/config/eslint` | ESLint flat configs (`base`, `architecture`, `browser`, `next`, `node`, `products`, `reactNative`) |
| `@md-code/config/tsconfig/*.json` | TypeScript configs (`base`, `react`, `next`, `react-native`) |
| `@md-code/config/stylelint` | Stylelint config for `styled-components` sources (`postcss-styled-syntax`) |

`@md-code/follow-architecture`, `@md-code/utils-uniqueness`,
`@md-code/entities-uniqueness` and `@md-code/component-uniqueness` are consumed
from npm (`^0.3.0`) and are not part of this repository. They are **optional
peers**: this package is the config those tools are linted *with*, so it does not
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

| Name | Contents |
| --- | --- |
| `base` | The rules everyone gets: `eslint:recommended` + typescript-eslint `recommended-type-checked` and `stylistic-type-checked` (type-aware, `project: true`), the `anti-trojan-source` and `security` plugins, `import` ordering and type-import rules, the repo-wide `ignores` (build outputs, configs, the architecture scan scope) |
| `architecture` | The `md-code/follow-architecture` rule, reading `architecture.yaml` from the linted project root. Built lazily: reading it without `@md-code/follow-architecture` installed throws `Cannot load the architecture config: install @md-code/follow-architecture` |
| `browser` | `base` + `globals.browser` |
| `node` | `base` + `globals.node` |
| `next` | `base` + `globals.browser`, for Next.js sources |
| `reactNative` | `base`, for React Native sources (the RN preset itself is commented out) |
| `products` | The three `@md-code/*-uniqueness` rules. Exposes `products.configure({ root, utilsFolder, componentsFolder, entitiesRoots })`. Empty (`[]`, and `configure()` returns `[]`) when the three tools are not installed, and always empty when `LINT_PRODUCTS=0` |

`architecture` expects an `architecture.yaml` next to the linted project (the
rule walks up from each file). With `@md-code/follow-architecture` installed,
`base` also adds that tool's ignore paths to its `ignores`; without it the
config simply carries no extra ignores. `base` and `architecture` are unaffected
otherwise — the tool is never loaded for `tsconfig`, `stylelint` or the other
ESLint configs.

Known limitation: `base` and `architecture` load
`@md-code/follow-architecture/ignore.js`, and the published `0.3.0` of that tool
does not export it, so they need a release of `follow-architecture` that does.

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

## Publish order

`@md-code/config` is one package, so it goes out in a single `changeset publish`:

```bash
pnpm version-packages   # changeset version
pnpm release            # changeset publish
```

The `tsconfig` and `stylelint` subpaths work as soon as `@md-code/config` is on npm,
and so do the ESLint configs that need no tool. `architecture` and `products`
need the four `@md-code` tools published at the versions listed as optional
peers (`^0.3.0`) — they are installed by the consuming project, not by this
package.

## License

Apache-2.0. See [LICENSE](./LICENSE).
