import { Link } from "react-router-dom";
import { ArrowUpRight } from "@phosphor-icons/react";
import { useL } from "./ui";
import { info, noticeFor } from "./records";
import FestivalArt from "./FestivalArt";
export function EventRow({ f, details = false }) {
  const { t, time, fmt, bs } = useL();
  return (
    <Link className="event" to={"/festivals/" + f.id + "?year=" + f.start.slice(0, 4)}>
      <FestivalArt id={f.id} />
      <div>
        <strong>{t(f.name, f.name_ne || info[f.id]?.name_nepali)}</strong>
        <small>
          {fmt(f.start)} · {bs(f.start).replace(/ BS$/, "")}
        </small>
        {details && (
          <small>
            {f.end !== f.start && t("Through ", "अन्तिम दिन ") + fmt(f.end) + " · "}
            {f.gazette || noticeFor(f)
              ? t("Recorded date", "अभिलेखमा भएको मिति")
              : t("Calculated estimate", "गणनामा आधारित अनुमान")}
          </small>
        )}
      </div>
      <span className="count">{time(f.start)}</span>
      <ArrowUpRight />
    </Link>
  );
}
