"use client";
import { SkillRadar } from "@/components/SkillRadar";
import { AiBadge, Chip, LinkButton, NeedResume, PageHeader, Panel } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function ProfilePage() {
  const { resume, ready } = useStore();
  if (!ready) return null;
  if (!resume) return <NeedResume what="build your skill profile" />;

  const p = resume.profile;
  // Group skills by area for display: { Frontend: ["React", ...], ... }
  const groups: Record<string, string[]> = {};
  for (const s of p.skills) (groups[s.category] ||= []).push(s.name);
  const strongest = Object.entries(p.radar).sort((a, b) => b[1] - a[1]);

  return (
    <>
      <PageHeader
        title={p.name || "Your skill profile"}
        intro={p.headline || `Built from ${resume.filename}`}
        action={<LinkButton href="/app/gaps">Check a target role</LinkButton>}
      />
      <AiBadge ai={p.ai} />

      <div className="mt-4 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Panel>
          <h2 className="text-lg font-bold">Skill areas</h2>
          <p className="mt-1 text-[0.9rem] text-ink-2">
            Strongest in {strongest[0][0]} and {strongest[1][0]}. Thinnest in {strongest[strongest.length - 1][0]}.
          </p>
          <SkillRadar data={p.radar} />
        </Panel>

        <Panel>
          <h2 className="text-lg font-bold">{p.skills.length} skills found</h2>
          <div className="mt-4 space-y-4">
            {Object.entries(groups).map(([area, names]) => (
              <div key={area}>
                <p className="text-[0.85rem] font-semibold text-ink-3">{area}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {names.map((n) => <Chip key={n} tone="mark">{n}</Chip>)}
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {p.summary && (
        <Panel className="mt-6">
          <h2 className="text-lg font-bold">Summary</h2>
          <p className="mt-2 max-w-3xl text-ink-2">{p.summary}</p>
        </Panel>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {p.experience.length > 0 && (
          <Panel>
            <h2 className="text-lg font-bold">Experience</h2>
            <ul className="mt-4 space-y-5">
              {p.experience.map((e, i) => (
                <li key={i} className="border-l-2 border-brand pl-4">
                  <p className="font-semibold">{e.title}</p>
                  <p className="text-[0.88rem] text-ink-3">{[e.company, e.duration].filter(Boolean).join(", ")}</p>
                  {e.highlights && e.highlights.length > 0 && (
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[0.9rem] text-ink-2">
                      {e.highlights.map((h, j) => <li key={j}>{h}</li>)}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </Panel>
        )}

        {p.projects.length > 0 && (
          <Panel>
            <h2 className="text-lg font-bold">Projects</h2>
            <ul className="mt-4 space-y-5">
              {p.projects.map((pr, i) => (
                <li key={i}>
                  <p className="font-semibold">{pr.name}</p>
                  <p className="text-[0.9rem] text-ink-2">{pr.description}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {pr.tech.map((t) => <Chip key={t}>{t}</Chip>)}
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        )}

        {(p.education.length > 0 || p.certifications.length > 0) && (
          <Panel>
            <h2 className="text-lg font-bold">Education and certifications</h2>
            <ul className="mt-4 space-y-3">
              {p.education.map((e, i) => (
                <li key={i}>
                  <p className="font-semibold">{e.degree}</p>
                  <p className="text-[0.88rem] text-ink-3">{[e.institution, e.year, e.score].filter(Boolean).join(", ")}</p>
                </li>
              ))}
            </ul>
            {p.certifications.length > 0 && (
              <ul className="mt-4 list-disc space-y-1 pl-5 text-[0.9rem] text-ink-2">
                {p.certifications.map((c) => <li key={c}>{c}</li>)}
              </ul>
            )}
          </Panel>
        )}
      </div>
    </>
  );
}
