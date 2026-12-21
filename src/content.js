/* ============================================================
   SITE CONTENT
   Everything you will want to edit lives in this file.
   - Empty strings ("") are placeholders: links render as
     "soon", images render as designed placeholder posters.
   - Put images in /public/images and reference them as
     "images/file.jpg".
   - Do not add numbers here you can't back up.
   ============================================================ */

export const PROFILE = {
  name: "Abid Rad Taki",
  location: "Dhaka, Bangladesh",
  role: "BBA student at IBA, University of Dhaka",
  portrait: "", // e.g. "images/taki.jpg"
};

/* Public contact links. Leave "" to show "soon". */
export const LINKS = {
  email: "",
  linkedin: "",
  instagram: "",
  youtube: "",
};

export const AS_OF = {
  youtube: "Jan 2026",
  now: "December 2026",
};

/* ---------------- HOME ---------------- */

export const HERO_STATS = [
  { value: 300, suffix: "+", label: "Students mentored", note: "Through Tribhuj" },
  { value: 16, suffix: "M+", label: "YouTube video views", note: `as of ${AS_OF.youtube}` },
  { value: 8, prefix: "#", label: "IBA BBA admission rank", note: "University of Dhaka" },
];

export const CHAPTERS = [
  {
    big: "15",
    tag: "The beginning",
    title: "Started a YouTube channel.",
    body: "A Brawl Stars gaming channel, inspired by creators like PewDiePie.",
  },
  {
    big: "2.5 mo",
    tag: "Monetised",
    title: "Monetised in two and a half months.",
    body: "The channel qualified for YouTube monetisation about two and a half months after I started it.",
  },
  {
    big: "17K",
    tag: "First 7 months",
    title: "17K subscribers in the first 7 months.",
    body: "The channel grew to 17,000 subscribers within its first seven months.",
  },
  {
    big: "51K",
    tag: "The peak",
    title: "Peaked at 51K subscribers.",
    body: "After that I took a one-year break. When I came back, the channel grew to its peak of 51K subscribers and more than 16 million views.",
  },
  {
    big: "#8",
    tag: "IBA",
    title: "Ranked 8th in the IBA BBA admission.",
    body: "Got into the Institute of Business Administration, University of Dhaka (BBA 34).",
  },
  {
    big: "△",
    tag: "Tribhuj",
    title: "Built a name in IBA admission prep.",
    body: "Started Tribhuj, marketed it against seniors who already had students, hosted events and mentored 300+ aspirants.",
  },
  {
    big: "Now",
    tag: "Building",
    title: "Building, learning, documenting.",
    body: "Building things, learning new things and working on multiple businesses, and documenting it all on my YouTube channel.",
  },
];

/* Projects. status: "Built" | "Live" | "In development" | "Active" */
export const PROJECTS = [
  {
    name: "Tribhuj website",
    kind: "Website",
    status: "Built",
    line: "The home of Tribhuj: batch details, curriculum, resources, blog and enrolment.",
    href: "",
    image: "",
    hue: 160,
  },
  {
    name: "Tribhuj Vocab",
    kind: "Web app",
    status: "Built",
    line: "A vocabulary learning site for admission candidates, built from the word lists I teach.",
    href: "",
    image: "",
    hue: 140,
  },
  {
    name: "Writing Simulator",
    kind: "Web app",
    status: "Built",
    line: "Tribhuj's simulator for the IBA admission writing section, so students practise under exam conditions.",
    href: "",
    image: "",
    hue: 185,
  },
  {
    name: "Money Tracker",
    kind: "App",
    status: "Built",
    line: "A personal app for keeping track of money coming in and going out.",
    href: "",
    image: "",
    hue: 75,
  },
  {
    name: "Life Management",
    kind: "App",
    status: "Built",
    line: "One place to organise the different parts of my life.",
    href: "",
    image: "",
    hue: 290,
  },
  {
    name: "This portfolio",
    kind: "Website",
    status: "Live",
    line: "The site you're on. Designed by me, built with Claude Code.",
    href: "",
    image: "",
    hue: 55,
  },
];

