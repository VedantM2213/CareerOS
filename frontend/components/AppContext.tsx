import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface ResumeProfile {
  id: string;
  filename: string;
  skills: string[];
  experience: Array<{ title: string; company: string; duration: string; description: string }>;
  tools: string[];
  education: Array<{ degree: string; institution: string; year: string }>;
  summary: string;
}

export interface SkillGapItem { skill: string; importance: string; reason: string; }
export interface GapAnalysis {
  id: string;
  resume_id: string;
  target_role: string;
  missing_skills: SkillGapItem[];
  weak_skills: SkillGapItem[];
  recommended_skills: SkillGapItem[];
  match_percentage: number;
  analysis_summary: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location?: string;
  description: string;
  required_skills: string[];
  nice_to_have_skills: string[];
  experience_years?: number;
  salary_range?: string;
  job_type: string;
  match_score: number;
  matching_skills: string[];
  missing_skills: string[];
}

interface AppState {
  resume: ResumeProfile | null;
  gapAnalysis: GapAnalysis | null;
  jobs: Job[];
  selectedJob: Job | null;
  setResume: (r: ResumeProfile | null) => void;
  setGapAnalysis: (g: GapAnalysis | null) => void;
  setJobs: (j: Job[]) => void;
  setSelectedJob: (j: Job | null) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [resume, setResume] = useState<ResumeProfile | null>(null);
  const [gapAnalysis, setGapAnalysis] = useState<GapAnalysis | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  return (
    <AppContext.Provider value={{ resume, gapAnalysis, jobs, selectedJob, setResume, setGapAnalysis, setJobs, setSelectedJob }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
