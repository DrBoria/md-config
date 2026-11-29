# `@md/stylelint-config`

Stylelint config for `styled-components` sources: `stylelint-config-standard`
plus `stylelint-order` and `stylelint-declaration-strict-value`, parsed with
`postcss-styled-syntax` so CSS inside template literals is linted like a
stylesheet.

The strict-value rule forbids literal colours, spacing, sizes, radii, shadows
and `z-index` in component code — those must come from the theme.

## Install

```bash
pnpm add -D stylelint @md/stylelint-config
```

`stylelint` (`^16`) is a peer dependency.

## Use

```json
// .stylelintrc.json
{
	"extends": ["@md/stylelint-config"]
}
```

```bash
pnpm exec stylelint "src/**/*.{ts,tsx}"
```
