// Phone menu and tab order. Load LAST.
document.querySelector('[data-tab="ai"]').after(dataBtn); // Blog writing | AI training | My data

document.head.insertAdjacentHTML('beforeend', `<style>
#burger,#shade{display:none}
@media (max-width:768px){
  #burger{display:inline-block;position:fixed;top:8px;left:8px;z-index:41}
  main{padding-top:54px!important}
  .side{position:fixed;top:0;bottom:0;left:0;width:260px;z-index:40;overflow-y:auto;padding:58px 12px 20px!important;
    transform:translateX(-100%);visibility:hidden;transition:transform .2s,visibility .2s}
  .side nav{display:block!important;white-space:normal!important}
  body.menu .side{transform:none;visibility:visible}
  body.menu #shade{display:block;position:fixed;inset:0;background:#0008;z-index:39}
}</style>`);
const burger = Object.assign(document.createElement('button'), { type: 'button', id: 'burger', className: 'btn btn-primary', textContent: '☰' });
burger.setAttribute('aria-label', 'Menu');
const shade = Object.assign(document.createElement('div'), { id: 'shade' });
document.body.append(burger, shade);
const setMenu = open => {
  document.body.classList.toggle('menu', open);
  burger.textContent = open ? '✕' : '☰';
  burger.setAttribute('aria-expanded', open);
};
burger.onclick = () => setMenu(!document.body.classList.contains('menu'));
shade.onclick = () => setMenu(false);
document.querySelector('.side').addEventListener('click', e => { if (e.target.closest('a, #wsBtn')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
