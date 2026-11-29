# Setup (about 20 minutes, all free)

## 1. Google Sheet + API
1. Create a new Google Sheet in your **personal** Google account, named `My Hub`.
2. Extensions → Apps Script. Delete the default file.
3. Create files matching `apps-script/`: `Config.gs`, `Code.gs`, `Crud.gs`, `Sms.gs`, `Setup.gs`.
   Paste each file's contents. Project Settings → tick "Show appsscript.json" and paste `appsscript.json` too.
4. Select function `setup` → Run. Approve permissions (Advanced → Go to project). 
5. View → Logs (or Execution log): copy the **secret token**. (Run `showToken` to see it again.)
6. Deploy → New deployment → type **Web app** → Execute as: **Me** → Who has access: **Anyone** → Deploy.
   Copy the **Web app URL** (ends with `/exec`).
7. Test: open the URL in a browser. You should see `My Hub API is running`.

> **Updating from an earlier build:** paste the new `Config.gs`, run `setup()` again (adds the Notes tab and the new Cards columns; your old Links tab is left untouched), then Deploy → Manage deployments → Edit → New version.

> Re-deploy (Manage deployments → Edit → New version) every time you change the script.

## 2. Host the app on GitHub Pages
1. Create a GitHub repo `hub` and upload this folder's contents (index.html at repo root).
2. Settings → Pages → Source: `main` branch, `/ (root)`.
3. Open `https://<username>.github.io/hub/`.

## 3. Connect the app
1. Open the app → Settings: paste the Web app URL and the token → Save & test.
2. Phone (Chrome): ⋮ → Install app. Laptop (Chrome/Edge): install icon in the address bar.
3. Repeat step 1 on each device (settings are stored per device).

## 4. SMS spends
Follow `MACRODROID.md`.
