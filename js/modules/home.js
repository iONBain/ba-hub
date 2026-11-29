// Home dashboard: pulls from every collection.
import { html, useMemo } from '../lib.js';
import { useCollection } from '../store.js';
import { CountUp, Donut, Pill, inr, monthKey, nowLocal, today, d10, fmtDate } from '../ui.js';
import { getConfig } from '../config.js';
import { SPEND_ICON } from '../schema.js';
import { daysToDay } from './cards.js';

export default function Home({ go }) {
  const spends = useCollection('Spends').rows, tasks = useCollection('Tasks').rows;
  const inv = useCollection('Investments').rows, cards = useCollection('Cards').rows, links = useCollection('Links').rows;
  const { budget } = getConfig();
  const d = useMemo(() => {
    const m = monthKey(nowLocal());
    const mine = spends.filter((r) => monthKey(r.datetime) === m && r.type !== 'Credit');
    const spent = mine.reduce((t, r) => t + (+r.amount || 0), 0);
    const by = {}; mine.forEach((r) => { by[r.category || 'Others'] = (by[r.category || 'Others'] || 0) + (+r.amount || 0); });
    const cur = inv.reduce((t, r) => t + (+(r.current_value || r.invested_amt) || 0), 0), put = inv.reduce((t, r) => t + (+r.invested_amt || 0), 0);
    const open = tasks.filter((t) => (t.status || 'Todo') === 'Todo');
    const due = open.filter((t) => d10(t.due_date) && d10(t.due_date) <= today());
    const bills = cards.filter((c) => c.type !== 'Debit').map((c) => ({ c, n: daysToDay(c.due_day) })).filter((x) => x.n !== null).sort((a, b) => a.n - b.n);
    return { spent, cats: Object.entries(by).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 5), cur, pct: put ? ((cur - put) / put) * 100 : 0,
      due, open, bill: bills[0], latest: [...spends].sort((a, b) => String(b.datetime).localeCompare(String(a.datetime))).slice(0, 4) };
  }, [spends, tasks, inv, cards]);
  const hr = new Date().getHours(), greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  const pctB = Math.min(100, (d.spent / budget) * 100);

  return html`<div class="stagger">
    <div class="head"><div><h1>${greet}, Bhaskar</h1><p>${new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p></div></div>
    <div class="hero"><small>Spent this month</small><div class="big"><${CountUp} value=${d.spent} /></div>
      <div class="bar"><i style=${`width:${pctB}%`}></i></div><small style="display:block;margin-top:8px">${Math.round(pctB)}% of ${inr(budget)} budget</small></div>
    <div class="tiles">
      <a class="card tile click" href="#/money"><div class="ico">📈</div><b><${CountUp} value=${d.cur} /></b><span>Portfolio · <em class=${d.pct >= 0 ? 'pos' : 'neg'} style="font-style:normal">${d.pct >= 0 ? '▲' : '▼'} ${Math.abs(d.pct).toFixed(1)}%</em></span></a>
      <a class="card tile click" href="#/tasks"><div class="ico">✅</div><b>${d.due.length} due</b><span>${d.open.length} open tasks</span></a>
      <a class="card tile click" href="#/money"><div class="ico">💳</div><b>${d.bill ? (d.bill.n === 0 ? 'Today' : d.bill.n + ' days') : '—'}</b><span>${d.bill ? d.bill.c.nickname + ' bill due' : 'No card dues'}</span></a>
      <a class="card tile click" href="#/links"><div class="ico">🔗</div><b>${links.length}</b><span>Saved links</span></a></div>
    <div class="two">
      <div class="card"><h3>Where it went</h3>${d.cats.length ? html`<${Donut} data=${d.cats} />` : html`<span class="mute small">No spends yet this month</span>`}</div>
      <div class="card"><h3>Latest spends</h3>${d.latest.length ? d.latest.map((r) => html`<div class="item" key=${r.id}><span>${SPEND_ICON[r.category] || '✨'}</span><span>${r.merchant || r.category}</span>
        <span class="amt ${r.type === 'Credit' ? 'pos' : ''}">${r.type === 'Credit' ? '+' : '−'}${inr(r.amount)}</span></div>`) : html`<span class="mute small">Nothing yet</span>`}</div></div>
  </div>`;
}
