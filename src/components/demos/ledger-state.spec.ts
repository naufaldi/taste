import assert from 'node:assert/strict';
import { env } from 'node:process';
import { test } from 'node:test';
import fc from 'fast-check';
import { toggleLedgerRow } from './ledger-state.ts';

const rowId = fc.nat(7);
const runs = {
  numRuns: 250,
  seed: env.FC_SEED === undefined ? undefined : Number(env.FC_SEED),
  path: env.FC_PATH,
};

test('clicking an irreversible row leaves every row unchanged', () => {
  fc.assert(fc.property(rowId, fc.uniqueArray(rowId), (blockedRow, previouslyUndone) => {
    const expected = new Set(previouslyUndone.filter((row) => row !== blockedRow));
    const undone = new Set(expected);

    assert.deepEqual(toggleLedgerRow(undone, blockedRow, true), expected);
    assert.deepEqual(undone, expected);
  }), runs);
});

test('undo and redo affect only the reversible row clicked', () => {
  fc.assert(fc.property(fc.array(rowId, { minLength: 1, maxLength: 40 }), (clicks) => {
    let undone = new Set<number>();
    const clickCounts = new Map<number, number>();

    for (const row of clicks) {
      const previous = undone;
      const snapshot = new Set(previous);
      clickCounts.set(row, (clickCounts.get(row) ?? 0) + 1);
      undone = toggleLedgerRow(previous, row, false);

      const expected = new Set([...clickCounts].filter(([, count]) => count % 2 === 1).map(([id]) => id));
      assert.deepEqual(undone, expected);
      assert.deepEqual(previous, snapshot);
    }
  }), runs);
});
