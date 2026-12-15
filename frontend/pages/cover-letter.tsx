import { useState } from 'react';
import { useRouter } from 'next/router';
import { useApp } from '../components/AppContext';
import { generateCoverLetter } from '../components/api';
import { Spinner, SectionHeader, EmptyState, AgentStep } from '../components/UI';
import { FileText, Copy, CheckCheck, Zap, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const TONES = [
  { value: 'professional', label: 'Professional', desc: 'Formal & polished' },
  { value: 'enthusiastic', label: 'Enthusiastic', desc: 'Energetic & passionate' },
  { value: 'concise',      label: 'Concise',      desc: 'Short & direct' },
  { value: 'creative',     label: 'Creative',     desc: 'Distinctive voice' },
];

type AgentStatus = 'pending' | 'running' | 'done' | 'error';

export default function CoverLetterPage() {
  const { resume, selectedJob, jobs } = useApp();
  const router = useRouter();
  const [tone, setTone] = useState('professional');
  const [extraNotes, setExtraNotes] = useState('');
  const [letter, setLetter] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeJobId, setActiveJobId] = useState(selectedJob?.id || jobs[0]?.id || '');
  const [steps, setSteps] = useState<Record<string, AgentStatus>>({
    'Application Agent': 'pending',
    'Tone Calibration':  'pending',
    'Letter Drafting':   'pending',
  });

  const allJobs = jobs;
  const currentJob = allJobs.find(j => j.id === activeJobId) || selectedJob || allJobs[0];

  if (!resume) {
    return (
      <div className="px-8 py-10 max-w-4xl">
        <SectionHeader title="COVER LETTER" />
        <EmptyState
          icon={<FileText size={40} />}
          message="Upload your resume first, then select a job to generate a cover letter."
          action={<button className="btn-acid" onClick={() => router.push('/')}>Upload Resume</button>}
        />
      </div>
    );
  }

  const setStep = (name: string, status: AgentStatus) =>
    setSteps(prev => ({ ...prev, [name]: status }));

  async function handleGenerate() {
    if (!currentJob) { toast.error('Select a job first'); return; }
    setLoading(true);
    setLetter('');
    setSteps({ 'Application Agent': 'pending', 'Tone Calibration': 'pending', 'Letter Drafting': 'pending' });

    try {
      setStep('Application Agent', 'running');
      await new Promise(r => setTimeout(r, 500));
      setStep('Application Agent', 'done');

      setStep('Tone Calibration', 'running');
      await new Promise(r => setTimeout(r, 400));
      setStep('Tone Calibration', 'done');

      setStep('Letter Drafting', 'running');
      const result = await generateCoverLetter(resume.id, currentJob.id, tone, extraNotes);
      setStep('Letter Drafting', 'done');

      setLetter(result.content);
      toast.success('Cover letter generated!');
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Generation failed');
      Object.entries(steps).forEach(([k, v]) => {
        if ((v as string) === 'running') setStep(k, 'error');
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(letter);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="px-8 py-10 max-w-6xl">
      <SectionHeader
        title="COVER LETTER"
        subtitle="AI generates a tailored cover letter matching the job and your profile."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Left panel: controls ── */}
        <div className="space-y-5">
          {/* Job selector */}
          <div className="card p-5">
            <p className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>
              Target Job
            </p>
            {allJobs.length > 0 ? (
              <div className="relative">
                <select
                  className="w-full rounded-lg px-4 py-2.5 text-sm appearance-none outline-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'var(--text)' }}
                  value={activeJobId}
                  onChange={e => setActiveJobId(e.target.value)}
                >
                  {allJobs.map(j => (
                    <option key={j.id} value={j.id} style={{ background: '#1a1a1a' }}>
                      {j.title} — {j.company} ({j.match_score}% match)
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-3 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
              </div>
            ) : currentJob ? (
              <div className="rounded-lg px-4 py-3" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)' }}>
                <p className="font-semibold text-sm">{currentJob.title}</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--acid)' }}>{currentJob.company}</p>
              </div>
            ) : (
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                No job selected.{' '}
                <button className="underline" style={{ color: 'var(--acid)' }} onClick={() => router.push('/jobs')}>
                  Browse jobs →
                </button>
              </p>
            )}
          </div>

          {/* Tone selector */}
          <div className="card p-5">
            <p className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>
              Tone
            </p>
            <div className="grid grid-cols-2 gap-2">
              {TONES.map(({ value, label, desc }) => (
                <button
                  key={value}
                  onClick={() => setTone(value)}
                  className={clsx('p-3 rounded-xl text-left transition-all', tone === value ? 'ring-1' : '')}
                  style={tone === value
                    ? { background: 'rgba(200,241,53,0.08)', border: '1px solid rgba(200,241,53,0.3)', ringColor: 'var(--acid)' }
                    : { background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}
                >
                  <p className="text-sm font-semibold" style={tone === value ? { color: 'var(--acid)' } : {}}>{label}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Extra notes */}
          <div className="card p-5">
            <p className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>
              Additional Notes <span style={{ color: 'var(--text-muted)', opacity: 0.5 }}>(optional)</span>
            </p>
            <textarea
              className="w-full rounded-lg px-4 py-2.5 text-sm outline-none resize-none"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'var(--text)', minHeight: 80 }}
              placeholder="e.g. Mention my open-source project, emphasise remote work experience…"
              value={extraNotes}
              onChange={e => setExtraNotes(e.target.value)}
            />
          </div>

          {/* Agent pipeline */}
          {(loading || Object.values(steps).some(s => s !== 'pending')) && (
            <div className="card p-5">
              <p className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>
                Agent Pipeline
              </p>
              <div className="space-y-2">
                {Object.entries(steps).map(([name, status]) => (
                  <AgentStep key={name} name={name} status={status} />
                ))}
              </div>
            </div>
          )}

          <button
            className="btn-acid w-full justify-center py-3 text-base"
            onClick={handleGenerate}
            disabled={loading || !currentJob}
          >
            {loading ? <><Spinner size={16} /> Generating…</> : <><Zap size={16} /> Generate Cover Letter</>}
          </button>
        </div>

        {/* ── Right panel: letter output ── */}
        <div className="card flex flex-col" style={{ minHeight: 520 }}>
          <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
            <p className="text-xs font-mono uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
              Generated Letter
            </p>
            {letter && (
              <button className="btn-ghost py-1.5 px-3 text-xs gap-1.5" onClick={handleCopy}>
                {copied ? <CheckCheck size={12} style={{ color: 'var(--electric)' }} /> : <Copy size={12} />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            )}
          </div>

          <div className="flex-1 p-6 overflow-auto">
            {loading ? (
              <div className="h-full flex flex-col items-center justify-center gap-4">
                <Spinner size={28} />
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Application Agent is writing…</p>
              </div>
            ) : letter ? (
              <pre className="text-sm leading-relaxed whitespace-pre-wrap"
                   style={{ color: '#D8D8D8', fontFamily: 'var(--font-body)' }}>
                {letter}
              </pre>
            ) : (
              <div className="h-full flex flex-col items-center justify-center gap-3 opacity-30">
                <FileText size={40} />
                <p className="text-sm">Your letter will appear here</p>
              </div>
            )}
          </div>

          {letter && (
            <div className="px-5 py-4 flex gap-3" style={{ borderTop: '1px solid var(--border)' }}>
              <button className="btn-ghost text-xs py-2 flex-1 justify-center" onClick={handleGenerate}>
                Regenerate
              </button>
              <button className="btn-acid text-xs py-2 flex-1 justify-center" onClick={handleCopy}>
                <Copy size={12} /> Copy Letter
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
