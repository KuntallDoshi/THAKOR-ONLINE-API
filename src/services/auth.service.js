const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sql, getPool } = require('../config/database');
const config = require('../config/env');
const AppError = require('../utils/app-error');

function publicUser(row) {
  return {
    id: row.Id,
    name: row.Name,
    mobile: row.Mobile,
    preferredLanguage: row.PreferredLanguage,
    profileCompleted: Boolean(row.ProfileCompleted),
  };
}

function createToken(user) {
  return jwt.sign({ id: user.Id, mobile: user.Mobile }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

async function signup({ name, mobile, password, preferredLanguage }) {
  const pool = await getPool();
  const duplicate = await pool.request().input('mobile', sql.NVarChar(20), mobile)
    .query('SELECT Id FROM dbo.Users WHERE Mobile = @mobile');
  if (duplicate.recordset.length) throw new AppError(409, 'An account with this mobile number already exists.');

  const hash = await bcrypt.hash(password, 12);
  const result = await pool.request()
    .input('name', sql.NVarChar(150), name)
    .input('mobile', sql.NVarChar(20), mobile)
    .input('passwordHash', sql.NVarChar(255), hash)
    .input('language', sql.NVarChar(5), preferredLanguage)
    .query(`INSERT INTO dbo.Users (Name, Mobile, PasswordHash, PreferredLanguage)
      OUTPUT INSERTED.Id, INSERTED.Name, INSERTED.Mobile, INSERTED.PreferredLanguage, CAST(0 AS BIT) AS ProfileCompleted
      VALUES (@name, @mobile, @passwordHash, @language)`);
  const user = result.recordset[0];
  return { token: createToken(user), user: publicUser(user) };
}

async function login({ mobile, password }) {
  const pool = await getPool();
  const result = await pool.request().input('mobile', sql.NVarChar(20), mobile).query(`
    SELECT u.Id, u.Name, u.Mobile, u.PasswordHash, u.PreferredLanguage,
      CAST(CASE WHEN p.UserId IS NULL THEN 0 ELSE 1 END AS BIT) AS ProfileCompleted
    FROM dbo.Users u LEFT JOIN dbo.Profiles p ON p.UserId = u.Id
    WHERE u.Mobile = @mobile AND u.IsActive = 1`);
  const user = result.recordset[0];
  if (!user || !(await bcrypt.compare(password, user.PasswordHash))) {
    throw new AppError(401, 'Incorrect mobile number or password.');
  }
  return { token: createToken(user), user: publicUser(user) };
}

async function getCurrentUser(userId) {
  const pool = await getPool();
  const result = await pool.request().input('id', sql.Int, userId).query(`
    SELECT u.Id, u.Name, u.Mobile, u.PreferredLanguage,
      CAST(CASE WHEN p.UserId IS NULL THEN 0 ELSE 1 END AS BIT) AS ProfileCompleted
    FROM dbo.Users u LEFT JOIN dbo.Profiles p ON p.UserId = u.Id
    WHERE u.Id = @id AND u.IsActive = 1`);
  if (!result.recordset[0]) throw new AppError(404, 'User not found.');
  return publicUser(result.recordset[0]);
}

module.exports = { signup, login, getCurrentUser };
