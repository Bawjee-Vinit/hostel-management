import { StrictMode, Suspense, lazy, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { api } from './api';
import './style.css';

const pages = {
  Residents: lazy(() => import('./Residents')),
  Rooms: lazy(() => import('./Rooms')),
  Complaints: lazy(() => import('./Complaints'))
};

function App() {
  const [logged, setLogged] = useState(!!localStorage.getItem('token'));
  const [tab, setTab] = useState('Residents');
  const [error, setError] = useState('');

  async function login(e) {
    e.preventDefault();
    try {
      const { token } = await api('/login', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) });
      localStorage.setItem('token', token);
      setLogged(true);
    } catch (err) { setError(err.message); }
  }

  if (!logged) return (
    <form className="login" onSubmit={login}>
      <h1>Hostel login</h1>
      <input name="username" placeholder="Username" required />
      <input name="password" type="password" placeholder="Password" required />
      <button>Log in</button>
      <p className="error">{error}</p>
    </form>
  );

  const Page = pages[tab];
  return (
    <main>
      <nav>
        <h1>Hostel</h1>
        {Object.keys(pages).map(p => <button key={p} className={tab === p ? 'on' : ''} onClick={() => setTab(p)}>{p}</button>)}
        <button onClick={() => { localStorage.removeItem('token'); setLogged(false); }}>Log out</button>
      </nav>
      <Suspense fallback={<p>Loading...</p>}><Page /></Suspense>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
