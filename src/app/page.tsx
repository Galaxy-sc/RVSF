import Link from "next/link";
import { Logo } from "@/components/layout/Logo";
import { AXES, AXIS } from "@/core/cps";

const PROCESS = [
  ["Describe the cause", "An attack with its exploitability, or a non-malicious failure."],
  ["Rate Physical Impact", "Human, property, environment and operations, without safeguards."],
  ["Add the context", "Evidence, exposure or trigger, and verified barriers give Risk."],
];

export default function Home() {
  return (
    <div className="wrap">
      <section className="grid gap-8 border-b border-line py-12 md:grid-cols-[1fr_auto] md:py-20">
        <div className="max-w-2xl">
          <p className="eyebrow">Cyber-Physical Severity Framework</p>
          <h1 className="h1 mt-3">A root shell is not the same thing as a moving arm.</h1>
          <p className="mt-4 text-lg text-muted">CPSF assesses vulnerabilities and failures in robots, IoT, industrial, medical and other cyber-physical systems, keeping Exploitability, Physical Impact and Risk separate.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/calculator" className="btn btn-primary">Start an assessment →</Link>
            <Link href="/methodology" className="btn">Methodology</Link>
            <Link href="/documentation" className="btn">Documentation</Link>
          </div>
        </div>
        <div className="hidden self-center md:block"><Logo size={180} /></div>
      </section>

      <section className="py-10">
        <h2 className="h2">What CPSF measures</h2>
        <ul className="mt-4 text-sm">{AXES.map((a) => <li key={a} className="border-t border-line py-3"><b>{AXIS[a].name}</b></li>)}</ul>
      </section>

      <section className="border-t border-line py-10">
        <h2 className="h2">How scoring works</h2>
        <ol className="mt-5 grid gap-px bg-line md:grid-cols-3">
          {PROCESS.map(([title, text], i) => (
            <li key={title} className="bg-bg py-4 md:px-4">
              <p className="font-mono text-accent">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-1 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </li>
          ))}
        </ol>
        <p className="hint">Experimental and not validated.</p>
      </section>
    </div>
  );
}
