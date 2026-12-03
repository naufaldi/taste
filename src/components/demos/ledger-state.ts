export function toggleLedgerRow(undone: Set<number>, row: number, irreversible: boolean) {
  if (irreversible) return undone;

  const next = new Set(undone);
  if (!next.delete(row)) next.add(row);
  return next;
}
