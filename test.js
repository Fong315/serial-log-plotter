const test = require("node:test"),
  assert = require("node:assert/strict"),
  { parse, csv } = require("./parse");
for (const [raw, key, expected] of [
  [
    "start\r\nt: -1.5 h=60\r\nerr\nt=2e2",
    "t",
    [
      [2, -1.5],
      [4, 200],
    ],
  ],
  [
    "2, 0\n3 4",
    "列 2",
    [
      [1, 0],
      [2, 4],
    ],
  ],
  ["x=2 x=3", "x", [[1, 3]]],
  ["23.5", "列 1", [[1, 23.5]]],
  ["[10:30] adc=45", "adc", [[1, 45]]],
  ["NaN\nx=1e500\nx=2V\n1,,2", "x", undefined],
])
  test(raw, () => assert.deepEqual(parse(raw).get(key), expected));
test("csv", () => assert.equal(csv([[1, -2]]), "line,value\r\n1,-2\r\n"));
test("limit", () => assert.throws(() => parse("a".repeat(500001)), RangeError));
test("channel limit", () =>
  assert.throws(() => parse("1 ".repeat(65)), RangeError));
test("long malformed numeric input", () => {
  assert.equal(parse("1".repeat(100000) + "V").size, 0);
});
test("8051 humidity and temperature remain distinct", () => {
  const data = parse("H:55% T:24C\r\nH:60% T:25C");
  assert.deepEqual(data.get("H (%)"), [
    [1, 55],
    [2, 60],
  ]);
  assert.deepEqual(data.get("T (°C)"), [
    [1, 24],
    [2, 25],
  ]);
});
test("Celsius spellings normalize without mixing unitless readings", () => {
  const data = parse("x=-1°C\nx=20℃\nx=0\nx=C");
  assert.deepEqual(data.get("x (°C)"), [
    [1, -1],
    [2, 20],
  ]);
  assert.deepEqual(data.get("x"), [[3, 0]]);
});
