// Paste into Claude in Chrome's javascript_tool on an app.slack.com/client/<team>/<conversation> tab.
// Read-only: it scrolls the message list in the page (no clicks, no keys, no typing) and returns
// every message it saw, oldest first, as "ts :: text". Set SINCE to a Slack ts to keep only newer ones,
// and STEPS to how many screens to walk back from the bottom. The tool cuts results near 1,000
// characters, so the full list is left in window.__slack; read it in slices on later calls, e.g.
//   window.__slack.slice(10, 20).map(([k, v]) => k + ' :: ' + v.slice(0, 300)).join('\n')
const SINCE = 0;      // e.g. 1795030179.043289
const STEPS = 10;     // screens of ~700 px to walk back
await new Promise((r) => setTimeout(r, 3000));          // the client renders after load
const anyItem = [...document.querySelectorAll('[data-item-key]')]
  .find((e) => /^\d+\.\d+$/.test(e.getAttribute('data-item-key')));
let pane = anyItem;
while (pane && !(pane.scrollHeight > pane.clientHeight + 50 && getComputedStyle(pane).overflowY !== 'visible')) pane = pane.parentElement;
const seen = new Map();
const grab = () => [...pane.querySelectorAll('[data-item-key]')].forEach((e) => {
  const k = e.getAttribute('data-item-key');
  if (/^\d+\.\d+$/.test(k) && parseFloat(k) > SINCE) seen.set(k, e.innerText.replace(/\n{2,}/g, '\n').trim());
});
pane.scrollTop = pane.scrollHeight; await new Promise((r) => setTimeout(r, 1500)); grab();
for (let s = 0; s < STEPS; s++) {
  pane.scrollTop = Math.max(0, pane.scrollTop - 700);
  await new Promise((r) => setTimeout(r, 1500));
  grab();
}
pane.scrollTop = pane.scrollHeight;                     // leave the view at the newest message
window.__slack = [...seen.entries()].sort((a, b) => parseFloat(a[0]) - parseFloat(b[0]));
`${window.__slack.length} messages; newest: ` + window.__slack.slice(-3).map(([k, v]) => k + ' :: ' + v.replace(/\n/g, ' ').slice(0, 250)).join('\n')
