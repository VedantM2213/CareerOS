import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useApp, Job } from '../components/AppContext';
import { getJobRecommendations } from '../components/api';
import { Spinner, SectionHeader, EmptyState, SkillTag, ProgressBar } from '../components/UI';
import { Briefcase, MapPin, DollarSign, Clock, ArrowRight, RefreshCw, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';

function matchColor(score: number) {
  if (score >= 70) return 'var(--electric)';
  if (score >= 45) return 'var(--acid)';
  return 'var(--ember)';
}

function JobCard({ job, selected, onSelect }: { job: Job; selected: boolean; onSelect: () => void }) {
  const color = matchColor(job.match_score);
  return (
    <div
      onClick={onSelect}
      className={clsx('card p-5 cursor-pointer transition-all duration-200')}
      style={selected ? { borderColor: color, background: 'rgba(255,255,255,0.03)' } : {}}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-sm">{job.title}</h3>
            <span className="tag tag-muted">{job.job_type}</span>
          </div>
          <p className="text-xs mt-0.5 font-medium" style={{ color: 'var(--acid)' }}>{job.company}</p>
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            {job.location && (
              <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                <MapPin size={10} /> {job.location}
              </span>
            )}
            {job.salary_range && (
              <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                <DollarSign size={10} /> {job.salary_range}
              </span>
            )}
            {job.experience_years && (
              <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                <Clock size={10} /> {job.experience_years}+ yrs
              </span>
            )}
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="display text-3xl" style={{ color }}>{job.match_score}%</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>match</p>
        </div>
      </div>
      <div className="mt-3">
        <ProgressBar value={job.match_score} color={color} />
      </div>
      {job.matching_skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {job.matching_skills.slice(0, 5).map(s => (
            <SkillTag key={s} label={s} variant="electric" />
          ))}
          {job.matching_skills.length > 5 && (
            <span className="tag tag-muted">+{job.matching_skills.length - 5} more</span>
          )}
        </div>
      )}
    </div>
  );
}

function JobDetail({ job }: { job: Job }) {
  const router = useRouter();
  const { setSelectedJob } = useApp();
  const color = matchColor(job.match_score);

  return (
    <div className="card p-6 h-full overflow-auto">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h2 className="font-semibold text-lg">{job.title}</h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--acid)' }}>{job.company}</p>
        </div>
        <div className="text-right">
          <p className="display text-4xl" style={{ color }}>{job.match_score}%</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-4 text-xs" style={{ color: 'var(--text-muted)' }}>
        {job.location && <span className="flex items-center gap-1"><MapPin size={11} />{job.location}</span>}
        {job.salary_range && <span className="flex items-center gap-1"><DollarSign size={11} />{job.salary_range}</span>}
        {job.experience_years && <span className="flex items-center gap-1"><Clock size={11} />{job.experience_years}+ years exp</span>}
      </div>

      <div className="mb-4 pb-4" style={{ borderBottom: '1px solid var(--border)' }}>
        <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: 'var(--text-muted)' }}>Description</p>
        <p className="text-sm leading-relaxed" style={{ color: '#C8C8C8' }}>{job.description}</p>
      </div>

      <div className="mb-4 pb-4" style={{ borderBottom: '1px solid var(--border)' }}>
        <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: 'var(--text-muted)' }}>Your Matching Skills</p>
        <div className="flex flex-wrap gap-1.5">
          {job.matching_skills.length > 0
            ? job.matching_skills.map(s => <SkillTag key={s} label={s} variant="electric" />)
            : <span className="text-xs" style={{ color: 'var(--text-muted)' }}>None matched</span>}
        </div>
      </div>

      <div className="mb-4 pb-4" style={{ borderBottom: '1px solid var(--border)' }}>
        <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: 'var(--text-muted)' }}>Skills to Acquire</p>
        <div className="flex flex-wrap gap-1.5">
          {job.missing_skills.length > 0
            ? job.missing_skills.map(s => <SkillTag key={s} label={s} variant="ember" />)
            : <span className="text-xs" style={{ color: 'var(--electric)' }}>✓ You have all required skills!</span>}
        </div>
      </div>

      {job.nice_to_have_skills.length > 0 && (
        <div className="mb-5">
          <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: 'var(--text-muted)' }}>Nice to Have</p>
          <div className="flex flex-wrap gap-1.5">
            {job.nice_to_have_skills.map(s => <SkillTag key={s} label={s} variant="acid" />)}
          </div>
        </div>
      )}

      <button
        className="btn-acid w-full justify-center py-3"
        onClick={() => {
          setSelectedJob(job);
          router.push('/cover-letter');
        }}
      >
        <FileText size={14} /> Generate Cover Letter
      </button>
    </div>
  );
}

export default function JobsPage() {
  const { resume, jobs, setJobs, setSelectedJob } = useApp();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Job | null>(null);

  useEffect(() => {
    if (resume && jobs.length === 0) fetchJobs();
  }, [resume]);

  async function fetchJobs() {
    if (!resume) return;
    setLoading(true);
    try {
      const data = await getJobRecommendations(resume.id);
      setJobs(data.jobs || []);
      if (data.jobs?.length) setSelected(data.jobs[0]);
      toast.success(`Found ${data.jobs.length} matching jobs`);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  }

  if (!resume) {
    return (
      <div className="px-8 py-10 max-w-4xl">
        <SectionHeader title="JOB MATCHES" />
        <EmptyState
          icon={<Briefcase size={40} />}
          message="Upload your resume to see AI-matched job recommendations."
          action={<button className="btn-acid" onClick={() => router.push('/')}>Upload Resume</button>}
        />
      </div>
    );
  }

  return (
    <div className="px-8 py-10 h-screen flex flex-col">
      <div className="flex items-center justify-between mb-7">
        <div>
          <h1 className="display text-4xl md:text-5xl">JOB MATCHES</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            {jobs.length > 0 ? `${jobs.length} positions ranked by your skill fit` : 'AI-ranked job recommendations'}
          </p>
        </div>
        <button className="btn-ghost gap-2" onClick={fetchJobs} disabled={loading}>
          {loading ? <Spinner size={14} /> : <RefreshCw size={14} />}
          {loading ? 'Matching…' : 'Refresh'}
        </button>
      </div>

      {loading && jobs.length === 0 ? (
        <div className="flex-1 flex items-center justify-center flex-col gap-4">
          <Spinner size={32} />
          <p style={{ color: 'var(--text-muted)' }}>Job Matching Agent is scoring positions…</p>
        </div>
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={<Briefcase size={40} />}
          message="No job data yet. Click Refresh to load recommendations."
          action={<button className="btn-acid" onClick={fetchJobs}>Load Jobs</button>}
        />
      ) : (
        <div className="flex gap-6 flex-1 min-h-0">
          {/* Job list */}
          <div className="w-80 shrink-0 overflow-auto space-y-3 pr-1">
            {jobs.map(job => (
              <JobCard
                key={job.id}
                job={job}
                selected={selected?.id === job.id}
                onSelect={() => {
                  setSelected(job);
                  setSelectedJob(job);
                }}
              />
            ))}
          </div>

          {/* Detail panel */}
          <div className="flex-1 min-h-0 overflow-auto">
            {selected
              ? <JobDetail job={selected} />
              : (
                <div className="card h-full flex items-center justify-center">
                  <p style={{ color: 'var(--text-muted)' }}>Select a job to see details</p>
                </div>
              )}
          </div>
        </div>
      )}
    </div>
  );
}
