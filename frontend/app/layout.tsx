import type { Metadata } from "next";
import "./globals.css";
import { themeScript } from "@/components/ThemeToggle";
import { StoreProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: "CareerOS: see what your resume is ready for",
  description:
    "Upload your resume to map your skills, find the gaps for the role you want, rank matching jobs and draft cover letters.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the theme script may add class="dark" before React loads
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh bg-paper text-ink">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
