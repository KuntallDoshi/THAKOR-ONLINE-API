const mobilePattern = /^[6-9]\d{9}$/;
const languages = new Set(['en', 'gu']);

function normalizeMobile(value) {
  return String(value || '').replace(/\D/g, '').slice(-10);
}

function validateSignup(body) {
  const errors = {};
  const name = String(body.name || '').trim();
  const mobile = normalizeMobile(body.mobile);
  const password = String(body.password || '');
  const language = languages.has(body.preferredLanguage) ? body.preferredLanguage : 'gu';

  if (name.length < 2 || name.length > 150) errors.name = 'Name must be 2 to 150 characters.';
  if (!mobilePattern.test(mobile)) errors.mobile = 'Enter a valid 10-digit Indian mobile number.';
  if (password.length < 8) errors.password = 'Password must be at least 8 characters.';

  return { errors, value: { name, mobile, password, preferredLanguage: language } };
}

function validateLogin(body) {
  const errors = {};
  const mobile = normalizeMobile(body.mobile);
  const password = String(body.password || '');
  if (!mobilePattern.test(mobile)) errors.mobile = 'Enter a valid mobile number.';
  if (!password) errors.password = 'Password is required.';
  return { errors, value: { mobile, password } };
}

function emptyToNull(value, maxLength = 500) {
  if (value === undefined || value === null) return null;
  const normalized = String(value).trim();
  return normalized ? normalized.slice(0, maxLength) : null;
}

function validDate(value) {
  if (!value) return null;
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}

module.exports = { normalizeMobile, validateSignup, validateLogin, emptyToNull, validDate };
