// Card METADATA only: nickname, last 4, bill/due dates. Never full numbers, CVV or PIN.
import { html, useState } from '../lib.js';
import { useCollection } from '../store.js';
import { FormModal, Fab, Empty, Loading, Pill, inr } from '../ui.js';
import { CARD_FIELDS } from '../schema.js';

export function daysToDay(day) {
  const n = Number(day); if (!n) return null;
  const now = new Date(); now.setHours(0, 0, 0, 0);
  let d = new Date(now.getFullYear(), now.getMonth(), n);
  if (d < now) d = new Date(now.getFullYear(), now.getMonth() + 1, n);
  return Math.round((d - now) / 864e5);
}

export default function Cards() {
  const { rows, loading, error, save, remove } = useCollection('Cards');
  const [edit, setEdit] = useState(null);
  return html`<div>
    ${error && html`<div class="banner">${error}</div>`}
    <div class="banner" style="font-weight:500">🔒 Only nickname, last 4 digits and dates are stored. Keep full numbers in your password manager.</div>
    ${loading && !rows.length ? html`<${Loading} />` : rows.length ? html`<div class="cc stagger">${rows.map((c) => { const d = daysToDay(c.due_day);
      return html`<div class="plastic ${c.type === 'Debit' ? 'debit' : ''}" key=${c.id} onClick=${() => setEdit(c)}>
        <div class="row"><b style="font:600 17px var(--head)">${c.nickname}</b><span>${c.network}</span></div>
        <div class="no">•••• •••• •••• ${c.last4}</div>
        <div class="row"><span>${c.bank} · ${c.type}${c.expiry ? ' · ' + c.expiry : ''}</span>${c.limit ? html`<span>Limit ${inr(c.limit)}</span>` : ''}</div>
        ${d !== null && c.type !== 'Debit' && html`<div><${Pill} tone=${d <= 3 ? 'bad' : d <= 7 ? 'warn' : 'soft'}>Due ${d === 0 ? 'today' : 'in ' + d + 'd'}<//></div>`}</div>`; })}</div>`
      : html`<${Empty} icon="💳" text="No cards yet. Tap + to add one." />`}
    <${Fab} onClick=${() => setEdit({})} label="New card" />
    ${edit && html`<${FormModal} title=${edit.id ? 'Edit card' : 'New card'} fields=${CARD_FIELDS} initial=${edit} onSave=${save} onDelete=${remove} onClose=${() => setEdit(null)} />`}
  </div>`;
}
