---
name: simplified
summary: When one explanation is simpler and more intuitive but leaves something out, and another is complete but harder to follow, choose the simple one. Completeness belongs in the source, the code or the report; the explanation's job is to be understood.
triggers: [explaining, teaching, summaries, diagrams, explainers, figures]
---

The operator, 2026-12-05, asking for an Excalidraw explainer of a course project checkpoint:

> if there is one way to explain something that leaves some information out potentially, but is
> more simple and intuitive to follow, and there is another way to explain it that includes all of
> the information, but is slightly harder to follow, you should choose the first one.

And two days earlier, on a robotics project's diagrams: "i prefer simple, more simple explanations
that might leave something out over something that is overly complicated and explains everything."

## The rule

Given two explanations of the same thing, pick the one a reader follows on the first pass, even if
it drops details. An explanation that is complete but has to be read twice has failed at the one
thing it is for.

1. **Find the one idea** ([[core-idea]]) and build the explanation around it. Everything that does
   not serve that idea is a candidate to cut.
2. **Cut details that do not change the picture.** An edge case, a second syntax for the same act,
   a file path, an exception the reader will meet only later: leave it out of the explanation.
3. **Say what you left out, in one line, outside the explanation.** In chat or a footnote: "Left
   out: misaligned addresses (this design ignores the low two bits)." The reader keeps the simple
   picture and still knows where the rest lives.
4. **Split rather than cram.** When one picture or paragraph would need more than it can carry
   simply, make two simple ones.

## For diagrams

One idea per diagram, stated as its title. About 5 to 9 shapes, labels of a few words, one main
direction of flow. Detail goes in a short muted strip or in the chat, never inside the boxes.

## What this does not override

- Do not say anything false to make it simpler. Leaving out is fine; misstating is not.
- Graded or submitted work, specs, and anything someone will act on line by line still need every
  fact. This lens is about explaining, not about the source of truth.
