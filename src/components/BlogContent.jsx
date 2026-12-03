// Renders a blog post body written in a small, safe Markdown subset, so posts
// get real headings, lists and links (search engines and AI assistants use them
// to understand and quote a page). Plain-text posts render as before: paragraphs
// split on blank lines, single line breaks kept.
//
// Supported:  ## Heading   ### Subheading   - item / * item   1. item
//             **bold**     [text](https://... or /path)
// No raw HTML is ever rendered: everything goes through React text nodes.

const LINK_RE = /\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)/g;

function inline(text, keyBase) {
  const out = [];
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(LINK_RE)) {
    if (m.index > last) out.push(...bold(text.slice(last, m.index), `${keyBase}-t${i}`));
    const href = m[2];
    const external = href.startsWith("http") && !href.startsWith("https://zyllotech.com");
    out.push(
      <a
        key={`${keyBase}-a${i}`}
        href={href}
        className="font-medium text-[#0b5cad] underline underline-offset-2 hover:text-[#f7931e]"
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {m[1]}
      </a>,
    );
    last = m.index + m[0].length;
    i += 1;
  }
  if (last < text.length) out.push(...bold(text.slice(last), `${keyBase}-end`));
  return out;
}

function bold(text, keyBase) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={`${keyBase}-${i}`} className="font-semibold text-[#0b0e17]">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    ),
  );
}

function parse(content) {
  const blocks = [];
  let para = [];
  let list = null;
  const flushPara = () => {
    if (para.length) blocks.push({ type: "p", text: para.join("\n") });
    para = [];
  };
  const flushList = () => {
    if (list) blocks.push(list);
    list = null;
  };
  for (const raw of content.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trimEnd();
    let m;
    if (!line.trim()) {
      flushPara();
      flushList();
    } else if ((m = line.match(/^(#{2,3})\s+(.*)$/))) {
      flushPara();
      flushList();
      blocks.push({ type: m[1].length === 2 ? "h2" : "h3", text: m[2] });
    } else if ((m = line.match(/^\s*[-*]\s+(.*)$/)) || (m = line.match(/^\s*\d+[.)]\s+(.*)$/))) {
      flushPara();
      const ordered = /^\s*\d/.test(line);
      if (!list || list.ordered !== ordered) {
        flushList();
        list = { type: "list", ordered, items: [] };
      }
      list.items.push(m[1]);
    } else {
      flushList();
      para.push(line);
    }
  }
  flushPara();
  flushList();
  return blocks;
}

export default function BlogContent({ content }) {
  if (!content?.trim()) {
    return <p className="text-base text-[#2b303b]">This post doesn&apos;t have any content yet.</p>;
  }
  return (
    <div className="text-base leading-relaxed text-[#2b303b]">
      {parse(content).map((b, i) => {
        const k = `b${i}`;
        if (b.type === "h2")
          return (
            <h2 key={k} className="mt-10 mb-3 text-2xl font-semibold leading-snug text-[#0b0e17]">
              {inline(b.text, k)}
            </h2>
          );
        if (b.type === "h3")
          return (
            <h3 key={k} className="mt-7 mb-2 text-xl font-semibold leading-snug text-[#0b0e17]">
              {inline(b.text, k)}
            </h3>
          );
        if (b.type === "list") {
          const Tag = b.ordered ? "ol" : "ul";
          return (
            <Tag key={k} className={`my-4 space-y-1.5 pl-6 ${b.ordered ? "list-decimal" : "list-disc"}`}>
              {b.items.map((it, j) => (
                <li key={`${k}-${j}`}>{inline(it, `${k}-${j}`)}</li>
              ))}
            </Tag>
          );
        }
        return (
          <p key={k} className="my-4 whitespace-pre-line">
            {inline(b.text, k)}
          </p>
        );
      })}
    </div>
  );
}
