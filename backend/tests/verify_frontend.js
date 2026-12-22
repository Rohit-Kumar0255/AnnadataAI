const fs = require('fs');
const path = require('path');
const assert = require('assert');

const frontendDir = path.resolve(__dirname, '../../frontend');

const REQUIRED_PAGES = [
  'index.html',
  'register.html',
  'login.html',
  'dashboard.html',
  'upload.html',
  'diagnosis.html',
  'disease-details.html',
  'treatment.html',
  'recovery.html',
  'chatbot.html',
  'history.html',
  'expert-review.html',
  'admin-dashboard.html',
  'expert-dashboard.html'
];

const REQUIRED_ASSETS = [
  'css/style.css',
  'css/responsive.css',
  'js/api.js',
  'js/i18n.js',
  'js/auth.js',
  'js/ui.js',
  'images/multicrop-logo.svg',
  'images/favicon.svg',
  'images/annadata-icons.svg',
  'data/india-states-districts.json',
  'data/README.md',
  'data/LICENSE'
];

console.log('====================================================');
console.log('   AnnadataAI - Frontend Page & Asset Verification   ');
console.log('====================================================\n');

let missingCount = 0;

// Verify assets
console.log('[ASSETS CHECK]');
REQUIRED_ASSETS.forEach(asset => {
  const fullPath = path.join(frontendDir, asset);
  if (fs.existsSync(fullPath)) {
    const size = fs.statSync(fullPath).size;
    console.log(`  ✔ Asset OK: ${asset} (${size} bytes)`);
  } else {
    console.error(`  ❌ Missing Asset: ${asset}`);
    missingCount++;
  }
});

const dashboardHtml = fs.readFileSync(path.join(frontendDir, 'dashboard.html'), 'utf8');
const uploadHtml = fs.readFileSync(path.join(frontendDir, 'upload.html'), 'utf8');
const diagnosisHtml = fs.readFileSync(path.join(frontendDir, 'diagnosis.html'), 'utf8');
const indexHtml = fs.readFileSync(path.join(frontendDir, 'index.html'), 'utf8');
const registerHtml = fs.readFileSync(path.join(frontendDir, 'register.html'), 'utf8');
const chatbotHtml = fs.readFileSync(path.join(frontendDir, 'chatbot.html'), 'utf8');
const expertReviewHtml = fs.readFileSync(path.join(frontendDir, 'expert-review.html'), 'utf8');
const authJs = fs.readFileSync(path.join(frontendDir, 'js/auth.js'), 'utf8');
const uiJs = fs.readFileSync(path.join(frontendDir, 'js/ui.js'), 'utf8');
const chatbotJs = fs.readFileSync(path.join(frontendDir, 'js/chatbot.js'), 'utf8');
const i18nSource = fs.readFileSync(path.join(frontendDir, 'js/i18n.js'), 'utf8');
const locationData = JSON.parse(fs.readFileSync(path.join(frontendDir, 'data/india-states-districts.json'), 'utf8'));
const cropTypeOptions = dashboardHtml.match(/<select id="crop-type"[\s\S]*?<\/select>/);
assert(cropTypeOptions, 'Dashboard must provide a crop-type selector');
assert(cropTypeOptions[0].includes('value="" disabled selected'), 'Crop type must require an explicit choice');
[
  'Apple', 'Blueberry', 'Cherry', 'Maize', 'Grape', 'Orange', 'Peach',
  'Pepper (Bell)', 'Potato', 'Raspberry', 'Soybean', 'Squash', 'Strawberry', 'Tomato'
].forEach(crop => {
  assert(cropTypeOptions[0].includes(`value="${crop}"`), `Crop selector must include ${crop}`);
});
assert(uploadHtml.includes('id="selected-plot-info"'), 'Upload page must show the selected field and crop');
assert(uploadHtml.includes('id="crop-validation-status"'), 'Upload page must show crop recognition results');
assert(uploadHtml.includes('data-i18n="upload_photo_tip"'), 'Upload page must show a simple photo-taking tip');
assert(!diagnosisHtml.includes('id="probabilities-list"'), 'Diagnosis page must hide the other-disease probabilities list');
assert(diagnosisHtml.includes("document.addEventListener('anna:langChange', renderDiagnosisView)"), 'Diagnosis page must re-render dynamic text after a language change');
assert(diagnosisHtml.includes('id="disease-symptoms-list"') && diagnosisHtml.includes('currentTreatment.symptoms'), 'Diagnosis page must show disease-specific symptoms');
assert(!indexHtml.includes('class="nav-link active"><span data-i18n="nav_home"'), 'Home page must not show a Home navigation button');
assert(!indexHtml.includes('class="bottom-nav-item active"><span class="icon">🏠</span>'), 'Home page mobile navigation must not show a Home button');
assert(!indexHtml.includes('🍅'), 'Home page hero must not use a tomato-only image');
assert(indexHtml.includes('images/multicrop-logo.svg'), 'Home page must use the multi-crop logo');
assert(authJs.includes('class="user-badge nav-user-profile"'), 'Navigation must show an improved farmer profile badge');
assert(authJs.includes('onclick="auth.logout()"'), 'Navigation logout button must keep its logout action');
assert(authJs.includes('api.clearSession();') && authJs.includes("window.location.href = 'login.html';"), 'Logout must clear the session and return to login');
assert(uiJs.includes('ui.replaceDecorativeEmojis') && uiJs.includes('.bot-bubble'), 'Decorative icons must initialize while chat message text is preserved');
assert.strictEqual(locationData.length, 36, 'Location data must include all 28 states and 8 union territories');
assert(locationData.every(location => Array.isArray(location.districts) && location.districts.length > 0), 'Every state/UT must include districts');
assert.strictEqual(locationData.reduce((count, location) => count + location.districts.length, 0), 784, 'Location data must include the complete district snapshot');
assert(registerHtml.includes("fetch('data/india-states-districts.json')"), 'Registration must load the complete local location dataset');
assert(registerHtml.includes("addEventListener('change', () => populateDistrictSelect())"), 'Changing state/UT must refresh its district list');
assert(dashboardHtml.includes('id="weather-state-picker"') && dashboardHtml.includes('id="district-picker"'), 'Dashboard weather location must offer state and district selectors');
assert(dashboardHtml.includes('changeWeatherState(this.value)') && dashboardHtml.includes('state=${encodeURIComponent(state)}'), 'Dashboard weather must use the selected state for district filtering and forecasts');
assert(chatbotHtml.includes('id="lang-btn-hl"') && chatbotHtml.includes("setLanguage('hl')"), 'Chatbot must offer Hinglish');
assert(chatbotHtml.includes("document.addEventListener('anna:langChange'"), 'Chatbot language must stay in sync with the global language selector');
assert(chatbotHtml.includes('Wheat crop disease') && chatbotHtml.includes('Soil health'), 'Chatbot topics must not be limited to tomato');
assert(chatbotJs.includes("['en', 'hi', 'hl']") && chatbotJs.includes("lang === 'hl'"), 'Chatbot client must persist and display Hinglish');
assert(expertReviewHtml.includes("api.get('/api/agri-data/all-treatments')"), 'Expert diagnosis selector must load diagnoses for all supported crops');
assert(expertReviewHtml.includes('createElement(\'optgroup\')'), 'Expert diagnosis selector must group options by crop');
assert(expertReviewHtml.includes('review-leaf-img-fallback') && expertReviewHtml.includes('reviewImage.onerror'), 'Expert review must show a clear message when its uploaded photo is unavailable');

