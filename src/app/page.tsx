import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/layout/Logo";
import { DIMENSIONS } from "@/core/scoring/scales";
import { DIMENSION_IDS } from "@/core/types/assessment";

const PROCESS = [
  ["Describe the flaw", "Record the vulnerability and the concrete exploitation path."],
  ["Profile the robot", "Physical characteristics, environment, human exposure, safety architecture. Unknown is a valid answer."],
  ["Trace reachability", "Establish whether anything that moves can actually be reached."],
  ["Score five dimensions", "Choose each level yourself and record why."],
  ["Read two results", "An Impact Score out of 100 with a severity band, and Attack Feasibility on its own."],
];

export default function Home() {
  return (
    <div className="wrap">
      <section className="grid gap-8 border-b border-line py-12 md:grid-cols-[1fr_auto] md:py-20">
        <div className="max-w-2xl">
          <p className="eyebrow">Robotic Vulnerability Severity Framework</p>
          <h1 className="h1 mt-3">A root shell is not the same thing as a moving arm.</h1>
          <p className="mt-4 text-lg text-muted">RVSF assesses security vulnerabilities in robotic systems by what an attacker can actually reach: digital compromise, physical consequence, operational disruption and damage to safety protections, each scored on its own.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/calculator" className="btn btn-primary">Start an assessment <ArrowRight size={16} /></Link>
            <Link href="/methodology" className="btn">Methodology</Link>
            <Link href="/documentation" className="btn">Documentation</Link>
          </div>
        </div>
        <div className="hidden self-center md:block"><Logo size={180} /></div>
      </section>

      <section className="py-10">
        <h2 className="h2">What RVSF measures</h2>
        <p className="mt-2 max-w-3xl text-muted">Five dimensions, each from 0 to 4. Four of them form the Impact Score; Attack Feasibility stays separate so that “easy to exploit” is never mistaken for “dangerous”.</p>
        <table className="mt-5 w-full text-sm">
          <tbody>
            {DIMENSION_IDS.map((id) => (
              <tr key={id} className="border-t border-line align-top">
                <th scope="row" className={`w-14 py-3 text-left font-mono ${id === "AF" ? "text-af" : "text-accent"}`}>{id}</th>
                <td className="py-3 pr-4 font-medium sm:w-56">{DIMENSIONS[id].name}</td>
                <td className="py-3 text-muted">{DIMENSIONS[id].question}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="border-t border-line py-10">
        <h2 className="h2">How scoring works</h2>
        <ol className="mt-5 grid gap-px bg-line md:grid-cols-5">
          {PROCESS.map(([title, text], i) => (
            <li key={title} className="bg-bg py-4 md:px-4">
              <p className="font-mono text-accent">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-1 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </li>
          ))}
        </ol>
        <p className="panel mt-6 overflow-x-auto font-mono text-sm">I = 25 × (0.15·CI + 0.35·PI + 0.20·OI + 0.30·SD)</p>
        <p className="hint">The weights and severity boundaries are experimental and have not been validated.</p>
      </section>
    </div>
  );
}
