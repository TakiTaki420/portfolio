/* What the card says at each stop. The street itself is in world/build.js */
import { ABOUT, NOW, VIDEOS, YT_WORKFLOW, FUNNEL, EVENTS, PROJECTS, COMPETITION, AD_CAMPAIGN, LINKS, TRIBHUJ } from "./content.js";

const links = [
  ["Email", LINKS.email && `mailto:${LINKS.email}`],
  ["YouTube", LINKS.youtube],
  ["Instagram", LINKS.instagram],
  ["LinkedIn", LINKS.linkedin],
  ["Tribhuj", TRIBHUJ.instagram],
];
export const STOPS = [
  { name: "Get on", title: "Hi, I'm Taki.", body: "I'm a BBA student at IBA, University of Dhaka. I make videos, teach and build things. Get on, I'll show you around." },
  { name: "Age 15", title: "It started with a game.", body: "I was 15 when I started a Brawl Stars channel, inspired by creators like PewDiePie. Two and a half months later it was monetised." },
  { name: "Cinema", title: "17K in seven months.", body: "I script, edit and package every video myself. Pick a poster to watch one.", videos: VIDEOS },
  { name: "Load-shedding", title: "Then the power went out.", body: "I stopped making videos. For a year." },
  { name: "Lights on", title: "I came back.", body: "The channel grew to its peak of 51K subscribers and more than 16 million views. Here's how I make a video:", items: YT_WORKFLOW.map((w) => ({ label: w.title, body: w.body })) },
  { name: "IBA", title: "I ranked 8th.", body: "That was the IBA BBA admission, and I got in with BBA 34. " + ABOUT[1] },
  { name: "Tribhuj", title: "So I started teaching.", body: `${COMPETITION.intro} The boards are how students found me, top to bottom.`, items: FUNNEL.map((f) => ({ label: f.stage, title: f.title, body: f.body })) },
  { name: "Events", title: "300+ students mentored.", body: "Every banner over this road is something I planned, promoted and hosted. Ride under them.", items: EVENTS.map((e) => ({ label: e.title, body: `${e.body}${e.count ? ` ${e.count}+ ${e.unit}.` : ""}` })) },
  { name: "The ads", title: "৳11K in, ৳75K back.", body: `${AD_CAMPAIGN.line} The two hoardings are drawn to scale.` },
  { name: "Bazaar", title: "Things I've built.", body: "I'm not a software engineer. I design the thing, then build it with Claude Code until it works. Every shop is one of them.", items: PROJECTS.map((p) => ({ label: p.name, body: p.line, href: p.href })) },
  { name: "Tea", title: "Sit down, have some tea.", body: `Right now I'm ${NOW[0][0].toLowerCase()}${NOW[0].slice(1, -1)} and planning the next Tribhuj batch for 2027. What are you working on?`, links },
];
