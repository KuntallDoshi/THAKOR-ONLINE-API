const test = require('node:test');
const assert = require('node:assert/strict');
const {
  getDocument,
  normalizeLanguage,
  renderDocumentPage,
} = require('../src/services/legal.service');

test('returns bilingual privacy and terms documents', () => {
  const privacy = getDocument('privacy-policy', 'gu-IN');
  const privacyEnglish = getDocument('privacy-policy', 'en');
  const terms = getDocument('terms-and-conditions', 'en');

  assert.equal(privacy.language, 'gu');
  assert.equal(privacy.title, 'ગોપનીયતા નીતિ');
  assert.equal(terms.language, 'en');
  assert.equal(terms.title, 'Terms & Conditions');
  assert.ok(privacy.sections.length >= 5);
  assert.ok(terms.sections.length >= 5);
  assert.match(
    privacyEnglish.sections.map((section) => section.body).join(' '),
    /Avantika Infotech/,
  );
  assert.match(
    privacyEnglish.sections.map((section) => section.body).join(' '),
    /permanently delete or anonymize/,
  );
});

test('falls back to English for unsupported languages', () => {
  assert.equal(normalizeLanguage('hi-IN'), 'en');
});

test('renders a responsive public HTML page', () => {
  const html = renderDocumentPage(
    getDocument('privacy-policy', 'en'),
    '/privacy-policy',
  );
  assert.match(html, /<!doctype html>/);
  assert.match(html, /Privacy Policy/);
  assert.match(html, /Avantika Infotech/);
  assert.match(html, /name="robots" content="index,follow"/);
  assert.match(html, /lang=gu/);
});
