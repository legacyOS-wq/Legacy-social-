import { Routes, Route } from 'react-router-dom';
import Nav from './components/Nav.jsx';
import Home from './pages/Home.jsx';
import Placeholder from './pages/Placeholder.jsx';

export default function App() {
  return (
    <div className="shell">
      <Nav />
      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Placeholder title="Explore" text="Creators, trending hashtags and discoveries land here in Stage 5." />} />
          <Route path="/cyberspace" element={<Placeholder title="Cyberspace ♧" text="Security education, scam alerts and tech talk arrive in Stage 6." />} />
          <Route path="/fan-zone" element={<Placeholder title="Fan Zone" text="Artist and entertainment communities arrive in Stage 7." />} />
          <Route path="/communities" element={<Placeholder title="Communities" text="Create and join communities. Coming soon." />} />
          <Route path="/profile" element={<Placeholder title="Profile" text="Profiles, avatars and followers arrive in Stage 3." />} />
          <Route path="*" element={<Placeholder title="Not found" text="That page doesn't exist." />} />
        </Routes>
      </main>
    </div>
  );
}
