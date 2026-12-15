"use client";
// Small building blocks shared by every page.
import { CircleAlert, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from "react";

type Variant = "primary" | "ghost" | "quiet";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-brand text-brand-ink hover:brightness-110 shadow-card",
  ghost: "border border-line bg-surface text-ink hover:bg-surface-2",
  quiet: "text-ink-2 hover:text-ink hover:bg-surface-2",
};

export function Button({
  variant = "primary",
  loading = false,
  className = "",
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  return (
    <button
      {...rest}
      disabled={rest.disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[0.95rem] font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
    >
      {loading && <LoaderCircle size={17} className="animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function LinkButton({ href, variant = "primary", className = "", children }: { href: string; variant?: Variant; className?: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[0.95rem] font-semibold transition ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}

export function Panel({ className = "", children }: { className?: string; children: ReactNode }) {
  return <section className={`rounded-2xl border border-line bg-surface p-6 ${className}`}>{children}</section>;
}

export function Chip({ tone = "plain", children }: { tone?: "plain" | "have" | "gap" | "mark"; children: ReactNode }) {
  const tones = {
    plain: "bg-surface-2 text-ink-2",
    have: "bg-have-soft text-have",
    gap: "bg-gap-soft text-gap",
    mark: "bg-mark text-mark-ink",
  };
  return <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[0.82rem] font-medium ${tones[tone]}`}>{children}</span>;
}

export function ErrorNote({ message }: { message: string }) {
  return (
    <div role="alert" className="flex gap-3 rounded-xl border border-gap/40 bg-gap-soft p-4 text-[0.92rem] text-ink">
      <CircleAlert size={18} className="mt-0.5 shrink-0 text-gap" aria-hidden />
      <p>{message}</p>
    </div>
  );
}

/** Shows a spinner, and after a few seconds explains that the free server may be waking up. */
export function Working({ label }: { label: string }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 7000);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="flex items-start gap-3 text-[0.95rem] text-ink-2" aria-live="polite">
      <LoaderCircle size={18} className="mt-0.5 animate-spin text-brand" aria-hidden />
      <div>
        <p>{label}</p>
        {slow && <p className="text-[0.85rem] text-ink-3">The free server sleeps when idle and can take up to a minute to wake. Hang on.</p>}
      </div>
    </div>
  );
}

export function AiBadge({ ai }: { ai: boolean }) {
  return ai ? null : (
    <p className="text-[0.85rem] text-ink-3">
      Basic mode: the AI service isn't connected, so this uses rule-based analysis. Add a Groq key on the server for full results.
    </p>
  );
}

export function PageHeader({ title, intro, action }: { title: string; intro?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h1 className="text-[2rem] font-bold sm:text-[2.4rem]">{title}</h1>
        {intro && <p className="mt-2 text-ink-2">{intro}</p>}
      </div>
      {action}
    </header>
  );
}

export function NeedResume({ what }: { what: string }) {
  return (
    <Panel className="max-w-xl">
      <h2 className="text-xl font-bold">Upload your resume first</h2>
      <p className="mt-2 text-ink-2">CareerOS needs your resume to {what}. It takes about 20 seconds.</p>
      <LinkButton href="/app" className="mt-5">
        Upload resume
      </LinkButton>
    </Panel>
  );
}
