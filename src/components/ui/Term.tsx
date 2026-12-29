"use client";
import { useId, useState } from "react";
import { GLOSSARY, type TermId } from "@/data/glossary";

/** Accessible tooltip: opens on hover, focus or tap; closes with Escape. */
export function Term({ id, children }: { id: TermId; children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const tip = useId();
  return (
    <span className="relative inline-block" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" className="cursor-help border-b border-dotted border-muted" aria-describedby={tip}
        onClick={() => setOpen(true)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
        {children ?? GLOSSARY[id].term}
      </button>
      <span role="tooltip" id={tip} className={`absolute left-0 top-full z-20 mt-1 w-64 border border-line bg-raise p-2.5 text-xs font-normal normal-case leading-5 tracking-normal text-ink shadow-lg ${open ? "block" : "hidden"}`}>
        {GLOSSARY[id].definition}
      </span>
    </span>
  );
}
