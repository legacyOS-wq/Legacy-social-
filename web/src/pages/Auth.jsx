import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Auth({ mode }) {
  const isRegister = mode === 'register';
  const { user, login, register } = useAuth();
  const [f, setF] = useState({ username: '', email: '', identifier: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/profile" replace />;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      if (isRegister) await register(f.username, f.email, f.password);
      else await login(f.identifier, f.password);
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="page">
      <div className="glass hero auth">
        <div className="hero-club">♧</div>
        <h1>{isRegister ? 'Join LEGACY' : 'Welcome back'}</h1>
        <form onSubmit={submit} className="form">
          {isRegister ? (
            <>
              <input placeholder="Username" autoComplete="username" value={f.username} onChange={set('username')} required />
              <input type="email" placeholder="Email" autoComplete="email" value={f.email} onChange={set('email')} required />
            </>
          ) : (
            <input placeholder="Username or email" autoComplete="username" value={f.identifier} onChange={set('identifier')} required />
          )}
          <input type="password" placeholder={isRegister ? 'Password (10+ characters)' : 'Password'}
            autoComplete={isRegister ? 'new-password' : 'current-password'} value={f.password} onChange={set('password')} required />
          {err && <p className="error" role="alert">{err}</p>}
          <button className="btn" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}</button>
        </form>
        <p className="muted">
          {isRegister ? <>Already a member? <Link to="/login">Log in</Link></> : <>New here? <Link to="/register">Create an account</Link></>}
        </p>
      </div>
    </section>
  );
}
