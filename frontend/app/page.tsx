import { ArrowUpRight, BriefcaseBusiness, ChartNoAxesColumn, PenLine, Route } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LinkButton } from "@/components/ui";

const GITHUB = "https://github.com/VedantM2213/CareerOS";

/* The hero demo: a resume excerpt where skills get highlighted in sequence. */
function ResumeDemo() {
  let i = 0;
  const S = ({ children }: { children: string }) => (
    <span className="sweep" style={{ ["--i" as string]: i++ }}>
      {children}
    </span>
  );
  return (
    <div className="relative mx-auto w-full max-w-[30rem]">
      <div className="rotate-[-1.2deg] rounded-xl border border-line bg-surface p-6 pb-40 shadow-card sm:p-7 sm:pb-32">
        <div className="mb-4 flex items-baseline justify-between border-b border-line pb-3">
          <div>
            <p className="font-display text-lg font-bold">Aarav Kulkarni</p>
            <p className="text-[0.8rem] text-ink-3">B.E. Computer Engineering, 2027</p>
          </div>
          <p className="text-[0.75rem] text-ink-3">resume.pdf</p>
        </div>
        <div className="space-y-3 text-[0.88rem] leading-relaxed text-ink-2">
          <p className="font-semibold text-ink">Projects</p>
          <p>
            Built a ticket booking site in <S>Next.js</S> and <S>Node.js</S> with seat locking in <S>PostgreSQL</S> and
            online payments.
          </p>
          <p>
            Trained a <S>Random Forest</S> model on 60k records and served predictions through a <S>Flask</S> API.
          </p>
          <p className="font-semibold text-ink">Internship</p>
          <p>
            Front-end intern: reusable <S>React</S> components and <S>responsive design</S> for a learning portal.
          </p>
        </div>
      </div>

      <div
        className="rise absolute -bottom-8 right-[-0.5rem] w-[15.5rem] rounded-xl border border-line bg-surface p-4 shadow-card sm:right-[-2rem]"
        style={{ ["--d" as string]: "2.8s" }}
      >
        <p className="text-[0.8rem] text-ink-3">Ready for Full Stack Developer</p>
        <div className="mt-1 flex items-end gap-2">
          <span className="font-display text-[2.4rem] font-bold leading-none">78%</span>
          <span className="pb-1 text-[0.8rem] text-ink-3">of requirements</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
          <div className="h-full w-[78%] rounded-full bg-have" />
        </div>
        <p className="mt-3 text-[0.8rem] text-ink-2">Learn next</p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          <span className="rounded-md bg-gap-soft px-2 py-0.5 text-[0.78rem] font-medium text-gap">TypeScript</span>
          <span className="rounded-md bg-gap-soft px-2 py-0.5 text-[0.78rem] font-medium text-gap">Docker</span>
        </div>
      </div>
    </div>
  );
}

const FEATURES = [
  {
    icon: ChartNoAxesColumn,
    title: "Skill profile",
    text: "Every skill on your resume, grouped into areas like frontend, backend and AI, so you can see where you're strong and where you're thin.",
    preview: (
      <div className="space-y-2">
        {[["Frontend", 75], ["Backend", 90], ["AI / ML", 60], ["Cloud & DevOps", 30]].map(([k, v]) => (
          <div key={k as string} className="grid grid-cols-[7.5rem_1fr] items-center gap-3 text-[0.82rem] text-ink-2">
            <span>{k}</span>
            <div className="h-2 rounded-full bg-surface-2">
              <div className="h-full rounded-full bg-brand" style={{ width: `${v}%` }} />
            </div>
          </div>
        ))}
      </div>
    ),
  },
  {
    icon: Route,
    title: "Gap analysis and roadmap",
    text: "Pick the role you want. CareerOS checks your skills against what that role asks for and gives you a short plan for the missing pieces.",
    preview: (
      <ul className="space-y-2 text-[0.85rem]">
        <li className="flex justify-between"><span>DSA</span><span className="text-have">You have this</span></li>
        <li className="flex justify-between"><span>System design basics</span><span className="text-gap">Missing, bonus</span></li>
        <li className="flex justify-between"><span>Operating systems</span><span className="text-gap">Missing, important</span></li>
      </ul>
    ),
  },
  {
    icon: BriefcaseBusiness,
    title: "Ranked job matches",
    text: "Jobs scored by the skills you share with each listing and by how closely your resume reads like the job description.",
    preview: (
      <div className="flex items-center justify-between gap-4 text-[0.85rem]">
        <div>
          <p className="font-semibold">Backend Developer (Node.js)</p>
          <p className="text-ink-3">Mumbai, ₹8–12 LPA</p>
        </div>
        <span className="font-display text-2xl font-bold text-have">87</span>
      </div>
    ),
  },
  {
    icon: PenLine,
    title: "Cover letters that use your work",
    text: "A first draft for any job, built from your real projects and internships. Nothing invented, ready for you to edit.",
    preview: (
      <p className="text-[0.85rem] italic text-ink-2">
        “At my front-end internship I built reusable React components for a learning portal, which is close to what your
        team ships every week…”
      </p>
    ),
  },
];

