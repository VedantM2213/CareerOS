import Link from "next/link";

// The mark is a résumé line with a highlighter stroke across it.
export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5" aria-label="CareerOS home">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <rect x="1" y="1" width="26" height="26" rx="7" fill="var(--logo-bg)" />
        <rect x="6" y="11" width="16" height="6" rx="1.5" fill="var(--logo-bar)" />
        <rect x="7" y="7" width="9" height="2" rx="1" fill="var(--logo-line)" opacity=".9" />
        <rect x="7" y="13" width="13" height="2" rx="1" fill="var(--logo-bar-line)" />
        <rect x="7" y="19" width="11" height="2" rx="1" fill="var(--logo-line)" opacity=".9" />
      </svg>
      <span className="font-display text-[1.15rem] font-bold tracking-tight">CareerOS</span>
    </Link>
  );
}
