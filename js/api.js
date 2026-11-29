// Thin client for the Google Apps Script web app.
// text/plain avoids a CORS preflight, which Apps Script cannot answer.
import { getConfig } from './config.js';

export async function call(action, payload = {}) {
  const { url, token } = getConfig();
  if (!url || !token) throw new Error('Connect the app to your Sheet in Settings');
  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ token, action, ...payload }),
    });
  } catch { throw new Error('You appear to be offline'); }
  const json = await res.json().catch(() => null);
  if (!json || !json.ok) throw new Error((json && json.error) || 'Request failed');
  return json.data;
}
