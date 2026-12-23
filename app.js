const KEY = 'mi-dashboard-v1', PER = 5;
let GOAL = 10000;
try { GOAL = Number(localStorage.getItem('mi-goal')) || GOAL; } catch (e) {}
let data = { blog: [], ai: [] };
try { data = JSON.parse(localStorage.getItem(KEY)) || data; } catch (e) {}
let tab = 'blog', page = 1;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} };

// Month values are "year-month", with January = 0
const today = new Date();
const thisMonth = `${today.getFullYear()}-${today.getMonth()}`;
Object.values(data).flat().forEach(x => x.month ||= thisMonth);

// FIXED: list every month that has data, so older entries are never hidden
function fillMonths() {
  const months = new Set();
  for (let i = 0; i < 6; i++) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    months.add(`${d.getFullYear()}-${d.getMonth()}`);
  }
  Object.values(data).flat().forEach(x => /^\d{4}-\d{1,2}$/.test(x.month) || (x.month = thisMonth));
  Object.values(data).flat().forEach(x => months.add(x.month));
  const chosen = $('#month').value || thisMonth;
  const order = m => m.split('-')[0] * 12 + Number(m.split('-')[1]);
  $('#month').replaceChildren(...[...months].sort((a, b) => order(b) - order(a)).map(m => {
    const [y, n] = m.split('-').map(Number);
    return new Option(new Date(y, n, 1).toLocaleString('en', { month: 'long', year: 'numeric' }), m);
  }));
  $('#month').value = months.has(chosen) ? chosen : thisMonth;
}

function render() {
  fillMonths();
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
  const allTime = Object.values(data).flat().reduce((s, x) => s + x.earned, 0);
  $('#total').textContent = `${list.length} items this month. All-time earned ₹${allTime.toLocaleString('en-IN')}`;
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
