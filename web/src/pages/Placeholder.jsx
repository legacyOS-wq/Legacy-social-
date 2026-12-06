export default function Placeholder({ title, text }) {
  return (
    <section className="page">
      <h1>{title}</h1>
      <div className="glass card"><p className="muted">{text}</p></div>
    </section>
  );
}
