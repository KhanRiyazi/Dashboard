// Adds: two drop-down menus, Share data, earning links and a "How to earn" guide per entry.
// Load this file LAST in index.html. No other file needs to change.
const SOURCES = {
  blog: [['Ads (AdSense)', 'https://support.google.com/adsense/answer/9724', 'Check the rules before you apply'],
    ['Affiliate links', 'https://affiliate-program.amazon.in', 'Join, then disclose every affiliate link'],
    ['Paid guest posts', 'https://www.civo.com/write-for-us', 'Pitch an idea; paid if accepted and published'],
    ['More paid writing programs', 'https://github.com/skillsch/paid-tech-writing', 'Community list; confirm each is open']],
  ai: [['Live classes', 'https://preply.com', 'Offer one clear topic'],
    ['Recorded course', 'https://www.udemy.com/teaching/', 'Start with a short course'],
    ['School workshops', 'https://forms.google.com', 'Make a registration form and visit schools']]
};
// [words in the title, where to learn]
const GUIDES = [
  [/fastapi/i, 'https://fastapi.tiangolo.com/tutorial/'],
  [/sql/i, 'https://www.kaggle.com/learn/intro-to-sql'],
  [/statistic/i, 'https://www.khanacademy.org/math/statistics-probability'],
  [/chatbot|prompt/i, 'https://ai.google.dev/gemini-api/docs'],
  [/machine learning/i, 'https://www.kaggle.com/learn/intro-to-machine-learning'],
  [/teacher/i, 'https://grow.google/'],
  [/python/i, 'https://docs.python.org/3/tutorial/']
];

function showGuide(title) {
  const found = GUIDES.find(([words]) => words.test(title));
  const learn = found ? found[1] : 'https://www.google.com/search?q=' + encodeURIComponent(title + ' tutorial');
  dlg.innerHTML = `<h2>How to earn from: ${esc(title)}</h2><ol>
    <li>${link('Learn the topic', learn)}</li>
    <li>Make one small example that solves a real problem.</li>
    <li>Write it in simple words. ${link('Publish on Blogger', 'https://www.blogger.com')}</li>
    <li>Ask 5 people who need it. Offer a paid class or setup.</li>
    <li>Or pitch a new, unpublished article: ${link('Paid writing list', SOURCES.blog[3][1])}</li>
    <li>Enter money in this dashboard only after you receive it.</li></ol>` + closeBtn;
  dlg.showModal();
}

function decorate() {
  $('#sources').innerHTML = SOURCES[tab].map(([n, u, note]) =>
    `<div class="border-bottom py-2"><a href="${u}" target="_blank" rel="noopener">${n} ↗</a><br><small class="text-secondary">${note}</small></div>`).join('');
  document.querySelectorAll('#rows [data-del]').forEach(del => {
    del.closest('tr').cells[1].insertAdjacentHTML('beforeend',
      `<br><button type="button" class="btn btn-link btn-sm p-0" data-guide="${del.dataset.del}">How to earn</button>`);
  });
}
const baseRender = render;
render = () => { baseRender(); decorate(); };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-guide]');
  if (b) showGuide(data[tab][+b.dataset.guide].title);
});

// Drop-down menus: the existing buttons are moved inside them
function menu(label, style, items) {
  const box = document.createElement('div');
  box.className = 'dropdown';
  box.innerHTML = `<button type="button" class="btn ${style} btn-sm dropdown-toggle" data-bs-toggle="dropdown">${label}</button><ul class="dropdown-menu"></ul>`;
  items.forEach(item => {
    item.className = 'dropdown-item';
    const li = document.createElement('li');
    li.append(item);
    box.lastElementChild.append(li);
  });
  document.querySelector('header').insertBefore(box, status);
}
const byText = text => [...document.querySelectorAll('header button')].find(b => b.textContent === text);
const action = (text, run) => Object.assign(document.createElement('button'), { type: 'button', textContent: text, onclick: run });
menu('Google Sheet', 'btn-success', [byText('Save to Sheet'), byText('Load from Sheet')]);
menu('Download', 'btn-outline-success', [byText('Export CSV'), byText('Download backup')]);
menu('Share data', 'btn-primary', [
  action('Copy Sheet to MySQL', () => callSheet('mysql')),
  action('Open Google Colab (Python)', () => window.open('https://colab.research.google.com', '_blank', 'noopener'))
]);
render();
