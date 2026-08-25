import React from "react";

type Node = React.ReactNode;

function renderInline(text: string): Node[] {
  const out: Node[] = [];
  const pattern =
    /(`[^`]+`|\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*|_[^_\n]+_|~~[^~]+~~|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let index = 0;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) out.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith("`") && token.endsWith("`")) {
      out.push(
        <code key={index++} className="rounded bg-[var(--prakruti-grey)] px-1 py-0.5 font-mono text-[0.85em]">
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      out.push(<strong key={index++}>{renderInline(token.slice(2, -2))}</strong>);
    } else if (token.startsWith("__") && token.endsWith("__")) {
      out.push(<strong key={index++}>{renderInline(token.slice(2, -2))}</strong>);
    } else if (token.startsWith("*") && token.endsWith("*")) {
      out.push(<em key={index++}>{renderInline(token.slice(1, -1))}</em>);
    } else if (token.startsWith("_") && token.endsWith("_")) {
      out.push(<em key={index++}>{renderInline(token.slice(1, -1))}</em>);
    } else if (token.startsWith("~~") && token.endsWith("~~")) {
      out.push(<del key={index++}>{renderInline(token.slice(2, -2))}</del>);
    } else if (token.startsWith("[") && token.includes("](")) {
      const close = token.indexOf("](");
      const label = token.slice(1, close);
      const url = token.slice(close + 2, -1);
      out.push(
        <a key={index++} href={url} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
          {renderInline(label)}
        </a>,
      );
    } else {
      out.push(token);
    }
    last = match.index + token.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const BULLET_RE = /^\s*[-*•]\s+/;
const NUMBER_RE = /^\s*\d+[.)]\s+/;
const HEADING_RE = /^(#{1,6})\s+(.*)$/;
const QUOTE_RE = /^\s*>\s?(.*)$/;
const RULE_RE = /^\s*(---+|\*\*\*+|___+)\s*$/;
const TABLE_ROW_RE = /^\s*\|.+\|\s*$/;
const TABLE_SEPARATOR_RE = /^\s*\|[\s:|-]+\|\s*$/;

function splitRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((cell) => cell.trim());
}

function renderTable(lines: string[], start: number, keyBase: number): { node: Node; next: number } {
  const headerCells = splitRow(lines[start]);
  const align: Array<"left" | "center" | "right" | undefined> = [];
  let i = start + 1;
  if (i < lines.length && TABLE_SEPARATOR_RE.test(lines[i])) {
    splitRow(lines[i]).forEach((cell, index) => {
      const left = cell.startsWith(":");
      const right = cell.endsWith(":");
      align[index] = right && left ? "center" : right ? "right" : left ? "left" : undefined;
    });
    i += 1;
  }
  const rows: string[][] = [];
  while (i < lines.length && TABLE_ROW_RE.test(lines[i])) {
    rows.push(splitRow(lines[i]));
    i += 1;
  }
  const alignClass = (a?: "left" | "center" | "right") =>
    a === "center" ? "text-center" : a === "right" ? "text-right" : "text-left";
  const table = (
    <div key={keyBase} className="my-2 overflow-x-auto rounded-xl border border-[var(--prakruti-grey)]">
      <table className="w-full border-collapse text-sm">
        {headerCells.length > 0 ? (
          <thead>
            <tr>
              {headerCells.map((cell, c) => (
                <th
                  key={c}
                  className={`border-b border-[var(--prakruti-grey)] bg-[var(--prakruti-grey)]/40 px-3 py-2 font-semibold ${alignClass(align[c])}`}
                >
                  {renderInline(cell)}
                </th>
              ))}
            </tr>
          </thead>
        ) : null}
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {headerCells.map((_, c) => (
                <td
                  key={c}
                  className={`border-b border-[var(--prakruti-grey)]/50 px-3 py-2 ${alignClass(align[c])}`}
                >
                  {renderInline(row[c] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  return { node: table, next: i };
}

export function Markdown({ text, compact }: { text: string; compact?: boolean }) {
  const lines = text.split("\n");
  const blocks: Node[] = [];
  let index = 0;
  let i = 0;

  function paragraph(linesIn: string[]): Node {
    return (
      <p key={index++} className={compact ? "whitespace-pre-wrap" : "whitespace-pre-wrap leading-relaxed"} style={{ overflowWrap: "break-word", wordBreak: "break-word" }}>
        {renderInline(linesIn.join("\n"))}
      </p>
    );
  }

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i += 1;
      continue;
    }

    if (TABLE_ROW_RE.test(line)) {
      const rendered = renderTable(lines, i, index++);
      blocks.push(rendered.node);
      i = rendered.next;
      continue;
    }

    const rule = RULE_RE.exec(line);
    if (rule) {
      blocks.push(<hr key={index++} className="my-2 border-[var(--prakruti-grey)]" />);
      i += 1;
      continue;
    }

    const heading = HEADING_RE.exec(line);
    if (heading) {
      const level = Math.min(heading[1].length, 4);
      const text = renderInline(heading[2]);
      const classes = [
        "mt-1 font-bold leading-snug",
        level === 1 ? "text-lg" : level === 2 ? "text-base" : level === 3 ? "text-[15px]" : "text-sm",
      ].join(" ");
      blocks.push(
        React.createElement(
          level === 1 ? "h4" : level === 2 ? "h5" : level === 3 ? "h6" : "p",
          { key: index++, className: classes },
          text,
        ),
      );
      i += 1;
      continue;
    }

    if (BULLET_RE.test(line) || NUMBER_RE.test(line)) {
      const items: string[] = [];
      const ordered = NUMBER_RE.test(line);
      while (i < lines.length && (BULLET_RE.test(lines[i]) || (ordered && NUMBER_RE.test(lines[i])))) {
        items.push(lines[i].replace(BULLET_RE, "").replace(NUMBER_RE, ""));
        i += 1;
      }
      const ListTag = ordered ? "ol" : "ul";
      const ItemTag = "li";
      blocks.push(
        React.createElement(
          ListTag,
          {
            key: index++,
            className: `mt-1 space-y-1 ${ordered ? "list-decimal" : "list-disc"} pl-5`,
          },
          items.map((item, itemIndex) =>
            React.createElement(ItemTag, { key: itemIndex }, renderInline(item)),
          ),
        ),
      );
      continue;
    }

    if (QUOTE_RE.test(line)) {
      const quoteLines: string[] = [];
      while (i < lines.length && QUOTE_RE.test(lines[i])) {
        quoteLines.push(lines[i].replace(QUOTE_RE, "$1"));
        i += 1;
      }
      blocks.push(
        <blockquote key={index++} className="border-l-2 border-[var(--prakruti-green)] pl-3 text-[var(--prakruti-grey-dark)]">
          {paragraph(quoteLines)}
        </blockquote>,
      );
      continue;
    }

    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !HEADING_RE.test(lines[i]) &&
      !BULLET_RE.test(lines[i]) &&
      !NUMBER_RE.test(lines[i]) &&
      !QUOTE_RE.test(lines[i]) &&
      !RULE_RE.test(lines[i])
    ) {
      para.push(lines[i]);
      i += 1;
    }
    blocks.push(paragraph(para));
  }

  return <div className={compact ? "space-y-1" : "space-y-1.5"}>{blocks}</div>;
}