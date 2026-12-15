import Link from 'next/link';
import { useRouter } from 'next/router';
import { Upload, BarChart2, Target, Briefcase, FileText, Zap } from 'lucide-react';
import { useApp } from './AppContext';
import clsx from 'clsx';

const NAV = [
  { href: '/',              label: 'Upload Resume',  icon: Upload },
  { href: '/profile',       label: 'Skill Profile',  icon: BarChart2 },
  { href: '/gap-analysis',  label: 'Gap Analysis',   icon: Target },
  { href: '/jobs',          label: 'Job Matches',    icon: Briefcase },
  { href: '/cover-letter',  label: 'Cover Letter',   icon: FileText },
];

export default function Sidebar() {
  const { pathname } = useRouter();
  const { resume } = useApp();

  return (
    <aside className="w-56 shrink-0 h-screen sticky top-0 flex flex-col border-r"
           style={{ borderColor: 'var(--border)', background: '#0a0a0a' }}>

      {/* Logo */}
      <div className="px-5 py-6 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md flex items-center justify-center"
               style={{ background: 'var(--acid)' }}>
            <Zap size={14} color="#0D0D0D" strokeWidth={2.5} />
          </div>
          <span className="display text-lg" style={{ color: 'var(--acid)', letterSpacing: '0.05em' }}>
            CAREEROS
          </span>
        </div>
        <p className="text-xs mt-1" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          AI Career Intelligence
        </p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          const locked = href !== '/' && !resume;
          return (
            <Link key={href} href={locked ? '/' : href}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all',
                active
                  ? 'text-black font-semibold'
                  : locked
                  ? 'opacity-30 cursor-not-allowed'
                  : 'hover:bg-white/5',
              )}
              style={active ? { background: 'var(--acid)', color: '#0D0D0D' } : { color: 'var(--text-muted)' }}
            >
              <Icon size={15} strokeWidth={active ? 2.5 : 1.8} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Resume status pill */}
      <div className="px-4 pb-5">
        {resume ? (
          <div className="card p-3">
            <p className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>Active resume</p>
            <p className="text-xs mt-0.5 truncate font-medium" style={{ color: 'var(--acid)' }}>
              {resume.filename}
            </p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {resume.skills.length} skills extracted
            </p>
          </div>
        ) : (
          <div className="card p-3 text-center">
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>No resume uploaded yet</p>
          </div>
        )}
      </div>
    </aside>
  );
}
