# Contributing to pi-anthropic-web-fetch

Keep changes small, targeted, and tested.

Use Node.js 22.19+ on the 22.x line or Node.js 24.x, and Bun 1.5.0 as in CI.
Before opening a PR:

```bash
bun install --frozen-lockfile
bun run check
bun run test
npm pack --dry-run --ignore-scripts
```

Keep `bun.lock` and `package-lock.json` in sync with dependency changes. The
separate npm job uses `npm ci` and `npm test` without requiring Bun.

### Lint and format

`bun run check` runs strict `tsc --noEmit`, Bun's native lint and format checks,
then `test/lint-fixtures.ts`. Use `bun run lint:fix` for automatic fixes.
The `.ox*rc.json` files configure Bun itself; no separate lint or format package
is required. Both tools check TypeScript under `src/` and `test/` plus
`vitest.config.ts`, excluding `dist/` and `node_modules/`.

| Previous explicit Biome rule | Bun rule | Policy |
| --- | --- | --- |
| `noNonNullAssertion` | `typescript/no-non-null-assertion` | error |
| `useImportType` | `typescript/consistent-type-imports` | error |
| `useConst` | `prefer-const` | error |
| `noExplicitAny` | `typescript/no-explicit-any` | error |
| `useNodejsImportProtocol` | `unicorn/prefer-node-protocol` | off |
| `useLiteralKeys` | `dot-notation` | off |
| `noControlCharactersInRegex` | `no-control-regex` | off |
| `noEmptyInterface` | `typescript/no-empty-interface` | off; empty interfaces also allowed by `typescript/no-empty-object-type` |

Bun's `correctness` category is not the same as Biome's `recommended` preset.
The additional rules cover cases such as loose equality, assignments inside
expressions, missing array callback returns, and focused or skipped tests.
The fixtures require the expected diagnostic for each rejected snippet, not
just a nonzero exit. They also check the exceptions, import sorting, tab
indentation and refusal to format invalid syntax.

### Extension tests

If behavior changes, update `README.md`, `CHANGELOG.md`, and tests.

Tests follow `#given X #when Y #then Z` naming with `// given / // when / // then` body comments.

Do not use `any`, `@ts-ignore`, or `@ts-expect-error`. Validate and narrow unknown data at boundaries.
