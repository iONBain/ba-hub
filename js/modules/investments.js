import { html, useState, useMemo } from '../lib.js';
import { useCollection } from '../store.js';
import { FormModal, Fab, Empty, Loading, Donut, CountUp, Pill, inr, fmtDate } from '../ui.js';
import { INVEST_FIELDS } from '../schema.js';

export default function Investments() {
  const { rows, loading, error, save, remove } = useCollection('Investments');
  const [edit, setEdit] = useState(null);
  const s = useMemo(() => {
    const inv = rows.reduce((a, r) => a + (+r.invested_amt || 0), 0);
    const cur = rows.reduce((a, r) => a + (+(r.current_value || r.invested_amt) || 0), 0);
    const byType = {}; rows.forEach((r) => { byType[r.type] = (byType[r.type] || 0) + (+(r.current_value || r.invested_amt) || 0); });
    return { inv, cur, gain: cur - inv, pct: inv ? ((cur - inv) / inv) * 100 : 0, alloc: Object.entries(byType).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value) };
  }, [rows]);

  return html`<div>
    ${error && html`<div class="banner">${error}</div>`}
    <div class="summary stagger">
      <div class="card"><span>Invested</span><b><${CountUp} value=${s.inv} /></b></div>
      <div class="card"><span>Current</span><b><${CountUp} value=${s.cur} /></b></div>
      <div class="card"><span>Gain</span><b class=${s.gain >= 0 ? 'pos' : 'neg'}>${s.gain >= 0 ? '▲' : '▼'} ${s.pct.toFixed(1)}%</b></div></div>
    ${loading && !rows.length ? html`<${Loading} />` : rows.length ? html`<div class="split">
      <div class="card"><h3 style="margin-bottom:12px">Allocation</h3><${Donut} data=${s.alloc} /></div>
      <div class="stack stagger">${rows.map((r) => { const cur = +(r.current_value || r.invested_amt) || 0, g = cur - (+r.invested_amt || 0);
        return html`<div class="card click inv" key=${r.id} onClick=${() => setEdit(r)}>
          <div class="grow"><b>${r.name}</b><div class="small mute">${r.type}${r.platform ? ' · ' + r.platform : ''}${r.maturity_date ? ' · matures ' + fmtDate(r.maturity_date) : ''}</div>
            ${r.sip_amt ? html`<${Pill} tone="soft">SIP ${inr(r.sip_amt)}${r.sip_day ? ' on ' + r.sip_day : ''}<//>` : ''}</div>
          <div class="val"><b>${inr(cur)}</b><span class=${'small ' + (g >= 0 ? 'pos' : 'neg')}>${g >= 0 ? '+' : ''}${inr(g)}</span></div></div>`; })}</div></div>`
      : html`<${Empty} icon="📈" text="No investments yet. Tap + to add one." />`}
    <${Fab} onClick=${() => setEdit({})} label="New investment" />
    ${edit && html`<${FormModal} title=${edit.id ? 'Edit investment' : 'New investment'} fields=${INVEST_FIELDS} initial=${edit} onSave=${save} onDelete=${remove} onClose=${() => setEdit(null)} />`}
  </div>`;
}
