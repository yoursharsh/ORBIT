import { person, projects } from "./content";

const work = [
  "Harsh built CivicEase solo. He made 50 English and Telugu guides available offline after saving, with printable checklists and an optional Express API backed by Prisma and PostgreSQL.",
  "Harsh built HisabVoice solo. The app accepts speech in 11 languages and scans GST receipts. It calculates spending from ledger entries before generating the spoken answer.",
  "Harsh built AlertNet solo for a hackathon. People can prepare a help request offline. Delivery still depends on connectivity.",
  "On the five-person EchoCount team, Harsh built the frontend and login authentication and contributed to the backend and deployment. The audio model results belong to the team.",
];
const questions = [
  "How would you update a saved guide when a government fee changes while the user is offline?",
  "How would you prevent a receipt scan and a voice entry from counting the same purchase twice?",
  "How would you distinguish a locally saved request from one that emergency responders have received?",
  "How would you ensure someone signing in on a shared device can only access their own audio history?",
];
const stack = [
  projects[0].stack + " · Node.js · Express · Prisma · PostgreSQL",
  "React · Vite · FastAPI · " + projects[1].stack,
  projects[2].stack,
  projects[3].stack,
];
const outcomes = [
  "50 guides in two languages. User counts and rejection rates haven’t been published.",
  "11 languages, 52 offline backend tests and 15 frontend tests. These are test counts, not a coverage percentage.",
  "No verified delivery rate or response-time figures are published for AlertNet.",
  "Across 1,285 test mixtures, the team’s model counted within one source in 64.3% of cases. That measure allows an error of one.",
];
const terms: [string, RegExp, number[]][] = [
  ["React", /\breact(?:\.?js)?\b(?![- ]native)/, [0, 1]],
  ["TypeScript", /\b(typescript|ts)\b/, [0]],
  ["Vite", /\bvite\b/, [0, 1]],
  ["Tailwind", /\btailwind(?:css)?\b/, [0]],
  ["PWA", /\b(pwas?|progressive web apps?)\b/, [0]],
  ["Offline access", /\boffline\b/, [0, 2]],
  ["Node.js", /\bnode(?:\.?js)?\b/, [0]],
  ["Express", /\bexpress(?:\.?js)?\b/, [0]],
  ["Prisma", /\bprisma\b/, [0]],
  ["PostgreSQL", /\b(postgres(?:ql)?|sql)\b/, [0]],
  ["Cloudflare Pages", /\bcloudflare\b/, [0]],
  ["FastAPI", /\bfastapi\b/, [1]],
  ["Python", /\bpython\b/, [1, 3]],
  ["Testing", /\b(tests?|testing)\b/, [1]],
  ["Speech", /\b(voice|speech|sarvam)\b/, [1]],
  ["Authentication", /\b(auth|authentication|login)\b/, [3]],
  ["Flask", /\bflask\b/, [3]],
  ["PyTorch", /\bpytorch\b/, [3]],
  [
    "Applied AI",
    /\b(ai|ml|machine learning|artificial intelligence)\b/,
    [1, 3],
  ],
  ["Deployment", /\b(deployment|hosting)\b/, [0, 1, 3]],
  ["Frontend", /\b(front[ -]?end|ui)\b/, [0, 1, 3]],
  ["Backend", /\b(back[ -]?end|api|apis|database)\b/, [0, 1, 3]],
  ["Full stack", /\bfull[ -]?stack\b/, [0, 1]],
  ...[
    "AWS",
    "Docker",
    "Kubernetes",
    "Azure",
    "GCP",
    "Java",
    "Go",
    "Rust",
    "Angular",
    "Next.js",
    "Vue",
    "React Native",
    "Redis",
    "MongoDB",
    "GraphQL",
    "TensorFlow",
    "Kafka",
    "Django",
    "Spring Boot",
    "Terraform",
    "Swift",
    "Kotlin",
    "LLMs",
    "RAG",
    "CI/CD",
    "MySQL",
    "Linux",
    "Figma",
    "TensorRT",
  ].map((name): [string, RegExp, number[]] => [
    name,
    new RegExp(
      "\\b" +
        name.toLowerCase().replace(".", "\\.?").replace("llms", "llms?") +
        "\\b",
    ),
    [],
  ]),
];
export type Result = {
  text: string;
  ids: number[];
  probe?: string;
  topic?: number;
};
export function compare(raw: string): Result {
  const found = terms.filter(([, pattern]) => pattern.test(raw.toLowerCase()));
  const rows = projects
    .map((p, id) => ({
      id,
      name: p.name,
      matched: found
        .filter(([, , ids]) => ids.includes(id))
        .map(([name]) => name),
    }))
    .filter((r) => r.matched.length)
    .sort((a, b) => b.matched.length - a.matched.length);
  const missing = found
    .filter(([, , ids]) => !ids.length)
    .map(([name]) => name);
  const lines = rows.map(
    (r) =>
      r.name +
      (r.id === 3 ? " (team stack)" : " (solo)") +
      " — " +
      r.matched.join(", "),
  );
  if (!rows.length)
    lines.push(
      "I couldn’t link those terms to published work. Try specific tools like React or FastAPI.",
    );
  if (missing.length)
    lines.push("Ask Harsh to verify " + missing.join(", ") + ".");
  if (rows.length) lines.push(work[rows[0].id]);
  if (rows.some((r) => r.id === 3) && rows[0].id !== 3)
    lines.push(
      "EchoCount ownership includes UI, login and parts of backend and deployment.",
    );
  return {
    text: lines.join("\n"),
    ids: rows.map((r) => r.id),
    probe: questions[rows[0]?.id],
    topic: rows[0]?.id,
  };
}

