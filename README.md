# Mind Ignite earning dashboard

A dashboard for blog writing and AI training work.
Website: GitHub Pages. Data: Google Sheet through Apps Script. Optional copy: MySQL.

**Order:** 1. Sheet and Apps Script → 2. Link the website → 3. GitHub → 4. Test → 5. MySQL (optional)

## 1. Google Sheet and Apps Script
1. Open https://sheets.google.com and create a blank Sheet. Name it `Mind Ignite data`.
2. In the Sheet, click **Extensions > Apps Script**.
3. Delete the sample code, paste all of `Code.gs`, and click **Save**.
4. Open **Project Settings** (gear icon) > **Script properties** > **Add script property**.
   - Property: `API_KEY`
   - Value: your own long secret, 20 or more characters
5. Go back to **Editor**, choose `testSetup` in the function list, and click **Run**.
6. Allow the permissions. If Google says the app is not verified, and this is your own code, click **Advanced** and continue.
7. Click **Deploy > New deployment**, choose type **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
8. Click **Deploy** and copy the URL ending in `/exec`.

You do not need to create any columns. The script makes a tab called `data`.

## 2. Link the website to the Sheet
Open `sync.js` and change this line:

```js
const API_URL = 'PASTE_WEB_APP_URL';
```

Put your `/exec` URL between the quotes. Do **not** put the API key in any file.

## 3. Publish on GitHub Pages
**Option A: inside your existing site**
1. Open your `SAAS-with-Appscript` repository.
2. **Add file > Upload files**, drag in the whole `dashboard` folder, and **Commit changes**.
3. Your page: `https://khanriyazi.github.io/SAAS-with-Appscript/dashboard/`

**Option B: a new repository**
1. Create a public repository.
2. Upload the files inside the folder, so `index.html` is at the top level.
3. **Settings > Pages > Deploy from a branch > main > / (root) > Save**.
4. Wait a few minutes, then open the address shown there.

## 4. Test
1. Open your page and add one entry.
2. Click **Save to Sheet** and enter your API key.
3. Open the Sheet. The `data` tab should show your rows.
4. Click **Admin data** and enter the key. The same rows should appear.

**Save to Sheet replaces all rows in the `data` tab.** On a new phone or laptop, click **Load from Sheet** first.

Then open **My links** and save your Sheet, Apps Script and website addresses.

## 5. MySQL (optional)
You need an online MySQL database that accepts connections from Google Apps Script.

1. Add these script properties:

| Property | Example |
|---|---|
| `DB_URL` | `jdbc:mysql://HOST:PORT/DATABASE` |
| `DB_USER` | your database user |
| `DB_PASS` | your database password |

2. Run `testSetup`. The log should say `MySQL connected`.
3. **Save to Sheet**, then **My links > Copy Sheet data to MySQL**.

The rows go to the table `dashboard_items`.

The Colab notebook `sheet_to_mysql.ipynb` is a second method. It needs the Colab secrets `SHEET_URL` and `MYSQL_URL`, and writes to the table `work_items`.

## After changing Code.gs
**Deploy > Manage deployments > pencil icon > Version: New version > Deploy.**
This keeps the same URL.

## Problems
| What you see | What to do |
|---|---|
| Wrong key | Check `API_KEY` for extra spaces |
| Failed to fetch | Check the `/exec` URL and that access is **Anyone** |
| Old behaviour after a code change | Deploy a new version |
| Sheet is empty | Click **Save to Sheet** first |
| MySQL connection fails | Check host, port, user, password, SSL and allowed IP addresses |
| Page shows 404 | Check the folder name and wait a few minutes |

## Keep it safe
Never put passwords or API keys in GitHub, the website files or **My links**.
