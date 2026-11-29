// Notes: title + value + predefined tags + notes. Good for links, IDs, policy numbers, logins (hints only).
import { html, useState, useMemo } from '../lib.js';
import { useCollection } from '../store.js';
import { FormModal, PageHead, Fab, Empty, Loading, Pill, toast, today } from '../ui.js';
import { NOTE_FIELDS, CATEGORIES } from '../schema.js';

const isUrl = (v) => /^https?:\/\/\S+$/i.test(String(v || '').trim());
const tagsOf = (n) => String(n.tags || '').split(',').map((x) => x.trim()).filter(Boolean);

export default function Notes() {
  const { rows, loading, error, save, remove } = useCollection('Notes');
  const [q, setQ] = useState(''); const [tag, setTag] = useState(''); const [edit, setEdit] = useState(null);
  const list = useMemo(() => rows
    .filter((n) => (!tag || tagsOf(n).includes(tag)) && (!q || `${n.title} ${n.value} ${n.tags} ${n.notes}`.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => (b.pinned === true) - (a.pinned === true) || String(a.title).localeCompare(b.title)), [rows, q, tag]);
  const copy = async (v) => { try { await navigator.clipboard.writeText(String(v)); toast('Copied'); } catch { toast('Copy failed', 'error'); } };

  return html`<div>
    <${PageHead} title="Notes" sub=${`${rows.length} saved`} />
    ${error && html`<div class="banner">${error}</div>`}
    <input class="search" style="margin-bottom:12px" placeholder="Search notes…" value=${q} onInput=${(e) => setQ(e.target.value)} />
    <div class="chips"><button class="chip ${!tag ? 'on' : ''}" onClick=${() => setTag('')}>All</button>
      ${CATEGORIES.note.map((c) => html`<button class="chip ${tag === c ? 'on' : ''}" onClick=${() => setTag(c)}>${c}</button>`)}</div>
    ${loading && !rows.length ? html`<${Loading} />` : list.length ? html`<div class="notes stagger">${list.map((n) => html`<div class="card note" key=${n.id}>
        <button class="edit" aria-label="Edit" onClick=${() => setEdit(n)}>✎</button>
        <div class="t">${n.pinned === true ? '📌 ' : ''}${n.title}</div>
        <div class="v">${n.value}</div>
        <div class="acts">${isUrl(n.value) && html`<a class="btn" href=${String(n.value).trim()} target="_blank" rel="noopener noreferrer">Open ↗</a>`}<button class="btn" onClick=${() => copy(n.value)}>Copy</button></div>
        ${tagsOf(n).length > 0 && html`<div class="tags">${tagsOf(n).map((t) => html`<${Pill} tone="soft">${t}<//>`)}</div>`}
        ${n.notes && html`<div class="n">${n.notes}</div>`}</div>`)}</div>`
      : html`<${Empty} icon="🗒️" text="No notes yet. Tap + to add one." />`}
    <${Fab} onClick=${() => setEdit({})} label="New note" />
    ${edit && html`<${FormModal} title=${edit.id ? 'Edit note' : 'New note'} fields=${NOTE_FIELDS} initial=${edit}
      onSave=${(v) => save({ ...v, added_on: v.added_on || today() })} onDelete=${remove} onClose=${() => setEdit(null)} />`}
  </div>`;
}