// Train a small multinomial Naive Bayes intent classifier on local example questions.
// Unknown words carry no weight. A low margin leaves the question unanswered.
const examples = {
  profile:
    "yourself introduce background summary candidate overview bio recruiter brief quick introduction strengths hire pitch shortlist",
  school:
    "education studying study college school university degree studies graduation graduate graduating year grades gpa cgpa semester academic marks branch based location city hyderabad",
  team: "team teamwork collaboration responsibilities individual contributions personally contributed role ownership solo alone teammates worked friends parts responsible",
  recognition:
    "award awards win won winner achievement achievements recognition prize expo certificate",
  events:
    "hackathon hackathons events competition competitions semifinalist semifinals participated devfest",
  reach:
    "email contact reach connect linkedin phone message talk get touch schedule call",
  links:
    "github source code repositories repo repository links live demo demos url",
  resume: "resume cv download pdf résumé",
  metrics:
    "tests tested testing coverage results numbers impact users accuracy performance metrics evaluation measured benchmarks outcomes",
  interview:
    "interview questions probe assess evaluate screen screening discuss technical challenge interviewer",
  tools:
    "stack technologies skills languages frameworks tools experience technology programming uses used database architecture ",
  availability:
    "available availability start joining join notice salary compensation relocate relocation remote onsite visa sponsorship employment internships hours part time paid",
  list: "work projects portfolio showcase examples built made developed created products apps",
  ai: "ai machine learning audio research acoustic sound count audio separation voice speech sarvam artificial intelligence models",
};
function words(s: string) {
  return s.toLowerCase().match(/[a-zé]+/g) || [];
}
const vocabulary = new Set(words(Object.values(examples).join(" ")));
const classes = Object.entries(examples).map(([name, s]) => {
  const tokens = words(s);
  return { name, tokens, denom: tokens.length + vocabulary.size * 0.15 };
});
function predict(s: string) {
  const features = words(s).filter((w) => vocabulary.has(w));
  const ranked = classes
    .map(({ name, tokens, denom }) => ({
      name,
      score: features.reduce(
        (n, w) =>
          n + Math.log((tokens.filter((t) => t === w).length + 0.15) / denom),
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score);
  return ranked[0].score - ranked[1].score > 1 ? ranked[0].name : "";
}
export function answer(raw: string, last?: number): Result {
  const s = raw.toLowerCase();
  const named = [
    /civic\s*ease|government|telugu|citizen/,
    /hisab\s*voice|ledger|receipt|expense/,
    /alert\s*net|emergency/,
    /echo\s*count|sanada|acoustic|audio/,
  ].flatMap((r, i) => (r.test(s) ? [i] : []));
  const id =
    named[0] ??
    (/\b(it|that|this|there|its|those|they)\b|^(and |what about |how about )?(tests|stack|results|metrics|his role|tech|demo|repo)\??$/.test(
      s,
    )
      ? last
      : undefined);
  const p = projects[id];
  const result = (
    text: string,
    ids: number[] = [],
    probe?: string,
  ): Result => ({
    text,
    ids,
    probe,
    topic: ids.length === 1 ? ids[0] : undefined,
  });
  const intent = predict(s);
  if (/^((hi|hey|hello)( orbit)?|help)[!.?]*$/.test(s))
    return result(
      "Welcome to ORBIT. Ask what Harsh personally built, compare his projects or paste a job description in the matching tab.",
    );
  if (/weakness|limitations?|gaps?|risks?/.test(s) && !p)
    return result(
      "The portfolio shows student projects, with no verified production traffic or professional tenure. Ask how Harsh would monitor failed offline requests in AlertNet or keep saved information current in CivicEase.",
      [2, 0],
      questions[2],
    );
  if (/how many users|active users|revenue|traffic/.test(s))
    return result(
      "Harsh has not published verified usage or revenue figures here.",
      p ? [id] : [],
    );
  if (/what roles|looking for|career goals|target roles/.test(s))
    return result(
      "Harsh is focused on full-stack development and applied AI. Review CivicEase for full-stack work and HisabVoice for AI integration. Confirm availability directly with him.",
      [0, 1],
    );
  if (
    /salary|available|availability|notice period|start date|when can|relocat|sponsor|visa|phone|years? of|employment|remote|internship experience/.test(
      s,
    ) ||
    (intent === "availability" &&
      !/skills|front.?end|back.?end|full.?stack|fit/.test(s))
  )
    return result(
      "Harsh is a Hyderabad-based student expecting to graduate in 2029. Employment history, start date, work arrangements and compensation aren’t confirmed here. Contact him directly at " +
        person.email +
        ".",
    );
  if (
    /interview|what (can|should|would) (i|we) ask|screening|probe/.test(s) ||
    intent === "interview"
  ) {
    const ids = p ? [id] : compare(s).ids.slice(0, 2);
    if (!ids.length) ids.push(0, 1);
    return result(
      ids.map((i) => projects[i].name + " — " + questions[i]).join("\n\n") +
        "\n\nFollow up by asking which part shipped and how Harsh tested it.",
      ids,
    );
  }
  if (/github|repo\b|source code|live demo/.test(s) || intent === "links")
    return result(
      "Open the source or available live demos below.",
      p ? [id] : [0, 1, 2, 3],
    );
  if (/résumé|resume|\bcv\b/.test(s) || intent === "resume")
    return result(
      "Download Harsh’s one-page résumé below for project contributions, education and recognition.",
    );
  if (intent === "reach" || /contact|email|linkedin/.test(s))
    return result(
      "Reach Harsh Naik in Hyderabad at " + person.email + " or on LinkedIn.",
    );
  if (/award|won\b|winner|expo|achievement/.test(s) || intent === "recognition")
    return result(
      (p && id !== 3 ? "The documented award is for EchoCount. " : "") +
        projects[3].detail,
      [3],
    );
  if (/devfest/.test(s)) return result("Harsh attended Google DevFest.");
  if (/hackathon/.test(s) || intent === "events")
    return result(
      "Harsh reached the semifinals at KMIT Yuthik, the Sarvam Year End Hackathon and Hack with Hyderabad 3.0. He built HisabVoice for Sarvam and AlertNet for a hackathon.",
      [1, 2],
    );
  if (
    intent === "school" ||
    /where is harsh|where is he based|college|graduat|gpa/.test(s)
  )
    return result(
      "Harsh studies Computer Science and Engineering at Keshav Memorial Engineering College in Hyderabad (B.E., expected 2029). His semester GPAs were 8.60 and 8.83.",
    );
  if (named.length > 1)
    return result(named.map((i) => work[i]).join("\n\n"), named);
  if (
    intent === "metrics" ||
    /accuracy|results?|metrics|tests?\b|how many users/.test(s)
  )
    return p
      ? result(outcomes[id], [id])
      : result(outcomes[1] + " " + outcomes[3], [1, 3]);
  if (
    /personally|contribut|ownership|himself|solo|team|his role|his part|what did he do/.test(
      s,
    ) ||
    intent === "team"
  )
    return p
      ? result(work[id], [id], questions[id])
      : result(
          "CivicEase, HisabVoice and AlertNet were solo projects. " + work[3],
          [3, 0, 1, 2],
        );
  if (!p && /offline/.test(s)) return result(work[0] + " " + work[2], [0, 2]);
  if (/\borbit\b/.test(s) && !p)
    return result(
      "I’m ORBIT, Harsh’s portfolio guide. I classify questions locally and pull answers from his published work. Paste a role to see matching tools or ask what he contributed to a specific project.",
    );
  if (p)
    return result(
      work[id] +
        " " +
        (intent === "tools" || /stack|tech|deploy|framework/.test(s)
          ? stack[id] + "."
          : p.intro),
      [id],
      questions[id],
    );
  if (/three\.?js|webgl/.test(s))
    return result(
      "Harsh built this portfolio with React, TypeScript and Three.js. Scroll from the hero to see a single paper sculpture unfold into four project covers.",
    );
  const matched = compare(s);
  if (
    terms.some(([, re, ids]) => re.test(s) && !ids.length) ||
    /front[ -]?end|back[ -]?end|full[ -]?stack/.test(s)
  )
    return matched;
  if (intent === "ai" || /\bai\b|machine learning|speech|voice|sarvam/.test(s))
    return result(work[1] + " " + work[3], [1, 3], questions[1]);
  if (matched.ids.length) return matched;
  if (intent === "tools" || /skills|stack|experience/.test(s))
    return result(
      "CivicEase pairs React and TypeScript with Express, Prisma and PostgreSQL. HisabVoice uses React, FastAPI and Sarvam AI. " +
        work[3],
      [0, 1, 3],
    );
  if (
    intent === "profile" ||
    /why hire|who is harsh|about harsh|shortlist|good fit/.test(s)
  )
    return result(
      "Harsh Naik is a computer science student in Hyderabad graduating in 2029. For full-stack work, review his solo offline PWA CivicEase. For applied AI, look at how HisabVoice keeps ledger math separate from generated speech. " +
        work[3],
      [0, 1, 3],
      questions[1],
    );
  if (intent === "list" || /projects|portfolio/.test(s))
    return result(
      "Harsh built CivicEase for government services, HisabVoice for spoken expense tracking and AlertNet for offline help requests. EchoCount is a team project for analyzing overlapping sounds.",
      [0, 1, 2, 3],
    );
  return result(
    "I couldn’t verify that from Harsh’s portfolio. Try a project name, a specific skill or a question about his education. For anything else, email Harsh.",
  );
}
