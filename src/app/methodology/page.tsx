import { readFileSync } from "node:fs";
import type { Metadata } from "next";
import { Markdown } from "@/lib/markdown";

export const metadata: Metadata = { title: "Methodology" };

export default function Page() {
  return <div className="wrap prose-doc py-10"><Markdown source={readFileSync("docs/01-method.md", "utf8")} /></div>;
}
