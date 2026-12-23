# dexter

**A folder that turns [Claude Code](https://claude.com/claude-code) into a personal agent that
remembers your corrections.**

![You ask, it reads the skill and past corrections, it does the work, you correct it, and it writes a line in LEARNED.md that every later run reads first](docs/diagrams/correct-it-once.svg)

Say you run `/role-apply Example Robotics`. Dexter fills in the job application and answers the
start date with "flexible". You tell it that forms want a month and a year. It fixes the box and
writes this line in the skill's `LEARNED.md`:

> "When can you start?" takes a month and a year.

Every later run of `/role-apply` reads that line before it starts.

## Start

You need git, node, python3, and Claude Code.

```
git clone --recurse-submodules https://github.com/jaisharmz/dexter
cd dexter
./setup local
claude
```

Say hello. Dexter picks a name, asks you a few questions, and offers to make the folder your own
private repository. If something looks wrong, `./setup doctor` says what to fix.

`./setup local` adds one hook to `~/.claude/settings.json`. It logs and checks what agents do in
every Claude Code session on your machine, and the log stays there.

## Use

![Skills and lenses are pushed to your own private GitHub repo; memory, the queue and home are never pushed anywhere](docs/diagrams/one-folder.svg)

| You type | What happens |
|---|---|
| `/papers world models` | `/` runs a skill. This one builds a reading list, best first. |
| `+deslop write me a summary` | `+` adds a lens, a short rule for this one message. This one removes the signs of AI writing. |
| `file this for later` | The work goes in the queue. `./todos` shows what is waiting. |
| `??` | Lists every skill and lens. |

Good first skills are `/papers`, `/guided-learning` (teaches you by asking questions), `/slides`,
and `/role-apply`. To make your own, tell Dexter what it should do. A skill is a markdown file in
`skills/`.

## Nothing is sent without your yes

Dexter reads and drafts on its own. Each email, post, or form waits for you.

![It reads, searches, drafts and edits freely; email, posts and forms go out only after your yes, and otherwise stay drafts](docs/diagrams/your-yes.svg)

## More

- [Reference](docs/reference.md): every skill, every lens, and what stays private.
- [Discord](docs/discord.md), if you want to reach the same agent from your phone.
- [What's new](docs/NEWS.md)

Built by Jai Sharma from the private workspace he uses every day. MIT licensed.
