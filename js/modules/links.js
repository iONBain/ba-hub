// Important links, grouped by category. Stores a login *hint* only, never passwords.
import { html, useState, useMemo } from '../lib.js';
import { useCollection } from '../store.js';
import { FormModal, PageHead, Fab, Empty, Loading, today } from '../ui.js';
import { LINK_FIELDS, CATEGORIES } from '../schema.js';

export default function Links() {
  const { rows, loading, error, save, remove } = useCollection('Links');
  const [q, setQ] = useState(''); const [cat, setCat] = useState(''); const [edit, setEdit] = useState(null);
  const list = useMemo(() => rows
    .filter((l) => (!cat || l.category === cat) && (!q || `${l.title} ${l.url} ${l.tags} ${l.notes}`.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => (b.pinned === true) - (a.pinned === true) || String(a.title).localeCompare(b.title)), [rows, q, cat]);

  return html`<div>
    <${PageHead} title="Links" sub=${`${rows.length} saved`} />
    ${error && html`<div class="banner">${error}</div>`}
    <input class="search" style="margin-bottom:12px" placeholder="Search links…" value=${q} onInput=${(e) => setQ(e.target.value)} />
    <div class="chips"><button class="chip ${!cat ? 'on' : ''}" onClick=${() => setCat('')}>All</button>
      ${CATEGORIES.link.map((c) => html`<button class="chip ${cat === c ? 'on' : ''}" onClick=${() => setCat(c)}>${c}</button>`)}</div>
    ${loading && !rows.length ? html`<${Loading} />` : list.length ? html`<div class="links stagger">${list.map((l) => html`<div class="card link click" key=${l.id}>
        <a class="open" href=${l.url} target="_blank" rel="noopener noreferrer"><div class="fav">${(l.title || '?')[0].toUpperCase()}</div>
          <div class="grow"><div class="t">${l.pinned === true ? '📌 ' : ''}${l.title}</div><div class="u">${l.url}</div></div></a>
        ${l.login_hint && html`<div class="hint">🔑 ${l.login_hint}</div>`}
        <button class="edit" aria-label="Edit" onClick=${() => setEdit(l)}>✎</button></div>`)}</div>`
      : html`<${Empty} icon="🔗" text="No links yet. Tap + to add one." />`}
    <${Fab} onClick=${() => setEdit({})} label="New link" />
    ${edit && html`<${FormModal} title=${edit.id ? 'Edit link' : 'New link'} fields=${LINK_FIELDS} initial=${edit}
      onSave=${(v) => save({ ...v, added_on: v.added_on || today() })} onDelete=${remove} onClose=${() => setEdit(null)} />`}
  </div>`;
}
