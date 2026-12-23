// Paste your Apps Script web app URL (ends in /exec)
const API_URL = 'https://script.google.com/macros/s/AKfycbzbUxr2KmSqEw9wdMZdqAWew5S7sUN7LKKv2JRtMkh6jgep5NCuWLQra-OKQunmhHH7Uw/exec';

async function callSheet(action) {
  const key = sessionStorage.getItem('mi-key') || prompt('Enter your API key');
  if (!key) return;
  try {
    const res = await fetch(API_URL, { method: 'POST', body: JSON.stringify({ key, action, data }) });
    const json = await res.json();
    if (!json.ok) throw new Error(json.error);
    sessionStorage.setItem('mi-key', key);
    if (action === 'load') {
      if (!json.data.blog.length && !json.data.ai.length) return alert('The Sheet is empty. Save first.');
      data = json.data; save(); render();
    }
    alert(action === 'load' ? 'Loaded from Sheet' : `Saved ${json.count} rows to ${action === 'mysql' ? 'MySQL' : 'Sheet'}`);
  } catch (err) {
    sessionStorage.removeItem('mi-key');
    alert('Sync failed: ' + err.message);
  }
}

[['Save to Sheet', 'save'], ['Load from Sheet', 'load']].forEach(([label, action]) => {
  const b = document.createElement('button');
  b.className = 'btn btn-success btn-sm';
  b.textContent = label;
  b.onclick = () => (action === 'save' || confirm('Replace the data in this browser?')) && callSheet(action);
  document.querySelector('header').append(b);
});
