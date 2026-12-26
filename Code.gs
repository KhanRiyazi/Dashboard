/**
 * Mind Ignite backend v7. ALL dashboard data is kept in this Google Sheet.
 * Tabs: data (work and earnings), links, library, settings, backup.
 * >>> Script properties: API_KEY. For MySQL also DB_URL, DB_USER, DB_PASS (DB_CA optional)
 * >>> After pasting: Deploy > Manage deployments > pencil > New version > Deploy
 */
const VERSION = 'v7';
const TABS = {
  data: ['tab', 'title', 'progress', 'earned', 'done', 'month'],
  links: ['name', 'url'],
  library: ['name', 'url', 'note'],
  settings: ['name', 'value'],
  workspaces: ['workspace', 'name', 'url']
};

function doGet() {
  return out({ ok: true, version: VERSION });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const req = JSON.parse(e.postData.contents);
    const key = (prop('API_KEY') || '').trim();
    if (!key || String(req.key).trim() !== key) return out({ ok: false, error: 'Wrong key' });
    lock.waitLock(10000);
    if (req.action === 'save') return out(saveAll(req));
    if (req.action === 'load') return out(loadAll());
    if (req.action === 'mysql') return out(toMysql());
    return out({ ok: false, error: 'Unknown action: ' + req.action });
  } catch (err) {
    return out({ ok: false, error: err.message });
  } finally {
    lock.releaseLock();
  }
}

function sheet(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(name) || ss.insertSheet(name);
}
function read(name) {
  return sheet(name).getDataRange().getValues().slice(1).filter(r => String(r[0]) !== '');
}
function write(name, rows) {
  const sh = sheet(name);
  // FIXED: every row gets the exact column count and fits the cell size limit
  const fit = r => TABS[name].map((_, i) => typeof r[i] === 'string' ? r[i].slice(0, 45000) : (r[i] === undefined ? '' : r[i]));
  const all = [TABS[name], ...rows.map(fit)];
  sh.clearContents();
  sh.getRange(1, 1, all.length, TABS[name].length).setValues(all);
}
const asText = v => "'" + String(v == null ? '' : v); // no formulas, no date changes
const revision = () => Number(prop('REV') || 0);

function saveAll(req) {
  if (!req.data) return { ok: false, error: 'No data received' };
  // Stops an old phone or laptop from overwriting newer data
  if (revision() && Number(req.rev) !== revision()) {
    return { ok: false, error: 'The Sheet has newer data. Click Load from Sheet first.' };
  }
  backup();
  const items = [];
  ['blog', 'ai'].forEach(t => (req.data[t] || []).forEach(x => items.push([t, asText(x.title),
    Number(x.progress) || 0, Number(x.earned) || 0, x.done === true, asText(x.month)])));
  // Best order: newest month first, then type, then title
  const monthNo = m => { const p = m.slice(1).split('-'); return p[0] * 12 + Number(p[1]); };
  items.sort((a, b) => monthNo(b[5]) - monthNo(a[5]) || a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]));
  write('data', items);
  const x = req.extra;
  if (x) { // FIXED: a request without these no longer erases them
  write('links', Object.keys(x.links || {}).sort().map(n => [asText(n), asText(x.links[n])]));
  write('library', (x.library || []).map(r => r.slice(0, 3).map(asText)));
  write('settings', [['goal', asText(x.goal)], ['steps', asText(JSON.stringify(x.steps || []))],
    ['saved_at', asText(new Date().toISOString())]]);
  if (Array.isArray(x.workspaces)) { // one row per link; an empty workspace keeps one blank row
    write('workspaces', x.workspaces.flatMap(w => (w.files.length ? w.files : [['', '']])
      .map(f => [asText(w.name), asText(f[0]), asText(f[1])])));
  }
  }
  const rev = revision() + 1;
  PropertiesService.getScriptProperties().setProperty('REV', String(rev));
  SpreadsheetApp.flush(); // finish writing before the lock is released
  return { ok: true, count: items.length, rev: rev, workspaces: read('workspaces').length };
}

