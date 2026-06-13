export default function Card({ title, value, accent }) {
  return (
    <article className="ns-card" style={{ borderTopColor: accent }}>
      <p className="ns-card-title">{title}</p>
      <h3 className="ns-card-value">{value}</h3>
    </article>
  );
}
