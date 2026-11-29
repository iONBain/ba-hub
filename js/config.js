// Device-local settings (API URL, token, budget, theme). Stored in this browser only.
const K = { url: 'hub.apiUrl', token: 'hub.token', budget: 'hub.budget', theme: 'hub.theme' };

export const getConfig = () => ({
  url: localStorage.getItem(K.url) || '',
  token: localStorage.getItem(K.token) || '',
  budget: Number(localStorage.getItem(K.budget)) || 50000,
  theme: localStorage.getItem(K.theme) || 'auto',
});
export const setConfig = (patch) => {
  for (const [k, v] of Object.entries(patch)) localStorage.setItem(K[k], String(v));
  applyTheme();
};
export const isConfigured = () => { const c = getConfig(); return !!(c.url && c.token); };
export function applyTheme() {
  const t = getConfig().theme;
  if (t === 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', t);
}
