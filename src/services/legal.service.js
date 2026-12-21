const AppError = require('../utils/app-error');
const { documents, effectiveDate } = require('../data/legal-documents');

function normalizeLanguage(language) {
  return String(language || '').trim().toLowerCase().startsWith('gu')
    ? 'gu'
    : 'en';
}

function getDocument(slug, language) {
  const localized = documents[slug];
  if (!localized) throw new AppError(404, 'Legal document not found.');

  const lang = normalizeLanguage(language);
  return {
    slug,
    language: lang,
    effectiveDate,
    ...localized[lang],
  };
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function renderDocumentPage(document, basePath) {
  const alternateLanguage = document.language === 'gu' ? 'en' : 'gu';
  const alternateLabel = document.language === 'gu' ? 'English' : 'ગુજરાતી';
  const effectiveLabel = document.language === 'gu' ? 'અમલ તારીખ' : 'Effective date';
  const sections = document.sections
    .map(
      ({ title, body }) => `
        <section>
          <h2>${escapeHtml(title)}</h2>
          <p>${escapeHtml(body)}</p>
        </section>`,
    )
    .join('');

  return `<!doctype html>
<html lang="${document.language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#d5545f">
  <meta name="robots" content="index,follow">
  <meta name="description" content="${escapeHtml(document.intro)}">
  <title>${escapeHtml(document.title)} · Thakor Online</title>
  <style>
    :root { color-scheme: light; --red:#d5545f; --deep:#7f2633; --gold:#f2b84b; --ink:#39272a; --muted:#765e61; --paper:#fff8f2; --card:#fff; }
    * { box-sizing:border-box; }
    body { margin:0; background:linear-gradient(145deg,#fff8f2 0%,#fff1ea 55%,#fff8e1 100%); color:var(--ink); font-family:system-ui,-apple-system,"Noto Sans Gujarati","Segoe UI",sans-serif; line-height:1.65; }
    header { background:linear-gradient(130deg,var(--deep),var(--red)); color:#fff; padding:48px 20px 58px; }
    .hero,.content { width:min(850px,100%); margin:auto; }
    .brand { display:flex; align-items:center; gap:10px; font-weight:800; letter-spacing:.2px; }
    .mark { width:34px; height:34px; display:grid; place-items:center; border-radius:11px; background:var(--gold); color:var(--deep); }
    h1 { margin:28px 0 8px; font-size:clamp(2rem,6vw,3.3rem); line-height:1.1; }
    header p { margin:0; color:#ffecef; }
    nav { margin-top:20px; }
    nav a { color:#fff; border:1px solid #ffffff70; border-radius:999px; padding:8px 14px; text-decoration:none; font-weight:700; }
    main { padding:0 20px 52px; }
    .intro { margin:-28px 0 18px; padding:24px; background:var(--card); border-radius:22px; box-shadow:0 14px 38px #6d29331a; font-size:1.06rem; font-weight:600; }
    section { margin:14px 0; padding:22px 24px; background:var(--card); border:1px solid #7f263312; border-radius:20px; box-shadow:0 8px 24px #6d29330d; }
    h2 { margin:0 0 8px; color:var(--deep); font-size:1.15rem; }
    section p { margin:0; color:var(--muted); }
    footer { padding:22px; text-align:center; color:var(--muted); font-size:.9rem; }
    @media (prefers-color-scheme:dark) { :root { color-scheme:dark; --ink:#fff5ef; --muted:#dfc9c9; --paper:#29191c; --card:#432a2e; } body { background:linear-gradient(145deg,#29191c,#382125); } h2 { color:#ff9298; } }
  </style>
</head>
<body>
  <header>
    <div class="hero">
      <div class="brand"><span class="mark">TO</span> Thakor Online</div>
      <h1>${escapeHtml(document.title)}</h1>
      <p>${escapeHtml(effectiveLabel)}: ${escapeHtml(document.effectiveDate)}</p>
      <nav><a href="${escapeHtml(basePath)}?lang=${alternateLanguage}">${escapeHtml(alternateLabel)}</a></nav>
    </div>
  </header>
  <main><div class="content"><div class="intro">${escapeHtml(document.intro)}</div>${sections}</div></main>
  <footer>© ${new Date().getUTCFullYear()} Thakor Online · Developed and operated by Avantika Infotech</footer>
</body>
</html>`;
}

module.exports = { getDocument, normalizeLanguage, renderDocumentPage };
