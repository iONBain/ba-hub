// Spends: monthly view, category breakdown, review queue for SMS-captured entries.
import { html, useState, useMemo } from '../lib.js';
import { useCollection } from '../store.js';
import { FormModal, PageHead, Fab, Empty, Loading, Bars, CountUp, inr, monthKey, d10, fmtDate, nowLocal } from '../ui.js';
import { SPEND_FIELDS, SPEND_ICON, CATEGORIES } from '../schema.js';

const shift = (key, n) => { const [y, m] = key.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
const label = (key) => new Date(key + '-01T00:00').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

export default function Spends() {
  const { rows, loading, error, save, remove } = useCollection('Spends');
  const [month, setMonth] = useState(monthKey(nowLocal()));
  const [cat, setCat] = useState(''); const [onlyNew, setOnlyNew] = useState(false); const [edit, setEdit] = useState(null);

  const inMonth = useMemo(() => rows.filter((r) => monthKey(r.datetime) === month), [rows, month]);
  const s = useMemo(() => {
    const debit = inMonth.filter((r) => r.type !== 'Credit'), credit = inMonth.filter((r) => r.type === 'Credit');
    const sum = (a) => a.reduce((t, r) => t + (+r.amount || 0), 0);
    const by = {}; debit.forEach((r) => { by[r.category || 'Others'] = (by[r.category || 'Others'] || 0) + (+r.amount || 0); });
    return { out: sum(debit), inn: sum(credit), cats: Object.entries(by).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value) };
  }, [inMonth]);
  const unreviewed = inMonth.filter((r) => r.reviewed !== true && r.source === 'SMS').length;
  const list = inMonth.filter((r) => (!cat || r.category === cat) && (!onlyNew || (r.reviewed !== true && r.source === 'SMS')))
    .sort((a, b) => String(b.datetime).localeCompare(String(a.datetime)));

  return html`<div>
    <${PageHead} title="Spends" sub="Auto-captured from SMS, reviewed by you" />
    ${error && html`<div class="banner">${error}</div>`}
    <div class="month"><button class="btn icon" onClick=${() => setMonth(shift(month, -1))}>‹</button><b>${label(month)}</b><button class="btn icon" onClick=${() => setMonth(shift(month, 1))}>›</button></div>
    <div class="summary stagger"><div class="card"><span>Spent</span><b class="neg"><${CountUp} value=${s.out} /></b></div>
      <div class="card"><span>Received</span><b class="pos"><${CountUp} value=${s.inn} /></b></div>
      <div class="card"><span>Entries</span><b>${inMonth.length}</b></div></div>
    ${unreviewed > 0 && html`<div class="banner" style="cursor:pointer" onClick=${() => setOnlyNew(!onlyNew)}>🔔 ${unreviewed} SMS entries to review ${onlyNew ? '(showing only these · tap to show all)' : '· tap to filter'}</div>`}
    ${loading && !rows.length ? html`<${Loading} />` : html`<div class="split">
      <div class="card"><h3 style="margin-bottom:12px">By category</h3>${s.cats.length ? html`<${Bars} data=${s.cats} />` : html`<span class="mute small">No spends this month</span>`}</div>
      <div>
        <div class="chips"><button class="chip ${!cat ? 'on' : ''}" onClick=${() => setCat('')}>All</button>${CATEGORIES.spend.map((c) => html`<button class="chip ${cat === c ? 'on' : ''}" onClick=${() => setCat(c)}>${c}</button>`)}</div>
        <div class="card">${list.length ? list.map((r) => { const isNew = r.reviewed !== true && r.source === 'SMS';
          return html`<div class="tx ${isNew ? 'new' : ''}" key=${r.id} onClick=${() => setEdit(r)}>
            <div class="dot">${SPEND_ICON[r.category] || '✨'}</div>
            <div class="grow"><div class="m">${r.merchant || r.category}</div><div class="small mute">${fmtDate(r.datetime)} · ${r.category}${r.account_or_card ? ' · ' + r.account_or_card : ''}</div></div>
            ${isNew && html`<button class="rev" title="Mark reviewed" onClick=${(e) => { e.stopPropagation(); save({ ...r, reviewed: true }); }}>✓</button>`}
            <div class="amt ${r.type === 'Credit' ? 'pos' : ''}">${r.type === 'Credit' ? '+' : '−'}${inr(r.amount)}</div></div>`; }) : html`<${Empty} icon="💸" text="No spends found" />`}</div>
      </div></div>`}
    <${Fab} onClick=${() => setEdit({})} label="New spend" />
    ${edit && html`<${FormModal} title=${edit.id ? 'Edit spend' : 'New spend'} fields=${SPEND_FIELDS} initial=${edit}
      onSave=${(v) => save({ ...v, source: v.source || 'Manual', reviewed: v.source === 'SMS' ? v.reviewed : true })} onDelete=${remove} onClose=${() => setEdit(null)} />`}
  </div>`;
}