/* The three forms the particles take on the home page */
export const FORMS = [
  {
    label: "Creator",
    value: "16M+",
    unit: "views on YouTube",
    line: "Videos I script, edit and package myself, from Brawl Stars to documenting the businesses I build.",
    cta: "Enter the Reel",
    to: "reel",
    tone: "red",
  },
  {
    label: "Educator",
    value: "300+",
    unit: "aspirants mentored",
    line: "Tribhuj: built from zero against seniors who already had students, with events, ads and a funnel I made myself.",
    cta: "Explore Tribhuj",
    to: "tribhuj",
    tone: "emerald",
  },
  {
    label: "Builder",
    value: "6",
    unit: "apps and websites",
    line: "Software I design and build with AI tools, for students and for myself.",
    cta: "See the projects",
    to: "home",
    section: "projects",
    tone: "blue",
  },
];

export const STATEMENT =
  "I make videos, teach students, run campaigns and build products. Different outputs, one habit: make something, put it out, learn from what happens, then do it better.";

export const NOW = [
  "Working on multiple businesses at once.",
  "Documenting all of it on my YouTube channel.",
  "Planning the next Tribhuj batch for 2027.",
  "Studying for my BBA at IBA.",
]

export const ABOUT = [
  "I started making content as a teenager because I wanted to make something people would watch. That turned into five years of learning what makes people click, stay and come back.",
  "Getting into IBA pushed me towards business, and Tribhuj is where the two meet: I teach, but I also had to work out how to package the offer, find students and keep a small operation running.",
  "Lately I've been building software with AI tools. I'm not a software engineer. I design the thing, then build it with Claude Code until it works.",
];

/* ---------------- YOUTUBE ---------------- */

export const YT_STATS = [
  { value: 51, suffix: "K", label: "subscribers" },
  { value: 16, suffix: "M+", label: "total views" },
  { value: 2.5, decimals: 1, prefix: "~", suffix: "mo", label: "to monetisation" },
  { value: 5, prefix: "~", suffix: "yrs", label: "on the channel" },
];

/* Your best videos. id = the part after "watch?v=" in the YouTube URL.
   With an id, the real thumbnail shows and clicking plays the video. */
export const VIDEOS = [
  { id: "PqU-l16dujg", title: "I Started a Coaching Business With Zero Experience · Here's What I've Learned" },
  { id: "Ka7TGfQEQZY", title: "How to Study Like an A+ Student" },
  { id: "OwALN-JUW38", title: "MOST EXPENSIVE Items in Brawl Stars (Ranked)" },
  { id: "m1NM60psZRE", title: "EVERY Brawl Stars CURRENCY Explained!" },
  { id: "Dr1-ReC6xOk", title: "Ranking EVERY FREE Item in Brawl Stars!" },
  { id: "PEN8eVKNWDw", title: "Brawl Stars WEIRDEST Maps..." },
  { id: "zaMFCgDPDZ0", title: "This Video Literally Took 10 HOURS To Edit" },
];

/* YouTube thumbnails you designed. src = "images/thumbs/1.jpg", or leave "" and
   add a youtube ID to use that video's own thumbnail. */
export const THUMBNAILS = VIDEOS.map((v) => ({ src: "", youtube: v.id, title: v.title }));

export const YT_WORKFLOW = [
  { track: "IDEA", title: "Find the angle", body: "Pick a concept the audience already cares about, then find the version of it nobody has made yet." },
  { track: "SCRIPT", title: "Write the hook", body: "Plan the first few seconds before anything else. That's where viewers decide to stay." },
  { track: "EDIT", title: "Cut for pace", body: "I edit every video myself and cut anything that doesn't move the story forward." },
  { track: "PACKAGE", title: "Title and thumbnail", body: "Design the thumbnail and test the title. Packaging decides whether the video gets seen at all." },
];

export const YT_LESSON =
  "The video is only half the work. Whether anyone clicks depends on the title and thumbnail. Whether they stay depends on the first few seconds. Publish, read the numbers, adjust. I still run that loop on everything I make.";

/* ---------------- TRIBHUJ ---------------- */

export const TRIBHUJ = {
  status: "Active",
  next: "Next batch in 2027",
  intro:
    "An IBA admission-prep initiative I started after ranking 8th. Most of my work went into getting it noticed: the marketing, the events I hosted and the aspirants I helped.",
  stats: [
    { value: 300, suffix: "+", label: "students mentored" },
    { value: 1.2, decimals: 1, suffix: "K", label: "Facebook page followers" },
    { value: 500, label: "Instagram followers" },
  ],
  statsNote: `As of ${AS_OF.now}. Grown from zero, organically and with ads.`,
  instagram: "https://www.instagram.com/tribhujedu/",
};

