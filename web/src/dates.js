import table from "../../src/parva/data/bs_months.json" with { type: "json" };
import policy from "../../src/parva/data/weekends.json" with { type: "json" };
export const sundayOff = (ad) => policy.sundays.some((p) => ad >= p.from && (!p.until || ad < p.until));
export function weekend(ad) {
  const dow = new Date(ad).getUTCDay();
  return dow === 6 || (dow === 0 && sundayOff(ad));
}
export const enMonths =
  "Baishakh Jestha Ashadh Shrawan Bhadra Ashwin Kartik Mangsir Poush Magh Falgun Chaitra".split(" ");
export const neMonths = "वैशाख जेठ असार साउन भदौ असोज कात्तिक मंसिर पुस माघ फागुन चैत".split(" ");
export const digits = (v) => String(v).replace(/\d/g, (d) => "०१२३४५६७८९"[+d]);
export const latin = (v) => v.replace(/[०-९]/g, (d) => "०१२३४५६७८९".indexOf(d));
export const pad = (n) => String(n).padStart(2, "0");
export const iso = (d) => d.toISOString().slice(0, 10);
export const plus = (day, n) => iso(new Date(Date.parse(day) + 86400000 * n));
export const gap = (day, start) => Math.round((Date.parse(day) - Date.parse(start)) / 86400000);
const lengths = Object.values(table.months).flat();
const offset = [0];
for (const n of lengths) offset.push(offset.at(-1) + n);
const epoch = plus(table.anchor.ad, -offset[(table.anchor.bs[0] - 2000) * 12]);
export function month(y, m) {
  const i = (y - 2000) * 12 + m - 1;
  if (!Number.isInteger(i) || !lengths[i] || m < 1 || m > 12) return null;
  const start = plus(epoch, offset[i]);
  return {
    y,
    m,
    start,
    end: plus(start, lengths[i] - 1),
    length: lengths[i],
    dow: new Date(start).getUTCDay(),
  };
}
export function convert(input, bs = false) {
  if (!/^\d{4}-\d{1,2}-\d{1,2}$/.test(input)) return null;
  let [y, m, d] = input.split("-").map(Number),
    ad;
  if (bs) {
    const a = month(y, m);
    if (!a || !d || d > a.length) return null;
    ad = plus(a.start, d - 1);
  } else {
    ad = [y, pad(m), pad(d)].join("-");
    if (!Number.isFinite(Date.parse(ad)) || plus(ad, 0) !== ad) return null;
    const n = gap(ad, epoch),
      i = offset.findIndex((v) => v > n) - 1;
    if (i < 0) return null;
    y = 2000 + Math.floor(i / 12);
    m = (i % 12) + 1;
    d = n - offset[i] + 1;
  }
  return { y, m, d, ad, bs: [y, pad(m), pad(d)].join("-") };
}
export function calendarFile(name, start, end, uid, description) {
  const clean = (s) => s.replace(/([,;\\])/g, "\\$1").replace(/\r?\n/g, "\\n");
  const stamp = (d) => d.replaceAll("-", "");
  const encoder = new TextEncoder();
  function fold(line) {
    let out = "",
      row = "";
    for (const c of line) {
      if (encoder.encode(row + c).length > 75) {
        out += row + "\r\n";
        row = " ";
      }
      row += c;
    }
    return out + row;
  }
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Parva//Calendar//EN",
    "BEGIN:VEVENT",
    "UID:" + uid + "-" + start + "@parva",
    "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z",
    "DTSTART;VALUE=DATE:" + stamp(start),
    "DTEND;VALUE=DATE:" + stamp(plus(end || start, 1)),
    "SUMMARY:" + clean(name),
    "DESCRIPTION:" + clean(description),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");
}
