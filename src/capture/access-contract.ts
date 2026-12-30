import assert from 'node:assert/strict';
import { test } from 'node:test';

type Reply = { status: number; json(): Promise<unknown> };

export function accessContract(send: (token?: string) => Promise<Reply>, token: string) {
  test('a signed-out save receives an authentication challenge', async () => {
    assert.equal((await send()).status, 401);
  });

  test('retrying a connected save returns the original receipt', async () => {
    const first = await send(token);
    assert.equal(first.status, 201);
    const receipt = await first.json() as { id: string; preview: string };
    assert.ok(receipt.id);
    assert.equal(receipt.preview, 'pending');
    const retry = await send(token);
    assert.equal(retry.status, 200);
    assert.deepEqual(await retry.json(), receipt);
  });
}
