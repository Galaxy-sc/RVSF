/** Minimal renderer for the repository's own docs. Produces React elements only, never raw HTML. */
import { Fragment } from "react";

function inline(text: string): React.ReactNode[] {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g).map((part, i) => {
    if (part.startsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
    if (link) return <a key={i} className="link" href={link[2]} rel="noopener noreferrer">{link[1]}</a>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export function Markdown({ source }: { source: string }) {
  const lines = source.replace(/\r/g, "").split("\n");
  const out: React.ReactNode[] = [];
  let i = 0;
  const take = (test: (l: string) => boolean) => {
    const got: string[] = [];
    while (i < lines.length && test(lines[i])) got.push(lines[i++]);
    return got;
  };
  while (i < lines.length) {
    const line = lines[i];
    const k = out.length;
    const heading = line.match(/^(#{1,3}) (.*)/);
    if (!line.trim()) i++;
    else if (heading) {
      const Tag = `h${heading[1].length}` as "h1" | "h2" | "h3";
      out.push(<Tag key={k}>{inline(heading[2])}</Tag>);
      i++;
    } else if (line.startsWith("```")) {
      i++;
      const code = take((l) => !l.startsWith("```"));
      i++;
      out.push(<pre key={k}><code>{code.join("\n")}</code></pre>);
    } else if (line.startsWith("|")) {
      const [head, , ...body] = take((l) => l.startsWith("|")).map((l) => l.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
      out.push(
        <div className="table-scroll" key={k}><table>
          <thead><tr>{head.map((c, n) => <th key={n}>{inline(c)}</th>)}</tr></thead>
          <tbody>{body.map((r, m) => <tr key={m}>{r.map((c, n) => <td key={n}>{inline(c)}</td>)}</tr>)}</tbody>
        </table></div>,
      );
    } else if (/^(- |\d+\. )/.test(line)) {
      const ordered = /^\d/.test(line);
      const items: string[] = [];
      while (i < lines.length && /^(- |\d+\. |  )/.test(lines[i])) {
        if (lines[i].startsWith("  ")) items[items.length - 1] += ` ${lines[i].trim()}`;
        else items.push(lines[i].replace(/^(- |\d+\. )/, ""));
        i++;
      }
      const List = ordered ? "ol" : "ul";
      out.push(<List key={k}>{items.map((t, n) => <li key={n}>{inline(t)}</li>)}</List>);
    } else {
      const text = [lines[i++], ...take((l) => l.trim() !== "" && !/^(#|\||```|- |\d+\. )/.test(l))];
      out.push(<p key={k}>{inline(text.join(" "))}</p>);
    }
  }
  return <>{out}</>;
}
