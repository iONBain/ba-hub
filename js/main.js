// App shell: hash router + nav. Each page lives in js/modules/.
import { html, render, useState, useEffect } from './lib.js';
import { applyTheme, isConfigured } from './config.js';
import { Toasts } from './ui.js';
import Home from './modules/home.js';
import Tasks from './modules/tasks.js';
import Spends from './modules/spends.js';
import Money from './modules/money.js';
import Notes from './modules/notes.js';
import Settings from './modules/settings.js';

const ROUTES = [
  { id: 'home', label: 'Home', icon: '🏠', view: Home },
  { id: 'tasks', label: 'Tasks', icon: '✅', view: Tasks },
  { id: 'spends', label: 'Spends', icon: '💸', view: Spends },
  { id: 'money', label: 'Money', icon: '📈', view: Money },
  { id: 'notes', label: 'Notes', icon: '🗒️', view: Notes },
  { id: 'settings', label: 'Settings', icon: '⚙️', view: Settings, desk: true },
];
const current = () => (location.hash.replace('#/', '') || 'home');

function App() {
  const [route, setRoute] = useState(current());
  const [, bump] = useState(0);
  useEffect(() => { const f = () => { setRoute(current()); window.scrollTo(0, 0); }; window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
  const page = isConfigured() ? ROUTES.find((r) => r.id === route) || ROUTES[0] : ROUTES[5];
  const settings = ROUTES[5];
  const View = page.view;
  return html`<div class="shell">
    <nav class="nav"><div class="brand">My Hub</div>${ROUTES.map((r) => html`<a href=${'#/' + r.id} class=${(page.id === r.id ? 'on ' : '') + (r.desk ? 'desk' : '')} key=${r.id}><span>${r.icon}</span>${r.label}</a>`)}</nav>
    <a class=${'gear ' + (page.id === 'settings' ? 'on' : '')} href="#/settings" aria-label="Settings">⚙️</a>
    <main class="main" key=${page.id}><${View} onSaved=${() => { bump((n) => n + 1); location.hash = '#/home'; }} /></main>
    <${Toasts} /></div>`;
}

applyTheme();
render(html`<${App} />`, document.getElementById('app'));
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
