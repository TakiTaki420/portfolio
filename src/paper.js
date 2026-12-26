/* The test. Facts come from content.js.
   Wrong options are Taki's own other numbers wherever a number is asked for.
   show = what the bubbles draw once a question is answered, one frame after another. */
import { ABOUT, EVENTS, FUNNEL, PROJECTS, AD_CAMPAIGN as AD, COMPETITION, VIDEOS } from "./content.js";

const tk = (n) => `${AD.currency}${n}K`;
const counts = EVENTS.map((e) => e.count).filter(Boolean).sort((a, b) => a - b);

export const PAPER = [
  {
    q: "Who is Taki?",
    options: ["A YouTuber", "A BBA student at IBA", "A teacher", "All of the above"],
    right: 3,
    yes: "Yes. That's me.",
    no: "Also true, but it's D.",
    body: ABOUT[0],
    show: [{ face: true }],
  },
  {
    q: "He started a Brawl Stars channel at 15. How many subscribers did it have after seven months?",
    options: ["300", "1.2K", "17K", "51K"],
    right: 2,
    yes: "Correct!",
    no: "It's C. 17K.",
    body: "I was inspired by creators like PewDiePie. The channel was monetised about two and a half months after I started it.",
    show: [{ text: "17K" }],
  },
  {
    q: "Which one would you click?",
    videos: VIDEOS,
    yes: "No wrong answer here.",
    body: "These are real videos of mine. I script, edit and package them myself.",
  },
  {
    q: "The channel was growing. What did he do next?",
    options: ["Posted every day", "Took a year off", "Switched games", "Deleted it"],
    right: 1,
    yes: "Yes. A whole year.",
    no: "No. I took a year off.",
    body: "When I came back, the channel grew to its peak of 51K subscribers and more than 16 million views.",
    show: [{ text: "17K", hold: 700 }, { hold: 1300 }, { text: "51K", hold: 1900 }, { text: "16M+" }],
  },
  {
    q: "Where did he rank in the IBA BBA admission?",
    options: ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th"],
    digits: true,
    right: 7,
    yes: "Correct!",
    no: "Close. I was 8th.",
    body: ABOUT[1],
    show: [{ text: "#8" }],
  },
  {
    q: "What does ত্রিভুজ (Tribhuj) mean?",
    options: ["Circle", "Triangle", "Square", "Line"],
    right: 1,
    yes: "Yes. Three sides.",
    no: "It's a triangle.",
    body: `It's also the name of the IBA admission prep I started. ${COMPETITION.intro} This is how students found me:`,
    more: FUNNEL.map((f) => [f.title, f.body]),
    show: [{ triangle: true }],
  },
  {
    q: "How many students has he mentored through Tribhuj?",
    options: ["80+", "100+", "150+", "300+"],
    right: 3,
    yes: "Yes!",
    no: "More. 300+.",
    body: "The smaller numbers are real too. They're how many people came to each event I planned, promoted and hosted.",
    more: EVENTS.map((e) => [e.title, `${e.body}${e.count ? ` ${e.count}+ ${e.unit}.` : ""}`]),
    show: [...counts.map((n) => ({ text: `${n}+`, hold: 650 })), { text: "300+" }],
  },
  {
    q: `He put ${tk(AD.spend)} into Meta ads. How much came back?`,
    options: [tk(AD.spend), tk(17), tk(51), tk(AD.revenue)],
    right: 3,
    yes: "Correct. I was happy too.",
    no: `Higher. ${tk(AD.revenue)}.`,
    body: `${AD.line} Each block is ${tk(1)}. The red ones are what I spent.`,
    show: [{ blocks: AD.spend, red: AD.spend, of: AD.revenue, hold: 1100 }, { blocks: AD.revenue, red: AD.spend, of: AD.revenue }],
  },
  {
    q: "He has built six apps and websites. Is he a software engineer?",
    options: ["Yes", "No"],
    right: 1,
    yes: "No. Not even close.",
    no: "I'm not, but thank you.",
    body: "I design the thing, then build it with Claude Code until it works. These are the six:",
    more: PROJECTS.map((p) => [p.name, p.line, p.href]),
    show: [{ text: "NO" }],
  },
];
export const MARKS = PAPER.filter((p) => p.right != null).length;
