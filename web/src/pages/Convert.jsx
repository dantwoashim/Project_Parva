import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, ArrowsLeftRight } from "@phosphor-icons/react";
import { convert, latin } from "../dates";
import { useL, Share } from "../ui";
export function Converter({ compact = false }) {
  const { t, bs, fmt, now } = useL(),
    [q] = useSearchParams();
  const [fromBS, set] = useState(q.has("bs")),
    [ad, adSet] = useState(q.get("ad") || now),
    [val, bsSet] = useState(q.get("bs") || convert(now).bs);
  const out = convert(fromBS ? latin(val.trim()) : ad, fromBS);
  function flip() {
    if (out) {
      adSet(out.ad);
      bsSet(out.bs);
    }
    set(!fromBS);
  }
  return (
    <section className="card converter">
      <div className="line">
        <h2>{compact ? t("Quick conversion", "मिति रूपान्तरण") : t("Date converter", "मिति रूपान्तरण")}</h2>
        <button className="quiet" onClick={flip} aria-label={t("Switch direction", "दिशा बदल्नुहोस्")}>
          {fromBS ? "BS" : "AD"} <ArrowsLeftRight /> {fromBS ? "AD" : "BS"}
        </button>
      </div>
      <label>
        {fromBS ? t("Bikram Sambat date", "विक्रम संवत् मिति") : t("Gregorian date", "इस्वी संवत् मिति")}
        {fromBS ? (
          <input value={val} placeholder="2083-01-01" onChange={(e) => bsSet(e.target.value)} />
        ) : (
          <input type="date" value={ad} onChange={(e) => adSet(e.target.value)} />
        )}
      </label>
      <div aria-live="polite">
        {out ? (
          <>
            <strong>{fromBS ? fmt(out.ad, true) : bs(out)}</strong>
            <small>
              {fromBS ? out.ad : out.bs} · {t("BS", "वि.सं.")}{" "}
              {out.y >= 2084 ? t("provisional", "अस्थायी") : t("calendar table", "पात्रो तालिका")}
            </small>
            <div className="line">
              <Link className="row" to={"/calendar/" + out.y + "/" + out.m + "?date=" + out.ad}>
                {t("Open calendar", "पात्रो खोल्नुहोस्")}
                <ArrowRight />
              </Link>
              {!compact && <Share path={"/convert?" + (fromBS ? "bs=" + out.bs : "ad=" + out.ad)} />}
            </div>
          </>
        ) : (
          <p role="alert">
            {t(
              "Enter a valid date in YYYY-MM-DD format within BS 2000–2095.",
              "वि.सं. २०००–२०९५ भित्रको सही मिति वर्ष-महिना-दिन ढाँचामा राख्नुहोस्।",
            )}
          </p>
        )}
      </div>
    </section>
  );
}
export default function Convert() {
  const { t } = useL();
  return (
    <div className="narrow">
      <Converter />
      <p>
        {t(
          "Enter Nepali or English digits for BS dates. Conversion works offline.",
          "विक्रम संवत् मिति नेपाली वा अङ्ग्रेजी अङ्कमा लेख्नुहोस्। रूपान्तरण अफलाइन पनि चल्छ।",
        )}{" "}
        <Link to="/data">{t("Data sources", "स्रोत")}</Link>
      </p>
    </div>
  );
}