function loadAll() {
  const data = { blog: [], ai: [] };
  read('data').forEach(r => {
    const t = String(r[0]).trim().toLowerCase(); // FIXED: "Blog" typed by hand is not lost
    if (data[t]) data[t].push({ title: String(r[1]), progress: Number(r[2]) || 0,
      earned: Number(r[3]) || 0, done: String(r[4]).toUpperCase() === 'TRUE', month: monthText(r[5]) });
  });
  const set = {};
  read('settings').forEach(r => set[r[0]] = String(r[1]));
  const links = {};
  read('links').forEach(r => links[r[0]] = String(r[1]));
  return { ok: true, rev: revision(), data: data, extra: { links: links, workspaces: loadWorkspaces(),
    library: read('library').map(r => r.map(String)),
    goal: Number(set.goal) || 0, steps: parseList(set.steps) } };
}

// Rebuilds [{name, files: [[name, url]]}]; undefined if never saved
function loadWorkspaces() {
  if (!sheet('workspaces').getLastRow()) return undefined;
  const list = [];
  read('workspaces').forEach(r => {
    let w = list.find(x => x.name === String(r[0]));
    if (!w) list.push(w = { name: String(r[0]), files: [] });
    if (r[1] || r[2]) w.files.push([String(r[1]), String(r[2])]);
  });
  return list;
}

// FIXED: a date typed in the Sheet becomes "year-month" (January = 0)
function monthText(v) {
  return v instanceof Date ? v.getFullYear() + '-' + v.getMonth() : String(v);
}

// FIXED: an edited settings cell no longer breaks Load
function parseList(text) {
  try { return JSON.parse(text || '[]') || []; } catch (e) { return []; }
}

// Keeps the last 30 copies of what was in the Sheet before each save
function backup() {
  const snapshot = {};
  Object.keys(TABS).forEach(n => snapshot[n] = read(n));
  if (!Object.values(snapshot).some(rows => rows.length)) return; // FIXED: links are backed up too
  const sh = sheet('backup');
  const parts = JSON.stringify(snapshot).match(/[\s\S]{1,45000}/g); // cell size limit
  sh.appendRow([new Date(), ...parts.map(asText)]);
  if (sh.getLastRow() > 30) sh.deleteRow(1);
}

// Run from the editor to undo the last save
function restoreLastBackup() {
  const sh = sheet('backup');
  if (!sh.getLastRow()) return Logger.log('No backup yet');
  const row = sh.getRange(sh.getLastRow(), 1, 1, sh.getLastColumn()).getValues()[0];
  const snapshot = JSON.parse(row.slice(1).join(''));
  Object.keys(TABS).filter(n => snapshot[n]).forEach(n => write(n, snapshot[n].map(r =>
    r.map(v => typeof v === 'string' ? asText(v) : v))));
  PropertiesService.getScriptProperties().setProperty('REV', String(revision() + 1));
  Logger.log('Restored the copy from ' + row[0] + '. Now click Load from Sheet.');
}

const SQL = {
  data: ['dashboard_items', 'tab VARCHAR(10), title VARCHAR(500), progress INT, earned DECIMAL(12,2), done BOOLEAN, month VARCHAR(10)'],
  links: ['dashboard_links', 'name VARCHAR(200), url TEXT'],
  library: ['dashboard_library', 'name VARCHAR(200), url TEXT, note TEXT'],
  settings: ['dashboard_settings', 'name VARCHAR(50), value TEXT'],
  workspaces: ['dashboard_workspaces', 'workspace VARCHAR(200), name VARCHAR(200), url TEXT']
};

