---
name: ledger-verify
description: Checks the Agent Ledger undo/redo state machine against both shipped demos. Use when changing Ledger rows, click behavior, rendering of undone state, or the two Ledger mounts.
---

# Verify Agent Ledger

**Row-local undo:** A reversible control toggles only that row in that demo. An irreversible control is a no-op. Otherwise an undo could silently roll back another change or appear to retract the launch announcement.

From the repository root, run `node .agents/skills/ledger-verify/scripts/check-ledger.mjs --model`. For conformance, build with `npm run build`, serve that build with `npm run preview -- --host 127.0.0.1 --port 4321`, then run `node .agents/skills/ledger-verify/scripts/check-ledger.mjs --browser http://127.0.0.1:4321`. The model uses only Node (verified on 26.13.1); conformance used agent-browser 0.38.1 with headless Chrome 158.0.0.0. Use a fresh build to avoid checking old product code.

| Model step or observation | Implementation |
| --- | --- |
| One bit per control in each of two demos; all start applied | The two Ledger sections in [`saves.ts`](../../../src/data/saves.ts) mount separate [`LedgerDemo`](../../../src/components/demos/LedgerDemo.tsx) islands via the [detail route](../../../src/pages/%5Btype%5D/%5Bslug%5D.astro). Each instance initializes an empty `undone` set. |
| Activate one control; use a self-loop for the irreversible row | Each button passes its row and `irr` to [`toggleLedgerRow`](../../../src/components/demos/ledger-state.ts) through the functional state updater. The function returns the same set for irreversible rows; otherwise it toggles only that row. `DEPS` feeds the preview, not undo. |
| Observe a settled state | Read `.undone` and the Undo/Redo label from every row in both hydrated demos after each click. |

**Bounds:** One page load, two fixed five-row fixtures (four reversible rows per fixture), ten possible button activations, one click per committed step. The closure from the all-applied state contains 256 joint states and 2,560 directed edges, including self-loops. Exhausting the closure proves the law for arbitrarily long traces *in this finite model*, not all histories in React. The browser check drives and compares each graph edge using DOM button activation, not trusted pointer or keyboard input. It does not model overlapping events, reload or hydration failure, focus/hover previews, animation, or other fixtures and browsers.

`--break-model` removes the irreversible guard in the model. It must exit nonzero with a one-click witness at **Posted in #launch**. In browser mode a transition mismatch reports the before, expected and actual undone rows and the click trace. Replay a real mismatch before calling it a product bug. A fixture or hydration failure is not a counterexample.

**Last sync:** `790440fc41b92bbbff36725c08f2682163b8cb62`. The model and both hydrated demos passed after extracting `toggleLedgerRow`. See the [site invariant inventory](../../../docs/site-invariants.md) for unresolved laws.
