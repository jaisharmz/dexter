# Visually driven slides

How to build a deck the way the operator wants one: a figure carries each slide, and text is
only what the figure cannot say. The operator's own stated rules are in `config/style.md`;
read them first, then use the kinds of figure, the color roles and the build steps below.

## A slide

- **A short title** of what the slide holds ("Position Bias", "Latency Benchmarking"), with no
  subtitle line under it.
- **One figure filling most of the slide**, a diagram or a chart.
- **One bold takeaway line** under or beside the figure, a dozen words at most, such as "+9 points at twice the latency" or "One pass, no
  generation".
- **One small grey footnote** with the setup a skeptic needs: the split, n, hardware, what the
  whiskers are.
- **Speaker notes** hold the sources, the files and runs behind every number, and the caveats.

## The figures

Each kind below says when to use it and how it is drawn. All of them use real items from the
work, never placeholders.

1. **System overview.** Rounded boxes, each with a bold title and a one-to-two-line grey
   subtitle of what it does. Stores are cylinders. Every arrow into or out of a store carries the
   call and its count or size ("1×/run · ~10⁴ rows", "~10³ per form"). A dashed outline groups
   what one orchestrator runs. Node titles match the titles of the later slides that zoom into
   them, and a red circle marks the node the next slide opens.
2. **One real example through the pipeline.** Carry a single real input left to right: the
   question as asked, the prompt exactly as the model sees it (monospace), the model box, and at
   the end the model's actual output as a small bar chart of probabilities with the winner
   highlighted. The reader learns the method by watching one case.
3. **Generator or data cards.** A sampled case on the left, the code that computes its label in
   the middle, and the same case in each surface form as a row on the right (form name in blue,
   the text, the label in green). A one-line "flip pair" shows the change that flips the label.
   Below, one pastel card per group naming its forms and the eval tasks it targets.
4. **Decision flowchart.** Orange diamonds for questions, labeled yes and no edges, a green box
   for the step that adds to the result, plain grey boxes for dead ends, a dashed edge for the
   loop back. Definitions go in grey cards beside the chart, which keeps the nodes short.
5. **Design-decisions map.** Rungs of the model ladder across the top and bottom, the problems
   found in orange boxes, the fix for each in a blue box under it. Red ellipses circle the parts
   being discussed, in speaking order, older circles staying. Each new circle brings the smallest
   piece of evidence for that step (a three-row table, one number pair), placed beside the map
   and never over a circle.
6. **Results ladder.** One bar per model rung, the change written under each label ("baseline",
   "+ fine-tune", "+ new data"), the value printed on the bar, 95% whiskers. Every bar
   is light blue except the one the slide is about, in solid blue. Reference models are dashed
   purple lines labeled at their left end. The y axis is the main metric from 0 to 100.
7. **Curves with labels on the lines.** No legend box: each series is named at its end in its own
   color, with the endpoint value printed. A side card states the headline change in large blue
   type ("900 → 60 ms") and a second card states the cost. Budgets and thresholds are dashed
   vertical lines with a label, and a shaded region marks what is inside the budget.
8. **A geometric picture of a mechanism.** Points colored by group with a one-row legend, an arrow
   for the effect (each group's bias pointing away from the origin), a before panel and an after
   panel joined by an arrow, ending in a box that names the method.
9. **Math with its consequence.** The derivation on the left, large, ending in the one line that
   matters. On the right, a plot of what the formula predicts with the operating point marked,
   and one caption tying it to the observed number ("at the weight used, confidence caps at 0.75").
10. **A small verdict table.** Two to four rows, a bold header, the gain in blue and the cost in
    orange, and one bold sentence under it.
11. **Screenshots of a tool.** The screenshot large, numbered black circles on it keyed to a
    numbered list at the right, and one italic line saying what the screen is for.
12. **Mind map.** For a list of topics or interests. One dark center, branch nodes filled in a pastel per
   theme, outer nodes white with the branch's border. Each node is a title, a title and subtitle, a title
   and bullets, or bullets alone. Curved connectors glued to the nodes, so a node keeps its links when the
   operator drags it, and a dashed connector for a link across branches.

## What the colors mean

Keep the roles across the deck so color reads as meaning. These are the values the source deck
used:

| Role | Color |
|---|---|
| The model or result the slide is about, links, our method | blue #1A73E8, fill #E8F0FE |
| A problem, a cost, a question node | orange #E37400, fill #FEF3E0 |
| An addition that helped, a correct answer | green #188038 |
| Reference and baseline models | purple #9334E6 |
| Inputs, the untouched baseline, dead ends | grey fill #F1F3F4, text #5F6368 |
| Arrows and axes | grey #80868B, gridlines #E8EAED |
| Attention circles, and nothing else | red #D93025 |

Take the fonts from the profile. The color roles transfer to any palette.

## How to build them

1. **Start from the operator's sketch slides and speaker notes.** Each sketch says what the slide
   must show. Build the real slide right after it, then mark the sketch skipped.
2. **Every number comes from a script.** One script per figure reads the stored results, draws
   the figure, and writes every plotted number to a JSON file next to it. Table cells come from
   the values rounded once from raw numbers, and a check compares each cell with the JSON.
3. **Draft, then rebuild natively.** Get the design right as a matplotlib or SVG draft, then
   rebuild it from native shapes: rectangles for bars, ellipses for points, lines for axes,
   curves and whiskers, and text boxes for every label. SVG and pasted images render badly in
   Google Slides, and native shapes stay editable. Compute the coordinates in the script from
   the same data. Use a PNG only where a native rebuild is worse, such as a dense screenshot or a
   box plot of thousands of points.
4. **Check Google's own render.** Pull every slide's thumbnail, tile them into contact sheets and
   look at each one. Look for labels touching boxes, text near a box edge, and overlaps. Fix the
   builder and import again rather than fixing by hand.
