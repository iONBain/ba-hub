// Task board: Todo / Done / Cancelled. Tabs on mobile, 3 columns on desktop.
import { html, useState, useMemo } from '../lib.js';
import { useCollection } from '../store.js';
import { FormModal, PageHead, Fab, Empty, Pill, Loading, today, d10, fmtDate } from '../ui.js';
import { TASK_FIELDS, CATEGORIES } from '../schema.js';

const COLS = [['Todo', '📝 To do'], ['Done', '✅ Done'], ['Cancelled', '🚫 Cancelled']];
const PRI = { High: 'bad', Medium: 'warn', Low: 'ok' };

function nextDue(date, rule) {
  const d = new Date((d10(date) || today()) + 'T00:00');
  if (rule === 'Daily') d.setDate(d.getDate() + 1);
  if (rule === 'Weekly') d.setDate(d.getDate() + 7);
  if (rule === 'Monthly') d.setMonth(d.getMonth() + 1);
  return d.toLocaleDateString('en-CA');
}

export default function Tasks() {
  const { rows, loading, error, save, remove } = useCollection('Tasks');
  const [tab, setTab] = useState('Todo');
  const [edit, setEdit] = useState(null);
  const [q, setQ] = useState(''); const [cat, setCat] = useState(''); const [pri, setPri] = useState('');
  const [quick, setQuick] = useState(''); const [leaving, setLeaving] = useState('');

  const shown = useMemo(() => rows.filter((t) =>
    (!q || (t.title + ' ' + (t.notes || '')).toLowerCase().includes(q.toLowerCase())) && (!cat || t.category === cat) && (!pri || t.priority === pri)), [rows, q, cat, pri]);
  const by = (s) => shown.filter((t) => (t.status || 'Todo') === s)
    .sort((a, b) => (d10(a.due_date) || '9999').localeCompare(d10(b.due_date) || '9999'));

  const move = (t, status) => {
    setLeaving(t.id);
    setTimeout(() => {
      setLeaving('');
      save({ ...t, status, completed_on: status === 'Done' ? today() : '' });
      if (status === 'Done' && t.recurring && t.recurring !== 'None')
        save({ title: t.title, description: t.description, status: 'Todo', priority: t.priority, category: t.category, recurring: t.recurring, due_date: nextDue(t.due_date, t.recurring), created_on: today() });
    }, 260);
  };
  const addQuick = (e) => { e.preventDefault(); if (!quick.trim()) return; save({ title: quick.trim(), status: 'Todo', priority: 'Medium', category: 'Personal', recurring: 'None', created_on: today() }); setQuick(''); };

  const Card = (t) => {
    const status = t.status || 'Todo';
    const overdue = status === 'Todo' && d10(t.due_date) && d10(t.due_date) < today();
    return html`<div key=${t.id} class="card task ${status === 'Done' ? 'done' : ''} ${status === 'Cancelled' ? 'cancel' : ''} ${leaving === t.id ? 'out' : ''}">
      <button class="tick" aria-label="Toggle done" onClick=${() => move(t, status === 'Todo' ? 'Done' : 'Todo')}>${status === 'Done' ? '✓' : ''}</button>
      <div class="grow" onClick=${() => setEdit(t)} style="cursor:pointer">
        <div class="title">${t.title}</div>
        <div class="meta"><${Pill} tone=${PRI[t.priority] || ''}>${t.priority || 'Medium'}<//><span>${t.category}</span>
          ${t.due_date && html`<${Pill} tone=${overdue ? 'bad' : 'soft'}>${overdue ? 'Overdue · ' : ''}${fmtDate(t.due_date)}<//>`}
          ${t.recurring && t.recurring !== 'None' && html`<span>🔁 ${t.recurring}</span>`}</div></div>
      ${status === 'Todo' ? html`<button class="btn icon" title="Cancel task" onClick=${() => move(t, 'Cancelled')}>✕</button>` : html`<button class="btn icon" title="Move back to Todo" onClick=${() => move(t, 'Todo')}>↺</button>`}
    </div>`;
  };

  return html`<div>
    <${PageHead} title="Tasks" sub=${`${by('Todo').length} to do · ${by('Done').length} done`} />
    ${error && html`<div class="banner">${error}</div>`}
    <form class="quick" onSubmit=${addQuick}><input class="input" placeholder="Quick add a task and press Enter…" value=${quick} onInput=${(e) => setQuick(e.target.value)} /><button class="btn pri">Add</button></form>
    <div class="toolbar"><input class="search" placeholder="Search…" value=${q} onInput=${(e) => setQ(e.target.value)} />
      <select class="select" value=${cat} onChange=${(e) => setCat(e.target.value)}><option value="">All categories</option>${CATEGORIES.task.map((c) => html`<option>${c}</option>`)}</select>
      <select class="select" value=${pri} onChange=${(e) => setPri(e.target.value)}><option value="">All priorities</option><option>High</option><option>Medium</option><option>Low</option></select></div>
    <div class="tabs">${COLS.map(([s, l]) => html`<button class=${tab === s ? 'on' : ''} onClick=${() => setTab(s)}>${s} · ${by(s).length}</button>`)}</div>
    ${loading && !rows.length ? html`<${Loading} />` : html`<div class="board">${COLS.map(([s, l]) => html`<div class="col ${tab === s ? 'active' : ''}" key=${s}><h3>${l} · ${by(s).length}</h3>
      ${by(s).length ? by(s).map(Card) : html`<${Empty} icon="✨" text="Nothing here" />`}</div>`)}</div>`}
    <${Fab} onClick=${() => setEdit({})} label="New task" />
    ${edit && html`<${FormModal} title=${edit.id ? 'Edit task' : 'New task'} fields=${TASK_FIELDS} initial=${edit}
      onSave=${(v) => save({ ...v, created_on: v.created_on || today(), completed_on: v.status === 'Done' ? v.completed_on || today() : '' })} onDelete=${remove} onClose=${() => setEdit(null)} />`}
  </div>`;
}
