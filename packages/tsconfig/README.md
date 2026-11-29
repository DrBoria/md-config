# `@md/tsconfig`

Shared TypeScript configs. Each file is a partial config: extend it and add
your own `include`/`outDir`/`noEmit`.

| Export | Extends | What it is |
| --- | --- | --- |
| `@md/tsconfig/base.json` | — | `strict`, `declaration`(+map), `isolatedModules`, `esModuleInterop`, `module: commonjs` / `moduleResolution: node10` |
| `@md/tsconfig/react.json` | `base.json` | `jsx: react-jsx`, DOM libs, `module: esnext` / `moduleResolution: bundler` |
| `@md/tsconfig/next.json` | `base.json` | Next.js compiler options: `jsx: preserve`, `allowJs`, `noEmit`, `incremental` |
| `@md/tsconfig/react-native.json` | `base.json` | `jsx: react-native`, `allowSyntheticDefaultImports`, `bundler` resolution |

## Install

```bash
pnpm add -D @md/tsconfig
```

## Use

```json
// tsconfig.json
{
	"extends": "@md/tsconfig/react.json",
	"compilerOptions": { "outDir": "./dist" },
	"include": ["src"]
}
```

The `.json` suffix is part of the export map (`./base.json`, `./react.json`, …),
so `extends` resolves through `exports` under `node16`/`nodenext` resolution as
well as through the plain file path.
