const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeMobile, validateSignup } = require('../src/utils/validators');

test('normalizes Indian mobile numbers', () => {
  assert.equal(normalizeMobile('+91 98765 43210'), '9876543210');
});

test('accepts Gujarati names and a valid signup', () => {
  const result = validateSignup({ name: 'જયેશ ઠાકોર', mobile: '9876543210', password: 'password1', preferredLanguage: 'gu' });
  assert.deepEqual(result.errors, {});
  assert.equal(result.value.name, 'જયેશ ઠાકોર');
});

test('rejects weak signup input', () => {
  const result = validateSignup({ name: 'A', mobile: '123', password: '123' });
  assert.ok(result.errors.name);
  assert.ok(result.errors.mobile);
  assert.ok(result.errors.password);
});
