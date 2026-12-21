const legalService = require('../services/legal.service');

function requestedLanguage(req) {
  return req.query.lang || req.get('accept-language');
}

function sendJson(slug) {
  return (req, res) => {
    res.json({
      success: true,
      data: legalService.getDocument(slug, requestedLanguage(req)),
    });
  };
}

function sendPage(slug) {
  return (req, res) => {
    const document = legalService.getDocument(slug, requestedLanguage(req));
    res
      .type('html')
      .send(legalService.renderDocumentPage(document, req.path));
  };
}

module.exports = {
  privacyJson: sendJson('privacy-policy'),
  termsJson: sendJson('terms-and-conditions'),
  privacyPage: sendPage('privacy-policy'),
  termsPage: sendPage('terms-and-conditions'),
};
