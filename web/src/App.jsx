import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext.jsx';
import Nav from './components/Nav.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import Auth from './pages/Auth.jsx';
import Profile from './pages/Profile.jsx';
import UserProfile from './pages/UserProfile.jsx';
import Placeholder from './pages/Placeholder.jsx';

export default function App() {
  return (
    <AuthProvider>
      <div className="shell">
        <Nav />
        <main className="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Placeholder title="Explore" text="Creators, trending hashtags and discoveries land here in Stage 5." />} />
            <Route path="/cyberspace" element={<Placeholder title="Cyberspace ♧" text="Security education, scam alerts and tech talk arrive in Stage 6." />} />
            <Route path="/fan-zone" element={<Placeholder title="Fan Zone" text="Artist and entertainment communities arrive in Stage 7." />} />
            <Route path="/communities" element={<Placeholder title="Communities" text="Create and join communities. Coming soon." />} />
            <Route path="/login" element={<Auth mode="login" />} />
            <Route path="/register" element={<Auth mode="register" />} />
            <Route path="/u/:username" element={<UserProfile />} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="*" element={<Placeholder title="Not found" text="That page doesn't exist." />} />
          </Routes>
        </main>
      </div>
    </AuthProvider>
  );
}
