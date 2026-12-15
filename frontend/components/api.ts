import axios from 'axios';

const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({ baseURL: BASE });

// ── Resume ───────────────────────────────────────────────────────────────────
export async function uploadResume(file: File) {
  const form = new FormData();
  form.append('file', file);
  const { data } = await api.post('/api/upload-resume', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

// ── Skill Gap ────────────────────────────────────────────────────────────────
export async function analyseSkillGap(resumeId: string, targetRole: string) {
  const { data } = await api.post('/api/skill-gap', {
    resume_id: resumeId,
    target_role: targetRole,
  });
  return data;
}

// ── Job Recommendations ──────────────────────────────────────────────────────
export async function getJobRecommendations(resumeId: string) {
  const { data } = await api.get('/api/job-recommendations', {
    params: { resume_id: resumeId },
  });
  return data;
}

// ── Cover Letter ─────────────────────────────────────────────────────────────
export async function generateCoverLetter(
  resumeId: string,
  jobId: string,
  tone = 'professional',
  extraNotes = ''
) {
  const { data } = await api.post('/api/generate-cover-letter', {
    resume_id: resumeId,
    job_id: jobId,
    tone,
    extra_notes: extraNotes || undefined,
  });
  return data;
}

export default api;
