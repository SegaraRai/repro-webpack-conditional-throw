# Production minification moves a throw outside the condition guarding an inlined call

Running the original file prints `ok` twice. Running the production bundle throws `Error: unexpected` before it prints anything.

## Original source

```js
function fail() {
  if (globalThis.debug) {
    console.log("debug");
    throw new Error("debug");
  } else {
    throw new Error("unexpected");
  }
}

function run(enabled) {
  if (enabled) {
    fail();
  }
  console.log("ok");
}

run(false);
run(false);
```

Both calls pass `false`, so `run` skips `fail()` and reaches `console.log("ok")` each time. The value of `globalThis.debug` is never read.

## Production output

The following excerpt omits the outer wrapper and adds whitespace.

```js
function e(e) {
  if (e)
    if (globalThis.debug) {
      console.log(`debug`);
      throw Error(`debug`);
    }
  throw Error(`unexpected`);
  console.log(`ok`);
}

e(!1), e(!1);
```

Here `!1` means `false`. After inlining, the outer `if (e)` has no braces, so it guards only the inner `if (globalThis.debug)`. The following ``throw Error(`unexpected`)`` runs even when `e` is false.

## Reproduction

From a fresh copy of this directory with Node 26.15.1 and pnpm 12.30.1
on Windows x64, run

```sh
pnpm install --frozen-lockfile --ignore-scripts
node entry.js
node build.cjs
node dist/main.js
```

## Versions tested

| webpack | Result |
| --- | --- |
| 5.113.0 | Pass |
| 5.114.0 | Fail |
| 5.114.1 | Fail |
| [main at 5866b86](https://github.com/webpack/webpack/commit/5866b86eebc37c70b53b47deef324180ac42caab) | Fail |

The main check used the upstream source with the dependencies installed for
5.114.1. The lockfile pins the released version 5.114.1.
