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
