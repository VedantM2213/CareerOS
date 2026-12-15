"use client";
// Upload page: pick a PDF, send it to the backend, save the profile in the browser.
import { FileUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, type DragEvent } from "react";
import { AiBadge, Button, Chip, ErrorNote, LinkButton, PageHeader, Panel, Working } from "@/components/ui";
import { uploadResume } from "@/lib/api";
import { useStore } from "@/lib/store";

export default function UploadPage() {
  const { resume, set, reset } = useStore();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function choose(f: File | undefined) {
    setError(null);
    if (!f) return;
    if (!f.name.toLowerCase().endsWith(".pdf")) return setError("That isn't a PDF. Export your resume as PDF and try again.");
    if (f.size > 5 * 1024 * 1024) return setError("That PDF is over 5 MB. Export a smaller version and try again.");
    setFile(f);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    choose(e.dataTransfer.files?.[0]);
  }

  async function analyse() {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const result = await uploadResume(file);
      // A new resume makes old results out of date, so clear them
      reset();
      set({ resume: result });
      router.push("/app/profile");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        title={resume ? "Your resume" : "Upload your resume"}
        intro="CareerOS reads your PDF, finds your skills, projects and experience, and uses them on every other page."
      />

      {resume && !file && (
        <Panel className="mb-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[0.85rem] text-ink-3">Current resume</p>
              <p className="font-display text-xl font-bold">{resume.profile.name || resume.filename}</p>
              <p className="text-ink-2">{resume.profile.skills.length} skills found in {resume.filename}</p>
            </div>
            <LinkButton href="/app/profile" variant="ghost">
              View skill profile
            </LinkButton>
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {resume.profile.skills.slice(0, 14).map((s) => (
              <Chip key={s.name} tone="mark">{s.name}</Chip>
            ))}
          </div>
          <div className="mt-3"><AiBadge ai={resume.profile.ai} /></div>
        </Panel>
      )}

      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`rounded-2xl border-2 border-dashed p-10 text-center transition-colors ${
          dragging ? "border-brand bg-brand-soft" : "border-line bg-surface"
        }`}
      >
        <FileUp size={30} className="mx-auto text-brand" aria-hidden />
        <p className="mt-4 font-display text-xl font-bold">
          {file ? file.name : resume ? "Upload a different resume" : "Drop your resume here"}
        </p>
        <p className="mt-1 text-ink-2">{file ? `${(file.size / 1024).toFixed(0)} KB, ready to analyse` : "PDF only, up to 5 MB"}</p>
        <input ref={input} type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => choose(e.target.files?.[0])} />
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button variant="ghost" onClick={() => input.current?.click()} disabled={busy}>
            {file ? "Choose another file" : "Choose a PDF"}
          </Button>
          {file && (
            <Button onClick={analyse} loading={busy}>
              Analyse resume
            </Button>
          )}
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {busy && <Working label="Reading your resume and finding skills…" />}
        {error && <ErrorNote message={error} />}
      </div>

      <p className="mt-8 max-w-xl text-[0.85rem] text-ink-3">
        Your resume is sent to the CareerOS server only to be read, and isn't stored there. The results are saved in this
        browser so you can come back to them.
      </p>
    </>
  );
}
