const test = require("node:test");
const assert = require("node:assert/strict");
const { fit, size, difference, filename } = require("./compress.js");

test("landscape and portrait images keep their aspect ratio", () => {
  assert.deepEqual(fit(2400, 1600, 480), [480, 320]);
  assert.deepEqual(fit(1600, 2400, 480), [320, 480]);
});
test("small images stay small and extreme proportions keep at least one pixel", () => {
  assert.deepEqual(fit(800, 500, 0), [800, 500]);
  assert.deepEqual(fit(40, 65, 800), [40, 65]);
  assert.deepEqual(fit(1, 10000, 480), [1, 480]);
});
test("file sizes use decimal units", () => {
  assert.equal(size(990), "990 B");
  assert.equal(size(15442), "15.4 KB");
  assert.equal(size(3200000), "3.20 MB");
});
test("size comparisons report increases and savings honestly", () => {
  assert.equal(difference(100, 50), "50% smaller");
  assert.equal(difference(100, 120), "20% larger");
  assert.equal(difference(100, 100), "Same size");
  assert.equal(difference(10000, 1), ">99% smaller");
});
test("downloads preserve dotted filenames and use the selected extension", () => {
  assert.equal(filename("my.photo.png", "jpeg"), "my.photo-diet.jpg");
  assert.equal(filename("screenshot", "webp"), "screenshot-diet.webp");
});
