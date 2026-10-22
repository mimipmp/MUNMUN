import test from 'node:test';
import assert from 'node:assert/strict';

test('copy email writes the exact valid address and reports success only when it completes', async () => {
  const { copyContactEmail } = await import('../assets/js/contact/contact.js');
  let copied = null;
  assert.equal(await copyContactEmail('wearesheeo@gmail.com', { async writeText(value) { copied = value; } }), true);
  assert.equal(copied, 'wearesheeo@gmail.com');
});

test('invalid email, absent Clipboard API and denied writes return failure without throwing', async () => {
  const { copyContactEmail } = await import('../assets/js/contact/contact.js');
  for (const email of [null, 'invalid', 'person@example.org\r\nBcc:test@example.org']) {
    assert.equal(await copyContactEmail(email, { async writeText() { assert.fail('invalid email must not be copied'); } }), false);
  }
  assert.equal(await copyContactEmail('wearesheeo@gmail.com', null), false);
  assert.equal(await copyContactEmail('wearesheeo@gmail.com', { async writeText() { throw new Error('Denied'); } }), false);
});
