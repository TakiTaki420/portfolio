/* ============================================================
   SITE CONTENT
   Everything you will want to edit lives in this file.
   - Empty strings ("") are placeholders: links render as
     "coming soon" and images render as labelled slots.
   - Do not add numbers here you can't back up.
   ============================================================ */

export const PROFILE = {
  name: "Abid Rad Taki",
  short: "Taki",
  location: "Dhaka, Bangladesh",
  role: "BBA student at IBA, University of Dhaka",
  // Drop a photo into /public/images and put its path here, e.g. "images/taki.jpg"
  portrait: "",
};

/* Public contact links. Leave "" to show a placeholder. */
export const LINKS = {
  email: "", // e.g. "you@example.com" (no mailto: needed)
  instagram: "", // full URL
  linkedin: "", // full URL
  youtube: "", // full channel URL
};

/* Date stamps shown next to historical figures. */
export const AS_OF = {
  youtube: "Jan 2026",
  tribhuj: "last batch",
  now: "December 2026",
};

export const HERO_STATS = [
  { value: 51, suffix: "K", label: "YouTube subscribers", note: `as of ${AS_OF.youtube}` },
  { value: 16, suffix: "M+", label: "Total video views", note: `as of ${AS_OF.youtube}` },
  { value: 8, prefix: "#", label: "IBA BBA admission rank", note: "IBA, University of Dhaka" },
];

export const CHAPTERS = [
  {
    tag: "Age 15",
    title: "Started a YouTube channel.",
    body:
      "A Brawl Stars gaming channel, inspired by creators like PewDiePie. It was monetised in about two and a half months, and I kept it running for roughly five years.",
  },
  {
    tag: "IBA",
    title: "Ranked 8th in the IBA BBA admission.",
    body:
      "I got into the Institute of Business Administration, University of Dhaka (BBA 34). Preparing for that exam taught me how it actually works.",
  },
  {
    tag: "Tribhuj",
    title: "Turned the exam I cracked into a programme.",
    body:
      "Tribhuj helps students prepare for the IBA admission test. I teach, write the material, run the mocks and do the marketing.",
  },
  {
    tag: "Now",
    title: "Turning what I learned into products.",
    body:
      "Teaching showed me where students get stuck. Now I'm building tools that make preparation measurable.",
  },
];

/* status: "Active" | "Completed" | "In development" | "Exploration" | "In progress" | "Established" */
export const FEATURED = [
  {
    slug: "tribhuj",
    name: "Tribhuj",
    status: "Active",
    kind: "Education venture",
    line: "IBA admission preparation, from lesson plans to mock exams to the ads that filled the seats.",
    proof: [
      { k: "26", v: "students in my teaching batch" },
      { k: "23", v: "students in the mock programme" },
    ],
    image: "", // e.g. "images/tribhuj-cover.jpg"
    imageHint: "Class photo, mock paper or a Tribhuj ad creative",
  },
  {
    slug: "youtube",
    name: "Taki on YouTube",
    status: "Established",
    kind: "Creator brand",
    line: "A gaming channel I started at 15 and grew into a monetised audience of 51K.",
    proof: [
      { k: "51K", v: "subscribers" },
      { k: "16M+", v: "views" },
    ],
    image: "",
    imageHint: "Channel banner or a strip of your best thumbnails",
  },
];

export const LAB = [
  {
    name: "Admission OS",
    status: "In development",
    line:
      "An Excel tracker for admission candidates: mock scores, section and topic accuracy, recurring weak spots, and what to revise next.",
  },
  {
    name: "WordSmart",
    status: "Exploration",
    line:
      "A no-login vocabulary site. Browse word lists, practise definitions, test recall. Built from the vocab material I made for Tribhuj.",
  },
  {
    name: "This website",
    status: "In progress",
    line: "One place that connects the creator work, the teaching and the products. You're looking at it.",
  },
];

export const COMPETITIONS = [
  {
    name: "IUT BizComp",
    result: "FGD semifinal",
    detail:
      "Advanced past the first round to the focus group discussion stage. The opening pitch took on the question:",
    quote: "Do consumers drive markets, or are they manipulated?",
  },
  {
    name: "BAFO Bangladesh",
    result: "Final stage",
    detail: "Made it through to the final stage of the competition.",
  },
  {
    name: "HubSpot Academy",
    result: "Course completed",
    detail: "Digital Marketing course.",
  },
];

export const TOOLKIT = [
  {
    verb: "Make",
    items: ["Video editing", "Scripting and storytelling", "Thumbnails and packaging", "Graphic design in Canva"],
    proof: "Five years of YouTube",
    href: "#case-youtube",
  },
  {
    verb: "Grow",
    items: ["Meta ads planning", "Lead generation funnels", "Offer and copywriting", "Community building"],
    proof: "Filling Tribhuj batches",
    href: "#case-tribhuj",
  },
  {
    verb: "Teach",
    items: ["Quant, English and writing", "Curriculum planning", "Mock exams and practice sets", "Student support"],
    proof: "Running Tribhuj classes",
    href: "#case-tribhuj",
  },
  {
    verb: "Analyse",
    items: ["Excel tracking systems", "Finding performance gaps", "Structured problem solving", "AI-assisted research"],
    proof: "Building Admission OS",
    href: "#lab",
  },
];

