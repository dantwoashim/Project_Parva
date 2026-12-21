const catalog = __PARVA_NAMES__;
import { gap } from "./dates";
const files = import.meta.glob("../../src/parva/data/holidays/*.json", { eager: true, import: "default" });
export const events = Object.values(files)
  .flatMap((f) => f.days)
  .sort((a, b) => a.ad.localeCompare(b.ad));
export const info = Object.fromEntries(catalog.map((f) => [f.id, f]));
export const yearRows = (y) => events.filter((h) => Number(h.bs.slice(0, 4)) === y);
export const onDay = (ad) => events.filter((h) => gap(ad, h.ad) >= 0 && gap(ad, h.ad) < h.days);
export const reviewed = (h) => h.review === "source_checked";
export const national = (h) => reviewed(h) && h.closure !== false && h.scope === "national";
export const pdf = (h) =>
  "https://raw.githubusercontent.com/dantwoashim/Project_Parva/main/data/source_archive/moha/" +
  h.bs.slice(0, 4) +
  "_public_holidays.pdf#page=" +
  h.source_page;
export const aliases = {
  "dashain-holidays": "dashain",
  "tihar-holidays": "tihar",
  "holi-terai": "holi",
  "holi-hills": "holi",
  "laxmi-puja": "dipawali",
};
export const noticeFor = (f) =>
  onDay(f.start).find(
    (h) =>
      h.ad === f.start &&
      (h.id === f.id ||
        {
          udhauli: "yomari-punhi",
          maghi: "maghe-sankranti",
          dashain: "ghatasthapana",
          "nag-purnima": "janai-purnima",
          dipawali: "laxmi-puja",
          lhosar: "sonam-lhosar",
        }[f.id] === h.id),
  );
const names = {
  "yomari-punhi": "धान्य पूर्णिमा / योमरी पुन्हि / उधौली",
  "civil-service-day": "निजामती सेवा दिवस",
  "constitution-day": "संविधान दिवस",
  "dashain-holidays": "दसैँ बिदा",
  "democracy-day": "प्रजातन्त्र दिवस",
  "disability-day": "अपाङ्गता दिवस",
  "dura-mhaipru-nakuma": "दुरा म्हैप्रु नकुमा",
  "falgunanda-jayanti": "फाल्गुनन्द जयन्ती",
  "gai-tihar": "गाई तिहार",
  "genz-martyrs-day": "जेनजी सहिद दिवस",
  "guru-nanak-jayanti": "गुरु नानक जयन्ती",
  "holi-hills": "पहाडी होली",
  "holi-terai": "तराई होली",
  "international-womens-day": "अन्तर्राष्ट्रिय महिला दिवस",
  jitiya: "जितिया",
  "labour-day": "श्रमिक दिवस",
  "laxmi-puja": "लक्ष्मी पूजा",
  "martyrs-day": "सहिद दिवस",
  "peoples-war-day": "जनयुद्ध दिवस",
  "prithvi-jayanti": "पृथ्वी जयन्ती",
  "republic-day": "गणतन्त्र दिवस",
  "tihar-holidays": "तिहार बिदा",
  "womens-day": "महिला दिवस",
  christmas: "क्रिसमस",
};
export const localName = (h) => names[h.id] || info[h.id]?.name_nepali || h.name;
const groups = {
  "civil-service": "निजामती सेवा",
  "community:dura": "दुरा समुदाय",
  "community:gaura": "गौरा मनाउने",
  "community:jitiya-women": "जितिया मनाउने महिला",
  "community:kirat": "किरात समुदाय",
  "community:newar": "नेवार समुदाय",
  "community:sikh": "सिख समुदाय",
  "employees:disabilities": "अपाङ्गता भएका कर्मचारी",
  "kathmandu-valley": "काठमाडौं उपत्यका",
  national: "देशभर",
  "region:hills": "पहाड",
  "region:sudurpaschim": "सुदूरपश्चिम",
  "region:terai": "तराई",
  schools: "विद्यालय",
  women: "महिला",
};
export const group = (s, ne) =>
  ne
    ? groups[s] || s
    : s
        .replace(/^(region|community):/, "")
        .replaceAll("-", " ")
        .replace("employees:disabilities", "Employees with disabilities")
        .replace(/^./, (x) => x.toUpperCase());
