// @babel/helper-module-imports only needs assert(condition) and assert.fail.
// Keep those checks active when the Solid compiler runs in the browser.
function assert(condition, message = "Compiler assertion failed") {
  if (!condition) assert.fail(message);
}

assert.fail = function fail(message) {
  const error = new Error(message);
  error.name = "AssertionError";
  throw error;
};

module.exports = assert;
