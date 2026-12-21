import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { DownloadSimple, ArrowUpRight } from "@phosphor-icons/react";
import { useL, Download, Coverage, Year } from "../ui";
import { yearRows, reviewed, localName, group, pdf, aliases, info } from "../records";
import { convert, plus } from "../dates";
import release from "../../../src/parva/data/release.json";
export function Holiday({ h }) {
  const { t, ne, n, fmt, bs } = useL(),
    id = aliases[h.id] || h.id,
    name = t(h.name, localName(h)),
    end = plus(h.ad, h.days - 1),
    valid = reviewed(h),
    closed = h.closure !== false;
  return (
    <article className="record">
      <div>
        <strong>{name}</strong>
        <small>
          {fmt(h.ad)}
          {end !== h.ad ? " – " + fmt(end) : ""} · {bs(h.ad)}
          {h.span === "assumed" && t(" · Estimated span", " · अनुमानित अवधि")}
        </small>
      </div>
      <div>
        <b>{(h.scopes ?? [h.scope]).map((s) => group(s, ne)).join(", ")}</b>
        <small>
          {!valid
            ? t("Needs source review", "स्रोत जाँच बाँकी")
            : closed
              ? t("Closure", "बिदा")
              : t("Observance only", "दिवस मात्र")}
        </small>
      </div>
      <details>
        <summary>{t("Details", "विवरण")}</summary>
        <p lang="ne">{h.text}</p>
        <div className="row">
          {valid && (
            <a href={pdf(h)} target="_blank" rel="noreferrer">
              {t("Notice · page ", "सूचना · पृष्ठ ")}
              {n(h.source_page)} <ArrowUpRight />
            </a>
          )}
          {info[id] && (
            <Link to={"/festivals/" + id + "?year=" + h.ad.slice(0, 4)}>
              {t("About the festival", "पर्वबारे")}
            </Link>
          )}
          {valid && closed && (
            <Download name={name} id={"closure-" + h.id} start={h.ad} end={end} description={h.text} />
          )}
        </div>
      </details>
    </article>
  );
}
export default function Holidays() {
  const { t, ne, now } = useL(),
    go = useNavigate(),
    year = Number(useParams().year ?? convert(now).y),
    [q, set] = useSearchParams(),
    scope = q.get("scope") || "all";
  const list = yearRows(year),
    rows = list.filter(
      (h) => scope === "all" || h.scope === "national" || (h.scopes ?? [h.scope]).includes(scope),
    );
  return (
    <>
      <div className="line heading">
        <h1>{t("Holidays", "बिदा")}</h1>
        <Year year={year} lo={2000} hi={2095} set={(y) => go("/holidays/" + y)} />
      </div>
      <div className="line filters">
        <label>
          {t("Applies to", "लागू हुने समूह")}
          <select value={scope} onChange={(e) => set({ scope: e.target.value })}>
            <option value="all">{t("All groups", "सबै समूह")}</option>
            {release.scopes
              .filter((s) => s !== "all")
              .map((s) => (
                <option key={s} value={s}>
                  {group(s, ne)}
                </option>
              ))}
          </select>
        </label>
        {rows.some((h) => reviewed(h) && h.closure !== false) && (
          <a
            className="quiet"
            href={"/v1/holidays/" + year + ".ics?scope=" + encodeURIComponent(scope)}
            download
          >
            <DownloadSimple />
            {t("Reviewed closures", "पुष्टि भएका बिदा")}
          </a>
        )}
      </div>
      {year >= 2082 && (
        <p>
          <a href="https://daorasuwa.moha.gov.np/post/sa-lka-sa-ra-vajana-ka-b-tha-2">
            {t("Public offices close on Saturdays and Sundays from 6 April 2026.", "२०८२ चैत २३ देखि सरकारी कार्यालयमा शनिबार र आइतबार बिदा हुन्छ।")}
          </a>{" "}
          {t("Lists and downloads exclude regular weekends.", "सूची र डाउनलोडमा नियमित साप्ताहिक बिदा समावेश छैनन्।")}
        </p>
      )}
      <Coverage />
      {rows.map((h) => (
        <Holiday key={h.id + h.ad} h={h} />
      ))}
      {!rows.length && <p>{t("No notice on file for this year.", "यस वर्षको सूचना उपलब्ध छैन।")}</p>}
    </>
  );
}
