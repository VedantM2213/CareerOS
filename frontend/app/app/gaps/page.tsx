"use client";
import { Check } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { AiBadge, Button, Chip, ErrorNote, LinkButton, NeedResume, PageHeader, Panel, Working } from "@/components/ui";
import { analyseGap, getRoles } from "@/lib/api";
import { useStore } from "@/lib/store";
import type { Requirement, Role } from "@/lib/types";

const PRIORITY_LABEL = { core: "Must-have", important: "Important", bonus: "Bonus" } as const;

export default function GapsPage() {
  const { resume, gap, ready, set } = useStore();
  const [roles, setRoles] = useState<Role[]>([]);
  const [roleId, setRoleId] = useState<string | null>(null);
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getRoles().then(setRoles).catch((e) => setError(e.message));
  }, []);

  if (!ready) return null;
  if (!resume) return <NeedResume what="compare your skills with a role" />;

  async function run(e?: FormEvent) {
    e?.preventDefault();
    if (!roleId && !custom.trim()) return setError("Choose a role or type one in.");
    setBusy(true);
    setError(null);
    try {
      set({ gap: await analyseGap(resume!.profile, custom.trim() ? null : roleId, custom.trim() || null) });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const byPriority = (items: Requirement[]) =>
    (["core", "important", "bonus"] as const).map((p) => [p, items.filter((i) => i.priority === p)] as const).filter(([, l]) => l.length);

  return (
    <>
      <PageHeader title="Skill gaps" intro="Pick the role you're aiming for. CareerOS checks your skills against what that role usually asks for." />

      <Panel>
        <form onSubmit={run}>
          <fieldset>
            <legend className="font-semibold">Target role</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {roles.length === 0 && !error && <Working label="Loading roles…" />}
              {roles.map((r) => {
                const on = roleId === r.id && !custom.trim();
                return (
                  <button
                    type="button"
                    key={r.id}
                    onClick={() => { setRoleId(r.id); setCustom(""); }}
                    aria-pressed={on}
                    title={r.summary}
                    className={`rounded-full border px-4 py-1.5 text-[0.9rem] transition-colors ${
                      on ? "border-brand bg-brand text-brand-ink" : "border-line text-ink-2 hover:border-ink-3 hover:text-ink"
                    }`}
                  >
                    {r.title}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <div className="mt-5 flex flex-wrap items-end gap-3">
            <label className="min-w-[16rem] flex-1">
              <span className="text-[0.9rem] text-ink-2">Or type any role</span>
              <input
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                maxLength={80}
                placeholder="e.g. Product Analyst, Android Developer"
                className="mt-1 w-full rounded-lg border border-line bg-paper px-3 py-2.5 outline-none placeholder:text-ink-3 focus:border-brand"
              />
            </label>
            <Button type="submit" loading={busy}>Check my skills</Button>
          </div>
        </form>
      </Panel>

      <div className="mt-6 space-y-4">
        {busy && <Working label="Comparing your skills and writing a learning plan…" />}
        {error && <ErrorNote message={error} />}
      </div>

      {gap && !busy && (
        <div className="mt-8 space-y-6">
          <Panel>
            <div className="flex flex-wrap items-center gap-8">
              <div>
                <p className="text-ink-3">Ready for {gap.role.title}</p>
                <p className="font-display text-[4rem] font-extrabold leading-none">{gap.match}%</p>
              </div>
              <div className="min-w-[14rem] flex-1">
                <div className="h-2.5 overflow-hidden rounded-full bg-surface-2">
                  <div className="h-full rounded-full bg-have transition-[width] duration-700" style={{ width: `${gap.match}%` }} />
                </div>
                <p className="mt-3 max-w-2xl text-ink-2">
                  {gap.summary ||
                    `You meet ${gap.matched.length} of ${gap.matched.length + gap.missing.length} requirements. Must-haves count three times as much as bonus skills.`}
                </p>
              </div>
            </div>
            <div className="mt-3"><AiBadge ai={gap.ai} /></div>
          </Panel>

          <div className="grid gap-6 lg:grid-cols-2">
            <Panel>
              <h2 className="text-lg font-bold">Missing ({gap.missing.length})</h2>
              {gap.missing.length === 0 && <p className="mt-2 text-ink-2">Nothing missing. You cover every requirement for this role.</p>}
              {byPriority(gap.missing).map(([p, items]) => (
                <div key={p} className="mt-4">
                  <p className="text-[0.85rem] font-semibold text-gap">{PRIORITY_LABEL[p]}</p>
                  <ul className="mt-1 space-y-1.5">
                    {items.map((m) => (
                      <li key={m.label} className="text-[0.92rem]">
                        {m.label}
                        {m.options.length > 1 && <span className="text-ink-3"> (any of {m.options.join(", ")})</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </Panel>
            <Panel>
              <h2 className="text-lg font-bold">You already have ({gap.matched.length})</h2>
              <ul className="mt-4 space-y-1.5">
                {gap.matched.map((m) => (
                  <li key={m.label} className="flex items-start gap-2 text-[0.92rem]">
                    <Check size={16} className="mt-1 shrink-0 text-have" aria-hidden />
                    <span>
                      {m.label}
                      {m.via && !m.via.includes(m.label) && !m.label.includes(m.via) && <span className="text-ink-3"> via {m.via}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>

          {gap.roadmap.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold">Learning plan</h2>
              <p className="mt-1 text-ink-2">The most valuable gaps first. Each ends with something you can put on your resume.</p>
              <ol className="mt-5 space-y-4">
                {gap.roadmap.map((r, i) => (
                  <li key={r.skill}>
                    <Panel>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-lg font-bold">
                          <span className="mr-2 text-brand">{i + 1}.</span>
                          {r.skill}
                        </h3>
                        <Chip>About {r.weeks} {r.weeks === 1 ? "week" : "weeks"}</Chip>
                      </div>
                      <p className="mt-1 text-ink-2">{r.why}</p>
                      <ol className="mt-3 list-decimal space-y-1 pl-5 text-[0.92rem]">
                        {r.steps.map((s, j) => <li key={j}>{s}</li>)}
                      </ol>
                      <p className="mt-3 text-[0.92rem]">
                        <span className="font-semibold">Build: </span>
                        <span className="text-ink-2">{r.project}</span>
                      </p>
                    </Panel>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <LinkButton href="/app/jobs" variant="ghost">See jobs that match you</LinkButton>
        </div>
      )}
    </>
  );
}
