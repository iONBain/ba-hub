// Cards: plain metadata in columns; card number + CVV encrypted in the browser into `secure`.
import { html, useState } from '../lib.js';
import { useCollection } from '../store.js';
import { FormModal, Fab, Empty, Loading, Pill, toast, inr } from '../ui.js';
import { CARD_FIELDS } from '../schema.js';
import { encryptJson, decryptJson } from '../crypto.js';

const session = { pass: '' };   // passphrase lives in memory only, cleared on reload

export function daysToDay(day) {
  const n = Number(day); if (!n) return null;
  const now = new Date(); now.setHours(0, 0, 0, 0);
  let d = new Date(now.getFullYear(), now.getMonth(), n);
  if (d < now) d = new Date(now.getFullYear(), now.getMonth() + 1, n);
  return Math.round((d - now) / 864e5);
}
const groups = (n) => String(n || '').replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
const copy = async (v) => { try { await navigator.clipboard.writeText(String(v)); toast('Copied'); } catch { toast('Copy failed', 'error'); } };

// Rendered inside the card form. Handles unlock + number/CVV fields.
function SecureBlock({ v, set, initial, anySecure }) {
  const [pass, setPass] = useState(''); const [pass2, setPass2] = useState('');
  const [show, setShow] = useState(false); const [busy, setBusy] = useState(false);
  const unlocked = v._unlocked === true;
  const first = !anySecure && !session.pass;

  const unlock = async () => {
    if (!pass) return toast('Enter your passphrase', 'error');
    if (first && pass !== pass2) return toast('Passphrases do not match', 'error');
    if (first && pass.length < 6) return toast('Use at least 6 characters', 'error');
    setBusy(true);
    try {
      if (initial.secure) { const d = await decryptJson(pass, initial.secure); set('_number', d.number || ''); set('_cvv', d.cvv || ''); }
      session.pass = pass; set('_unlocked', true);
    } catch (e) { toast(e.message, 'error'); } finally { setBusy(false); }
  };
  // Already unlocked this session: auto-open for new cards, or decrypt silently for existing ones
  const quick = async () => {
    setBusy(true);
    try { if (initial.secure) { const d = await decryptJson(session.pass, initial.secure); set('_number', d.number || ''); set('_cvv', d.cvv || ''); } set('_unlocked', true); }
    catch (e) { session.pass = ''; toast(e.message, 'error'); } finally { setBusy(false); }
  };

  return html`<div class="secure"><h4>🔐 Secure details</h4>
    ${!unlocked ? html`<div>
      <p class="small mute" style="margin-bottom:8px">Card number and CVV are encrypted on this device before they reach your Sheet. ${initial.secure ? 'Unlock to view or change.' : 'Add them below.'}</p>
      ${session.pass ? html`<button type="button" class="btn" disabled=${busy} onClick=${quick}>${initial.secure ? 'Unlock with session passphrase' : 'Add secure details'}</button>`
        : html`<div class="stack"><input class="input" type="password" placeholder=${first ? 'Choose a passphrase (don’t forget it!)' : 'Passphrase'} value=${pass} onInput=${(e) => setPass(e.target.value)} />
          ${first && html`<input class="input" type="password" placeholder="Repeat passphrase" value=${pass2} onInput=${(e) => setPass2(e.target.value)} />`}
          <button type="button" class="btn pri" disabled=${busy} onClick=${unlock}>${busy ? 'Working…' : initial.secure ? 'Unlock' : 'Set passphrase & continue'}</button></div>`}
    </div>` : html`<div class="stack">
      <div class="field" style="margin:0"><label>Card number</label><div class="inline"><input class="input num" inputmode="numeric" autocomplete="off" type=${show ? 'text' : 'password'} value=${v._number || ''} onInput=${(e) => set('_number', e.target.value.replace(/[^\d ]/g, ''))} maxlength="23" />
        <button type="button" class="btn icon" onClick=${() => setShow(!show)}>${show ? '🙈' : '👁'}</button><button type="button" class="btn icon" onClick=${() => v._number && copy(String(v._number).replace(/\s/g, ''))}>⧉</button></div></div>
      <div class="field" style="margin:0"><label>CVV</label><div class="inline"><input class="input num" inputmode="numeric" autocomplete="off" type=${show ? 'text' : 'password'} value=${v._cvv || ''} onInput=${(e) => set('_cvv', e.target.value.replace(/\D/g, ''))} maxlength="4" />
        <button type="button" class="btn icon" onClick=${() => v._cvv && copy(v._cvv)}>⧉</button></div></div>
      <p class="small mute">Saved encrypted. I don’t store PINs — keep those in your head or password manager.</p></div>`}
  </div>`;
}

export default function Cards() {
  const { rows, loading, error, save, remove } = useCollection('Cards');
  const [edit, setEdit] = useState(null);
  const anySecure = rows.some((c) => c.secure);

  // Merge/encrypt secure fields right before saving.
  const beforeSave = async (out, initial) => {
    const { _unlocked, _number, _cvv, ...row } = out;
    if (_unlocked) {
      const num = String(_number || '').replace(/\D/g, '');
      row.secure = num || _cvv ? await encryptJson(session.pass, { number: num, cvv: _cvv || '' }) : '';
      if (num) row.last4 = num.slice(-4);
    } else row.secure = initial.secure || '';
    return row;
  };
  const Extra = (props) => html`<${SecureBlock} ...${props} anySecure=${anySecure} />`;

  return html`<div>
    ${error && html`<div class="banner">${error}</div>`}
    ${loading && !rows.length ? html`<${Loading} />` : rows.length ? html`<div class="cc stagger">${rows.map((c) => { const d = daysToDay(c.due_day);
      return html`<div class="plastic ${c.type === 'Debit' ? 'debit' : ''}" key=${c.id} onClick=${() => setEdit(c)}>
        <div class="row"><b style="font:600 17px var(--head)">${c.nickname}</b><span>${c.network}</span></div>
        <div class="no">•••• •••• •••• ${c.last4 || '••••'}</div>
        <div class="row"><span>${c.holder ? c.holder + ' · ' : ''}${c.bank} · ${c.type}${c.expiry ? ' · ' + c.expiry : ''}</span>${c.secure ? html`<span>🔐</span>` : ''}</div>
        <div class="row">${c.limit ? html`<span>Limit ${inr(c.limit)}</span>` : html`<span></span>`}${d !== null && c.type !== 'Debit' ? html`<${Pill} tone=${d <= 3 ? 'bad' : d <= 7 ? 'warn' : 'soft'}>Due ${d === 0 ? 'today' : 'in ' + d + 'd'}<//>` : ''}</div></div>`; })}</div>`
      : html`<${Empty} icon="💳" text="No cards yet. Tap + to add one." />`}
    <${Fab} onClick=${() => setEdit({})} label="New card" />
    ${edit && html`<${FormModal} title=${edit.id ? 'Edit card' : 'New card'} fields=${CARD_FIELDS} initial=${edit} extra=${Extra} beforeSave=${beforeSave}
      onSave=${save} onDelete=${remove} onClose=${() => setEdit(null)} />`}
  </div>`;
}
