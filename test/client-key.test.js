const test = require('node:test');
const assert = require('node:assert/strict');
const {
  clientKey,
  firstForwardedAddress,
} = require('../src/utils/client-key');

test('uses the first IIS forwarded client address', () => {
  assert.equal(
    firstForwardedAddress('203.0.113.25, 10.0.0.10'),
    '203.0.113.25',
  );
  assert.equal(
    clientKey({
      headers: { 'x-forwarded-for': '203.0.113.25, 10.0.0.10' },
      socket: {},
    }),
    '203.0.113.25',
  );
});

test('does not throw when IISNode provides no request IP', () => {
  assert.equal(
    clientKey({ headers: {}, socket: {}, connection: {} }),
    'iisnode-unknown-client',
  );
});
