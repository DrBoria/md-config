# md-config

Shared configuration presets used by the `@md` / `@md-code` packages, extracted
from `md-starter` so they can be installed from npm instead of being copied.

| Package | What it is |
| --- | --- |
| `@md/eslint` | ESLint flat configs: `base`, `node`, `next`, `browser`, `react-native`, `architecture`, `products` (the `@md-code/*-uniqueness` rules) |
| `@md/tsconfig` | TypeScript configs: `base`, `react`, `next`, `react-native` |
| `@md/stylelint-config` | Stylelint config for `styled-components` sources (`postcss-styled-syntax`) |

`@md-code/follow-architecture`, `@md-code/utils-uniqueness`,
`@md-code/entities-uniqueness` and `@md-code/component-uniqueness` are consumed
from npm (`^0.3.0`) and are not part of this repository.

## Install

```bash
pnpm install
```

The workspace root is only a container: it has no build of its own. The three
packages ship files as-is (JS/JSON presets), so `build`/`test`/`typecheck` are
no-ops for them:

```bash
pnpm build       # pnpm -r --filter ./packages/* run build
pnpm test        # pnpm -r --filter ./packages/* run test
pnpm typecheck   # pnpm -r --filter ./packages/* run typecheck
```

## Usage

```js
// eslint.config.cjs
const baseConfig = require("@md/eslint/next");

module.exports = [...baseConfig];
```

```json
// tsconfig.json
{ "extends": "@md/tsconfig/react.json" }
```

```json
// .stylelintrc.json
{ "extends": ["@md/stylelint-config"] }
```

`@md/eslint/architecture` expects an `architecture.yaml` next to the linted
project (the rule walks up from each file); `@md/eslint/products` wires the
three uniqueness rules and accepts `products.configure({ root, utilsFolder,
componentsFolder, entitiesRoots })` for consumer projects.

## Publish order

`@md/eslint` depends on the four tools above, so the release goes in this
order:

1. `@md/tsconfig`, `@md/stylelint-config` — no local dependencies.
2. `@md/eslint` — only after `follow-architecture`, `utils-uniqueness`,
   `entities-uniqueness` and `component-uniqueness` `0.3.0` are on npm.

Both steps run through changesets:

```bash
pnpm version-packages   # changeset version
pnpm release            # changeset publish
```

## License

Apache-2.0. See [LICENSE](./LICENSE).
