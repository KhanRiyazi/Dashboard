// Moon button, helpful links in the top menus, and a better phone layout. Load LAST.
document.head.insertAdjacentHTML('beforeend', `<style>
#theme{width:38px;height:38px;flex:0 0 38px!important;border-radius:50%;padding:0;font-size:18px}
header .dropdown-menu{max-height:70vh;overflow:auto;max-width:92vw}
@media (max-width:768px){
  header{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px!important;align-items:center}
  header>div:first-child{grid-column:1/3}
  #theme{grid-column:3;grid-row:1;justify-self:end;width:44px;height:44px}
  header #month{grid-column:1/-1;width:100%!important;min-height:44px}
  header .dropdown>.btn{width:100%;min-height:44px;white-space:nowrap;font-size:13px}
  header>details{grid-column:1/-1}
  header>small{grid-column:1/-1}
  header .dropdown-menu{position:fixed!important;inset:auto 8px 8px 8px!important;transform:none!important;max-width:none;box-shadow:0 0 0 100vmax #0008}
  header .dropdown-item{padding:11px 16px;white-space:normal}
  .btn-group{display:flex;width:100%}.btn-group>.btn{flex:1;min-height:44px;padding-inline:4px}
  input,select,textarea{font-size:16px!important}
  #add .btn{min-height:44px}
  dialog{width:96vw!important;max-height:92vh}
  main #drive{padding:10px}
}</style>`);

// ---------- Moon / sun ----------
const themeBtn = document.querySelector('#theme');
const root = document.documentElement;
const themeIcon = () => {
  const dark = root.dataset.bsTheme === 'dark';
  themeBtn.textContent = dark ? '☀️' : '🌙';
  themeBtn.setAttribute('aria-label', dark ? 'Use light theme' : 'Use dark theme');
};
const savedTheme = load('mi-theme', '');
if (savedTheme) root.dataset.bsTheme = savedTheme;
new MutationObserver(() => { keep('mi-theme', root.dataset.bsTheme); themeIcon(); }).observe(root, { attributeFilter: ['data-bs-theme'] });
themeIcon();

// ---------- Menu links ----------
function addToMenu(menuName, title, entries) {
  const toggle = [...document.querySelectorAll('header .dropdown-toggle')].find(b => b.textContent.trim() === menuName);
  if (!toggle) return;
  const list = toggle.nextElementSibling;
  list.insertAdjacentHTML('beforeend', `<li><hr class="dropdown-divider"></li><li><h6 class="dropdown-header">${title}</h6></li>` +
    entries.map(([text, url]) => `<li><a class="dropdown-item" href="${esc(url)}" target="_blank" rel="noopener">${text} ↗</a></li>`).join(''));
}
addToMenu('Google Sheet', 'Open and learn', [
  ['All my Sheets', 'https://sheets.google.com'],
  ['Sheets function list', 'https://support.google.com/docs/table/25273'],
  ['Sheets help', 'https://support.google.com/docs'],
  ['Automate with Apps Script', 'https://developers.google.com/apps-script/guides/sheets'],
  ['My Apps Script projects', 'https://script.google.com']]);
addToMenu('Download', 'Use your downloaded file', [
  ['Read CSV with pandas', 'https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html'],
  ['Understand JSON', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON'],
  ['Practise in Colab', 'https://colab.research.google.com'],
  ['Free pandas course', 'https://www.kaggle.com/learn/pandas']]);
addToMenu('Share data', 'Learn and earn', [
  ['Kaggle Learn', 'https://www.kaggle.com/learn'],
  ['Kaggle datasets (check licence)', 'https://www.kaggle.com/datasets'],
  ['Paid writing list', 'https://github.com/skillsch/paid-tech-writing'],
  ['YouTube earning rules', 'https://support.google.com/youtube/answer/72851'],
  ['Canva Creators', 'https://www.canva.com/creators/']]);

const GUIDE = `# Learn and earn with my data

## 7 days
1. Pick one problem a shop, school or coaching centre has.
2. Make a sample sheet with made-up data. https://sheets.google.com
3. Learn pandas basics. https://www.kaggle.com/learn/pandas
4. Answer three questions from the sample in Colab. https://colab.research.google.com
5. Make one chart and a short explanation.
6. Show it to 5 people. Write down what they ask for.
7. Offer a small paid setup. Agree the work and price in writing.

## Rules
- Never share real student or customer data without permission.
- Check the licence of every dataset and design.
- Record money only after you receive it.
`;
const shareMenu = [...document.querySelectorAll('header .dropdown-toggle')].find(b => b.textContent.trim() === 'Share data')?.nextElementSibling;
if (shareMenu) {
  const item = document.createElement('li');
  item.innerHTML = '<button type="button" class="dropdown-item">⬇ Download learn and earn guide</button>';
  item.firstChild.onclick = () => saveAs('learn-and-earn-guide.md', new Blob([GUIDE], { type: 'text/markdown' }));
  shareMenu.prepend(item);
}
