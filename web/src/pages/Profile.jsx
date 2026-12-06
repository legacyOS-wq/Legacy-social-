import { useAuth } from '../auth/AuthContext.jsx';

export default function Profile() {
  const { user, logout } = useAuth();
  return (
    <section className="page">
      <h1>Profile</h1>
      <div className="glass card">
        <h3>@{user.username}</h3>
        <p className="muted">{user.email}</p>
        <button className="btn ghost" onClick={logout}>Log out</button>
      </div>
      <p className="muted note">Avatars, bio and followers arrive in Stage 3.</p>
    </section>
  );
}
