import { html, useState } from '../lib.js';
import { getConfig, setConfig } from '../config.js';
import { call } from '../api.js';
import { PageHead, toast } from '../ui.js';

export default function Settings({ onSaved }) {
  const c = getConfig();
  const [url, setUrl] = useState(c.url); const [token, setToken] = useState(c.token);
  const [budget, setBudget] = useState(c.budget); const [theme, setTheme] = useState(c.theme);
  const save = async (e) => {
    e.preventDefault();
    setConfig({ url: url.trim(), token: token.trim(), budget: Number(budget) || 0, theme });
    try { await call('ping'); toast('Connected ✓'); onSaved && onSaved(); } catch (err) { toast(err.message, 'error'); }
  };
  return html`<div style="max-width:560px"><${PageHead} title="Settings" sub="Stored on this device only" />
    <form class="card stack" onSubmit=${save}>
      <div class="field"><label>Apps Script web app URL</label><input class="input" required placeholder="https://script.google.com/macros/s/…/exec" value=${url} onInput=${(e) => setUrl(e.target.value)} /></div>
      <div class="field"><label>Secret token</label><input class="input" type="password" required value=${token} onInput=${(e) => setToken(e.target.value)} /></div>
      <div class="field"><label>Monthly budget (₹)</label><input class="input" type="number" value=${budget} onInput=${(e) => setBudget(e.target.value)} /></div>
      <div class="field"><label>Theme</label><select class="select" value=${theme} onChange=${(e) => setTheme(e.target.value)}><option value="auto">Match device</option><option value="light">Light</option><option value="dark">Dark</option></select></div>
      <div class="actions"><button class="btn pri">Save & test connection</button></div></form>
    <p class="small mute" style="margin-top:14px">Tip: on Android Chrome use ⋮ → “Install app” to add it to your home screen.</p></div>`;
}
