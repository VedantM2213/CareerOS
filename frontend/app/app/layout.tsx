"use client";
// The app area: a sidebar on desktop, a scrolling tab bar on phones.
import { BriefcaseBusiness, ChartNoAxesColumn, FileUp, PenLine, Route } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useStore } from "@/lib/store";

const NAV = [
  { href: "/app", label: "Resume", icon: FileUp },
  { href: "/app/profile", label: "Skill profile", icon: ChartNoAxesColumn },
  { href: "/app/gaps", label: "Skill gaps", icon: Route },
  { href: "/app/jobs", label: "Job matches", icon: BriefcaseBusiness },
  { href: "/app/letter", label: "Cover letter", icon: PenLine },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { resume } = useStore();

  const links = NAV.map(({ href, label, icon: Icon }) => {
    const active = path === href;
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-[0.93rem] transition-colors ${
          active ? "bg-brand-soft font-semibold text-brand" : "text-ink-2 hover:bg-surface-2 hover:text-ink"
        }`}
      >
        <Icon size={18} aria-hidden />
        {label}
      </Link>
    );
  });

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur lg:h-dvh lg:border-b-0 lg:border-r lg:bg-surface">
        <div className="flex items-center justify-between px-5 py-4 lg:py-6">
          <Logo href="/" />
          <ThemeToggle className="lg:hidden" />
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3" aria-label="App sections">
          {links}
        </nav>
        <div className="absolute inset-x-0 bottom-0 hidden items-center justify-between border-t border-line px-5 py-4 lg:flex">
          <p className="truncate pr-3 text-[0.82rem] text-ink-3" title={resume?.filename}>
            {resume ? resume.filename : "No resume yet"}
          </p>
          <ThemeToggle />
        </div>
      </aside>
      <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 lg:py-12">{children}</main>
    </div>
  );
}
