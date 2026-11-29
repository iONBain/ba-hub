# My Hub

Personal tracker (tasks, spends, investments, cards, links) as an installable PWA.
Free stack: **GitHub Pages** (UI) + **Google Sheets + Apps Script** (data/API) + **MacroDroid** (SMS).

## Structure
```
index.html, manifest.webmanifest, sw.js
css/   tokens (theme) · base (shell) · components · one file per page
js/    main (router) · lib (Preact+htm) · config · api · store · ui · schema
js/modules/  home · tasks · spends · money (investments + cards) · links · settings
apps-script/ Config · Code (router) · Crud · Sms (parser) · Setup
docs/  SETUP.md (deploy steps) · MACRODROID.md (SMS automation)
```
No build step: Preact and htm load as ES modules from a CDN and are cached by the service worker.

## Adding a module
1. Add its tab to `apps-script/Config.gs` (SCHEMA + API_TABS) and run `setup()` again.
2. Add its fields to `js/schema.js`.
3. Create `js/modules/<name>.js` using `useCollection('<Tab>')` and `FormModal`.
4. Register it in `js/main.js` ROUTES and add the file to `SHELL` in `sw.js`.

## Security notes
- Passwords stay in Microsoft Authenticator. The hub stores only links and login *hints*.
- Cards: only nickname, last 4, dates. Never full number, CVV or PIN.
- The API is protected by a secret token (kept in Script Properties; entered once per device).
  Treat the web app URL + token like a password. Use `rotateToken()` if either leaks.
- Bump `VERSION` in `sw.js` whenever you deploy changes so devices refresh.
