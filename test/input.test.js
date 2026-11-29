const assert = require("node:assert/strict");
const test = require("node:test");
const input = require("../src/validators/input");

test("validates credentials and ignores a role supplied by the client", () => {
  assert.deepEqual(input.credentials({
    nombre: " Demo ",
    email: " DEMO@EXAMPLE.COM ",
    password: "password-for-testing",
    RoleId: 1,
  }, true), {
    nombre: "Demo",
    email: "demo@example.com",
    password: "password-for-testing",
  });
  assert.throws(() => input.credentials({ email: "demo@example.com", password: "x" }));
});

test("accepts local catalog images and previous HTTP(S) URLs", () => {
  for (const url of ["/images/products/volt-air.webp", "https://example.com/gadget.png"]) {
    assert.equal(input.product({ ImageUrl: url }, true).ImageUrl, url);
  }
});

test("rejects unsafe and out-of-scope image references", () => {
  for (const url of ["//example.com/x.png", "/images/products/../x.png", "file:///x.png",
    "https://name:pass@example.com/x.png", "javascript:alert(1)"]) {
    assert.throws(() => input.product({ ImageUrl: url }, true));
  }
});
