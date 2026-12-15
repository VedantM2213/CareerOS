"use client";
import { Check, Copy, Download } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AiBadge, Button, ErrorNote, NeedResume, PageHeader, Panel, Working } from "@/components/ui";
import { matchJobs, writeLetter } from "@/lib/api";
import { useStore } from "@/lib/store";

const TONES = [
  { id: "professional", label: "Professional" },
  { id: "warm", label: "Warm" },
  { id: "concise", label: "Short" },
];

function LetterInner() {
  const { resume, jobs, letter, ready, set } = useStore();
  const params = useSearchParams();
  const [jobId, setJobId] = useState<string>(params.get("job") || "");
  const [tone, setTone] = useState("professional");
  const [notes, setNotes] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // The job list is needed for the dropdown: fetch it if we don't have it yet
  useEffect(() => {
    if (ready && resume && !jobs) matchJobs(resume.profile, resume.text).then((j) => set({ jobs: j })).catch((e) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, resume]);

  useEffect(() => {
    if (!jobId && jobs?.length) setJobId(jobs[0].id);
  }, [jobs, jobId]);

  useEffect(() => {
    if (letter) setText(letter.letter);
  }, [letter]);

  if (!ready) return null;
  if (!resume) return <NeedResume what="write a cover letter from your real experience" />;

  async function generate() {
    setBusy(true);
    setError(null);
    try {
      set({ letter: await writeLetter(resume!.profile, jobId, tone, notes) });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function download() {
    const blob = new Blob([text], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `Cover letter - ${letter?.job.company || "job"}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <>
      <PageHeader title="Cover letter" intro="A first draft built only from what's on your resume. Edit it before you send it." />

      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
        <Panel className="h-fit space-y-5">
          <label className="block">
            <span className="font-semibold">Job</span>
            <select
              value={jobId}
              onChange={(e) => setJobId(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-line bg-paper px-3 py-2.5 outline-none focus:border-brand"
            >
              {!jobs && <option>Loading jobs…</option>}
              {jobs?.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title}, {j.company} ({j.score})
                </option>
              ))}
            </select>
          </label>

          <fieldset>
            <legend className="font-semibold">Tone</legend>
            <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-surface-2 p-1">
              {TONES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTone(t.id)}
                  aria-pressed={tone === t.id}
                  className={`rounded-md py-1.5 text-[0.88rem] ${tone === t.id ? "bg-surface font-semibold text-ink shadow-card" : "text-ink-2"}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="block">
            <span className="font-semibold">Anything to mention?</span>
            <span className="block text-[0.85rem] text-ink-3">Optional, e.g. why this company, or a notice period</span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={600}
              rows={3}
              className="mt-1.5 w-full resize-y rounded-lg border border-line bg-paper px-3 py-2 outline-none focus:border-brand"
            />
          </label>

          <Button onClick={generate} loading={busy} disabled={!jobId || !jobs} className="w-full">
            {letter ? "Write a new draft" : "Write cover letter"}
          </Button>
        </Panel>

        <div className="space-y-4">
          {busy && <Working label="Writing your letter…" />}
          {error && <ErrorNote message={error} />}
          {letter && !busy && (
            <Panel>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-ink-2">
                  For <span className="font-semibold text-ink">{letter.job.title}</span> at {letter.job.company}
                </p>
                <div className="flex gap-1">
                  <Button variant="quiet" onClick={copy} className="!px-3 !py-1.5">
                    {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
                    {copied ? "Copied" : "Copy"}
                  </Button>
                  <Button variant="quiet" onClick={download} className="!px-3 !py-1.5">
                    <Download size={16} aria-hidden />
                    Download
                  </Button>
                </div>
              </div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                aria-label="Cover letter text"
                rows={18}
                className="w-full resize-y rounded-lg border border-line bg-paper p-4 leading-relaxed outline-none focus:border-brand"
              />
              <div className="mt-2"><AiBadge ai={letter.ai} /></div>
            </Panel>
          )}
          {!letter && !busy && (
            <p className="rounded-2xl border border-dashed border-line p-8 text-center text-ink-3">
              Your draft will appear here. Pick a job and a tone, then write the letter.
            </p>
          )}
        </div>
      </div>
    </>
  );
}

// useSearchParams needs a Suspense boundary in Next.js
export default function LetterPage() {
  return (
    <Suspense fallback={null}>
      <LetterInner />
    </Suspense>
  );
}
