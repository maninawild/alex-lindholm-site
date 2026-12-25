import { linkBrandMentions } from "@/lib/brand-links";
import React from "react";

type MarkdownContentProps = {
  content: string;
  actionHref?: string;
};

export function MarkdownContent({ content, actionHref }: MarkdownContentProps) {
  const blocks: string[] = [];
  for (const paragraph of content.split(/\n{2,}/)) {
    const block = paragraph.trim();
    if (!block) continue;
    const previous = blocks.at(-1);
    const previousNumber = previous?.split("\n").at(-1)?.match(/^(\d+)\.\s+/)?.[1];
    const nextNumber = block.match(/^(\d+)\.\s+/)?.[1];
    if (previous && isOrderedList(previous) && isOrderedList(block) &&
        Number(nextNumber) === Number(previousNumber) + 1) {
      blocks[blocks.length - 1] = previous + "\n" + block;
    } else {
      blocks.push(block);
    }
  }
  return linkBrandMentions((
    <div className="article-prose">
      {blocks.map((block, index) => renderBlock(block.trim(), index, actionHref))}
    </div>
  ));
}

function renderBlock(block: string, key: number, actionHref?: string) {
  const action = actionHref ? block.match(/^\[([^\]]+)\]\(([^)]+)\)$/) : null;
  if (action && action[2] === actionHref) {
    return (
      <p key={key}>
        <a
          className="inline-flex min-h-11 items-center rounded-md border border-electric/25 px-4 py-2 text-sm font-medium transition hover:border-electric"
          href={actionHref}
        >
          {action[1]}
        </a>
      </p>
    );
  }

  const image = block.match(/^!\[([^\]\n]*)]\(([^)\n]+)\)(?:\n: ([^\n]+))?$/);
  if (image) {
    const [, alt, src, caption] = image;
    return linkBrandMentions((
      <figure key={key}>
        <img src={src} alt={alt} loading="lazy" />
        {caption ? (
          <figcaption className="mt-2 text-sm leading-6 text-graphite/75">{renderInline(caption)}</figcaption>
        ) : null}
      </figure>
    ));
  }

  const heading = block.match(/^(#{1,3}) +([\s\S]+?)(?: \{#([a-z][a-z0-9_-]*)\})?$/);
  if (heading) {
    const [, markers, label, id] = heading;
    const Heading = markers.length === 3 ? "h3" : "h2";
    return <Heading key={key} id={id} className={id ? "scroll-mt-24" : undefined}>{renderInline(label)}</Heading>;
  }

  if (/^(-{3,}|\*{3,}|_{3,})$/.test(block)) {
    return <hr key={key} />;
  }

  if (block.startsWith("> ")) {
    return <blockquote key={key}>{renderInlineWithBreaks(block.replace(/^>\s?/gm, ""))}</blockquote>;
  }

  if (isMarkdownTable(block)) {
    const [header, , ...rows] = block.split(/\n/).map(parseTableRow);
    return linkBrandMentions((
      <div className="overflow-x-auto" key={key}>
        <table className="w-full min-w-[560px] border-collapse text-left text-sm">
          <thead>
            <tr>
              {header.map((cell, index) => (
                <th className="border border-ink/10 bg-blue-50 px-4 py-3 font-medium text-ink" key={`${cell}-${index}`}>
                  {renderInline(cell)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr className="even:bg-white" key={`${row.join("-")}-${rowIndex}`}>
                {row.map((cell, cellIndex) => (
                  <td className="border border-ink/10 px-4 py-3 align-top" key={`${cell}-${cellIndex}`}>
                    {renderInline(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ));
  }

  if (/^[-*]\s+/m.test(block)) {
    return linkBrandMentions((
      <ul key={key}>
        {block.split(/\n/).map((line) => (
          <li key={line}>{renderInline(line.replace(/^[-*]\s+/, ""))}</li>
        ))}
      </ul>
    ));
  }

  if (isOrderedList(block)) {
    const items = block.split("\n").map((line) => {
      const match = line.match(/^(\d+)\.\s+(.*)$/)!;
      return { number: Number(match[1]), text: match[2] };
    });
    return linkBrandMentions((
      <ol key={key} start={items[0].number}>
        {items.map(({ number, text }, index) => (
          <li key={index} value={index > 0 && number !== items[index - 1].number + 1 ? number : undefined}>
            {renderInline(text)}
          </li>
        ))}
      </ol>
    ));
  }

  return <p key={key}>{renderInlineWithBreaks(block)}</p>;
}

function isOrderedList(block: string) {
  return block.split("\n").every((line) => /^\d+\.\s+/.test(line));
}

function isMarkdownTable(block: string) {
  const lines = block.split(/\n/);
  return (
    lines.length >= 2 &&
    lines[0].trim().startsWith("|") &&
    /^\|?[\s:|-]+\|?$/.test(lines[1].trim())
  );
}

function parseTableRow(row: string) {
  return row
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((cell) => cell.trim());
}

function renderInline(text: string) {
  const parts: React.ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|~~[^~]+~~|`[^`]+`|\[[^\]]+]\([^)]+\)|https?:\/\/[^\s)]+)/g;
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > cursor) parts.push(text.slice(cursor, match.index));
    const token = match[0];

    if (token.startsWith("**")) {
      parts.push(<strong key={`${token}-${match.index}`}>{renderInline(token.slice(2, -2))}</strong>);
    } else if (token.startsWith("*")) {
      parts.push(<em key={`${token}-${match.index}`}>{renderInline(token.slice(1, -1))}</em>);
    } else if (token.startsWith("~~")) {
      parts.push(<del key={`${token}-${match.index}`}>{renderInline(token.slice(2, -2))}</del>);
    } else if (token.startsWith("`")) {
      parts.push(<code key={`${token}-${match.index}`}>{token.slice(1, -1)}</code>);
    } else if (token.startsWith("http")) {
      parts.push(
        <a key={`${token}-${match.index}`} href={token} target="_blank" rel="noopener noreferrer">
          {token}
        </a>,
      );
    } else {
      const link = token.match(/^\[([^\]]+)]\(([^)]+)\)$/);
      if (link) {
        const [, label, href] = link;
        const isExternal = href.startsWith("http");
        parts.push(
          <a key={`${href}-${match.index}`} href={href} target={isExternal ? "_blank" : undefined} rel={isExternal ? "noopener noreferrer" : undefined}>
            {label}
          </a>,
        );
      }
    }

    cursor = match.index + token.length;
  }

  if (cursor < text.length) parts.push(text.slice(cursor));

  return parts;
}

function renderInlineWithBreaks(text: string) {
  return text.split(/\n/).flatMap((line, index, lines) => {
    const rendered = renderInline(line);
    return index < lines.length - 1 ? [...rendered, <br key={`br-${index}`} />] : rendered;
  });
}
