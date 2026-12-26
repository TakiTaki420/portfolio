/* What the card says at each stop, and in the room behind each door.
   spots: the keys are places in the room, set in tools/blender/rooms.py */
import { ABOUT, NOW, VIDEOS, YT_WORKFLOW, YT_LESSON, FUNNEL, EVENTS, PROJECTS, COMPETITION, AD_CAMPAIGN, LINKS, TRIBHUJ, TRIBHUJ_LESSON, CHAPTERS, AS_OF } from "./content.js";

export const STOPS = [
  { name: "Get on", title: "Hi, I'm Taki.", body: "I'm a BBA student at IBA, University of Dhaka. I make videos, teach and build things. Get on, I'll show you around." },
  { name: "Age 15", title: "It started with a game.", body: "I was 15 when I started a Brawl Stars channel.", room: "home", door: "Go up to my room" },
  { name: "Cinema", title: "17K in seven months.", body: "I script, edit and package every video myself. They're showing inside.", room: "cinema", door: "Go into the cinema" },
  { name: "Load-shedding", title: "Then the power went out.", body: "I stopped making videos. For a year.", room: "studio", dark: true, door: "Go in with a lamp" },
  { name: "Lights on", title: "I came back.", body: "The channel grew to its peak of 51K subscribers and more than 16 million views. Come and see how I make a video.", room: "studio", door: "Go into the studio" },
  { name: "IBA", title: "I ranked 8th.", body: "That was the IBA BBA admission, and I got in with BBA 34.", room: "iba", door: "Go into the classroom" },
  { name: "Tribhuj", title: "So I started teaching.", body: `${COMPETITION.intro} The boards are how students found me.`, room: "tribhuj", door: "Go into Tribhuj" },
  { name: "Events", title: "300+ students mentored.", body: "Every banner over this road is something I planned, promoted and hosted.", room: "events", door: "Go into the hall" },
  { name: "The ads", title: "৳11K in, ৳75K back.", body: "I ran Tribhuj's Meta ads myself. The two hoardings are drawn to scale.", room: "ads", door: "Go up to the office" },
  { name: "Bazaar", title: "Things I've built.", body: "I'm not a software engineer. I design the thing, then build it with Claude Code until it works.", room: "bazaar", door: "Go into the shop" },
  { name: "Tea", title: "Have some tea.", body: "That's the end of the road. There's a bench, if you'd like to talk.", room: "tea", door: "Sit down" },
];

const ads = [["The offer", "b0"], ["The copy", "b1"], ["The lead form", "b2"], ["The audience", "b3"]];
export const ROOMS = {
  home: {
    title: "My room, at 15.",
    body: "This is where the channel started.",
    spots: [
      { key: "first", label: "First channel", title: CHAPTERS[0].title, body: CHAPTERS[0].body },
      { key: "pew", label: "Inspiration", title: "I wanted to do what they did.", body: ABOUT[0] },
      { key: "money", label: "Monetised", title: CHAPTERS[1].title, body: CHAPTERS[1].body },
    ],
  },
  cinema: {
    title: "Now showing.",
    body: "17,000 subscribers in the first seven months. Pick a poster to watch one.",
    spots: [{ key: "screen", label: "17K", title: CHAPTERS[2].title, body: CHAPTERS[2].body }],
    videos: VIDEOS,
  },
  dark: {
    title: "A year off.",
    body: "Nothing went up for a year. Then I came back.",
    spots: [{ key: "cal", label: "The calendar", title: "Twelve months, no videos.", body: "I took a one-year break from the channel. When I came back, it grew past everything before it." }],
    light: "Turn the lights on",
  },
  studio: {
    title: "How I make a video.",
    body: "Four steps, up on the wall.",
    spots: [
      ...YT_WORKFLOW.map((w, i) => ({ key: `wf${i}`, label: w.title, title: w.title, body: w.body })),
      { key: "n51", label: "51K", title: CHAPTERS[3].title, body: CHAPTERS[3].body },
      { key: "n16", label: "16M+ views", title: "More than 16 million views.", body: `Across the channel, as of ${AS_OF.youtube}.` },
      { key: "desk", label: "What I learned", title: "The video is half the work.", body: YT_LESSON.replace("The video is only half the work. ", "") },
    ],
  },
  iba: {
    title: "IBA, University of Dhaka.",
    body: "I sat the BBA admission test and ranked 8th.",
    spots: [
      { key: "rank", label: "#8", title: CHAPTERS[4].title, body: CHAPTERS[4].body },
      { key: "why", label: "What came next", title: "It pushed me towards business.", body: ABOUT[1] },
    ],
  },
  tribhuj: {
    title: "Tribhuj.",
    body: TRIBHUJ.intro,
    spots: [
      ...FUNNEL.map((f, i) => ({ key: `f${i}`, label: f.stage, title: f.title, body: `${f.body} ${f.stat.startsWith("৳") ? f.stat + "." : ""}` })),
      { key: "stats", label: "The numbers", title: "From zero.", body: `300+ students mentored, 1.2K Facebook followers and 500 on Instagram, as of ${AS_OF.now}. ${TRIBHUJ.next}.` },
      { key: "comp", label: "The competition", title: COMPETITION.title, body: `${COMPETITION.intro} ${COMPETITION.edge}` },
      { key: "lesson", label: "What I learned", title: "Three jobs at once.", body: TRIBHUJ_LESSON },
    ],
  },
  events: {
    title: "The hall.",
    body: "Free sessions, a quiz, masterclasses and a mock exam. Each banner is one of them.",
    spots: EVENTS.map((e, i) => ({ key: `e${i}`, label: e.title, title: e.title, body: `${e.body}${e.count ? ` ${e.count}+ ${e.unit}.` : ""}` })),
  },
  ads: {
    title: "The ads.",
    body: AD_CAMPAIGN.line,
    spots: [
      { key: "cash", label: "Spent and earned", title: "11 bundles in, 75 back.", body: "Each bundle on the table is ৳1,000. The small pile is what the ads cost, the big one is what came back." },
      { key: "meta", label: "The campaign", title: AD_CAMPAIGN.title, body: FUNNEL[1].body },
      ...ads.map(([label, key], i) => ({ key, label, title: label + ".", body: ["The IBA English and Writing masterclasses. I put the offer together myself.", "I wrote the ads myself.", FUNNEL[2].body, "Admission candidates, so Tribhuj reached students who had never heard of it."][i] })),
    ],
  },
  bazaar: {
    title: "Six things on the shelf.",
    body: ABOUT[2],
    spots: PROJECTS.map((p, i) => ({ key: `a${i}`, label: p.name, title: p.name, body: p.line, href: p.href })),
  },
  tea: {
    title: "What are you working on?",
    body: "Tell me about it.",
    spots: [{ key: "now", label: "Right now", title: "Right now I'm:", list: NOW.map((n) => n.replace(/\.$/, "")) }],
    links: [["Email", LINKS.email && `mailto:${LINKS.email}`], ["YouTube", LINKS.youtube], ["Instagram", LINKS.instagram], ["LinkedIn", LINKS.linkedin], ["Tribhuj", TRIBHUJ.instagram]],
  },
};
