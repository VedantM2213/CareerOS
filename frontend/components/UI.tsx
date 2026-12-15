import clsx from 'clsx';

// ── Loading Spinner ──────────────────────────────────────────────────────────
export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
         className="animate-spin" style={{ color: 'var(--acid)' }}>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"
              strokeLinecap="round" strokeDasharray="31.4" strokeDashoffset="10" />
    </svg>
  );
}

// ── Skill Tag ────────────────────────────────────────────────────────────────
export function SkillTag({ label, variant = 'muted' }:
  { label: string; variant?: 'acid' | 'electric' | 'ember' | 'muted' }) {
  return <span className={`tag tag-${variant}`}>{label}</span>;
}

// ── Stat Card ────────────────────────────────────────────────────────────────
export function StatCard({ title, value, subtitle, accent = false }:
  { title: string; value: string | number; subtitle?: string; accent?: boolean }) {
  return (
    <div className="card p-5">
      <p className="text-xs font-mono uppercase tracking-widest mb-2"
         style={{ color: 'var(--text-muted)' }}>{title}</p>
      <p className={clsx('text-3xl font-semibold display', accent && 'text-4xl')}
         style={{ color: accent ? 'var(--acid)' : 'var(--text)' }}>
        {value}
      </p>
      {subtitle && (
        <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{subtitle}</p>
      )}
    </div>
  );
}

// ── Progress Bar ─────────────────────────────────────────────────────────────
export function ProgressBar({ value, color = 'var(--acid)', label }:
  { value: number; color?: string; label?: string }) {
  return (
    <div>
      {label && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
          <span className="text-xs font-mono" style={{ color }}>{value}%</span>
        </div>
      )}
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${Math.min(value, 100)}%`, background: color }} />
      </div>
    </div>
  );
}

// ── Section Header ───────────────────────────────────────────────────────────
export function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-7">
      <h1 className="display text-4xl md:text-5xl" style={{ color: 'var(--text)' }}>{title}</h1>
      {subtitle && <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>{subtitle}</p>}
    </div>
  );
}

// ── Empty State ──────────────────────────────────────────────────────────────
export function EmptyState({ icon, message, action }:
  { icon: React.ReactNode; message: string; action?: React.ReactNode }) {
  return (
    <div className="card p-12 text-center flex flex-col items-center gap-4">
      <div style={{ color: 'var(--text-muted)' }}>{icon}</div>
      <p style={{ color: 'var(--text-muted)' }}>{message}</p>
      {action}
    </div>
  );
}

// ── Badge ────────────────────────────────────────────────────────────────────
export function ImportanceBadge({ level }: { level: string }) {
  const map: Record<string, string> = {
    high: 'tag-ember',
    medium: 'tag-electric',
    low: 'tag-muted',
  };
  return <span className={`tag ${map[level] || 'tag-muted'}`}>{level}</span>;
}

// ── Agent Step indicator ──────────────────────────────────────────────────────
export function AgentStep({ name, status }:
  { name: string; status: 'pending' | 'running' | 'done' | 'error' }) {
  const colors = {
    pending: 'var(--text-muted)',
    running: 'var(--acid)',
    done: 'var(--electric)',
    error: 'var(--ember)',
  };
  const icons = { pending: '○', running: '◎', done: '●', error: '✕' };
  return (
    <div className="flex items-center gap-2 text-xs font-mono">
      <span style={{ color: colors[status] }}>{icons[status]}</span>
      <span style={{ color: status === 'running' ? 'var(--text)' : 'var(--text-muted)' }}>{name}</span>
      {status === 'running' && <Spinner size={10} />}
    </div>
  );
}
