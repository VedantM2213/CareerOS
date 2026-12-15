import { useState } from 'react';
import { useRouter } from 'next/router';
import { useApp } from '../components/AppContext';
import { analyseSkillGap } from '../components/api';
import {
  Spinner, SectionHeader, EmptyState, ImportanceBadge,
  ProgressBar, AgentStep, SkillTag
} from '../components/UI';
import { Target, ArrowRight, AlertTriangle, TrendingUp, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const POPULAR_ROLES = [
  'Backend Developer', 'Full Stack Engineer', 'Machine Learning Engineer',
  'DevOps Engineer', 'Data Engineer', 'Frontend Developer',
  'Cloud Architect', 'Site Reliability Engineer',
];

type AgentStatus = 'pending' | 'running' | 'done' | 'error';

export default function GapAnalysisPage() {
  const { resume, gapAnalysis, setGapAnalysis } = useApp();
  const router = useRouter();
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [steps, setSteps] = useState<Record<string, AgentStatus>>({
    'Gap Analysis Agent': 'pending',
    'Skill Ranking':      'pending',
    'Report Generation':  'pending',
  });
  const [activeTab, setActiveTab] = useState<'missing' | 'weak' | 'recommended'>('missing');

  if (!resume) {
    return (
      <div className="px-8 py-10 max-w-4xl">
        <SectionHeader title="GAP ANALYSIS" />
        <EmptyState
          icon={<Target size={40} />}
          message="Upload your resume first to run a skill gap analysis."
          action={<button className="btn-acid" onClick={() => router.push('/')}>Upload Resume</button>}
        />
      </div>
    );
  }

  const setStep = (name: string, status: AgentStatus) =>
    setSteps(prev => ({ ...prev, [name]: status }));

  async function runAnalysis() {
    if (!resume) return;
    if (!role.trim()) { toast.error('Enter a target role first'); return; }
    setLoading(true);
    setSteps({ 'Gap Analysis Agent': 'pending', 'Skill Ranking': 'pending', 'Report Generation': 'pending' });

    try {
      setStep('Gap Analysis Agent', 'running');
      const result = await analyseSkillGap(resume.id, role.trim());
      setStep('Gap Analysis Agent', 'done');

      setStep('Skill Ranking', 'running');
      await new Promise(r => setTimeout(r, 400));
      setStep('Skill Ranking', 'done');

      setStep('Report Generation', 'running');
      await new Promise(r => setTimeout(r, 300));
      setStep('Report Generation', 'done');

      setGapAnalysis(result);
      toast.success(`Analysis complete — ${result.match_percentage.toFixed(0)}% match`);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Analysis failed');
      Object.entries(steps).forEach(([k, v]) => { if (v === 'running') setStep(k, 'error'); });
    } finally {
      setLoading(false);
    }
  }

  const tabItems = {
    missing:     { label: 'Missing Skills',     icon: AlertTriangle, color: 'var(--ember)',    data: gapAnalysis?.missing_skills     || [] },
    weak:        { label: 'Weak Skills',         icon: TrendingUp,   color: 'var(--electric)', data: gapAnalysis?.weak_skills        || [] },
    recommended: { label: 'Recommended',         icon: Star,         color: 'var(--acid)',     data: gapAnalysis?.recommended_skills || [] },
  };

  const matchPct = gapAnalysis?.match_percentage ?? 0;
  const matchColor = matchPct >= 70 ? 'var(--electric)' : matchPct >= 45 ? 'var(--acid)' : 'var(--ember)';

  return (
    <div className="px-8 py-10 max-w-5xl">
      <SectionHeader
        title="GAP ANALYSIS"
        subtitle="Compare your skills against any target role and get a prioritised action plan."
      />

      {/* Input card */}
      <div className="card p-6 mb-6">
        <p className="text-xs font-mono uppercase tracking-widest mb-3"
           style={{ color: 'var(--text-muted)' }}>Target Role</p>
        <div className="flex gap-3">
          <input
            className="flex-1 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-1"
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid var(--border)',
              color: 'var(--text)',
            }}
            placeholder="e.g. Backend Developer, ML Engineer…"
            value={role}
            onChange={e => setRole(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && runAnalysis()}
          />
          <button className="btn-acid px-5" onClick={runAnalysis} disabled={loading}>
            {loading ? <Spinner size={16} /> : <><Target size={14} /> Analyse</>}
          </button>
        </div>

        {/* Popular roles */}
        <div className="flex flex-wrap gap-2 mt-3">
          {POPULAR_ROLES.map(r => (
            <button key={r} className="tag tag-muted cursor-pointer hover:tag-acid transition-colors"
                    onClick={() => setRole(r)}
                    style={role === r ? { background: 'rgba(200,241,53,0.12)', color: 'var(--acid)', borderColor: 'rgba(200,241,53,0.3)' } : {}}>
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Agent steps */}
      {(loading || Object.values(steps).some(s => s !== 'pending')) && (
        <div className="card p-5 mb-6">
          <p className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>
            Running Agents
          </p>
          <div className="space-y-2">
            {Object.entries(steps).map(([name, status]) => (
              <AgentStep key={name} name={name} status={status} />
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {gapAnalysis && !loading && (
        <>
          {/* Match score + summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="card p-6 flex flex-col items-center justify-center">
              <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: 'var(--text-muted)' }}>
                Match Score
              </p>
              <p className="display text-6xl" style={{ color: matchColor }}>
                {matchPct.toFixed(0)}%
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                for {gapAnalysis.target_role}
              </p>
              <div className="w-full mt-4">
                <ProgressBar value={matchPct} color={matchColor} />
              </div>
            </div>

            <div className="card p-5 md:col-span-2">
              <p className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>
                AI Assessment
              </p>
              <p className="text-sm leading-relaxed" style={{ color: '#C8C8C8' }}>
                {gapAnalysis.analysis_summary}
              </p>
              <div className="grid grid-cols-3 gap-3 mt-4">
                {[
                  { label: 'Missing', count: gapAnalysis.missing_skills.length, color: 'var(--ember)' },
                  { label: 'Weak',    count: gapAnalysis.weak_skills.length,    color: 'var(--electric)' },
                  { label: 'Suggested', count: gapAnalysis.recommended_skills.length, color: 'var(--acid)' },
                ].map(({ label, count, color }) => (
                  <div key={label} className="text-center p-3 rounded-lg"
                       style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
                    <p className="display text-3xl" style={{ color }}>{count}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="card overflow-hidden mb-8">
            <div className="flex border-b" style={{ borderColor: 'var(--border)' }}>
              {(Object.entries(tabItems) as any[]).map(([key, { label, icon: Icon, color }]) => (
                <button key={key}
                  onClick={() => setActiveTab(key as any)}
                  className={clsx(
                    'flex items-center gap-2 px-5 py-3.5 text-sm font-medium transition-colors flex-1 justify-center',
                    activeTab === key ? 'border-b-2' : 'opacity-50 hover:opacity-75'
                  )}
                  style={activeTab === key
                    ? { borderColor: color, color }
                    : { color: 'var(--text-muted)' }}>
                  <Icon size={13} />
                  {label}
                  <span className="tag tag-muted text-[10px] px-1.5 py-0">{tabItems[key as keyof typeof tabItems].data.length}</span>
                </button>
              ))}
            </div>

            <div className="p-5 space-y-3">
              {tabItems[activeTab].data.length === 0 ? (
                <p className="text-sm text-center py-8" style={{ color: 'var(--text-muted)' }}>
                  No items in this category 🎉
                </p>
              ) : (
                tabItems[activeTab].data.map((item: any, i: number) => (
                  <div key={i} className="flex items-start gap-4 p-4 rounded-xl"
                       style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-sm">{item.skill}</span>
                        <ImportanceBadge level={item.importance} />
                      </div>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                        {item.reason}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <button className="btn-acid" onClick={() => router.push('/jobs')}>
            View Job Matches <ArrowRight size={14} />
          </button>
        </>
      )}
    </div>
  );
}