/* What I did for the aspirants. count = big number on the ticket. */
export const EVENTS = [
  { count: 150, suffix: "+", unit: "students", title: "2 free sessions", body: "Two free sessions, open to every IBA aspirant.", tag: "Free" },
  { count: 100, suffix: "+", unit: "participants", title: "Quiz competition", body: "A quiz competition for IBA aspirants.", tag: "Competition" },
  { count: 80, suffix: "+", unit: "participants", title: "2 masterclasses", body: "IBA English and Writing masterclasses. One of them was 10 hours long.", tag: "10 hours" },
  { count: 40, suffix: "+", unit: "participants", title: "Free mock exam", body: "A full IBA mock test under exam conditions, free to join.", tag: "Free" },
  { big: "All", unit: "topics", title: "Slides and materials", body: "Slides and study materials for each topic of the IBA exam.", tag: "Resources" },
]

/* ---- The marketing story: winning students against established seniors ---- */
export const COMPETITION = {
  title: "Starting from zero, against a head start.",
  intro:
    "When I started Tribhuj, the seniors running IBA prep already had last year's students behind them. I had a fresh rank and an empty room.",
  edge:
    "They had the head start. I had the most recent result: I'd just sat the same exam and ranked 8th.",
  seniorsLabel: "Established senior batches",
  tribhujLabel: "Tribhuj",
};

/* The funnel, top to bottom. Edit freely: this is your story. */
export const FUNNEL = [
  {
    stage: "Attention",
    title: "Content and community",
    body: "Built the Tribhuj Facebook page and Instagram from nothing to 1.2K and 500 followers, and showed up in the student communities where IBA candidates were already talking.",
    stat: "1.2K + 500 followers",
  },
  {
    stage: "Reach",
    title: "Meta ads",
    body: "Ran Meta ads for the IBA English and Writing masterclasses and targeted them at admission candidates, so Tribhuj reached students who had never heard of it.",
    stat: "৳11K spent, ৳75K back",
  },
  {
    stage: "Capture",
    title: "Lead forms",
    body: "Every ad and post pointed to a lead form. Interest turned into a contact I could follow up with, not a like that disappeared.",
    stat: "Every click, a contact",
  },
  {
    stage: "Trial",
    title: "Free classes and masterclasses",
    body: "Free introductory sessions and focused masterclasses let students try my teaching before committing to a full batch. Low risk for them, proof for me.",
    stat: "Try before you join",
  },
  {
    stage: "Enrolment",
    title: "Personal follow-up",
    body: "I followed up with students directly through Messenger and email, answered their questions myself, and brought them into the batch.",
    stat: "300+ students mentored",
  },
];

/* Tribhuj videos and design work.
   type: "video" | "design". For videos use youtube (video ID) or src (e.g. "videos/promo.mp4").
   For designs use src (e.g. "images/tribhuj/post-1.jpg"). ratio is the shape of the tile. */
export const TRIBHUJ_MEDIA = [
  { type: "video", title: "Promo video", youtube: "", src: "", ratio: "16 / 9" },
  { type: "design", title: "Masterclass poster", src: "", ratio: "4 / 5" },
  { type: "design", title: "Social post", src: "", ratio: "1 / 1" },
  { type: "design", title: "Ad creative", src: "", ratio: "4 / 5" },
  { type: "video", title: "Class video", youtube: "", src: "", ratio: "9 / 16" },
  { type: "design", title: "Batch announcement", src: "", ratio: "1 / 1" },
  { type: "video", title: "Masterclass ad", youtube: "", src: "", ratio: "16 / 9" },
  { type: "design", title: "Vocab post", src: "", ratio: "4 / 5" },
  { type: "design", title: "Result post", src: "", ratio: "1 / 1" },
];

/* Meta ad campaign for the IBA masterclasses (amounts in Bangladeshi taka). */
export const AD_CAMPAIGN = {
  kicker: "Ad campaign · Meta Ads",
  title: "IBA Masterclass ads",
  line:
    "I ran the Meta ads for Tribhuj's IBA English and Writing masterclasses: the offer, the copy, the lead form and the audience targeting.",
  currency: "৳",
  spend: 11,
  revenue: 75,
  unit: "K",
};

export const TRIBHUJ_BUILT = ["Tribhuj website", "Tribhuj Vocab", "Writing Simulator"];

export const TRIBHUJ_LESSON =
  "Running a small education business is three jobs at once: teaching, operations and marketing. The teaching only matters if the other two get students into the room.";
