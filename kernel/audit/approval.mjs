// Which sends the operator approved in their own words.
//
// A send to anyone but the operator waits for the operator (policy.mjs, send-message). In the
// default mode Claude Code shows them the call, and they approve it there. In auto mode a model
// would answer that prompt, so from Oct 3 every such send was denied there, and the operator
// switched the session to Ask mode to send anything. On Oct 19 they asked for sends to work in
// auto mode again.
//
// The operator already approves sends in words ("Send the Brindle follow-up to Priya."), and those
// words reach the hook as UserPromptSubmit events, which no agent can write. So the hook keeps
// each session's last few prompts here, and in auto mode a send goes on to Claude Code's own
// check instead of being denied when one of them says to send it: a sentence with "send" that
// names someone the message goes to, or a latest prompt as short as "yes, send it". A question
// ("can i still send this draft?") or a send the operator keeps ("I'll send the Marcus and Brindle
// drafts myself.") approves nothing. Pasted text and wrappers such as a scheduled task's are
// someone else's words, so they are dropped before anything is kept.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const KEEP = 8;
export const WINDOW_MS = 3 * 60 * 60 * 1000;

// The operator's own words in a prompt: what is left outside <tag>...</tag> blocks, which carry
// pasted text, scheduled-task wrappers and messages from other sessions.
export const operatorWords = (prompt) => {
  let text = String(prompt || "");
  for (let before = null; before !== text;) {
    before = text;
    text = text.replace(/<([A-Za-z][\w-]*)\b[^>]*>[\s\S]*?<\/\1>/g, " ");
  }
  return text.replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
};

export const recall = (file) => {
  try {
    const kept = JSON.parse(readFileSync(file, "utf8"));
    return Array.isArray(kept) ? kept : [];
  } catch {
    return [];
  }
};

export const remember = (file, prompt, now = new Date()) => {
  const words = operatorWords(prompt).slice(0, 2000);
  if (!words) return;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify([...recall(file), { ts: now.toISOString(), words }].slice(-KEEP)));
};

// Words too common in addresses, or in the instruction itself, to name anyone.
const COMMON = new Set(["com", "org", "net", "edu", "gov", "mail", "email", "gmail", "googlemail", "outlook", "hotmail", "yahoo", "icloud", "live", "proton", "protonmail", "info", "hello", "team", "contact", "careers", "jobs", "recruiting", "talent", "hiring", "people", "noreply", "reply", "support", "admin", "office", "www", "the", "and", "send"]);
const nameWords = (text) => String(text).toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length >= 3 && !COMMON.has(word));

// Everyone a send goes to, as written with display names, leaving out the operator's own addresses.
const addressees = (input, self) => ["to", "cc", "bcc"].flatMap((field) => [].concat(input?.[field] || []))
  .flatMap((value) => String(value).split(/[,;]/))
  .filter((entry) => !self.has((/<([^>]+)>/.exec(entry)?.[1] || entry).trim().toLowerCase()));

// A sentence names someone when one of its words is a word of their name or address, or begins
// one ("Fern" for fernai.com).
const names = (sentence, people) => nameWords(sentence).some((said) => people.some((word) => word === said || (said.length >= 4 && word.startsWith(said))));

const sentences = (text) => text.split(/(?<=[.!?])\s+|\n+/).map((sentence) => sentence.trim()).filter(Boolean);

// "send" as an instruction: not in a question, not after words that hold it back ("don't",
// "can i", "I'll"), and not followed by "myself", "later" or "yet".
const HELD = /\b(don['’]?t|do not|not|never|won['’]?t|wouldn['’]?t|shouldn['’]?t|can['’]?t|cannot|can i|could i|should i|do i|will i|i['’]ll|i will|i['’]m going to|i am going to|i['’]d|let me|unless|if|whether|wait|hold off)\b/i;
const tells = (sentence) => {
  const at = sentence.search(/\bsend\b/i);
  return at >= 0 && !/\?\s*$/.test(sentence) && !HELD.test(sentence.slice(0, at)) && !/\b(myself|later|yet)\b/i.test(sentence.slice(at));
};

// "yes, send it", "send them", "ok send": enough when it is the last thing the operator said.
const SHORT = /\bsend\s+(it|them|these|those|both|this|that|all|now)\b|\bsend[.!]*$/i;

// The sentence that approves this send, with when it was said, or null.
export const approval = (said, input, { self = new Set(), now = new Date() } = {}) => {
  const people = nameWords(addressees(input, self).join(" "));
  const latest = said.at(-1);
  for (const entry of [...said].reverse()) {
    if (now - new Date(entry.ts) > WINDOW_MS) continue;
    for (const sentence of sentences(entry.words || "")) {
      if (!tells(sentence)) continue;
      if (names(sentence, people)) return { sentence, ts: entry.ts };
      if (entry === latest && entry.words.split(/\s+/).length <= 8 && SHORT.test(sentence)) return { sentence, ts: entry.ts };
    }
  }
  return null;
};