export default function Home() {
  return (
    <div className="overflow-x-clip">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Logo />
        <nav className="flex items-center gap-1 sm:gap-2">
          <a href="#how" className="hidden rounded-full px-3 py-2 text-[0.92rem] text-ink-2 hover:text-ink sm:inline">
            How it works
          </a>
          <a href={GITHUB} className="hidden rounded-full px-3 py-2 text-[0.92rem] text-ink-2 hover:text-ink sm:inline">
            GitHub
          </a>
          <ThemeToggle />
          <LinkButton href="/app" className="ml-1 !px-4 !py-2">
            Open app
          </LinkButton>
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-16 px-5 pb-24 pt-10 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:pt-16">
        <div>
          <h1 className="text-[2.6rem] font-extrabold sm:text-[3.6rem] lg:text-[4rem]">
            Know what your resume is ready for.
          </h1>
          <p className="mt-6 max-w-[34rem] text-[1.1rem] text-ink-2">
            Upload your resume and CareerOS finds every skill in it, checks them against the role you want, ranks
            matching jobs and drafts a cover letter for each one.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <LinkButton href="/app" className="!px-6 !py-3 text-base">
              Upload your resume
            </LinkButton>
            <a href="#how" className="rounded-full px-4 py-3 font-semibold text-ink-2 hover:text-ink">
              See how it works
            </a>
          </div>
          <p className="mt-5 text-[0.88rem] text-ink-3">Free to use. Your results are saved in your browser, not on our server.</p>
        </div>
        <ResumeDemo />
      </section>

      {/* Features */}
      <section className="border-y border-line bg-surface/60">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <h2 className="max-w-xl text-[2rem] font-bold sm:text-[2.5rem]">Four answers from one upload</h2>
          <div className="mt-12 divide-y divide-line">
            {FEATURES.map(({ icon: Icon, title, text, preview }) => (
              <div key={title} className="grid gap-6 py-8 md:grid-cols-[1fr_1fr] md:gap-16">
                <div className="flex gap-4">
                  <Icon size={22} className="mt-1 shrink-0 text-brand" aria-hidden />
                  <div>
                    <h3 className="text-xl font-bold">{title}</h3>
                    <p className="mt-2 max-w-md text-ink-2">{text}</p>
                  </div>
                </div>
                <div className="self-center rounded-xl border border-line bg-paper p-5">{preview}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works: a real sequence, so numbered */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-8 px-5 py-20 sm:px-8">
        <h2 className="text-[2rem] font-bold sm:text-[2.5rem]">How it works</h2>
        <ol className="mt-10 grid gap-10 md:grid-cols-3">
          {[
            ["Upload your resume", "Drop in a PDF. CareerOS pulls out the text and finds your skills, projects, internships and education."],
            ["Choose a target role", "Pick from roles like SDE, Full Stack or AI Engineer, or type your own. You get a match score and a learning plan."],
            ["Apply with a head start", "Browse jobs ranked for you, see which skills each one is missing, and draft a cover letter in one click."],
          ].map(([t, d], n) => (
            <li key={t}>
              <span className="font-display text-[3rem] font-bold leading-none text-brand">{n + 1}</span>
              <h3 className="mt-3 text-lg font-bold">{t}</h3>
              <p className="mt-2 text-ink-2">{d}</p>
            </li>
          ))}
        </ol>

        <div className="mt-20 grid gap-8 rounded-2xl border border-line bg-surface p-8 md:grid-cols-[1fr_1.3fr]">
          <div>
            <h3 className="text-xl font-bold">Under the hood</h3>
            <p className="mt-2 text-ink-2">Scores are calculated with clear rules, so you can see why you got each number. The AI only reads and writes text.</p>
          </div>
          <dl className="grid gap-4 text-[0.92rem] sm:grid-cols-2">
            {[
              ["Resume reading", "pdfplumber, a 100+ skill dictionary and an LLM via Groq"],
              ["Match score", "Weighted requirements: core 3, important 2, bonus 1"],
              ["Job ranking", "Skill overlap plus TF-IDF cosine similarity"],
              ["Stack", "FastAPI on Render, Next.js on Vercel"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="font-semibold">{k}</dt>
                <dd className="text-ink-2">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-brand p-8 text-brand-ink sm:flex-row sm:items-center sm:p-10">
          <h2 className="max-w-lg text-[1.8rem] font-bold">Find out where you stand before your next interview.</h2>
          <Link href="/app" className="rounded-full bg-mark px-6 py-3 font-semibold text-mark-ink hover:brightness-105">
            Upload your resume
          </Link>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-[0.88rem] text-ink-3 sm:px-8">
          <p>Built by Vedant Malavade. Job listings in the app are samples with fictional companies.</p>
          <a href={GITHUB} className="inline-flex items-center gap-1 hover:text-ink">
            Source on GitHub <ArrowUpRight size={14} aria-hidden />
          </a>
        </div>
      </footer>
    </div>
  );
}
