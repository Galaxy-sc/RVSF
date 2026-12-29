import type { Metadata, Viewport } from "next";
import { Header } from "@/components/layout/Header";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: { default: "RVSF — Robotic Vulnerability Severity Framework", template: "%s · RVSF" },
  description: "Experimental framework for assessing the severity and consequences of robotic security vulnerabilities.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#101214" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <footer className="no-print mt-16 border-t border-line py-6 text-xs text-muted">
          <div className="wrap">RVSF methodology 0.1.0 is provisional and experimental. It is not a validated or standardized scoring system. Assessment data stays in your browser.</div>
        </footer>
      </body>
    </html>
  );
}
