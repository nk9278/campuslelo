import { Fragment } from "react"

// Tiny, dependency-free markdown renderer for admin-written college content.
// Supports: ### headings, paragraphs, - / 1. lists, | pipe | tables, **bold**, *italic*, [text](url).
// Renders React elements only (no raw HTML), so admin text cannot inject markup.

function safeHref(url: string): string | null {
  const u = url.trim()
  if (/^https?:\/\//i.test(u) || u.startsWith("/") || u.startsWith("#")) return u
  return null
}

function inline(text: string): React.ReactNode[] {
  const out: React.ReactNode[] = []
  const re = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)]+\))/g
  let last = 0
  let m: RegExpExecArray | null
  let k = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const tok = m[0]
    if (tok.startsWith("**")) out.push(<strong key={k++} className="font-semibold text-gray-900">{tok.slice(2, -2)}</strong>)
    else if (tok.startsWith("[")) {
      const mm = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
      const href = mm ? safeHref(mm[2]) : null
      out.push(
        href ? (
          <a key={k++} href={href} className="text-orange-600 hover:underline" {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer nofollow" } : {})}>
            {mm![1]}
          </a>
        ) : (
          tok
        ),
      )
    } else out.push(<em key={k++}>{tok.slice(1, -1)}</em>)
    last = m.index + tok.length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

const isTableRow = (l: string) => l.trim().startsWith("|") && l.trim().endsWith("|") && l.trim().length > 1
const isDivider = (l: string) => /^\|?[\s:|-]+\|?$/.test(l.trim()) && l.includes("-")
const cells = (l: string) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim())

export default function RichContent({ text, className = "" }: { text: string; className?: string }) {
  const lines = text.replace(/\r/g, "").split("\n")
  const blocks: React.ReactNode[] = []
  let i = 0
  let key = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) { i++; continue }

    const h = line.match(/^(#{3,4})\s+(.+)$/)
    if (h) {
      blocks.push(<h3 key={key++} className="text-base font-bold text-gray-900 mt-6 mb-2">{inline(h[2])}</h3>)
      i++
      continue
    }

    if (isTableRow(line)) {
      const rows: string[][] = []
      while (i < lines.length && isTableRow(lines[i])) {
        if (!isDivider(lines[i])) rows.push(cells(lines[i]))
        i++
      }
      const [head, ...body] = rows
      blocks.push(
        <div key={key++} className="overflow-x-auto my-4 rounded-xl border border-gray-100">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                {head.map((c, ci) => (
                  <th key={ci} className="text-left py-2.5 px-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">{inline(c)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {body.map((r, ri) => (
                <tr key={ri} className="border-t border-gray-100 even:bg-gray-50/50">
                  {r.map((c, ci) => (
                    <td key={ci} className={ci === 0 ? "py-2.5 px-3 font-medium text-gray-900 align-top" : "py-2.5 px-3 text-gray-600 align-top"}>{inline(c)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      )
      continue
    }

    if (/^\s*[-*•]\s+/.test(line) || /^\s*\d+[.)]\s+/.test(line)) {
      const ordered = /^\s*\d+[.)]\s+/.test(line)
      const items: string[] = []
      while (i < lines.length && (/^\s*[-*•]\s+/.test(lines[i]) || /^\s*\d+[.)]\s+/.test(lines[i]))) {
        items.push(lines[i].replace(/^\s*(?:[-*•]|\d+[.)])\s+/, ""))
        i++
      }
      const Tag = ordered ? "ol" : "ul"
      blocks.push(
        <Tag key={key++} className={`my-3 space-y-1.5 pl-5 text-sm text-gray-600 leading-relaxed ${ordered ? "list-decimal" : "list-disc"} marker:text-orange-400`}>
          {items.map((it, ii) => <li key={ii}>{inline(it)}</li>)}
        </Tag>,
      )
      continue
    }

    const para: string[] = []
    while (i < lines.length && lines[i].trim() && !/^#{3,4}\s/.test(lines[i]) && !isTableRow(lines[i]) && !/^\s*([-*•]|\d+[.)])\s+/.test(lines[i])) {
      para.push(lines[i].trim())
      i++
    }
    blocks.push(<p key={key++} className="text-sm text-gray-600 leading-[1.75] my-3">{inline(para.join(" "))}</p>)
  }
  return <div className={className}>{blocks.map((b, n) => <Fragment key={n}>{b}</Fragment>)}</div>
}
