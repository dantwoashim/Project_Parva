import { Link } from "react-router-dom";
import { useParva } from "../api";
import { info } from "../records";
import { useL, Status, Year } from "../ui";
import { useState } from "react";
export default function Audit() {
  const { now, t, fmt, n } = useL(),
    [year, set] = useState(+now.slice(0, 4)),
    a = useParva("/v1/audit/" + year),
    d = a.data;
  return (
    <>
      <div className="line heading">
        <h1>{t("Date accuracy", "मिति तुलना")}</h1>
        <Year {...{ year, set }} />
      </div>
      <Status {...a} />
      {d && (
        <>
          <div className="card">
            <h2>
              {n(d.agree)} / {n(d.compared)} {t("dates match", "मिति मिले")}
            </h2>
            <p>
              {t(
                "This compares recorded dates with independent calendar calculations. Some records still need source review. Past agreement cannot guarantee a future date.",
                "अभिलेख र गणनाका मितिको तुलना। केही स्रोत जाँच्न बाँकी छन्। विगतको मिलानले भविष्यको मिति निश्चित गर्दैन।",
              )}
            </p>
            {!d.compared && <p>{t("No overlapping records this year.", "यो वर्ष तुलना गर्न मिल्ने अभिलेख छैन।")}</p>}
          </div>
          {d.disagreements.map((r) => (
            <div className="record" key={r.id}>
              <Link to={"/festivals/" + r.id + "?year=" + year}>
                {t(info[r.id]?.name, info[r.id]?.name_nepali) || r.id}
              </Link>
              <span>
                {t("Recorded", "अभिलेख")} · {fmt(r.gazette)}
                <small>
                  {t("Calculated", "गणना")} · {fmt(r.engine)}
                </small>
              </span>
              <b>
                {n(r.delta_days)} {t("days", "दिन")}
              </b>
            </div>
          ))}
        </>
      )}
    </>
  );
}
