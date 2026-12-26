// Side menu that hides and shows, collapsible groups, and phone fixes. Load LAST.
document.head.insertAdjacentHTML('beforeend', `<style>
#rail{position:fixed;inset:0 auto 0 0;width:56px;z-index:30;background:var(--card);border-right:1px solid var(--line);display:flex;flex-direction:column;align-items:center;gap:8px;padding-top:12px}
#rail button{width:40px;height:40px;border:0;border-radius:10px;background:none;color:var(--ink);font-size:20px}
#rail button:hover,#rail button:focus-visible{background:var(--line)}
#mbar{display:none}
.side nav summary{display:flex;justify-content:space-between;cursor:pointer;list-style:none;font-size:11px;font-weight:700;text-transform:uppercase;opacity:.65;margin:14px 8px 4px}
.side nav summary::after{content:"+"}.side nav details[open]>summary::after{content:"−"}
.side nav details>a{margin-left:10px}
@media (min-width:769px){
  body{padding-left:56px}
  body.nav-closed .side{display:none}
  body.nav-closed .app{grid-template-columns:minmax(0,1fr)}
}
@media (max-width:768px){
  #rail{display:none}
  #mbar{display:flex;align-items:center;justify-content:center;position:fixed;inset:0 0 auto 0;height:54px;z-index:38;background:var(--card);border-bottom:1px solid var(--line);font-weight:700}
  main{padding-top:66px!important}
  header .dropdown>.btn{font-size:12px!important;padding-inline:2px;overflow:hidden;text-overflow:ellipsis}
  .btn-group>.btn{white-space:nowrap;font-size:14px}
  #drive .form-select,#drive input[type=search]{flex:1 1 45%;width:auto!important}
  #drive [data-act=close],#drive [data-act=all],#drive a.btn{flex:1 1 45%;margin-left:0!important}
  #insights{grid-template-columns:minmax(0,1fr)}
}</style>`);

// Turn the group titles into open/close sections
const menuNav = document.querySelector('.side nav');
menuNav.querySelectorAll('.group').forEach(title => {
  const section = document.createElement('details');
  section.open = true;
  const summary = Object.assign(document.createElement('summary'), { textContent: title.textContent });
  const inside = [];
  for (let n = title.nextElementSibling; n && n.tagName === 'A'; n = n.nextElementSibling) inside.push(n);
  section.append(summary, ...inside);
  title.replaceWith(section);
});

// Narrow icon bar on computers, top bar on phones
const rail = document.createElement('div');
rail.id = 'rail';
const railBtn = (symbol, label, run) => {
  const b = Object.assign(document.createElement('button'), { type: 'button', textContent: symbol, title: label, onclick: run });
  b.setAttribute('aria-label', label);
  rail.append(b);
  return b;
};
const setSide = closed => {
  document.body.classList.toggle('nav-closed', closed);
  menuToggle.setAttribute('aria-expanded', !closed);
  keep('mi-nav-closed', closed);
};
const menuToggle = railBtn('☰', 'Show or hide menu', () => setSide(!document.body.classList.contains('nav-closed')));
[['⌂', 'Overview'], ['✎', 'Work'], ['▤', 'Resources'], ['⚙', 'Administration']].forEach(([symbol, name]) => railBtn(symbol, name, () => {
  setSide(false);
  menuNav.querySelectorAll('details').forEach(d => d.open = d.firstChild.textContent === name);
}));
const mbar = Object.assign(document.createElement('div'), { id: 'mbar', textContent: 'Mind Ignite' });
document.body.append(rail, mbar);
setSide(load('mi-nav-closed', false));
