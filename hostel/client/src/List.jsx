import { useEffect, useState } from 'react';
import { api } from './api';

// Shared form, table, debounced search and pagination
export default function List({ path, fields, heads, row, search }) {
  const [q, setQ] = useState('');
  const [query, setQuery] = useState({ q: '', page: 1 });
  const [data, setData] = useState({ items: [], pages: 1, count: 0 });
  const [msg, setMsg] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setQuery(old => old.q === q ? old : { q, page: 1 }), 400);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const ctrl = new AbortController();
    api(`${path}?${new URLSearchParams(query)}`, { signal: ctrl.signal })
      .then(setData).catch(e => e.name !== 'AbortError' && setMsg(e.message));
    return () => ctrl.abort();
  }, [query, version]);

  async function run(url, method = 'POST', body) {
    try {
      await api(url, { method, body });
      setMsg('Saved'); setVersion(v => v + 1);
      return true;
    } catch (e) { setMsg(e.message); }
  }

  async function add(e) {
    e.preventDefault();
    const form = e.target;
    if (await run(path, 'POST', Object.fromEntries(new FormData(form)))) form.reset();
  }

  return (
    <>
      <form className="row" onSubmit={add}>
        {fields.map(f => <input key={f} name={f} placeholder={f} aria-label={f} required />)}
        <button>Add</button>
      </form>
      {search && <input className="search" placeholder={search} value={q} onChange={e => setQ(e.target.value)} />}
      <p role="status">{msg}</p>
      <div className="scroll">
        <table>
          <thead><tr>{heads.map(h => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {data.items.map(item => <tr key={item._id}>{row(item, run).map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}
          </tbody>
        </table>
      </div>
      <div className="row">
        <button disabled={query.page <= 1} onClick={() => setQuery({ ...query, page: query.page - 1 })}>Previous</button>
        <span>Page {query.page} of {data.pages} ({data.count} records)</span>
        <button disabled={query.page >= data.pages} onClick={() => setQuery({ ...query, page: query.page + 1 })}>Next</button>
      </div>
    </>
  );
}
