import type { Metadata, Viewport } from "next";
import { Header } from "@/components/layout/Header";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: { default: "CPSF: Cyber-Physical Severity Framework", template: "%s · CPSF" },
  description: "Experimental framework for assessing the severity and consequences of cyber-physical vulnerabilities and failures.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#101214" };

// GitHub Pages cannot send custom headers, so the policy is a meta tag.
// Inline scripts are needed for Next.js hydration on static pages.
const csp = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      {process.env.NODE_ENV === "production" && (
        <head>
          <meta httpEquiv="Content-Security-Policy" content={csp} />
        </head>
      )}
      <body className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <footer className="no-print mt-16 border-t border-line py-6 text-xs text-muted">
          <div className="wrap">CPSF 0.5 is provisional and experimental. It is not a validated or standardized scoring system. Assessment data stays in your browser.</div>
        </footer>
      </body>
    </html>
  );
}
