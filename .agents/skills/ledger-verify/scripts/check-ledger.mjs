import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const demos = ['How it works', 'Animation'];
const titles = ['Posted in #launch', 'Updated 212 deals', 'Updated page Pricing FAQ', 'Created coupon LAUNCH20', 'Changed price'];
const controls = demos.flatMap((demo) => titles.map((title) => `${demo}: ${title}`));
const isBlocked = (control) => control % titles.length === 0;
const label = (state) => controls.filter((_, control) => state & (1 << control)).join('; ') || '(none)';
const [mode = '--model', origin] = process.argv.slice(2);

if (mode === '--help') {
  console.log('Usage: node check-ledger.mjs [--model | --break-model | --browser <local preview origin>]');
  process.exit(0);
}
assert(['--model', '--break-model', '--browser'].includes(mode), 'Unknown mode. Use --help.');

// Breadth-first closure, with a shortest witness to each visited state.
const witnesses = new Map([[0, []]]);
const graph = [];
for (const [before, trace] of witnesses) {
  const outgoing = controls.map((clicked, control) => {
    const after = isBlocked(control) && mode !== '--break-model' ? before : before ^ (1 << control);
    for (const [row, title] of controls.entries()) {
      const wasUndone = Boolean(before & (1 << row));
      const isUndone = Boolean(after & (1 << row));
      const mustChange = row === control && !isBlocked(row);
      assert.equal(isUndone, mustChange ? !wasUndone : wasUndone,
        `Model violated row locality at ${title}; click trace: ${[...trace, clicked].join(' → ')}`);
      assert(!isBlocked(row) || !isUndone, `Irreversible row became undone: ${title}`);
    }
    if (!witnesses.has(after)) witnesses.set(after, [...trace, clicked]);
    return after;
  });
  graph.push([before, outgoing]);
}
assert.equal(graph.length, 256);
console.log(`Model passed: ${graph.length} reachable states, ${graph.length * controls.length} transitions.`);

if (mode === '--browser') {
  assert(origin, 'Supply the local preview origin. See --help.');
  const session = `ledger-${process.pid}`;
  const browser = (...args) => execFileSync('agent-browser', ['--session', session, ...args], { encoding: 'utf8' });
  try {
    browser('open', new URL('/component/agent-ledger/', origin).href);
    browser('wait', '--fn', 'document.querySelectorAll("astro-island:not([ssr]) .ledwrap").length === 2');
    const { data: { result } } = JSON.parse(browser('--json', 'eval', `(${checkBrowser})(${JSON.stringify(graph)}, ${JSON.stringify(titles)})`));
    if (!result.ok) {
      const trace = result.trace ?? [];
      assert.fail(result.setup ?? `Browser diverged during ${result.phase}. Before: ${label(result.before)}. Clicked: ${controls[result.clicked]}. Expected: ${label(result.expected)}. Actual: ${label(result.actual)}. Click trace from page load: ${trace.map((control) => controls[control]).join(' → ')}`);
    }
    assert.equal(result.checked, graph.length * controls.length);
    console.log(`Browser conformed: ${result.checked} transitions, both hydrated demos (${result.browser}).`);
  } finally {
    browser('close');
  }
}

async function checkBrowser(graph, titles) {
  const demos = [...document.querySelectorAll('.ledwrap')];
  const rows = demos.flatMap((demo) => [...demo.querySelectorAll('.lrow')]);
  const buttons = rows.map((row) => row.querySelector('button'));
  const actualTitles = rows.map((row) => row.querySelector('b')?.textContent);
  if (demos.length !== 2 || JSON.stringify(actualTitles) !== JSON.stringify([...titles, ...titles]) || buttons.some((button) => !button)) {
    return { ok: false, setup: 'The two hydrated demo fixtures no longer match the model.' };
  }

  const read = () => rows.reduce((state, row, control) => {
    if (!row.isConnected || !row.contains(buttons[control])) {
      throw new Error(`Ledger row or control disappeared at control ${control}.`);
    }
    const undone = row.classList.contains('undone');
    if (buttons[control].textContent.trim() !== (undone ? '↷ Redo' : '↶ Undo')) {
      throw new Error(`Undo styling and button text disagree at control ${control}.`);
    }
    return undone ? state | (1 << control) : state;
  }, 0);

  let state = read();
  if (state !== 0) return { ok: false, setup: `A fresh page did not start fully applied (mask ${state}).` };
  const edges = new Map(graph);
  const trace = [];
  const channel = new MessageChannel();
  const click = async (clicked, phase) => {
    const before = state;
    const expected = edges.get(before)[clicked];
    trace.push(clicked);
    buttons[clicked].click();
    // Use a separate browser task per click so React commits discrete click updates before sampling.
    await new Promise((resolve) => {
      channel.port1.onmessage = resolve;
      channel.port2.postMessage(null);
    });
    state = read();
    if (state !== expected) return { ok: false, phase, before, clicked, expected, actual: state, trace };
  };

  let checked = 0;
  try {
    for (const [before, outgoing] of graph) {
      for (const control of buttons.keys()) {
        if ((state ^ before) & (1 << control)) {
          const mismatch = await click(control, 'setup transition');
          if (mismatch) return mismatch;
        }
      }
      for (const [control, after] of outgoing.entries()) {
        const mismatch = await click(control, 'edge under test');
        if (mismatch) return mismatch;
        checked++;
        if (before !== after) {
          const mismatch = await click(control, 'return transition');
          if (mismatch) return mismatch;
        }
      }
    }
  } finally {
    channel.port1.close();
    channel.port2.close();
  }
  return { ok: true, checked, browser: navigator.userAgent.match(/(?:Headless)?Chrome\/[\d.]+/)?.[0] ?? navigator.userAgent };
}
