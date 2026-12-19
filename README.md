# Production minification moves a throw outside the condition guarding an inlined call

The default production build throws even though both calls pass `false` and
the source never enters the error branch. This was reduced from a Svelte
runtime failure (`derived_references_self`). The example uses plain JS.

## Reproduction

From a fresh copy of this directory with Node 26.15.1 and pnpm 12.30.1
on Windows x64, run

```sh
pnpm install --frozen-lockfile --ignore-scripts
node entry.js
node build.cjs
node dist/main.js
```

## Expected

Both programs print `ok` twice and exit successfully.

## Actual

The original program succeeds. The bundle exits with `Error: unexpected`.
The relevant part of the generated function, with whitespace added, is

```js
function e(e) {
  if (e)
    if (globalThis.debug) {
      console.log("debug");
      throw Error("debug");
    }
  throw Error("unexpected");
  console.log("ok");
}
```

The last throw is unconditional. It should still be guarded by the outer
`if (enabled)` after inlining `fail()`.

| webpack | Result |
| --- | --- |
| 5.113.0 | Pass |
| 5.114.0 | Fail |
| 5.114.1 | Fail |
| [main at 5866b86](https://github.com/webpack/webpack/commit/5866b86eebc37c70b53b47deef324180ac42caab) | Fail |

The main check used the upstream source with the dependencies installed for
5.114.1. The attached lockfile pins the released version 5.114.1.
