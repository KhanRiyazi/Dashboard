const ROADMAP = [
  ['1. Local vendor helper', 'Sell one small service: a sheet or dashboard for a shop or coaching centre.', 'Talk to 10 owners'],
  ['2. Paid freelancer', 'Turn the work into two examples and get reviews.', 'Finish 3 paid jobs'],
  ['3. Trainer', 'Run a small paid workshop on a skill you already teach.', 'Fill one batch'],
  ['4. Product owner', 'Package repeated work as a template, course or monthly service.', '5 repeat customers'],
  ['5. Entrepreneur', 'Register the business, track profit, get help with delivery.', 'Income for 6 months in a row'],
  ['6. Steady monthly income', 'Offer support plans for your sheets and dashboards.', '10 monthly clients'],
  ['7. Small team', 'Write your process down and hire one part-time helper.', 'Deliver 2 jobs through a helper'],
  ['8. Bigger market', 'Approach schools and businesses outside your city.', '3 clients from new places']
];
// Official pages and channels for each step, in the same order
const HELP = [
  [['Udyam registration', 'https://udyamregistration.gov.in'], ['Apps Script guide', 'https://developers.google.com/apps-script'], ['Workspace developers (video)', 'https://www.youtube.com/@googleworkspacedevs']],
  [['Upwork resources (blog)', 'https://www.upwork.com/resources'], ['Fiverr', 'https://www.fiverr.com'], ['freeCodeCamp (video)', 'https://www.youtube.com/@freecodecamp']],
  [['YouTube Creators (video)', 'https://www.youtube.com/@YouTubeCreators'], ['YouTube blog', 'https://blog.youtube'], ['Google Meet', 'https://meet.google.com']],
  [['Search Central blog', 'https://developers.google.com/search/blog'], ['Search Central (video)', 'https://www.youtube.com/@googlesearchcentral'], ['AdSense', 'https://adsense.google.com']],
  [['Startup India', 'https://www.startupindia.gov.in'], ['MeitY Startup Hub', 'https://msh.meity.gov.in'], ['MSME Helpline (private, video)', 'https://www.youtube.com/@msmehelpline']],
  [['myScheme', 'https://www.myscheme.gov.in']],
  [['National Career Service', 'https://www.ncs.gov.in']],
  [['Government e-Marketplace', 'https://gem.gov.in']]
];
const FLOW = [['Internshala', 'https://internshala.com'], ['Upwork', 'https://www.upwork.com'], ['Fiverr', 'https://www.fiverr.com'],
  ['Freelancer', 'https://www.freelancer.com'], ['Unstop contests', 'https://unstop.com'], ['Devpost hackathons', 'https://devpost.com'],
  ['National Career Service', 'https://www.ncs.gov.in'], ['Government e-Marketplace', 'https://gem.gov.in'],
  ['Udyam registration', 'https://udyamregistration.gov.in'], ['Startup India', 'https://www.startupindia.gov.in'], ['myScheme', 'https://www.myscheme.gov.in']];

document.querySelector('#ticker').innerHTML = [...FLOW, ...FLOW].map(x => link(...x)).join('');
document.head.insertAdjacentHTML('beforeend', `<style>
.ticker{overflow:hidden;white-space:nowrap}#ticker{display:inline-block;animation:flow 90s linear infinite}
.ticker:hover #ticker,.ticker:focus-within #ticker{animation-play-state:paused}
@keyframes flow{to{transform:translateX(-50%)}}
@media (prefers-reduced-motion:reduce){.ticker{overflow-x:auto}#ticker{animation:none}}</style>`);

let steps = load('mi-roadmap', []);
function showMentor() {
  const next = ROADMAP.findIndex((_, i) => !steps[i]);
  dlg.innerHTML = `<h2>Mentor and roadmap</h2>
    <p class="box">${next < 0 ? 'All steps are done. Set a bigger income goal.' : 'Do this next: <b>' + ROADMAP[next][2] + '</b>'}</p>` +
    `<label class="d-block mb-2">Monthly income goal (₹)<input class="form-control" type="number" min="1000" step="1000" data-goal value="${GOAL}"></label>` +
    ROADMAP.map(([t, d, g], i) => `<label class="d-block border-bottom py-2"><input type="checkbox" class="form-check-input me-2" data-step="${i}" ${steps[i] ? 'checked' : ''}><b>${t}</b><br><small>${d} Goal: ${g}.</small></label><div>${HELP[i].map(x => link(...x)).join('')}</div>`).join('') +
    '<p class="mt-2 mb-0"><small>Never pay a fee to get a job, and never share an OTP or bank password.</small></p>' + closeBtn;
}
dlg.addEventListener('change', e => {
  if ('goal' in e.target.dataset) {
    GOAL = Math.max(1000, +e.target.value || 10000); keep('mi-goal', GOAL); render(); return;
  }
  if (!e.target.dataset.step) return;
  steps[e.target.dataset.step] = e.target.checked;
  keep('mi-roadmap', steps);
  showMentor();
});
addNav('🧭 Mentor roadmap', showMentor);
