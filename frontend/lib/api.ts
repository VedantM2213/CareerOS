// All calls to the backend live here, so the pages stay simple.
import type { GapResult, Job, Letter, Profile, ResumeResult, Role } from "./types";

// Where the backend lives. Set NEXT_PUBLIC_API_URL on Vercel to your Render URL.
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, init);
  } catch {
    // fetch only throws when the server can't be reached at all
    throw new Error(`Can't reach the CareerOS server at ${API_URL}. Check that the backend is running, then try again.`);
  }
  if (!res.ok) {
    let detail = `The server replied with an error (${res.status}).`;
    try {
      const body = await res.json();
      if (typeof body.detail === "string") detail = body.detail;
    } catch {}
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

const json = (body: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export function uploadResume(file: File) {
  const form = new FormData();
  form.append("file", file);
  return request<ResumeResult>("/api/resume", { method: "POST", body: form });
}

export const getRoles = () => request<Role[]>("/api/roles");

export const analyseGap = (profile: Profile, roleId: string | null, customRole: string | null) =>
  request<GapResult>("/api/gap", json({ profile, role_id: roleId, custom_role: customRole }));

export const matchJobs = (profile: Profile, resumeText: string) =>
  request<Job[]>("/api/jobs", json({ profile, resume_text: resumeText }));

export const writeLetter = (profile: Profile, jobId: string, tone: string, notes: string) =>
  request<Letter>("/api/cover-letter", json({ profile, job_id: jobId, tone, notes }));
