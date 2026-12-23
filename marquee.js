// Icons come from the Simple Icons package: [icon, small name, link]
const ICONS = [
  ['upwork', 'Upwork', 'https://www.upwork.com'], ['fiverr', 'Fiverr', 'https://www.fiverr.com'],
  ['freelancer', 'Freelancer', 'https://www.freelancer.com'], ['youtube', 'YouTube', 'https://www.youtube.com/@YouTubeCreators'],
  ['googleadsense', 'AdSense', 'https://adsense.google.com'], ['blogger', 'Blogger', 'https://www.blogger.com'],
  ['medium', 'Medium', 'https://medium.com'], ['udemy', 'Udemy', 'https://www.udemy.com'],
  ['github', 'GitHub', 'https://github.com/KhanRiyazi'], ['kaggle', 'Kaggle', 'https://www.kaggle.com'],
  ['python', 'Python', 'https://docs.python.org/3/'], ['javascript', 'JavaScript', 'https://developer.mozilla.org'],
  ['mysql', 'MySQL', 'https://dev.mysql.com/doc/']
];
const item = ([icon, name, url], copy) => `<a href="${url}" target="_blank" rel="noopener" ${copy ? 'tabindex="-1" aria-hidden="true"' : ''}>
  <img src="https://cdn.jsdelivr.net/npm/simple-icons@13.21.0/icons/${icon}.svg" alt="" width="40" height="40"><span>${name}</span></a>`;
document.querySelector('#ticker').innerHTML = ICONS.map(x => item(x)).join('') + ICONS.map(x => item(x, true)).join('');
document.head.insertAdjacentHTML('beforeend', `<style>
#ticker{display:inline-flex}
#ticker a{display:flex;flex-direction:column;align-items:center;gap:4px;width:92px;font-size:12px;color:var(--ink);text-decoration:none}
[data-bs-theme="dark"] #ticker img{filter:invert(1)}</style>`);
document.querySelector('#pause').onclick = e => {
  const s = document.querySelector('#ticker').style;
  const stopped = s.animationName === 'none';
  s.animationName = stopped ? '' : 'none';
  document.querySelector('.ticker').style.overflowX = stopped ? '' : 'auto';
  e.target.textContent = stopped ? 'Stop moving icons' : 'Move icons';
};