export const NOW = [
  "Planning the next Tribhuj batch for 2027.",
  "Building Admission OS into something students can actually use.",
  "Studying for my BBA at IBA.",
  "Putting this site together.",
];

export const CURIOUS = [
  { topic: "How attention works", why: "YouTube taught me that packaging decides whether anything gets seen." },
  { topic: "How people learn", why: "Teaching IBA candidates showed me that structure beats motivation." },
  { topic: "Consumer behaviour", why: "The question I pitched at IUT BizComp still bugs me." },
  { topic: "AI as a building tool", why: "It lets a business student prototype things that used to need a team." },
];

/* ---------------- Case studies ---------------- */

export const CASE_STUDIES = {
  tribhuj: {
    number: "Case study",
    title: "Building Tribhuj",
    subtitle: "From admission-prep lessons to a student learning programme.",
    status: "Active",
    meta: [
      { k: "Role", v: "Founder and educator" },
      { k: "Focus", v: "IBA BBA admission test" },
      { k: "Status", v: "Running. Next batch in 2027" },
    ],
    stats: [
      { k: "26", v: "students in my teaching batch" },
      { k: "23", v: "students in the mock programme" },
    ],
    statsNote: `Snapshot from the ${AS_OF.tribhuj}.`,
    sections: [
      {
        h: "The problem",
        p: [
          "The IBA BBA admission test rewards speed and structure across quant, English, analytical reasoning and timed writing. Most candidates study hard but don't know where they're actually losing marks.",
          "I'd just been through it myself, and I'd ranked 8th. I knew what the preparation should feel like.",
        ],
      },
      {
        h: "What I built",
        list: [
          "Structured lessons covering arithmetic, number properties, geometry, probability, grammar, vocabulary, reading comprehension, analytical reasoning and writing.",
          "Practice sets, timed writing exercises and full mock exams.",
          "A course plan that balances teaching, practice, revision and mock-test phases.",
          "Student-facing resources: exam instructions, study plans, vocabulary sheets, writing mock papers.",
          "Free introductory sessions to let students try before committing.",
        ],
      },
      {
        h: "How students found it",
        p: [
          "I built the Tribhuj brand myself: social content, student communities, lead forms and direct outreach.",
          "For the IBA English and Writing masterclasses I wrote the offer and the copy, built the lead form and planned the Meta ad targeting.",
        ],
      },
      {
        h: "What I learned",
        p: [
          "Running a small education business is three jobs at once: teaching, operations and marketing. The teaching only matters if the other two get students into the room.",
          "It also showed me how hard it is for students to see their own weak spots, which is where Admission OS came from.",
        ],
      },
    ],
    gallery: [
      { src: "", hint: "Mock paper sample (no student names)" },
      { src: "", hint: "Class or lesson slide" },
      { src: "", hint: "Ad creative or landing page" },
    ],
    links: [{ label: "Tribhuj on Instagram", href: "https://www.instagram.com/tribhujedu/" }],
  },
  youtube: {
    number: "Case study",
    title: "51K subscribers from my bedroom",
    subtitle: "What five years of YouTube taught me about attention.",
    status: "Established",
    meta: [
      { k: "Role", v: "Creator, editor, everything" },
      { k: "Niche", v: "Brawl Stars gaming" },
      { k: "Started", v: "At around 15" },
    ],
    stats: [
      { k: "51K", v: "subscribers" },
      { k: "16M+", v: "total views" },
      { k: "~2.5 mo", v: "to monetisation" },
      { k: "~5 yrs", v: "running the channel" },
    ],
    statsNote: `Self-reported from YouTube Studio, as of ${AS_OF.youtube}.`,
    sections: [
      {
        h: "How it started",
        p: [
          "I started making videos at around 15, inspired partly by creators like PewDiePie. I picked Brawl Stars because I played it and knew what other players wanted to watch.",
          "The channel was monetised within about two and a half months.",
        ],
      },
      {
        h: "What I did",
        list: [
          "Came up with ideas and scripts for a specific audience.",
          "Edited every video and designed the thumbnails.",
          "Tested titles, hooks and packaging, and watched what retention told me.",
          "Kept a publishing rhythm going for roughly five years.",
        ],
      },
      {
        h: "What it taught me",
        p: [
          "The video is only half the work. Whether anyone clicks depends on the title and thumbnail, and whether they stay depends on the first few seconds.",
          "Publishing in public, reading the numbers and adjusting is the same loop I now use for marketing Tribhuj.",
        ],
      },
      {
        h: "What's next",
        p: [
          "I'm working out a broader personal channel: university life, competitions, building things, and creative side quests. Energetic and story-driven rather than talking-head.",
        ],
      },
    ],
    videos: [
      { id: "", title: "Video 1" },
      { id: "", title: "Video 2" },
      { id: "", title: "Video 3" },
    ],
    gallery: [{ src: "", hint: "YouTube Studio analytics screenshot" }],
    links: [{ label: "Visit the channel", href: LINKS.youtube }],
  },
};
