// The queue in a terminal, for `list --brief` and ./todos: one line per item, cut to the window's
// width, in the piles the operator reads it by. What waits on them comes first, then what is
// underway, what the AI takes next and what is blocked, and each item shows once. kernel/queue.mjs
// and kernel/pqueue.mjs pass their own rows, so what only pqueue knows (time frames, launches on
// the other machine) comes in through the options.

const TIERS = ["now", "next", "soon", "later"];

// The owner in a title's opening brackets: "[AI, needs the operator's OK to push]" is the AI's.
const owner = (title) => /^\s*\[([^\],]*)/.exec(title)?.[1].trim() ?? "";
// The headline: a title's first line. The bullets under it are for a session that opens the item.
const untagged = (title) => title.replace(/^\s*\[[^\]]*\]\s*/, "").split("\n")[0];
const oneLine = (text) => String(text ?? "").replace(/\s+/g, " ").trim();

// Width and colour from the terminal itself; piped output gets plain text at 100 columns.
export const terminal = () => ({
  width: process.stdout.columns || 100,
  color: Boolean(process.stdout.isTTY) && !("NO_COLOR" in process.env),
});

// The piles in the order the operator reads them. Each item shows once.
export const piles = (rows, {
  working = (row) => Boolean(row.session),
} = {}) => {
  const human = (row) => Boolean(owner(row.title)) && owner(row.title) !== "AI";
  return [
    { name: "Waiting on you", count: "waiting on you", rows: rows.filter((r) => !working(r) && r.ready && human(r)) },
    { name: "Being worked on", count: "being worked on", rows: rows.filter(working) },
    { name: "Up next for the AI", count: "ready for the AI", rows: rows.filter((r) => !working(r) && r.ready && !human(r)) },
    { name: "Blocked", count: "blocked", rows: rows.filter((r) => !working(r) && !r.ready) },
  ];
};

// The number the operator sees: an item's place in the piles above, 1 for what he does next. It moves
// as the queue moves (Jai, 2026-12-03: "the original number means nothing to me. it should really feel
// like a priority queue"). The stored #N stays the agents' handle; `pqueue show @3` reads a position.
export const positions = (rows, options = {}) => {
  const at = new Map();
  for (const pile of piles(rows, options)) for (const row of pile.rows) at.set(row, at.size + 1);
  return at;
};

export const brief = (rows, {
  width = 100,
  color = false,
  tag = (row) => TIERS[row.effective],
  working = (row) => Boolean(row.session),
  where = (row) => row.session?.title ?? row.session?.name ?? row.session?.id ?? "a session",
} = {}) => {
  const paint = (code) => (text) => (color ? `\x1b[${code}m${text}\x1b[0m` : text);
  const [bold, dim] = [paint(1), paint(2)];
  const place = positions(rows, { working });
  const byId = new Map(rows.map((r) => [r.id, r]));
  // A blocker shows by its place in line when it is in the queue, or as stored when it is not.
  const ref = (blocker) => (byId.has(blocker) ? String(place.get(byId.get(blocker))) : typeof blocker === "number" ? `#${blocker}` : String(blocker));
  const text = {
    "Waiting on you": (r) => untagged(r.title),
    "Being worked on": (r) => r.title.split("\n")[0],
    "Up next for the AI": (r) => untagged(r.title),
    "Blocked": (r) => `after ${r.blockers.map(ref).join(", ")}: ${r.title.split("\n")[0]}`,
  };
  const pileTag = { "Being worked on": (r) => oneLine(where(r)).slice(0, 24) };
  const all = piles(rows, { working }).map((p) => ({ ...p, tag: pileTag[p.name] ?? tag, text: text[p.name], faint: p.name === "Blocked" }));
  const numberWidth = String(rows.length).length;
  const cut = (text, room) => (text.length > room ? `${text.slice(0, room - 1).trimEnd()}…` : text);
  const lines = [`${rows.length} open: ${all.map((p) => `${p.rows.length} ${p.count}`).join(", ")}`];
  for (const pile of all.filter((p) => p.rows.length)) {
    const tags = pile.rows.map((r) => oneLine(pile.tag(r)));
    const tagWidth = Math.max(...tags.map((t) => t.length));
    lines.push("", bold(`${pile.name} (${pile.rows.length})`));
    pile.rows.forEach((r, at) => {
      const lead = `  ${String(place.get(r)).padStart(numberWidth)}  ${tags[at].padEnd(tagWidth)}  `;
      const text = cut(oneLine(pile.text(r)), Math.max(width - lead.length, 20));
      lines.push(pile.faint ? dim(lead + text) : dim(lead) + text);
    });
  }
  return lines.join("\n");
};
