// Shapes of the data the backend sends back. TypeScript uses these to catch typos.

export type Skill = { name: string; category: string };

export type Profile = {
  name: string | null;
  email: string | null;
  location: string | null;
  headline: string | null;
  summary: string | null;
  skills: Skill[];
  experience: { title: string; company: string; duration: string | null; highlights?: string[] }[];
  projects: { name: string; description: string; tech: string[] }[];
  education: { degree: string; institution: string; year: string | null; score: string | null }[];
  certifications: string[];
  radar: Record<string, number>;
  ai: boolean;
};

export type ResumeResult = { filename: string; text: string; profile: Profile };

export type Role = { id: string; title: string; summary: string };

export type Requirement = { label: string; priority: "core" | "important" | "bonus"; options: string[]; via?: string };

export type GapResult = {
  role: Role;
  match: number;
  matched: Requirement[];
  missing: Requirement[];
  summary: string | null;
  roadmap: { skill: string; why: string; steps: string[]; project: string; weeks: number }[];
  ai: boolean;
};

export type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  experience: string;
  salary: string;
  description: string;
  score: number;
  skill_score: number;
  text_score: number;
  have: string[];
  missing_required: string[];
  missing_nice: string[];
};

export type Letter = { letter: string; ai: boolean; job: { id: string; title: string; company: string } };
