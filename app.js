const KEY = 'mi-dashboard-v1', PER = 5;
let GOAL = 10000;
try { GOAL = Number(localStorage.getItem('mi-goal')) || GOAL; } catch (e) {}
const sample = {
  blog: [['Python basics for students', 100, 1200], ['SQL in daily life', 70, 450], ['What is FastAPI', 40, 0],
         ['AI tools for teachers', 90, 800], ['Statistics with cricket', 20, 0], ['Build a chatbot', 60, 300]],
  ai: [['Prompt writing workshop', 100, 2500], ['Python for data class', 75, 1500], ['Machine learning intro', 30, 0]]
};
const toItems = a => a.map(([title, progress, earned]) => ({ title, progress, earned, done: progress === 100 }));
let data = { blog: toItems(sample.blog), ai: toItems(sample.ai) };
try { data = JSON.parse(localStorage.getItem(KEY)) || data; } catch (e) {}
let tab = 'blog', page = 1;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} };

const now = new Date();
for (let i = 0; i < 6; i++) {
  const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
  $('#month').add(new Option(d.toLocaleString('en', { month: 'long', year: 'numeric' }),
    `${d.getFullYear()}-${d.getMonth()}`));
}
const thisMonth = $('#month').value;
Object.values(data).flat().forEach(x => x.month ??= thisMonth);

function render() {
  const list = data[tab].filter(x => x.month === $('#month').value);
  const earned = list.reduce((s, x) => s + x.earned, 0);
  const done = list.filter(x => x.done).length;
  const avg = list.length ? Math.round(list.reduce((s, x) => s + x.progress, 0) / list.length) : 0;
  const pct = Math.min(100, Math.round(earned / GOAL * 100));
  const blog = tab === 'blog';

  $('#info').innerHTML = [['Work type', blog ? 'Blog writing' : 'AI training'], ['Average progress', avg + '%'],
    [blog ? 'Published' : 'Completed', `${done} of ${list.length}`], ['Earned', '₹' + earned.toLocaleString('en-IN')]]
    .map(([k, v]) => `<div><small class="text-secondary">${k}</small><br><b>${v}</b></div>`).join('');
  $('#sources').innerHTML = (blog ? ['Ads (AdSense)', 'Affiliate links', 'Paid guest posts'] : ['Live classes', 'Recorded course', 'School workshops'])
    .map(s => `<div class="border-bottom py-2">${s}</div>`).join('');
  $('#gauge').style.setProperty('--p', pct);
  $('#pct').textContent = pct + '%';
  $('#goalText').textContent = `of ₹${GOAL.toLocaleString('en-IN')}`;
  $('#countLabel').textContent = blog ? 'Blog posts' : 'Training sessions';
  $('#count').textContent = list.length;
  const max = Math.max(1, ...list.map(x => x.earned));
  $('#spark').setAttribute('points', list.map((x, i) => `${i * 120 / Math.max(1, list.length - 1)},${38 - x.earned / max * 34}`).join(' '));
  $('#tableTitle').textContent = blog ? 'My blog posts' : 'My AI training';

  const pages = Math.max(1, Math.ceil(list.length / PER));
  page = Math.min(page, pages);
  $('#rows').innerHTML = list.slice((page - 1) * PER, page * PER).map((x, i) => {
    const id = data[tab].indexOf(x), color = x.progress >= 70 ? 'success' : x.progress >= 40 ? 'warning' : 'danger';
    return `<tr><td>${(page - 1) * PER + i + 1}</td><td>${esc(x.title)}</td>
      <td><div class="tw-flex tw-items-center tw-gap-2"><div class="progress"><div class="progress-bar bg-${color}" style="width:${x.progress}%"></div></div>${x.progress}%</div></td>
      <td><div class="form-check form-switch"><input class="form-check-input" type="checkbox" data-done="${id}" ${x.done ? 'checked' : ''}><label>${x.done ? 'Done' : 'Pending'}</label></div></td>
      <td>${x.earned.toLocaleString('en-IN')}</td><td><button class="btn btn-sm btn-link text-danger" data-del="${id}">Delete</button></td></tr>`;
  }).join('') || '<tr><td colspan="6">Nothing for this month yet. Add your first item below.</td></tr>';
  $('#total').textContent = `Total ${list.length} items`;
  $('#pages').innerHTML = Array.from({ length: pages }, (_, i) =>
    `<li class="page-item ${i + 1 === page ? 'active' : ''}"><button class="page-link" data-page="${i + 1}">${i + 1}</button></li>`).join('');
}

document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.tab) {
    tab = b.dataset.tab; page = 1;
    document.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('active', x === b));
  } else if (b.dataset.page) page = +b.dataset.page;
  else if (b.dataset.del && confirm('Delete this item?')) { data[tab].splice(+b.dataset.del, 1); save(); }
  else if (b.id === 'theme') {
    const r = document.documentElement;
    r.dataset.bsTheme = r.dataset.bsTheme === 'dark' ? 'light' : 'dark';
  }
  render();
});
document.addEventListener('change', e => {
  if (e.target.dataset.done) { data[tab][+e.target.dataset.done].done = e.target.checked; save(); }
  else if (e.target.id === 'month') page = 1;
  else return;
  render();
});
$('#add').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  data[tab].push({ title: f.get('title'), progress: +f.get('progress'), earned: +f.get('earned'),
    done: +f.get('progress') === 100, month: $('#month').value });
  save(); e.target.reset(); render();
});
if (matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.dataset.bsTheme = 'dark';
render();
