const profileService = require('../services/profile.service');

async function getMine(req, res) {
  res.json({ success: true, data: await profileService.getById(req.user.id) });
}

async function saveMine(req, res) {
  res.json({ success: true, message: 'Profile saved successfully.', data: await profileService.upsert(req.user.id, req.body, req.file) });
}

async function getOne(req, res) {
  res.json({ success: true, data: await profileService.getById(Number(req.params.id)) });
}

async function list(req, res) {
  res.json({ success: true, data: await profileService.directory(req.query) });
}

async function stats(req, res) {
  res.json({ success: true, data: await profileService.stats() });
}

module.exports = { getMine, saveMine, getOne, list, stats };
