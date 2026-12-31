import { person, projects } from "./content";
import "./resume.css";
const entries = [
  {
    id: 3,
    role: "Team of five",
    tools: "Python, Flask, PyTorch",
    points: [
      "Built the frontend and user authentication for a web app that counts, labels and separates overlapping sounds. Contributed to backend development and deployment.",
      "Across 1,285 test mixtures, the team’s model counted audio sources with an error of at most one source in 64.3% of cases.",
    ],
  },
  {
    id: 1,
    role: "Solo · Sarvam Year End Hackathon",
    tools: "React, FastAPI, Sarvam AI",
    points: [
      "Built a voice-first expense tracker in 11 languages that records spoken purchases and extracts transaction details from GST receipts.",
      "Kept ledger calculations separate from generated speech so spending answers use recorded transactions. Wrote 52 offline backend tests and 15 frontend tests.",
    ],
  },
  {
    id: 0,
    role: "Solo",
    tools: "React, TypeScript, Express, PostgreSQL",
    points: [
      "Built an offline-first PWA with 50 government service guides in English and Telugu. Citizens can check fees and rejection risks, print a checklist and save guides before visiting an office.",
      "Deployed the frontend on Cloudflare Pages and the optional Express and Prisma backend on Render with a Neon database.",
    ],
  },
  {
    id: 2,
    role: "Solo · Hackathon",
    tools: "Offline web application",
    points: [
      "Built an emergency assistance website that lets users prepare a request for help offline when connectivity is unreliable.",
    ],
  },
];
export default function Resume() {
  return (
    <div className="cv">
      <h2>{person.name}</h2>
      <strong>
        Computer Science student · Full-stack development & applied AI
      </strong>
      <div className="contactLine">
        Hyderabad, India　 <a href={"mailto:" + person.email}>{person.email}</a>
        　 <a href={person.github}>GitHub / yoursharsh</a>　{" "}
        <a href={person.linkedin}>LinkedIn</a>
      </div>
      <h3>Education</h3>
      <div className="cvRow">
        <b>Keshav Memorial Engineering College</b>
        <span>Expected 2029</span>
      </div>
      <div>B.E. in Computer Science and Engineering · Hyderabad</div>
      <div>Semester 1 GPA 8.60　 /　 Semester 2 GPA 8.83</div>
      <h3>Recognition</h3>
      <div className="cvRow">
        <b>Winner, Project Expo · Acoustic domain</b>
        <span>26 November 2026</span>
      </div>
      <div>
        Project School, Keshav Memorial Engineering College · SANADA (EchoCount)
      </div>
      <h3>Selected projects</h3>
      {entries.map(({ id, role, tools, points }) => {
        const p = projects[id];
        return (
          <section key={id}>
            <div className="cvRow">
              <b>{p.name}</b>
              <span>
                {p.live && <a href={p.live}>Live demo</a>}　
                <a href={p.repo}>Source code</a>
              </span>
            </div>
            <div className="tools">
              {role}　 /　 {tools}
            </div>
            <ul>
              {points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </section>
        );
      })}
      <h3>Technical skills</h3>
      <div>
        <b>Languages</b>　 TypeScript, JavaScript, Python, SQL
      </div>
      <div>
        <b>Web</b>　 React, Vite, Tailwind CSS, Three.js, Node.js, Express,
        FastAPI, Flask
      </div>
      <div>
        <b>Data & AI</b>　 PostgreSQL, Prisma, PyTorch, Sarvam AI
      </div>
      <h3>Activities</h3>
      <div>
        Semifinalist at KMIT Yuthik, Sarvam Year End Hackathon and Hack with
        Hyderabad 3.0. Attended Google DevFest.
      </div>
      <div className="cvActions">
        <a href="/Harsh-Naik-Resume.pdf" download className="black">
          Download PDF ↓
        </a>{" "}
        <button onClick={() => window.print()}>Print résumé</button>
      </div>
    </div>
  );
}
