import { VIDEOS } from "./content.js";
import { Fit, Lines, Arrow, Ring } from "./ui.jsx";

/* The number 8 on an exam answer sheet */
const EIGHT = ["01110", "10001", "10001", "01110", "10001", "10001", "01110"];
function Sheet() {
  const cols = 14, rows = 7;
  return (
    <svg className="t-iba__sheet" viewBox={`0 0 ${cols * 10} ${rows * 10}`} aria-hidden="true">
      {Array.from({ length: cols * rows }, (_, i) => {
        const x = i % cols, y = (i / cols) | 0;
        const on = x >= 8 && x < 13 && EIGHT[y][x - 8] === "1";
        return <circle key={i} cx={x * 10 + 5} cy={y * 10 + 5} r="3.9" className={on ? "is-on" : ""} />;
      })}
    </svg>
  );
}
function Tri() {
  const dots = [];
  for (let r = 0; r < 12; r++) for (let c = 0; c <= r; c++) dots.push([50 - r * 4 + c * 8, 8 + r * 7.4]);
  return (
    <svg className="t-tri__dots" viewBox="0 0 100 96" aria-hidden="true">
      {dots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2.7" />
      ))}
    </svg>
  );
}

const ART = {
  taki: () => (
    <div className="t t-taki">
      <Fit text="WHO IS" w={0.4} h={0.17} wdth={70} className="t-taki__who" />
      <span className="pen t-taki__pen">this guy</span>
      <Arrow className="t-taki__arrow" />
      <Lines lines={["TAKI?"]} tall={["TA", "KI?"]} h={0.62} w={0.95} className="t-taki__name" />
    </div>
  ),
  youtube: () => (
    <div className="t t-yt">
      <Lines lines={["17K"]} h={0.68} w={0.93} wdth={125} className="t-yt__num" />
      <span className="t-yt__band">
        <Fit text="IN 7 MONTHS" w={0.7} h={0.13} wdth={90} />
      </span>
      <Arrow className="t-yt__arrow" />
    </div>
  ),
  iba: () => (
    <div className="t t-iba">
      <Sheet />
      <Lines lines={["I", "RANKED"]} w={0.43} h={0.44} wdth={80} className="t-iba__txt" />
      <Ring className="t-iba__ring" />
    </div>
  ),
  tribhuj: () => (
    <div className="t t-tri">
      <Tri />
      <Fit text="0" w={0.2} h={0.3} wdth={100} className="t-tri__zero" />
      <Fit text="300+" w={0.46} h={0.46} wdth={80} className="t-tri__n" />
      <Arrow className="t-tri__arrow" />
    </div>
  ),
  ads: () => (
    <div className="t t-ads">
      <Fit text="৳11K" w={0.24} h={0.14} wdth={100} className="t-ads__in" />
      <Arrow className="t-ads__arrow" />
      <Lines lines={["৳75K"]} h={0.62} w={0.95} wdth={90} className="t-ads__out" />
    </div>
  ),
  apps: () => (
    <div className="t t-apps">
      <Lines lines={["I'M NOT A", "SOFTWARE", "ENGINEER"]} tall={["I'M NOT", "A SOFT-", "WARE", "ENGI-", "NEER"]} h={0.88} w={0.9} wdth={84} />
      <Ring className="t-apps__ring" />
    </div>
  ),
  contact: () => (
    <div className="t t-dont">
      <Lines lines={["DON'T", "CLICK THIS"]} tall={["DON'T", "CLICK", "THIS"]} h={0.86} w={0.9} wdth={92} />
    </div>
  ),
};

/* Order matters: the wall lays them out so films and real videos mix */
export const FILMS = {
  taki: "Who is Taki?",
  youtube: "17K subscribers in my first 7 months",
  iba: "I ranked 8th in the IBA BBA admission",
  tribhuj: "From an empty room to 300+ students",
  ads: "I spent ৳11K on ads. ৳75K came back.",
  apps: "I'm not a software engineer. I built these anyway.",
  contact: "Don't click this",
};
const f = Object.keys(FILMS);
export const ITEMS = f.flatMap((id, i) => [
  { id, title: FILMS[id], film: true },
  { id: `v${i + 1}`, title: VIDEOS[i].title, video: VIDEOS[i].id },
]);
export const itemById = (id) => ITEMS.find((x) => x.id === id);

export function Thumb({ item }) {
  if (item.video)
    return (
      <div className="t t-vid">
        <img src={`./images/yt/${item.video}.jpg`} alt="" draggable="false" />
      </div>
    );
  const A = ART[item.id];
  return <A />;
}
