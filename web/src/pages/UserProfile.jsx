import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../auth/AuthContext.jsx';

export default function UserProfile() {
  const { username } = useParams();
  const { user: me, logout } = useAuth();
  const [p, setP] = useState(null);
  const [status, setStatus] = useState('loading');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ displayName: '', bio: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const d = await api('/users/' + encodeURIComponent(username));
      setP(d.profile);
      setStatus('ok');
    } catch (e) {
      setStatus(e.status === 404 ? 'missing' : 'error');
    }
  }, [username]);

  useEffect(() => { setStatus('loading'); setEditing(false); load(); }, [load]);

  if (status === 'loading') return <p className="muted">Loading…</p>;
  if (status === 'missing') return <section className="page"><h1>Not found</h1><div className="glass card"><p className="muted">No one by that name here yet.</p></div></section>;
  if (status === 'error' || !p) return <section className="page"><h1>Oops</h1><div className="glass card"><p className="muted">Couldn't load this profile. Try again.</p></div></section>;

  const own = me && me.id === p.id;

  async function toggleFollow() {
    setBusy(true); setErr('');
    try {
      await api('/users/' + p.username + '/follow', { method: p.isFollowing ? 'DELETE' : 'POST' });
      await load();
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  }

  function startEdit() {
    setForm({ displayName: p.displayName || '', bio: p.bio || '' });
    setErr('');
    setEditing(true);
  }

  async function save(e) {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      await api('/users/me', { method: 'PATCH', body: form });
      setEditing(false);
      await load();
    } catch (ex) { setErr(ex.message); } finally { setBusy(false); }
  }

  return (
    <section className="page">
      <div className="glass card">
        <div className="phead">
          <div className="avatar">{p.username[0].toUpperCase()}</div>
          <div>
            <h3>{p.displayName || p.username}{p.verified && <span className="badge" title="Verified">♧</span>}</h3>
            <p className="muted">@{p.username}</p>
          </div>
        </div>
        {!editing && p.bio && <p className="bio">{p.bio}</p>}
        <div className="stats">
          <div><b>{p.followers}</b><span>Followers</span></div>
          <div><b>{p.following}</b><span>Following</span></div>
        </div>

        {editing ? (
          <form onSubmit={save} className="form">
            <input placeholder="Display name" maxLength={50} value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} />
            <textarea placeholder="Bio (160 characters max)" maxLength={160} rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
            {err && <p className="error" role="alert">{err}</p>}
            <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
            <button type="button" className="btn ghost" onClick={() => setEditing(false)}>Cancel</button>
          </form>
        ) : own ? (
          <div className="actions">
            <button className="btn" onClick={startEdit}>Edit profile</button>
            <button className="btn ghost" onClick={logout}>Log out</button>
          </div>
        ) : me ? (
          <div className="actions">
            <button className={p.isFollowing ? 'btn ghost' : 'btn'} onClick={toggleFollow} disabled={busy}>{p.isFollowing ? 'Following' : 'Follow'}</button>
            {err && <p className="error" role="alert">{err}</p>}
          </div>
        ) : (
          <p className="muted"><Link to="/login">Log in</Link> to follow @{p.username}</p>
        )}
      </div>
      <p className="muted note">Avatars and cover images arrive in the next step.</p>
    </section>
  );
}
