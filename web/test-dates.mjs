import assert from "node:assert/strict";
import { weekend, month, convert, plus, calendarFile, latin } from "./src/dates.js";
assert.equal(weekend("2026-04-05"), false);
assert.equal(weekend("2026-04-12"), true);
assert.equal(weekend("2026-12-27"), true);
assert.equal(weekend("2026-12-28"), false);
assert.equal(weekend("2022-06-12"), true);
assert.equal(weekend("2022-06-19"), false);
let total = 0,
  prev;
for (let y = 2000; y <= 2095; y++)
  for (let m = 1; m <= 12; m++) {
    const a = month(y, m);
    if (prev) assert.equal(a.start, plus(prev, 1));
    for (let i = 0; i < a.length; i++) {
      const day = plus(a.start, i),
        d = convert(day);
      assert.deepEqual([d.y, d.m, d.d], [y, m, i + 1]);
      assert.equal(convert(d.bs, true).ad, day);
      total++;
    }
    prev = a.end;
  }
assert.equal(total, 35065);
assert.equal(convert(latin("२०८३-०९-०९"), true).ad, "2026-12-24");
assert.equal(convert("2083-10-01", true).ad, "2027-01-15");
assert.equal(convert("2026-02-29"), null);
assert.equal(convert("2083-13-01", true), null);
assert.equal(convert("2083-01-32", true), null);
const file = calendarFile("योमरी".repeat(20), "2026-12-24", null, "festival", "Test");
assert.match(file, /DTEND;VALUE=DATE:20261225/);
assert.ok(file.split("\r\n").every((line) => Buffer.byteLength(line) <= 75));
console.log(total + " calendar dates checked");
