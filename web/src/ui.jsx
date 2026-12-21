import { nepaliAD } from "./ne";
import { createContext, useContext, useState, useEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  House,
  CalendarDots,
  ArrowsLeftRight,
  FlowerLotus,
  Sun,
  Moon,
  DotsThree,
  Flag,
  ArrowSquareOut,
  ShareNetwork,
  Check,
  X,
  DownloadSimple,
  CloudSlash,
  CaretLeft,
  CaretRight,
} from "@phosphor-icons/react";
import { digits, gap, calendarFile, enMonths, neMonths, convert } from "./dates";
import { todayISO } from "./api";
const Lang = createContext();
export const useL = () => useContext(Lang);
export function Shell({ children }) {
  const [ne, toggle] = useState(() => localStorage.lang === "ne");
  const [dark, setDark] = useState(() => localStorage.theme === "dark");
  const [online, setOnline] = useState(navigator.onLine);
  const [now, setNow] = useState(todayISO);
  const [install, setInstall] = useState(null);
  const more = useRef(),
    loc = useLocation();
  useEffect(() => {
    const sync = () => {
      setOnline(navigator.onLine);
      setNow(todayISO());
    };
    const prompt = (e) => {
      e.preventDefault();
      setInstall(e);
    };
    const id = setInterval(sync, 30000);
    window.addEventListener("beforeinstallprompt", prompt);
    for (const k of ["online", "offline", "focus"]) window.addEventListener(k, sync);
    return () => {
      clearInterval(id);
      window.removeEventListener("beforeinstallprompt", prompt);
      for (const k of ["online", "offline", "focus"]) window.removeEventListener(k, sync);
    };
  }, []);
  useEffect(() => {
    localStorage.lang = ne ? "ne" : "en";
    document.documentElement.lang = localStorage.lang;
    localStorage.theme = dark ? "dark" : "light";
    document.documentElement.dataset.theme = localStorage.theme;
  }, [ne, dark]);
  useEffect(() => {
    more.current?.close();
    window.scrollTo(0, 0);
  }, [loc.pathname]);
  useEffect(() => {
    more.current?.close();
  }, [loc.key]);
  const t = (a, b) => (ne ? b : a),
    n = (x) => (ne ? digits(x) : String(x));
  const fmt = (iso, full = false) =>
    ne && iso
      ? nepaliAD(iso, full)
      : iso
        ? new Date(iso + "T12:00Z").toLocaleDateString("en-GB", {
            timeZone: "UTC",
            weekday: full ? "long" : undefined,
            day: "numeric",
            month: full ? "long" : "short",
            year: "numeric",
          })
        : "—";
  const bs = (x) => {
    const d = typeof x === "string" ? convert(x) : x;
    return d
      ? t(
          enMonths[d.m - 1] + " " + d.d + ", " + d.y + " BS",
          digits(d.d) + " " + neMonths[d.m - 1] + " " + digits(d.y),
        )
      : "";
  };
  const time = (ad) => {
    const k = gap(ad, now);
    return k === 0
      ? t("Today", "आज")
      : k === 1
        ? t("Tomorrow", "भोलि")
        : k > 0
          ? t("In " + k + " days", n(k) + " दिनमा")
          : t(-k + " days ago", n(-k) + " दिनअघि");
  };
  const links = [
    ["/", t("Today", "आज"), House],
    ["/calendar", t("Calendar", "पात्रो"), CalendarDots],
    ["/convert", t("Convert", "रूपान्तरण"), ArrowsLeftRight],
    ["/festivals", t("Festivals", "पर्व"), FlowerLotus],
    ["/holidays", t("Holidays", "बिदा"), Flag],
  ];
  const extra = [
    ["/review", t("Check CSV", "फाइल जाँच")],
    ["/audit", t("Date accuracy", "मिति तुलना")],
    ["/data", t("Sources & coverage", "स्रोत र विवरण")],
  ];
  const menu = (
    <>
      {extra.map(([url, label]) => (
        <Link key={url} to={url}>
          {label}
        </Link>
      ))}
      <a href="/docs">
        API <ArrowSquareOut />
      </a>
      <a href="https://github.com/dantwoashim/Project_Parva">
        GitHub <ArrowSquareOut />
      </a>
    </>
  );
  const nav = links.map(([url, label, Icon]) => (
    <NavLink key={url} to={url}>
      <Icon size={21} />
      {label}
    </NavLink>
  ));
  return (
    <Lang.Provider value={{ ne, t, n, fmt, bs, time, now, online }}>
      <a className="skip" href="#main">
        {t("Skip to content", "मुख्य भाग")}
      </a>
      <header>
        <div className="wrap flex items-center justify-between gap-3">
          <Link className="brand" to="/" aria-label="Parva home">
            <img src="/mark.svg" alt="" width="36" height="36" />
            Parva
          </Link>
          <nav className="desktop">{nav}</nav>
          <div className="flex items-center gap-1">
            <button className="plain" onClick={() => toggle(!ne)}>
              {t("नेपाली", "English")}
            </button>
            <button
              className="plain"
              aria-label={dark ? t("Light mode", "उज्यालो") : t("Dark mode", "अँध्यारो")}
              onClick={() => setDark(!dark)}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <button
              className="plain desktop"
              aria-label={t("More", "थप")}
              onClick={() => more.current.showModal()}
            >
              <DotsThree weight="bold" />
            </button>
          </div>
        </div>
      </header>
      <nav className="bottom">
        {nav.slice(0, 4)}
        <button onClick={() => more.current.showModal()}>
          <DotsThree />
          {t("More", "थप")}
        </button>
      </nav>
      <dialog
        ref={more}
        onClick={(e) => {
          if (e.target === more.current) more.current.close();
        }}
      >
        <section className="menu">
          <div className="line">
            <h2>{t("More", "थप")}</h2>
            <Close fn={() => more.current.close()} />
          </div>
          {nav[4]}
          {menu}
          {install ? (
            <button
              onClick={async () => {
                await install.prompt();
                setInstall(null);
              }}
            >
              <DownloadSimple />
              {t("Install Parva", "पर्व स्थापना गर्नुहोस्")}
            </button>
          ) : (
            <details>
              <summary>{t("Use offline", "अफलाइन प्रयोग")}</summary>
              <p>
                {t(
                  "Open once online, then use your browser’s Install or Add to Home Screen option. The calendar and converter work offline.",
                  "एक पटक अनलाइन खोलेर ब्राउजरबाट होम स्क्रिनमा थप्नुहोस्। पात्रो र रूपान्तरण अफलाइन चल्छन्।",
                )}
              </p>
            </details>
          )}
        </section>
      </dialog>
      <main id="main" className="wrap">
        {!online && (
          <p className="row notice">
            <CloudSlash />
            {t(
              "Offline · Saved calendar data. Live calculations may be unavailable.",
              "अफलाइन · सुरक्षित पात्रो। नयाँ गणना उपलब्ध नहुन सक्छ।",
            )}
          </p>
        )}
        {children}
      </main>
      <footer className="wrap">
        <span>{t("Parva · Independent Nepali calendar", "पर्व · स्वतन्त्र नेपाली पात्रो")}</span>
        {menu}
      </footer>
    </Lang.Provider>
  );
}
export function Close({ fn }) {
  const { t } = useL();
  return (
    <button className="plain" aria-label={t("Close", "बन्द")} onClick={fn}>
      <X />
    </button>
  );
}
export function Status({ loading, error }) {
  const { t } = useL();
  return loading ? (
    <div className="loading" role="status">
      {t("Loading…", "लोड हुँदैछ…")}
    </div>
  ) : error ? (
    <p role="alert">{t(error, "विवरण प्राप्त भएन। इन्टरनेट वा प्रविष्टि जाँच्नुहोस्।")}</p>
  ) : null;
}
export function Share({ path }) {
  const { t } = useL();
  const [msg, set] = useState("");
  async function share() {
    const url = new URL(path || location.href, location.origin).href;
    try {
      if (navigator.share) await navigator.share({ title: "Parva", url });
      else {
        await navigator.clipboard.writeText(url);
        set(t("Copied", "प्रतिलिपि भयो"));
        setTimeout(() => set(""), 2200);
      }
    } catch (e) {
      if (e.name !== "AbortError") window.prompt(t("Copy link", "लिङ्क प्रतिलिपि"), url);
    }
  }
  return (
    <button className="quiet" onClick={share}>
      {msg ? <Check /> : <ShareNetwork />}
      {msg || t("Share", "साझा")}
    </button>
  );
}
export function Download({ name, id, start, end, description }) {
  const { t } = useL();
  return (
    <button
      className="quiet"
      onClick={() => {
        const a = document.createElement("a");
        a.download = id + "-" + start + ".ics";
        a.href = URL.createObjectURL(
          new Blob([calendarFile(name, start, end, id, description)], {
            type: "text/calendar;charset=utf-8",
          }),
        );
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      }}
    >
      <DownloadSimple />
      {t("Add to calendar", "पात्रोमा थप्नुहोस्")}
    </button>
  );
}
export function Coverage() {
  const { t } = useL();
  return (
    <details className="notice">
      <summary>{t("Partial holiday coverage", "बिदाको विवरण आंशिक छ")}</summary>
      <p>
        {t(
          "A missing record cannot confirm a working day. Local decisions and later changes may apply.",
          "बिदा नदेखिँदैमा कार्यदिन निश्चित हुँदैन। स्थानीय निर्णय वा संशोधन लागू हुन सक्छ।",
        )}{" "}
        <Link to="/data">{t("View sources", "स्रोत हेर्नुहोस्")}</Link>
      </p>
    </details>
  );
}
export function Year({ year, set, lo = 1944, hi = 2038 }) {
  const { n, t } = useL();
  return (
    <div className="row steps">
      <button
        disabled={year <= lo}
        aria-label={t("Previous year", "अघिल्लो वर्ष")}
        onClick={() => set(year - 1)}
      >
        <CaretLeft />
      </button>
      <select aria-label={t("Year", "वर्ष")} value={year} onChange={(e) => set(+e.target.value)}>
        {Array.from({ length: hi - lo + 1 }, (_, i) => (
          <option key={i} value={lo + i}>
            {n(lo + i)}
          </option>
        ))}
      </select>
      <button disabled={year >= hi} aria-label={t("Next year", "अर्को वर्ष")} onClick={() => set(year + 1)}>
        <CaretRight />
      </button>
    </div>
  );
}
