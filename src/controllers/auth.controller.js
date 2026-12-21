const authService = require('../services/auth.service');
const AppError = require('../utils/app-error');
const { validateLogin, validateSignup } = require('../utils/validators');

async function signup(req, res) {
  const { errors, value } = validateSignup(req.body);
  if (Object.keys(errors).length) throw new AppError(400, 'Please correct the highlighted fields.', errors);
  const data = await authService.signup(value);
  res.status(201).json({ success: true, data });
}

async function login(req, res) {
  const { errors, value } = validateLogin(req.body);
  if (Object.keys(errors).length) throw new AppError(400, 'Please correct the highlighted fields.', errors);
  res.json({ success: true, data: await authService.login(value) });
}

async function me(req, res) {
  res.json({ success: true, data: await authService.getCurrentUser(req.user.id) });
}

module.exports = { signup, login, me };