function toMysql() {
  const all = {};
  Object.keys(SQL).forEach(n => all[n] = read(n));
  if (!all.data.length) return { ok: false, error: 'Sheet is empty. Click Save to Sheet first.' };
  const db = connect();
  try {
    Object.values(SQL).forEach(([table, cols]) => db.createStatement().execute(
      'CREATE TABLE IF NOT EXISTS ' + table + ' (' + cols + ') CHARACTER SET utf8mb4'));
    db.setAutoCommit(false);
    try {
      Object.keys(SQL).forEach(n => {
        const table = SQL[n][0];
        db.createStatement().execute('DELETE FROM ' + table);
        if (!all[n].length) return;
        const st = db.prepareStatement('INSERT INTO ' + table + ' (' + TABS[n].join(',') +
          ') VALUES (' + TABS[n].map(() => '?').join(',') + ')');
        all[n].forEach(r => {
          TABS[n].forEach((col, i) => {
            if (col === 'done') st.setBoolean(i + 1, String(r[i]).toUpperCase() === 'TRUE');
            else if (col === 'progress' || col === 'earned') st.setDouble(i + 1, Number(r[i]) || 0);
            else {
              const max = { tab: 10, title: 500, workspace: 200, name: n === 'settings' ? 50 : 200, month: 10 }[col];
              st.setString(i + 1, String(r[i]).slice(0, max || 16000)); // FIXED: long text no longer fails
            }
          });
          st.addBatch();
        });
        st.executeBatch();
      });
      db.commit();
    } catch (err) {
      db.rollback();
      throw err;
    }
    return { ok: true, count: all.data.length };
  } finally {
    db.close();
  }
}

// ADDED: clear messages for missing or wrong database settings
function connect() {
  const raw = prop('DB_URL');
  const user = (prop('DB_USER') || '').trim();
  const pass = prop('DB_PASS');
  if (!raw || !user || !pass) throw new Error('Add DB_URL, DB_USER and DB_PASS in Script properties');
  const url = cleanUrl(raw);
  const info = { user: user, password: pass };
  const ca = prop('DB_CA');
  if (ca) info._serverSslCertificate = pem(ca); // ADDED: for databases that require SSL
  return Jdbc.getConnection(url, info);
}

// FIXED "Connection URL is malformed": accepts mysql://user:pass@host:port/db?options
// or host:port/db, and turns it into jdbc:mysql://host:port/db
function cleanUrl(raw) {
  const text = raw.replace(/["'`\s]/g, '')
    .replace(/^(jdbc:)?(mysql(\+pymysql)?:\/\/)?/i, '')
    .split('?')[0];
  const address = text.slice(text.lastIndexOf('@') + 1); // drops user:password@
  const m = address.match(/^([A-Za-z0-9.-]+)(?::(\d+))?(?:\/([A-Za-z0-9_]*))?$/);
  if (!m || m[1] === 'HOST') throw new Error('DB_URL is wrong. Use jdbc:mysql://your-real-host:4000/test');
  if (/^(localhost|127\.0\.0\.1)$/.test(m[1])) throw new Error('DB_URL cannot be localhost. Use an online database');
  return 'jdbc:mysql://' + m[1] + ':' + (m[2] || '4000') + '/' + (m[3] || 'test');
}

// ADDED: Script properties can lose line breaks, so rebuild the certificate
function pem(text) {
  const body = text.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  return '-----BEGIN CERTIFICATE-----\n' + body.match(/.{1,64}/g).join('\n') +
    '\n-----END CERTIFICATE-----\n';
}

function prop(name) {
  return PropertiesService.getScriptProperties().getProperty(name);
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Run this once from the editor to give permission and check your setup.
function testSetup() {
  Logger.log('Sheet: ' + SpreadsheetApp.getActiveSpreadsheet().getName());
  Logger.log('API_KEY set: ' + Boolean(prop('API_KEY')));
  if (!prop('DB_URL')) return Logger.log('MySQL not set up (optional). Add DB_URL, DB_USER, DB_PASS');
  connect().close();
  Logger.log('MySQL connected');
}
