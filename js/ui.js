// Shared UI helpers and components.
import { html, useState, useEffect, useRef } from './lib.js';

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const inr = (n) => '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');
export const d10 = (v) => String(v || '').slice(0, 10);
export const today = () => new Date().toLocaleDateString('en-CA');
export const nowLocal = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
export const monthKey = (v) => d10(v).slice(0, 7);
export const fmtDate = (v) => { const s = d10(v); return s ? new Date(s + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : ''; };
export const COLORS = ['--c1', '--c2', '--c3', '--c4', '--c5', '--c6', '--c7', '--c8'].map((v) => `var(${v})`);
export const toast = (msg, kind = '') => window.dispatchEvent(new CustomEvent('hub-toast', { detail: { msg, kind } }));

export function Toasts() {
  const [list, setList] = useState([]);
  useEffect(() => {
    const on = (e) => { const t = { ...e.detail, id: uid() }; setList((l) => [...l, t]); setTimeout(() => setList((l) => l.filter((x) => x.id !== t.id)), 2600); };
    window.addEventListener('hub-toast', on);
    return () => window.removeEventListener('hub-toast', on);
  }, []);
  return html`<div class="toasts">${list.map((t) => html`<div class="toast ${t.kind}" key=${t.id}>${t.msg}</div>`)}</div>`;
}

export const PageHead = ({ title, sub, children }) => html`<div class="head"><div><h1>${title}</h1>${sub && html`<p>${sub}</p>`}</div><div>${children}</div></div>`;
export const Empty = ({ icon = '🗒️', text }) => html`<div class="empty"><b>${icon}</b>${text}</div>`;
export const Loading = () => html`<div><div class="skel"></div><div class="skel"></div><div class="skel"></div></div>`;
export const Fab = ({ onClick, label = 'Add' }) => html`<button class="fab" aria-label=${label} onClick=${onClick}>+</button>`;
export const Pill = ({ tone = '', children }) => html`<span class="pill ${tone}">${children}</span>`;

// Animated number
export function CountUp({ value, format = inr }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf; const t0 = performance.now(); const to = Number(value) || 0;
    const step = (t) => { const k = Math.min(1, (t - t0) / 900); setV(to * (1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [value]);
  return html`<span class="num">${format(v)}</span>`;
}

// data: [{label, value}]
export function Donut({ data, size = 104 }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  let acc = 0;
  const stops = data.map((d, i) => { const a = acc; acc += (d.value / total) * 100; return `${COLORS[i % 8]} ${a}% ${acc}%`; }).join(',');
  return html`<div class="row" style="gap:16px;align-items:center">
    <div class="donut" style=${`--size:${size}px;background:conic-gradient(${stops || 'var(--line) 0 100%'})`}></div>
    <div class="legend">${data.map((d, i) => html`<div key=${d.label}><i style=${`background:${COLORS[i % 8]}`}></i>${d.label} <span class="mute">${Math.round((d.value / total) * 100)}%</span></div>`)}</div></div>`;
}
export function Bars({ data, format = inr }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return html`<div class="bars">${data.map((d, i) => html`<div key=${d.label}><div class="bar-top"><span>${d.label}</span><b class="num">${format(d.value)}</b></div>
    <div class="bar"><i style=${`width:${(d.value / max) * 100}%;background:${COLORS[i % 8]}`}></i></div></div>`)}</div>`;
}

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k); document.body.classList.add('modal-open');
    return () => { window.removeEventListener('keydown', k); document.body.classList.remove('modal-open'); };
  }, []);
  return html`<div class="overlay" onClick=${(e) => e.target === e.currentTarget && onClose()}><div class="modal"><h2>${title}</h2>${children}</div></div>`;
}

// Schema-driven form. `initial` is merged back so hidden columns (e.g. raw_sms) survive edits.
// extra: optional component rendered under the fields (gets v, set, initial). beforeSave: async (out, initial) => out.
export function FormModal({ title, fields, initial = {}, onSave, onDelete, onClose, extra, beforeSave }) {
  const [v, setV] = useState(() => {
    const o = { ...initial };
    for (const f of fields) if (o[f.key] === undefined || o[f.key] === '') o[f.key] = f.default ?? (f.type === 'checkbox' ? false : f.type === 'datetime' ? nowLocal() : '');
    return o;
  });
  const set = (k, val) => setV((s) => ({ ...s, [k]: val }));
  const first = useRef();
  useEffect(() => first.current && first.current.focus(), []);

  const submit = async (e) => {
    e.preventDefault();
    let out = { ...v };
    for (const f of fields) {
      if (f.type === 'number') out[f.key] = v[f.key] === '' ? '' : Number(v[f.key]);
      if (f.type === 'date') out[f.key] = d10(v[f.key]);
      if (f.type === 'datetime') out[f.key] = String(v[f.key]).slice(0, 16);
    }
    try { if (beforeSave) out = await beforeSave(out, initial); } catch (err) { toast(err.message, 'error'); return; }
    onSave(out); onClose();
  };
  const del = () => { if (confirm('Delete this item permanently?')) { onDelete(initial.id); onClose(); } };

  const input = (f, i) => {
    const val = v[f.key] ?? '';
    const common = { class: f.type === 'textarea' ? 'textarea' : 'input', required: f.required, value: val, onInput: (e) => set(f.key, e.target.value) };
    if (f.type === 'select') return html`<select class="select" value=${val} onChange=${(e) => set(f.key, e.target.value)}>${f.options.map((o) => html`<option value=${o}>${o}</option>`)}</select>`;
    if (f.type === 'tags') {
      const sel = String(val).split(',').map((x) => x.trim()).filter(Boolean);
      const flip = (o) => set(f.key, (sel.includes(o) ? sel.filter((x) => x !== o) : [...sel, o]).join(', '));
      return html`<div class="chips">${f.options.map((o) => html`<button type="button" key=${o} class="chip ${sel.includes(o) ? 'on' : ''}" onClick=${() => flip(o)}>${o}</button>`)}</div>`;
    }
    if (f.type === 'textarea') return html`<textarea ...${common}></textarea>`;
    if (f.type === 'checkbox') return html`<label class="check"><input type="checkbox" checked=${!!val} onChange=${(e) => set(f.key, e.target.checked)} /> ${f.label}</label>`;
    const type = { number: 'number', date: 'date', datetime: 'datetime-local', url: 'url' }[f.type] || 'text';
    const value = f.type === 'date' ? d10(val) : f.type === 'datetime' ? String(val).slice(0, 16) : val;
    return html`<input ...${common} ref=${i === 0 ? first : null} type=${type} value=${value} step=${f.type === 'number' ? 'any' : undefined} maxlength=${f.maxlength} />`;
  };
  return html`<${Modal} title=${title} onClose=${onClose}><form onSubmit=${submit}>
    ${fields.map((f, i) => html`<div class="field" key=${f.key}>${f.type !== 'checkbox' && html`<label>${f.label}</label>`}${input(f, i)}</div>`)}
    ${extra && html`<${extra} v=${v} set=${set} initial=${initial} />`}
    <div class="actions">${initial.id && onDelete && html`<button type="button" class="btn bad" onClick=${del}>Delete</button>`}
      <button type="button" class="btn" onClick=${onClose}>Cancel</button><button class="btn pri">Save</button></div></form><//>`;
}
