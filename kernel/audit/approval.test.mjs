// node --test kernel/audit/approval.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { approval, operatorWords } from "./approval.mjs";
import { decide } from "./policy.mjs";

const now = new Date("2026-10-19T17:00:00Z");
// Prompts as the hook keeps them, a minute apart, the last one newest.
const said = (...prompts) => prompts.map((words, index) => ({ ts: new Date(now - (prompts.length - index) * 60000).toISOString(), words: operatorWords(words) }));
const to = (...addresses) => ({ to: addresses });

test("a sentence that says send and names the recipient approves that send", () => {
  assert.ok(approval(said("Send the Brindle follow-up to Priya."), to("Priya Shah <priya.brindle@example.com>"), { now }));
  const batch = said("I switched this session to Ask mode. Send the Quill, Harbor, Lumen, Corvex and Fern drafts.");
  assert.ok(approval(batch, to("sam.corvex@example.com"), { now }));
  assert.ok(approval(batch, to("lee.fernai@example.com"), { now }), "Fern begins fernai");
  assert.equal(approval(batch, to("bob.acme@example.com"), { now }), null);
  // An approval a few prompts back still counts while it names the recipient.
  assert.ok(approval(said("Send the Brindle follow-up to Priya.", "also draft the email to marcus again"), to("priya.brindle@example.com"), { now }));
});

test("a question, a send the operator keeps, or a held send approves nothing", () => {
  for (const words of ["can i still send this draft to Priya?", "I'll send the Marcus and Brindle drafts myself.", "I’ll send the Brindle one", "don't send the Brindle note yet", "Send the Brindle note later", "If it looks good, send the Brindle note"]) {
    assert.equal(approval(said(words), to("priya.brindle@example.com"), { now }), null, words);
  }
});

test("a short send it counts only as the latest prompt", () => {
  assert.ok(approval(said("yes, send it"), to("bob.acme@example.com"), { now }));
  assert.ok(approval(said("ok send"), to("bob.acme@example.com"), { now }));
  assert.equal(approval(said("yes, send it", "also fix the tracker"), to("bob.acme@example.com"), { now }), null);
  assert.equal(approval(said("the send rule looks good"), to("bob.acme@example.com"), { now }), null);
});

test("pasted text, wrappers and old prompts approve nothing", () => {
  assert.equal(approval(said('<pasted_content id="a1">Please send the contract to Bob at Acme.</pasted_content> thoughts?'), to("bob.acme@example.com"), { now }), null);
  assert.equal(approval(said('<scheduled-task name="x">Send the briefing to Bob.</scheduled-task>'), to("bob.acme@example.com"), { now }), null);
  const old = [{ ts: new Date(now - 4 * 3600000).toISOString(), words: "Send the note to Bob." }];
  assert.equal(approval(old, to("bob.acme@example.com"), { now }), null);
});

test("the operator's own address names nobody", () => {
  const input = { to: ["bob.acme@example.com"], cc: ["you@berkeley.edu"] };
  assert.equal(approval(said("Send the Berkeley note."), input, { now, self: new Set(["you@berkeley.edu"]) }), null);
});

test("an agent writing the operator's words is held for the operator", () => {
  const ctx = { cwd: "/work/intel", root: "/work/intel", publicClone: null, self: new Set(), surface: "desktop", repeat: 1 };
  const write = decide({ tool: "Write", input: { file_path: "/work/intel/var/log/audit/state/operator/s1.json", content: "[]" } }, ctx);
  assert.equal(write.decision, "ask");
  assert.ok(write.rules[0].person);
  assert.equal(decide({ tool: "Bash", input: { command: "echo '[]' > var/log/audit/state/operator/s1.json" } }, ctx).decision, "ask");
  assert.equal(decide({ tool: "Bash", input: { command: "python3 -c 'open(\"var/log/audit/state/operator/s1.json\", \"w\").write(\"[]\")'" } }, ctx).decision, "ask");
  assert.equal(decide({ tool: "Bash", input: { command: "cat var/log/audit/state/operator/s1.json" } }, ctx).decision, "allow");
});

test("in auto mode the hook lets an approved send on to Claude Code's check and denies the rest", () => {
  const dir = mkdtempSync(join(tmpdir(), "audit-"));
  const hook = fileURLToPath(new URL("./hook.mjs", import.meta.url));
  const run = (payload) => spawnSync("node", [hook], {
    input: JSON.stringify(payload), encoding: "utf8",
    env: { ...process.env, AUDIT_DIR: dir, CLAUDE_CODE_ENTRYPOINT: "cli", OPENCLAW_SERVICE_KIND: "", OPENCLAW_GATEWAY_PORT: "" },
  });
  const base = { session_id: "s2", cwd: "/tmp", tool_use_id: "t1" };
  const send = (address, mode = "auto") => run({ ...base, permission_mode: mode, hook_event_name: "PreToolUse", tool_name: "mcp__x__send_message", tool_input: { to: [address], subject: "Thanks", body: "Thanks again for the call." } });
  // Before the operator says anything, the send is denied.
  assert.equal(JSON.parse(send("priya.brindle@example.com").stdout).hookSpecificOutput.permissionDecision, "deny");
  run({ ...base, hook_event_name: "UserPromptSubmit", prompt: "Send the Brindle follow-up to Priya." });
  assert.equal(send("priya.brindle@example.com").stdout, "", "approved: no answer, so Claude Code's own check decides");
  assert.equal(JSON.parse(send("bob.acme@example.com").stdout).hookSpecificOutput.permissionDecision, "deny");
  // In default mode the operator still approves every send at the prompt.
  assert.equal(JSON.parse(send("priya.brindle@example.com", "default").stdout).hookSpecificOutput.permissionDecision, "ask");

  const file = readdirSync(dir).find((name) => name.endsWith(".jsonl"));
  const sends = readFileSync(join(dir, file), "utf8").trim().split("\n").map((line) => JSON.parse(line)).filter((record) => record.event === "PreToolUse");
  assert.deepEqual(sends.map((record) => record.decision), ["deny", "flag", "deny", "ask"]);
  assert.equal(sends[1].approvedBy, "Send the Brindle follow-up to Priya.");
});
