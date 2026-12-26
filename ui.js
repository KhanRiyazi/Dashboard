// "My data" opens inside the page like the other tabs, and a formal side menu. Load LAST.
document.head.insertAdjacentHTML('beforeend', `<style>
main #drive{display:none}
main.show-drive>:not(header):not(.btn-group):not(#drive){display:none!important}
main.show-drive #drive{display:block;position:static;width:100%;max-width:100%;height:auto;max-height:none;min-height:60vh;margin:0}
.side nav .group{display:block;font-size:11px;font-weight:600;opacity:.6;margin:16px 12px 4px}
.side nav a{border-left:3px solid transparent;border-radius:4px;padding:7px 12px}
.side nav a.on{border-left-color:#1570ef}
#wsBtn{border-radius:8px;border:1px solid var(--line);background:transparent;text-align:center}</style>`);

// ---------- My data as a page section ----------
const main = document.querySelector('main');
const tabs = document.querySelector('.btn-group');
tabs.after(drive);
const nav = document.querySelector('.side nav');
const links = [...nav.querySelectorAll('a')];
const byName = text => links.find(a => a.textContent.includes(text));

function showSection(on) {
  main.classList.toggle('show-drive', on);
  drive.toggleAttribute('open', on);
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', !on && b.dataset.tab === tab));
  dataBtn.classList.toggle('active', on);
  nav.querySelectorAll('a').forEach(a => a.classList.remove('on'));
  (on ? byName('My data') : byName('Dashboard')).classList.add('on');
}
drive.showModal = () => showSection(true);
drive.close = () => showSection(false);
tabs.addEventListener('click', e => { if (e.target.dataset.tab) showSection(false); });

// ---------- Formal side menu ----------
const files = byName('My files');
files.textContent = 'My data';
const gdrive = byName('Google Drive');
Object.assign(gdrive, { href: 'https://drive.google.com', target: '_blank', rel: 'noopener', onclick: null });
const GROUPS = [['Overview', ['Dashboard', 'My data']], ['Work', ['Blog and training list', 'Add new', 'Add work or link']],
  ['Resources', ['Library', 'My links', 'Mentor roadmap', 'Journalism', 'Google Drive']], ['Administration', ['Admin data', 'Main site']]];
const LABELS = { 'Blog and training list': 'Work list', 'Add new': 'New entry', 'Add work or link': 'Quick add', 'Mentor roadmap': 'Roadmap' };
const ordered = GROUPS.map(([group, names]) => [group, names.map(n => [n, byName(n)]).filter(x => x[1])]);
nav.textContent = '';
ordered.forEach(([group, list]) => {
  nav.append(Object.assign(document.createElement('span'), { className: 'group', textContent: group }));
  list.forEach(([name, a]) => { a.textContent = LABELS[name] || name; nav.append(a); });
});
links.splice(0, links.length, ...nav.querySelectorAll('a'));
document.querySelector('#wsBtn').textContent = 'Workspaces';
nav.addEventListener('click', e => {
  const href = e.target.closest('a')?.getAttribute('href');
  if (href === '#top' || href === '#data' || href === '#add') showSection(false);
});
drive.querySelector('[data-act=close]').textContent = 'Back to dashboard';
dataBtn.className = 'btn btn-outline-primary'; // same style as the other tabs
dataBtn.textContent = 'My data';
