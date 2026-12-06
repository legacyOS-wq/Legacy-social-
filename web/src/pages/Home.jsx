import { useEffect, useState } from 'react';

const SECTIONS = [
  ['Home', 'Your feed and trending posts'],
  ['Cyberspace ♧', 'Stay safe and learn security'],
  ['Fan Zone', 'Music, artists and entertainment'],
  ['Communities', 'Find your people']
];

export default function Home() {
  const [api, setApi] = useState('checking');

  useEffect(() => {
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(() => setApi('online'))
      .catch(() => setApi('offline'));
  }, []);

  return (
    <section className="page">
      <div className="glass hero">
        <div className="hero-club">♧</div>
        <h1>LEGACY SOCIAL</h1>
        <p className="tagline">Your World. Your Network. Your Legacy.</p>
        <span className={'status ' + api}>API {api}</span>
      </div>
      <h2 className="eyebrow">What is coming</h2>
      <div className="grid">
        {SECTIONS.map(([t, d]) => (
          <div className="glass card" key={t}>
            <h3>{t}</h3>
            <p className="muted">{d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
