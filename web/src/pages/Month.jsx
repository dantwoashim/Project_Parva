import { EventRow } from "../EventRow";
import { tithi } from "../ne";
import { useRef, useState, useEffect } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { CaretLeft, CaretRight, ArrowRight } from "@phosphor-icons/react";
import { useL, Close, Coverage, Share, Status } from "../ui";
import { weekend, sundayOff, month, convert, plus, enMonths, neMonths } from "../dates";
import { events, localName, onDay, national } from "../records";
import { Holiday } from "./Holidays";
import { useParva } from "../api";
export function Grid({ y, m, mini = false, adFirst = false, select, selected }) {
  const { t, ne, n, now, fmt, bs } = useL(),
    a = month(y, m),
    go = useNavigate();
  return (
    <div className={"days " + (mini ? "smallGrid" : "")}>
      {(ne ? "आइ सोम मङ्गल बुध बिहि शुक्र शनि" : "Sun Mon Tue Wed Thu Fri Sat").split(" ").map((x, index) => (
        <small className={index === 0 && sundayOff(a.start) && sundayOff(a.end) ? "weekend" : ""} key={x}>{x}</small>
      ))}
      {Array.from({ length: a.length }, (_, i) => {
        const ad = plus(a.start, i),
          list = onDay(ad),
          hol = list.some(national),
          title = list.map((h) => t(h.name, localName(h))).join(", ");
        const secondary = +ad.slice(8);
        return (
          <button
            key={ad}
            style={i ? {} : { gridColumnStart: a.dow + 1 }}
            aria-current={ad === now ? "date" : undefined}
            aria-label={[bs(ad), fmt(ad), weekend(ad) && t("Weekly holiday", "साप्ताहिक बिदा"), title].filter(Boolean).join(", ")}
            onClick={() => (select ? select(ad) : go("/calendar/" + y + "/" + m + "?date=" + ad))}
            className={[
              "day",
              ad === now ? "today" : "",
              ad === selected ? "chosen" : "",
              weekend(ad) ? "weekend" : "",
              hol ? "holiday" : "",
              list.length ? "marked" : "",
            ].join(" ")}
          >
            <b>{n(adFirst ? secondary : i + 1)}</b>
            {!mini && (
              <>
                <span>{n(adFirst ? i + 1 : secondary)}</span>
                {title && <em>{title}</em>}
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}
function DayInfo({ day, close }) {
  const { t, fmt, bs, ne } = useL(),
    ref = useRef(),
    rows = onDay(day);
  const p = useParva("/v1/panchanga", { ad: day });
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      aria-labelledby="selected"
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <div className="line">
          <h2 id="selected">{bs(day)}</h2>
          <Close fn={close} />
        </div>
        <p>{fmt(day, true)}</p>
        {p.data && (
          <small>
            {t("Tithi", "तिथि")} · {ne ? tithi(p.data) : p.data.tithi_name + " · " + p.data.paksha}
          </small>
        )}
        {rows.map((h) => (
          <Holiday key={h.id} h={h} />
        ))}
        {!rows.length && !weekend(day) && (
          <p>
            {t("No holiday recorded. Working status is unconfirmed.", "बिदा उल्लेख छैन। कार्यदिन पुष्टि भएको छैन।")}
          </p>
        )}
        {weekend(day) && <p>{t("Weekly holiday for public offices", "सरकारी कार्यालयमा साप्ताहिक बिदा")}</p>}
        <div className="line">
          <Link to={"/convert?ad=" + day}>
            {t("Convert", "रूपान्तरण")} <ArrowRight />
          </Link>
          <Share />
        </div>
      </section>
    </dialog>
  );
}
function MonthFestivals({ a }) {
  const { t, online } = useL();
  const first = Number(a.start.slice(0, 4)),
    last = Number(a.end.slice(0, 4));
  const enabled = (y) => online && y >= 1944 && y <= 2038;
  const left = useParva(enabled(first) ? "/v1/festivals" : null, { year: first });
  const right = useParva(first !== last && enabled(last) ? "/v1/festivals" : null, { year: last });
  const rows = [...(left.data || []), ...(right.data || [])].filter(
    (f) => f.start >= a.start && f.start <= a.end,
  );
  if (!online || !(rows.length || left.loading || right.loading || left.error || right.error)) return null;
  return (
    <>
      <h2 className="heading">{t("Festival dates", "पर्वका मिति")}</h2>
      <Status loading={left.loading || right.loading} error={left.error || right.error} />
      {rows.map((f) => (
        <EventRow key={f.id + f.start} f={f} details />
      ))}
    </>
  );
}
export default function Month() {
  const { t, n, ne, now, fmt } = useL(),
    d = convert(now),
    params = useParams(),
    go = useNavigate(),
    location = useLocation(),
    [q, setQ] = useSearchParams();
  const y = Number(params.year ?? d.y),
    m = Number(params.month ?? d.m),
    a = month(y, m),
    touch = useRef(),
    [adFirst, set] = useState(false);
  if (!a)
    return (
      <Link to="/calendar">
        {t("Outside calendar range. Return to today.", "मिति सीमाबाहिर छ। आज फर्कनुहोस्।")}
      </Link>
    );
  const move = (yr, mo) => {
    if (month(yr, mo)) go("/calendar/" + yr + "/" + mo);
  };
  const step = (delta) => {
    const i = m - 1 + delta;
    move(y + Math.floor(i / 12), ((i + 12) % 12) + 1);
  };
  const select = (day) => go("/calendar/" + y + "/" + m + "?date=" + day, { state: { sheet: true } });
  const items = events.filter((h) => h.ad <= a.end && plus(h.ad, h.days - 1) >= a.start),
    day = q.get("date");
  const months = ne ? neMonths : enMonths;
  return (
    <>
      <div className="line heading">
        <h1>{t("Calendar", "पात्रो")}</h1>
        <div className="switch">
          {["BS", "AD"].map((s, i) => (
            <button key={s} aria-pressed={adFirst === !!i} onClick={() => set(!!i)}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <section className="card sheet">
        <div className="controls">
          <button
            onClick={() => step(-1)}
            disabled={y === 2000 && m === 1}
            aria-label={t("Previous month", "अघिल्लो महिना")}
          >
            <CaretLeft />
          </button>
          <select value={m} aria-label={t("BS month", "महिना")} onChange={(e) => move(y, +e.target.value)}>
            {months.map((s, i) => (
              <option key={s} value={i + 1}>
                {s}
              </option>
            ))}
          </select>
          <select value={y} aria-label={t("BS year", "वर्ष")} onChange={(e) => move(+e.target.value, m)}>
            {Array.from({ length: 96 }, (_, i) => (
              <option key={i} value={2000 + i}>
                {n(2000 + i)}
              </option>
            ))}
          </select>
          <button
            onClick={() => step(1)}
            disabled={y === 2095 && m === 12}
            aria-label={t("Next month", "अर्को महिना")}
          >
            <CaretRight />
          </button>
          <button onClick={() => move(d.y, d.m)}>{t("Today", "आज")}</button>
        </div>
        <small className="range">
          {fmt(a.start)} – {fmt(a.end)} {y >= 2084 && t(" · Provisional", " · अस्थायी")}
        </small>
        <div
          style={{ touchAction: "pan-y pinch-zoom" }}
          onTouchStart={(e) => {
            touch.current = e.touches.length === 1 ? e.touches[0] : null;
          }}
          onTouchEnd={(e) => {
            const v = touch.current,
              b = e.changedTouches[0];
            touch.current = null;
            if (!v) return;
            const dx = b.clientX - v.clientX;
            if (Math.abs(dx) > 55 && Math.abs(dx) > 2 * Math.abs(b.clientY - v.clientY))
              step(dx < 0 ? 1 : -1);
          }}
        >
          <Grid {...{ y, m, adFirst, select }} selected={day} />
        </div>
        <div className="legend">
          <span>{t("Today", "आज")}</span>
          <span>{t("Public holiday", "सार्वजनिक बिदा")}</span>
          <span>{t("Other record", "अन्य विवरण")}</span>
        </div>
      </section>
      <div className="line heading">
        <h2>{t("This month", "यो महिना")}</h2>
        <Share />
      </div>
      {items.map((h) => (
        <Holiday key={h.id} h={h} />
      ))}
      {!items.length && <p>{t("No holiday records for this month.", "यो महिनाको बिदा विवरण छैन।")}</p>}
      <Coverage />
      <MonthFestivals a={a} />
      {day && day >= a.start && day <= a.end && convert(day) && (
        <DayInfo
          key={day}
          day={day}
          close={() => (location.state?.sheet ? go(-1) : setQ({}, { replace: true }))}
        />
      )}
    </>
  );
}
