// useCollection(tab): cached-then-fresh list with optimistic create/update/remove.
import { useState, useEffect, useRef } from './lib.js';
import { call } from './api.js';
import { uid, toast } from './ui.js';

const ck = (tab) => `hub.cache.${tab}`;
const readCache = (tab) => { try { return JSON.parse(localStorage.getItem(ck(tab))) || []; } catch { return []; } };

export function useCollection(tab) {
  const [rows, setRows] = useState(() => readCache(tab));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const ref = useRef(rows);
  const commit = (next) => { ref.current = next; setRows(next); localStorage.setItem(ck(tab), JSON.stringify(next)); };

  const reload = async () => {
    try { commit(await call('list', { tab })); setError(''); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { reload(); }, [tab]);

  const run = async (optimistic, action, row, okMsg) => {
    const prev = ref.current;
    commit(optimistic(prev));
    try { await call(action, { tab, row, id: row.id }); if (okMsg) toast(okMsg); }
    catch (e) { commit(prev); toast(e.message, 'error'); }
  };
  const save = (row) => {
    const isNew = !row.id;
    const rec = { ...row, id: row.id || uid() };
    return run((p) => (isNew ? [...p, rec] : p.map((r) => (r.id === rec.id ? rec : r))), isNew ? 'create' : 'update', rec, isNew ? 'Added' : 'Saved');
  };
  const remove = (id) => run((p) => p.filter((r) => r.id !== id), 'delete', { id }, 'Deleted');
  return { rows, loading, error, reload, save, remove };
}
