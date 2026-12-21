import {
  FlowerLotus,
  SunHorizon,
  Mountains,
  Grains,
  StarFour,
  Leaf,
  MoonStars,
  Flower,
  MusicNotes,
  HandsPraying,
  HouseLine,
} from "@phosphor-icons/react";
import { useState } from "react";
const photos = new Set(
  "bisket-jatra bs-new-year buddha-jayanti chhath dashain gai-jatra ghode-jatra holi indra-jatra janai-purnima maghe-sankranti mha-puja rato-machhindranath shivaratri teej tihar yomari-punhi".split(
    " ",
  ),
);
export default function FestivalArt({ id }) {
  const [missing, set] = useState(false);
  if (photos.has(id) && !missing)
    return (
      <img
        alt=""
        className="festivalArt"
        loading="lazy"
        width="76"
        height="62"
        src={"/festivals/" + id + ".webp"}
        onError={() => set(true)}
      />
    );
  const Symbol = id.includes("lhosar")
    ? Mountains
    : {
        udhauli: Grains,
        maghi: SunHorizon,
        "deusi-bhailo": MusicNotes,
        dipawali: StarFour,
        ubhauli: Leaf,
        "nag-purnima": MoonStars,
        "bhai-tika": Flower,
        "ram-navami": HandsPraying,
        "ropain-jatra": Grains,
        ghatasthapana: HouseLine,
      }[id] || FlowerLotus;
  return (
    <span aria-hidden="true" className={"festivalArt motif tone" + (id.length % 4)}>
      <Symbol weight="duotone" />
    </span>
  );
}
