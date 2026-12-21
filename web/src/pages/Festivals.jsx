import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, MagnifyingGlass } from "@phosphor-icons/react";
import { useParva } from "../api";
import { useL, Share, Download, Status, Year } from "../ui";
import { noticeFor, reviewed, pdf, group } from "../records";
import { EventRow } from "./Today";
function useYear() {
  const { now } = useL(),
    [q, set] = useSearchParams(),
    x = Number(q.get("year"));
  const year = Number.isInteger(x) && x >= 1944 && x <= 2038 ? x : Number(now.slice(0, 4));
  const update = (key, value, replace = false) => {
    const next = new URLSearchParams(q);
    if (value) next.set(key, value);
    else next.delete(key);
    set(next, { replace });
  };
  return { q, update, year, set: (y) => update("year", y) };
}
export function FestivalList() {
  const { t } = useL(),
    { year, set, q, update } = useYear(),
    list = useParva("/v1/festivals", { year }),
    term = q.get("q") || "",
    filter = q.get("source") || "";
  const rows = list.data?.filter(
    (f) =>
      f.start &&
      (f.name + " " + f.name_ne).toLowerCase().includes(term.trim().toLowerCase()) &&
      (!filter || (filter === "notice" ? f.gazette : !f.gazette)),
  );
  return (
    <>
      <div className="line heading">
        <h1>{t("Festivals", "पर्व")}</h1>
        <Year {...{ year, set }} />
      </div>
      <div className="row filters">
        <label className="search">
          <MagnifyingGlass />
          <input
            aria-label={t("Search festivals", "पर्व खोज्नुहोस्")}
            type="search"
            placeholder={t("Search festivals in English or Nepali", "नेपाली वा अङ्ग्रेजीमा खोज्नुहोस्")}
            value={term}
            onChange={(e) => update("q", e.target.value, true)}
          />
        </label>
        <select
          aria-label={t("Source", "स्रोत")}
          value={filter}
          onChange={(e) => update("source", e.target.value)}
        >
          <option value="">{t("All dates", "सबै मिति")}</option>
          <option value="notice">{t("Recorded dates", "अभिलेखमा भएका")}</option>
          <option value="estimated">{t("Calculated dates", "गणना गरिएका")}</option>
        </select>
      </div>
      <Status {...list} />
      {rows?.map((f) => (
        <EventRow key={f.id} f={f} />
      ))}
      {rows?.length === 0 && (
        <p>{t("No festivals found. Try another search or year.", "पर्व भेटिएन। अर्को नाम वा वर्ष छान्नुहोस्।")}</p>
      )}
    </>
  );
}
export function FestivalDetail() {
  const { id } = useParams(),
    { year, set } = useYear(),
    { t, n, fmt, bs, time, ne } = useL(),
    page = useParva("/v1/festivals/" + id, { year }),
    f = page.data;
  const h = f?.start && noticeFor(f),
    checked = h && reviewed(h);
  const name = f && t(f.name, f.name_nepali),
    source = checked
      ? t("Government notice", "सरकारी सूचना")
      : f?.gazette
        ? t("Imported date · review pending", "अभिलेख · जाँच बाँकी")
        : t("Calculated estimate", "गणनामा आधारित अनुमान");
  return (
    <>
      <div className="line heading">
        <Link to={"/festivals?year=" + year}>
          <ArrowLeft /> {t("Festivals", "पर्व")}
        </Link>
        <Year {...{ year, set }} />
      </div>
      <Status {...page} />
      {f && (
        <>
          <div className="feature">
            <img key={id} src={"/festivals/" + id + ".webp"} alt="" />
            <div>
              <small>{t(f.name_nepali, f.name)}</small>
              <h1>{name}</h1>
              {f.start ? (
                <>
                  <span className="count">{time(f.start)}</span>
                  <h2>{fmt(f.start, true)}</h2>
                  <p>{bs(f.start)}</p>
                  {f.end !== f.start && (
                    <p>
                      {t("Festival through ", "पर्वको अन्तिम दिन ")}
                      {fmt(f.end)} · {bs(f.end)}
                    </p>
                  )}
                  {checked ? (
                    <a href={pdf(h)} target="_blank" rel="noreferrer">
                      {source} {n(h.bs.slice(0, 4))} · {t("page", "पृष्ठ")} {n(h.source_page)} <ArrowUpRight />
                    </a>
                  ) : (
                    <small>{source}</small>
                  )}
                  <p>
                    {checked && h.closure !== false
                      ? t("Listed closure", "सूचीकृत बिदा") +
                        " · " +
                        group(h.scope, ne) +
                        " · " +
                        n(h.days) +
                        t(h.days > 1 ? " days" : " day", " दिन")
                      : t(
                          "The festival date alone does not confirm a public holiday.",
                          "पर्वको मितिले मात्रै सार्वजनिक बिदा पुष्टि गर्दैन।",
                        )}
                  </p>
                  <div className="row">
                    <Download
                      name={name}
                      id={id}
                      start={f.start}
                      end={f.end}
                      description={source + " · " + t("Festival dates only", "पर्वको मिति मात्र")}
                    />
                    <Share path={"/festivals/" + id + "?year=" + year} />
                  </div>
                </>
              ) : (
                <p>{t("Date unavailable", "मिति उपलब्ध छैन")}</p>
              )}
            </div>
          </div>
          <div className="prose">
            <details>
              <summary>{t("How this date was chosen", "मिति कसरी तय भयो")}</summary>
              <p>
                {t("Notice record", "सूचनाको अभिलेख")} ·{" "}
                {f.gazette ? fmt(f.gazette) : t("No matching record", "अभिलेख भेटिएन")}
                <br />
                {t("Calculated date", "गणना गरिएको मिति")} ·{" "}
                {f.engine ? fmt(f.engine) : t("Unavailable", "उपलब्ध छैन")}
              </p>
              <p>
                {t(
                  "A recorded date takes priority over the astronomical or calendar estimate. Check the notice for the scope of a closure.",
                  "गणनाभन्दा सूचनाको अभिलेखलाई प्राथमिकता दिइन्छ। बिदा कसलाई लागू हुन्छ भन्ने बुझ्न सूचना हेर्नुहोस्।",
                )}
              </p>
            </details>
            {ne && (
              <p>
                {name} · {f.start && bs(f.start)}।{" "}
                {t("", "यस पर्वको परिचय र परम्पराको मूल विवरण अङ्ग्रेजीमा उपलब्ध छ।")}
              </p>
            )}
            <details open={!ne} key={String(ne)}>
              <summary>{t("About " + name, "पर्वको परिचय (अङ्ग्रेजी)")}</summary>
              <div lang="en">
                <p>{f.description}</p>
                {f.mythology?.summary && (
                  <>
                    <h3>Mythology</h3>
                    <p>{f.mythology.summary}</p>
                  </>
                )}
                {f.mythology?.origin_story?.split("\n\n").map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
                {f.simple_rituals?.length > 0 && (
                  <>
                    <h3>Rituals</h3>
                    <ul>
                      {f.simple_rituals.map((r, i) => (
                        <li key={i}>{typeof r === "string" ? r : r.name || r.title || r.description}</li>
                      ))}
                    </ul>
                  </>
                )}
                <p>
                  {[f.who_celebrates, f.regional_focus?.join(", "), f.connected_deities?.join(", ")]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
            </details>
          </div>
        </>
      )}
    </>
  );
}