function getLanguageKeys(language, nextLanguage) {
  const start = i18nSource.indexOf(`  ${language}: {`);
  const end = nextLanguage
    ? i18nSource.indexOf(`\n  ${nextLanguage}: {`, start)
    : i18nSource.indexOf('\n};', start);
  assert(start >= 0 && end > start, `Could not parse ${language} translations`);
  return new Set([...i18nSource.slice(start, end).matchAll(/^\s{4}([a-z][a-z0-9_]*):/gm)].map(match => match[1]));
}

const languageKeys = {
  en: getLanguageKeys('en', 'hi'),
  hi: getLanguageKeys('hi', 'hl'),
  hl: getLanguageKeys('hl')
};

// Verify 14 pages
console.log('\n[PAGES CHECK]');
REQUIRED_PAGES.forEach((page, idx) => {
  const fullPath = path.join(frontendDir, page);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, 'utf8');
    const size = fs.statSync(fullPath).size;
    assert(content.includes('css/style.css'), `${page} must include style.css`);
    assert(content.includes('js/api.js'), `${page} must include api.js`);
    assert(content.includes('js/i18n.js'), `${page} must load shared language selection`);
    assert(content.includes('js/ui.js'), `${page} must include shared UI icon handling`);
    assert(content.includes('images/multicrop-logo.svg'), `${page} must use the multi-crop brand logo`);
    assert(content.includes('images/favicon.svg'), `${page} must include the browser tab favicon`);
    for (const match of content.matchAll(/data-i18n(?:-html|-placeholder|-title|-aria)?="([a-z][a-z0-9_]*)"/g)) {
      Object.keys(languageKeys).forEach(language => {
        assert(languageKeys[language].has(match[1]), `${page} translation ${match[1]} is missing for ${language}`);
      });
    }
    console.log(`  ✔ Page ${String(idx + 1).padStart(2, '0')}: ${page} (${size} bytes)`);
  } else {
    console.error(`  ❌ Missing Page ${idx + 1}: ${page}`);
    missingCount++;
  }
});

console.log('\n----------------------------------------------------');
if (missingCount === 0) {
  console.log('  ALL 14 REQUIRED PAGES & ASSETS VERIFIED 100% OK!');
} else {
  console.error(`  FAILED: ${missingCount} items missing.`);
  process.exitCode = 1;
}
console.log('----------------------------------------------------\n');
