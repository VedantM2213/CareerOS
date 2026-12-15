import { useRouter } from 'next/router';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';
import { useApp } from '../components/AppContext';
import { SkillTag, SectionHeader, StatCard, EmptyState } from '../components/UI';
import { User, Briefcase, GraduationCap, Wrench, ArrowRight } from 'lucide-react';

export default function ProfilePage() {
  const { resume } = useApp();
  const router = useRouter();

  if (!resume) {
    return (
      <div className="px-8 py-10 max-w-4xl">
        <SectionHeader title="SKILL PROFILE" />
        <EmptyState
          icon={<User size={40} />}
          message="No resume uploaded yet. Upload your PDF to see your skill profile."
          action={<button className="btn-acid" onClick={() => router.push('/')}>Upload Resume</button>}
        />
      </div>
    );
  }

  // Radar chart data – map skill count to category scores (demo-friendly)
  const categories = ['Backend', 'Frontend', 'DevOps', 'Data', 'Soft Skills', 'Tools'];
  const radarData = categories.map(cat => {
    const keywords: Record<string, string[]> = {
      Backend: ['python', 'fastapi', 'node', 'java', 'go', 'sql', 'api', 'rest', 'django'],
      Frontend: ['react', 'typescript', 'next', 'vue', 'css', 'html', 'tailwind'],
      DevOps: ['docker', 'kubernetes', 'aws', 'ci/cd', 'terraform', 'github actions'],
      Data: ['sql', 'postgresql', 'mongodb', 'redis', 'spark', 'pandas', 'numpy'],
      'Soft Skills': ['leadership', 'communication', 'teamwork', 'agile', 'scrum'],
      Tools: ['git', 'vs code', 'postman', 'jira', 'figma', 'slack'],
    };
    const kws = keywords[cat] || [];
    const all = [...resume.skills, ...resume.tools].map(s => s.toLowerCase());
    const matches = all.filter(s => kws.some(k => s.includes(k)));
    return { category: cat, score: Math.min(100, matches.length * 22 + 10) };
  });

  return (
    <div className="px-8 py-10 max-w-5xl">
      <SectionHeader
        title="SKILL PROFILE"
        subtitle={`Extracted from ${resume.filename}`}
      />

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard title="Skills" value={resume.skills.length} accent />
        <StatCard title="Tools" value={resume.tools.length} />
        <StatCard title="Experience" value={resume.experience.length} subtitle="positions" />
        <StatCard title="Education" value={resume.education.length} subtitle="degrees" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Radar chart */}
        <div className="card p-5">
          <p className="text-xs font-mono uppercase tracking-widest mb-4"
             style={{ color: 'var(--text-muted)' }}>Skill Radar</p>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.06)" />
              <PolarAngleAxis dataKey="category" tick={{ fill: '#707070', fontSize: 11 }} />
              <Radar dataKey="score" stroke="#C8F135" fill="#C8F135" fillOpacity={0.15} strokeWidth={2} />
              <Tooltip
                contentStyle={{ background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
                itemStyle={{ color: '#C8F135' }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Summary */}
        <div className="card p-5">
          <p className="text-xs font-mono uppercase tracking-widest mb-3"
             style={{ color: 'var(--text-muted)' }}>AI Summary</p>
          <p className="text-sm leading-relaxed" style={{ color: '#C8C8C8' }}>
            {resume.summary || 'No summary extracted.'}
          </p>

          <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--border)' }}>
            <p className="text-xs font-mono uppercase tracking-widest mb-3"
               style={{ color: 'var(--text-muted)' }}>Tools & Platforms</p>
            <div className="flex flex-wrap gap-1.5">
              {resume.tools.map(t => <SkillTag key={t} label={t} variant="electric" />)}
              {!resume.tools.length && <span className="text-xs" style={{ color: 'var(--text-muted)' }}>None detected</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Skills */}
      <div className="card p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs font-mono uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
            Technical Skills ({resume.skills.length})
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {resume.skills.map(s => <SkillTag key={s} label={s} variant="acid" />)}
        </div>
      </div>

      {/* Experience */}
      <div className="card p-5 mb-6">
        <p className="text-xs font-mono uppercase tracking-widest mb-4"
           style={{ color: 'var(--text-muted)' }}>
          <Briefcase size={12} className="inline mr-1" /> Experience
        </p>
        <div className="space-y-4">
          {resume.experience.map((e, i) => (
            <div key={i} className="pl-4" style={{ borderLeft: '2px solid rgba(200,241,53,0.3)' }}>
              <p className="font-semibold text-sm">{e.title}</p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--acid)' }}>{e.company} · {e.duration}</p>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-muted)' }}>{e.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Education */}
      <div className="card p-5 mb-8">
        <p className="text-xs font-mono uppercase tracking-widest mb-4"
           style={{ color: 'var(--text-muted)' }}>
          <GraduationCap size={12} className="inline mr-1" /> Education
        </p>
        <div className="space-y-3">
          {resume.education.map((e, i) => (
            <div key={i} className="flex items-start justify-between">
              <div>
                <p className="font-semibold text-sm">{e.degree}</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{e.institution}</p>
              </div>
              <span className="tag tag-muted">{e.year}</span>
            </div>
          ))}
        </div>
      </div>

      <button className="btn-acid" onClick={() => router.push('/gap-analysis')}>
        Analyse Skill Gaps <ArrowRight size={14} />
      </button>
    </div>
  );
}
