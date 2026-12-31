export const person: Record<string, string> = {
  name: "Harsh Naik",
  email: "harshnaik855@gmail.com",
  linkedin: "https://www.linkedin.com/in/harsh-naik-7524703b0/",
  github: "https://github.com/yoursharsh",
  resume: "",
};
export const projects = [
  {
    name: "CivicEase",
    tag: "Public services",
    intro:
      "50 government service guides in English and Telugu. Check documents, official fees and common rejection reasons before visiting an office.",
    detail:
      "A free, offline-first progressive web app. The guides work without a connection, so citizens can refer to them at the counter. An optional Node and Express backend uses Prisma and PostgreSQL.",
    stack:
      "React · TypeScript · Vite · Tailwind · Cloudflare Pages · Render · Neon",
    live: "https://civicease.pages.dev",
    repo: "https://github.com/yoursharsh/Civicease",
  },
  {
    name: "HisabVoice",
    tag: "Voice AI",
    intro:
      "Log expenses by voice, scan GST receipts and ask about spending in 11 languages.",
    detail:
      "Built for the Sarvam hackathon. Speech makes the ledger accessible across languages. The app calculates totals from recorded transactions, keeping the arithmetic separate from the spoken explanation.",
    stack: "Sarvam AI · Speech recognition · Receipt scanning · Railway",
    live: "https://hisabvoice.pages.dev",
    repo: "https://github.com/yoursharsh/sarvam-hack",
  },
  {
    name: "AlertNet",
    tag: "Hackathon",
    intro:
      "An offline-first emergency website where people can ask for help, even when connectivity is unreliable.",
    detail:
      "Created during a hackathon to make the help request form accessible offline. Delivery of a request depends on available connectivity.",
    stack: "Offline access · Emergency requests",
    live: "",
    repo: "https://github.com/yoursharsh/ALERTNET",
  },
  {
    name: "EchoCount",
    tag: "Audio AI",
    intro:
      "Count overlapping sounds, identify when each occurs and separate them into audio tracks.",
    detail:
      "Our five-person team won the Project School Project Expo in the Acoustic domain on November 26, 2026, for our SANADA project. I built the frontend and authentication for EchoCount and contributed to the backend and deployment.",
    stack: "Flask · PyTorch · Audio analysis · Source separation",
    live: "",
    repo: "https://github.com/25-f2001239/Sanada",
  },
];
export const skills = [
  [
    "Frontend development",
    "CivicEase pairs React and TypeScript with offline access. ORBIT uses Three.js to turn scroll position into a paper sculpture.",
    0,
  ],
  [
    "Backend & databases",
    "CivicEase has an optional Express API backed by Prisma and PostgreSQL. EchoCount uses Flask to manage audio analysis and private histories.",
    0,
  ],
  [
    "Artificial intelligence",
    "HisabVoice processes speech in 11 languages. EchoCount estimates how many sounds overlap and separates them into tracks.",
    1,
  ],
  [
    "Deployment",
    "CivicEase uses Cloudflare Pages, Render and Neon. HisabVoice links its Pages address to the app on Railway.",
    0,
  ],
  [
    "Inside ORBIT",
    "96 paper fins form four books. Scroll to split the ring, unfold the pages and reverse the sequence. React powers the controls and Three.js draws the sculpture.",
    0,
  ],
] as const;
