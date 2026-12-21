import { useParva } from "../api";
import { useL, Status } from "../ui";
export default function Data() {
  const { t, n } = useL(),
    r = useParva("/v1/sources"),
    d = r.data;
  return (
    <div className="prose">
      <h1>{t("Sources & coverage", "स्रोत र विवरण")}</h1>
      <Status {...r} />
      {d && (
        <>
          <p>
            {t(
              "Conversion covers BS 2000–2095. Dates from 2084 are provisional. Holiday records for 2078–2083 are partial. A missing record cannot establish a working day.",
              "रूपान्तरण वि.सं. २०००–२०९५ सम्म छ। २०८४ देखिका मिति अस्थायी हुन्। २०७८–२०८३ का बिदाको विवरण आंशिक छ। बिदा नदेखिँदैमा कार्यदिन पुष्टि हुँदैन।",
            )}
          </p>
          <h2>{t("Government notices", "सरकारी सूचना")}</h2>
          {Object.entries(d.sources)
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([id, s]) => (
              <details key={id}>
                <summary>
                  {/^moha-\d/.test(id)
                    ? t("Home Affairs · BS ", "गृह मन्त्रालय · वि.सं. ") + n(id.slice(-4))
                    : s.title}
                </summary>
                <p lang="en">{s.note}</p>
                {s.url && <a href={s.url}>{t("Original source", "मूल स्रोत")}</a>}
                {s.archive_path && (
                  <a href={"https://github.com/dantwoashim/Project_Parva/blob/main/" + s.archive_path}>
                    {t("Archived PDF", "सुरक्षित पीडीएफ")}
                  </a>
                )}
                {s.sha256 && <code>SHA-256 · {s.sha256}</code>}
              </details>
            ))}
          <details>
            <summary>
              {t("Release details", "संस्करण")} · {d.release.version}
            </summary>
            <p>{d.release.reviewed_on}</p>
            {d.release.limits.map((l) => (
              <p lang="en" key={l}>
                {l}
              </p>
            ))}
            <code>{d.data_sha256}</code>
          </details>
        </>
      )}
    </div>
  );
}
