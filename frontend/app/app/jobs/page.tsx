"use client";
import { MapPin } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, Chip, ErrorNote, NeedResume, PageHeader, Panel, Working } from "@/components/ui";
import { matchJobs } from "@/lib/api";
import { useStore } from "@/lib/store";

const FILTERS = ["All", "Full-time", "Internship"] as const;

export default function JobsPage() {
  const { resume, jobs, ready, set } = useStore();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  async function load() {
    if (!resume) return;
    setBusy(true);
    setError(null);
    try {
      set({ jobs: await matchJobs(resume.profile, resume.text) });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  // Fetch matches automatically the first time
  useEffect(() => {
    if (ready && resume && !jobs) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, resume]);

  if (!ready) return null;
  if (!resume) return <NeedResume what="rank jobs for you" />;

  const shown = (jobs || []).filter((j) => filter === "All" || j.type === filter);

  return (
    <>
      <PageHeader
        title="Job matches"
        intro="Ranked by the skills you share with each job (75%) and how closely your resume reads like the description (25%)."
        action={<Button variant="ghost" onClick={load} loading={busy}>Refresh</Button>}
      />

      <div className="mb-6 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by job type">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={`rounded-full border px-4 py-1.5 text-[0.9rem] ${
              filter === f ? "border-ink bg-ink text-paper" : "border-line text-ink-2 hover:text-ink"
            }`}
          >
            {f}
          </button>
        ))}
        <p className="ml-auto text-[0.85rem] text-ink-3">Sample listings with fictional companies</p>
      </div>

      {busy && !jobs && <Working label="Scoring jobs against your profile…" />}
      {error && <ErrorNote message={error} />}

      <ol className="space-y-3">
        {shown.map((j) => {
          const expanded = open === j.id;
          const tone = j.score >= 75 ? "text-have" : j.score >= 50 ? "text-brand" : "text-ink-3";
          return (
            <li key={j.id}>
              <Panel className="!p-5">
                <div className="grid grid-cols-[1fr_auto] gap-4">
                  <div>
                    <h2 className="text-[1.1rem] font-bold">{j.title}</h2>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.88rem] text-ink-3">
                      <span className="font-medium text-ink-2">{j.company}</span>
                      <span className="inline-flex items-center gap-1"><MapPin size={13} aria-hidden />{j.location}</span>
                      <span>{j.salary}</span>
                      <span>{j.experience}</span>
                      {j.type === "Internship" && <Chip>Internship</Chip>}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`font-display text-[2rem] font-bold leading-none ${tone}`}>{j.score}</p>
                    <p className="text-[0.78rem] text-ink-3">match</p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {j.have.map((s) => <Chip key={s} tone="have">{s}</Chip>)}
                  {j.missing_required.map((s) => <Chip key={s} tone="gap">{s}</Chip>)}
                </div>

                {expanded && (
                  <div className="mt-4 space-y-3 border-t border-line pt-4 text-[0.92rem]">
                    <p className="text-ink-2">{j.description}</p>
                    {j.missing_nice.length > 0 && (
                      <p><span className="font-semibold">Nice to have, you don't list: </span><span className="text-ink-2">{j.missing_nice.join(", ")}</span></p>
                    )}
                    <p className="text-ink-3">Skill overlap {j.skill_score}%. Text similarity (TF-IDF cosine) {j.text_score}%.</p>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={`/app/letter?job=${j.id}`} className="rounded-full bg-brand px-4 py-1.5 text-[0.88rem] font-semibold text-brand-ink hover:brightness-110">
                    Write cover letter
                  </Link>
                  <button onClick={() => setOpen(expanded ? null : j.id)} aria-expanded={expanded} className="rounded-full px-4 py-1.5 text-[0.88rem] text-ink-2 hover:bg-surface-2 hover:text-ink">
                    {expanded ? "Hide details" : "Details"}
                  </button>
                </div>
              </Panel>
            </li>
          );
        })}
      </ol>

      {jobs && (
        <p className="mt-6 text-[0.85rem] text-ink-3">
          <span className="rounded bg-have-soft px-1.5 text-have">Green</span> skills you have.{" "}
          <span className="rounded bg-gap-soft px-1.5 text-gap">Red</span> required skills you don't list yet.
        </p>
      )}
    </>
  );
}
