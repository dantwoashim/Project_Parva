import { events, localName } from "../records";
import { useState } from "react";
import { queryURL, request } from "../api";
import { useL, Status } from "../ui";
export default function Review() {
  const { t, n, ne, online } = useL(),
    [result, set] = useState({}),
    [limit, more] = useState(50);
  const label = (k) => {
    if (!k) return "—";
    if (!ne) return k.replaceAll("_", " ");
    const record = events.find((h) => h.id === k);
    return record
      ? localName(record)
      : {
          unknown: "पुष्टि छैन",
          invalid: "अमान्य मिति",
          working: "कार्यदिन",
          non_working: "बिदा",
          partial: "आंशिक",
          none: "छैन",
          complete: "पूर्ण",
          saturday: "शनिबार",
          sunday: "आइतबार",
          incomplete_holiday_coverage: "अभिलेख अपूर्ण",
          no_gazette: "सूचना छैन",
          unverified_holiday: "बिदा पुष्टि छैन",
        }[k] || k;
  };
  async function submit(e) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget),
      file = fields.get("file");
    if (!file.size || file.size > 1048576)
      return set({ error: t("Choose a CSV up to 1 MiB.", "१ एमआईबी सम्मको फाइल छान्नुहोस्।") });
    set({ loading: true });
    more(50);
    try {
      set(
        await request(
          queryURL("/v1/check", { bs: fields.get("calendar") === "bs", column: fields.get("column").trim() }),
          { method: "POST", headers: { "Content-Type": "text/csv" }, body: file },
        ),
      );
    } catch (e) {
      set({ error: e.message });
    }
  }
  return (
    <div className="prose">
      <h1>{t("Check CSV", "फाइल जाँच")}</h1>
      <p>
        {t(
          "Check dates against holiday records before importing. Upload only the date column. Files are processed on the server and not stored by the app.",
          "आयातअघि बिदा र मिति जाँच्नुहोस्। मितिको स्तम्भ मात्र पठाउनुहोस्। सर्भरमा जाँचपछि एपले फाइल राख्दैन।",
        )}
      </p>
      <form className="card" onSubmit={submit} onChange={() => set({})}>
        <fieldset disabled={result.loading}>
          <label>
            {t("CSV file", "सीएसभी फाइल")}
            <input name="file" type="file" accept=".csv,text/csv" required />
          </label>
          <label>
            {t("Calendar", "पात्रो")}
            <select name="calendar">
              <option value="ad">{t("Gregorian", "इस्वी संवत्")}</option>
              <option value="bs">{t("Bikram Sambat", "विक्रम संवत्")}</option>
            </select>
          </label>
          <label>
            {t("Date column", "मिति स्तम्भ")}
            <input name="column" placeholder={t("Auto-detect", "स्वतः पहिचान")} />
          </label>
          <small>UTF-8 · YYYY-MM-DD · 1 MiB · {t("10,000 rows maximum", "१०,००० पङ्क्तिसम्म")}</small>
          <button className="primary" disabled={!online}>
            {t("Check dates", "मिति जाँच्नुहोस्")}
          </button>
        </fieldset>
      </form>
      <Status {...result} />
      {result.data && (
        <>
          <h2>
            {n(result.data.to_review)} {t("to review", "जाँच्न बाँकी")}
          </h2>
          {result.data.rows.slice(0, limit).map((r, i) => (
            <article key={i} className="record">
              <b>{r.input || "—"}</b>
              <span>
                {r.ad} · {r.bs}
              </span>
              <div>
                {label(r.status)}
                <small>
                  {r.error ? t(r.error, "मितिको ढाँचा र सीमा जाँच्नुहोस्") : r.flags.map(label).join(", ")} ·{" "}
                  {r.source} · {label(r.coverage)}
                </small>
              </div>
            </article>
          ))}
          {limit < result.data.rows.length && (
            <button onClick={() => more(limit + 50)}>{t("Show more", "थप हेर्नुहोस्")}</button>
          )}
        </>
      )}
    </div>
  );
}
