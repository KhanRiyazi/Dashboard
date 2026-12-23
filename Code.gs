// Apps Script: bind to a Google Sheet.
// Project Settings > Script properties: add API_KEY = a long secret of your choice.
const COLS = ['tab', 'title', 'progress', 'earned', 'done', 'month'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const req = JSON.parse(e.postData.contents);
    const key = PropertiesService.getScriptProperties().getProperty('API_KEY');
    if (!key || req.key !== key) return out({ ok: false, error: 'Wrong key' });
    lock.waitLock(10000);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName('data') || ss.insertSheet('data');

    if (req.action === 'mysql') return out(toMysql(sh));

    if (req.action === 'save') {
      const rows = [];
      ['blog', 'ai'].forEach(t => (req.data[t] || []).forEach(x => {
        const title = String(x.title);
        rows.push([t, /^[=+\-@]/.test(title) ? "'" + title : title,
          Number(x.progress) || 0, Number(x.earned) || 0, x.done === true, x.month]);
      }));
      if (!rows.length) return out({ ok: false, error: 'Nothing to save' });
      sh.clearContents();
      sh.getRange('F:F').setNumberFormat('@'); // keep month as text
      sh.getRange(1, 1, rows.length + 1, COLS.length).setValues([COLS, ...rows]);
      return out({ ok: true, count: rows.length });
    }

    const data = { blog: [], ai: [] };
    sh.getDataRange().getValues().slice(1).forEach(r => {
      if (data[r[0]]) data[r[0]].push({ title: String(r[1]), progress: Number(r[2]),
        earned: Number(r[3]), done: r[4] === true, month: String(r[5]) });
    });
    return out({ ok: true, data });
  } catch (err) {
    return out({ ok: false, error: err.message });
  } finally {
    lock.releaseLock();
  }
}

const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

// Script properties needed: DB_URL (jdbc:mysql://HOST:PORT/DATABASE), DB_USER, DB_PASS
function toMysql(sh) {
  const p = PropertiesService.getScriptProperties().getProperties();
  const rows = sh.getDataRange().getValues().slice(1);
  if (!rows.length) return { ok: false, error: 'Sheet is empty' };
  const db = Jdbc.getConnection(p.DB_URL, p.DB_USER, p.DB_PASS);
  try {
    db.createStatement().execute('CREATE TABLE IF NOT EXISTS dashboard_items (tab VARCHAR(10), ' +
      'title VARCHAR(500), progress INT, earned DECIMAL(12,2), done BOOLEAN, month VARCHAR(10))');
    db.setAutoCommit(false);
    db.createStatement().execute('DELETE FROM dashboard_items');
    const st = db.prepareStatement('INSERT INTO dashboard_items VALUES (?,?,?,?,?,?)');
    rows.forEach(r => {
      st.setString(1, r[0]); st.setString(2, String(r[1])); st.setInt(3, Number(r[2]));
      st.setDouble(4, Number(r[3])); st.setBoolean(5, r[4] === true); st.setString(6, String(r[5]));
      st.addBatch();
    });
    st.executeBatch();
    db.commit();
    return { ok: true, count: rows.length };
  } finally {
    db.close();
  }
}

// Run this once from the editor to give permission and check your setup.
function testSetup() {
  const p = PropertiesService.getScriptProperties().getProperties();
  Logger.log('Sheet: ' + SpreadsheetApp.getActiveSpreadsheet().getName());
  Logger.log('API_KEY set: ' + Boolean(p.API_KEY));
  if (!p.DB_URL) return Logger.log('MySQL not set up (optional)');
  Jdbc.getConnection(p.DB_URL, p.DB_USER, p.DB_PASS).close();
  Logger.log('MySQL connected');
}
