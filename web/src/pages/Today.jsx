import { Link } from "react-router-dom";
import {
  ArrowRight,
  SunHorizon as Sunrise,
  SunDim as Sunset,
  MoonStars,
  MapPin,
  CalendarPlus,
  ArrowUpRight,
} from "@phosphor-icons/react";
import { useParva } from "../api";
import { useL, Status } from "../ui";
import { convert, digits, enMonths, neMonths } from "../dates";
import { national, events, onDay, localName, info } from "../records";
import { Grid } from "./Month";
import { Converter } from "./Convert";
export function EventRow({ f }) {
  const { t, time, fmt, bs } = useL();
  return (
    <Link className="event" to={"/festivals/" + f.id + "?year=" + f.start.slice(0, 4)}>
      <img alt="" width="76" height="62" loading="lazy" src={"/festivals/" + f.id + ".webp"} />
      <div>
        <strong>{t(f.name, f.name_ne || info[f.id]?.name_nepali)}</strong>
        <small>
          {fmt(f.start)} · {bs(f.start)}
        </small>
      </div>
      <span className="count">{time(f.start)}</span>
      <ArrowUpRight />
    </Link>
  );
}
export default function Today() {
  const { now, t, ne, n, fmt, bs, time } = useL(),
    d = convert(now);
  const upcoming = useParva("/v1/upcoming", { ad: now, count: 6 });
  const p = useParva("/v1/panchanga", { ad: now }),
    a = p.data;
  const holiday = events.find((h) => national(h) && h.ad > now);
  const current = onDay(now).find(national);
  const saturday = new Date(now).getUTCDay() === 6;
  const tithis =
    "प्रतिपदा द्वितीया तृतीया चतुर्थी पञ्चमी षष्ठी सप्तमी अष्टमी नवमी दशमी एकादशी द्वादशी त्रयोदशी चतुर्दशी पूर्णिमा".split(
      " ",
    );
  const phase = a?.paksha === "shukla" ? "शुक्ल" : "कृष्ण";
  const lunar = a && t(a.tithi_name, phase + " " + (a.tithi === 30 ? "औँसी" : tithis[(a.tithi - 1) % 15]));
  return (
    <div className="dashboard">
      <section className="hero">
        <div className="row kicker">
          <MapPin /> {t("Kathmandu, Nepal", "काठमाडौं, नेपाल")} <span>· {t("UTC +5:45", "नेपाली समय")}</span>
        </div>
        <h1>{bs(d)}</h1>
        <div className="native">
          {t(digits(d.d) + " " + neMonths[d.m - 1] + " " + digits(d.y), d.bs + " BS")}
        </div>
        <p>{fmt(now, true)}</p>
        <div className="sunline">
          {[
            [MoonStars, t("Tithi", "तिथि"), lunar],
            [Sunrise, t("Sunrise", "सूर्योदय"), n(a?.sunrise?.slice(11, 16) || "")],
            [Sunset, t("Sunset", "सूर्यास्त"), n(a?.sunset?.slice(11, 16) || "")],
          ].map(([Icon, label, value]) => (
            <div key={label}>
              <small>
                <Icon />
                {label}
              </small>
              <b>{value || "—"}</b>
            </div>
          ))}
        </div>
      </section>
      <aside className="mini card">
        <div className="line">
          <h2>
            {(ne ? neMonths : enMonths)[d.m - 1]} {n(d.y)}
          </h2>
          <Link className="row" to="/calendar">
            {t("Calendar", "पात्रो")} <ArrowRight />
          </Link>
        </div>
        <Grid y={d.y} m={d.m} mini />
      </aside>
      <section className="coming">
        {holiday && (
          <Link
            className="next"
            to={"/calendar/" + convert(holiday.ad).y + "/" + convert(holiday.ad).m + "?date=" + holiday.ad}
          >
            <CalendarPlus />
            <div>
              <small>{t("Next confirmed public holiday", "आगामी सार्वजनिक बिदा")}</small>
              <strong>{t(holiday.name, localName(holiday))}</strong>
            </div>
            <div>
              <b>{time(holiday.ad)}</b>
              <small>{fmt(holiday.ad)}</small>
            </div>
          </Link>
        )}
        <div className="line heading">
          <h2>{t("Upcoming festivals", "आगामी पर्व")}</h2>
          <Link className="row" to="/festivals">
            {t("View all", "सबै")} <ArrowRight />
          </Link>
        </div>
        <Status {...upcoming} />
        {upcoming.data?.map((f) => (
          <EventRow f={f} key={f.id} />
        ))}
        {upcoming.data?.length === 0 && <p>{t("No upcoming dates found.", "आगामी मिति भेटिएन।")}</p>}
      </section>
      <aside className="side">
        <Converter compact />
        <section className="card">
          <h2>{t("Today in Nepal", "नेपालमा आज")}</h2>
          <p>
            {current
              ? t(current.name, localName(current))
              : saturday
                ? t("Saturday · Weekend", "शनिबार · साप्ताहिक बिदा")
                : t("No confirmed national closure found", "देशभर बिदा भएको पुष्टि छैन")}
          </p>
          <small>
            {t(
              "Partial records. Check local and workplace notices.",
              "विवरण आंशिक छ। स्थानीय र कार्यालयका सूचना हेर्नुहोस्।",
            )}
          </small>
          <details>
            <summary>{t("Panchanga at sunrise", "सूर्योदयको पञ्चाङ्ग")}</summary>
            <Status {...p} />
            {a && (
              <p>
                {t("Lunar month", "चन्द्र महिना")} · {a.lunar_month} {a.adhik_month && t("(leap)", "(अधिक)")}
                <br />
                {t("Nakshatra", "नक्षत्र")} · {a.nakshatra}
                <br />
                {t("Calculated for Kathmandu", "काठमाडौंका लागि गणना")}
              </p>
            )}
          </details>
        </section>
      </aside>
    </div>
  );
}
