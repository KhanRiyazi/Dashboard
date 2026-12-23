# Mind Ignite earning dashboard

A dashboard for blog writing and AI training work.

- Live site: https://khanriyazi.github.io/Dashboard/
- Data: Google Sheet through Apps Script
- Optional copy: an online MySQL database

## Update an existing setup
1. Replace `Code.gs` in Apps Script, then **Deploy > Manage deployments > New version**.
2. Open your `/exec` URL. It must show `"version":"v5"`.
3. Upload the other files to GitHub.
4. On the device with your latest data, click **Save to Sheet**. On other devices, **Load from Sheet**.

**Your data:** tabs `data`, `links`, `library`, `settings` and `backup`. Use **Export CSV** or **Download backup** for your own copy. Run `restoreLastBackup` to undo the last save.

## 1. Google Sheet and Apps Script
1. Create a Sheet named `Mind Ignite data`, then open **Extensions > Apps Script**.
2. Paste all of `Code.gs` and click **Save**.
3. **Project Settings > Script properties**: add `API_KEY` with your own long secret.
4. In the editor, choose `testSetup`, click **Run** and allow the permissions.
5. **Deploy > New deployment > Web app**. Execute as **Me**, access **Anyone**.
6. Copy the URL ending in `/exec`.

## 2. Website
1. In `sync.js`, set `const API_URL` to your `/exec` URL.
2. Upload the files to the `Dashboard` repository.
3. **Settings > Pages > Deploy from a branch > main > / (root)**.

## 3. Test the Sheet
Add an entry, click **Save to Sheet**, and check the `data` tab.
**Save replaces all rows in that tab.** On a new device, click **Load from Sheet** first.

## 4. MySQL setup (optional)
You need an online database. MySQL on your own laptop will not work.
Aiven's free MySQL plan has been retired, so these steps use **TiDB Cloud Starter**, which is MySQL-compatible and has a free quota. Check current terms when you sign up.

### 4.1 Create the database
1. Sign up at https://tidbcloud.com and create a **Starter** instance. Keep the spending limit at 0.
2. Open **Connect**, choose the **Public** endpoint and generate a password.
3. Note the host, port (`4000`), user (keep the prefix, such as `abc123.root`) and password.

### 4.2 Add Script properties
| Property | Value |
|---|---|
| `DB_URL` | `jdbc:mysql://HOST:4000/test` |
| `DB_USER` | the full user name |
| `DB_PASS` | the password |

Replace `HOST` with your host. Do not put the user or password inside `DB_URL`.

### 4.3 Connect
1. Run `testSetup`. Success is `MySQL connected`.
2. If it reports an SSL or TLS error, add a property `DB_CA` containing the CA certificate named on TiDB's TLS connection page (the whole text, including the BEGIN and END lines). Run again.
3. **Deploy > Manage deployments > pencil > New version > Deploy**.
4. On the website: **Save to Sheet**, then **My links > Copy Sheet data to MySQL**.
5. Check in TiDB's SQL editor:

```sql
SELECT * FROM test.dashboard_items;
-- also: dashboard_links, dashboard_library, dashboard_settings
```

### 4.4 If Apps Script cannot connect: use Colab
This does not use the website button.

1. Upload `sheet_to_mysql.ipynb` to Colab.
2. Add two Colab **Secrets** and allow notebook access:
   - `SHEET_URL`: your Google Sheet address
   - `MYSQL_URL`: `mysql+pymysql://USER:PASSWORD@HOST:4000/test`
3. Run it in Google Colab, not on your PC: **Runtime > Run all**. Rows go to the table `work_items`.

If the password has symbols such as `@` or `#`, generate one with only letters and numbers.

## 5. Problems
| Message | What to do |
|---|---|
| MySQL not set up (optional) | `DB_URL` is missing. Check the property name |
| Add DB_URL, DB_USER and DB_PASS | One property is missing or empty |
| DB_URL must start with jdbc:mysql:// | Remove `mysql://` or other text before it |
| Access denied | Check the full user name and password |
| Cannot connect or timeout | Check host, port and the database firewall |
| SSL or insecure transport | Add `DB_CA`, or use Colab (4.4) |
| Unknown database | Use `test`, or create the database first |
| Wrong key | Check `API_KEY` |
| Saved undefined rows to MySQL | Old deployment. Deploy a new version |

**Firewall:** if your database restricts IP addresses, allow Google's ranges from https://www.gstatic.com/ipranges/goog.json. Opening it to all addresses is simpler but less safe.

## Keep it safe
Never put passwords or keys in GitHub, website files, **My links** or screenshots.