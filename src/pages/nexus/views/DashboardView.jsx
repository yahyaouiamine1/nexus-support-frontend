export default function DashboardView({ dashboardStats }) {
  return (
    <section className="ns-grid-cards">
      <Card title="Total Tickets" value={dashboardStats.totalTickets} accent="#2563eb" />
      <Card title="Open" value={dashboardStats.openCount} accent="#ef4444" />
      <Card title="In Progress" value={dashboardStats.inProgressCount} accent="#f59e0b" />
      <Card title="Closed" value={dashboardStats.closedCount} accent="#10b981" />
      <Card title="Appointments" value={dashboardStats.appointments} accent="#8b5cf6" />
      <Card title="Quotes" value={dashboardStats.quotes} accent="#0ea5e9" />
    </section>
  );
}

function Card({ title, value, accent }) {
  return (
    <div className="ns-card" style={{ borderTop: `3px solid ${accent}` }}>
      <p className="ns-card-title">{title}</p>
      <p className="ns-card-value" style={{ color: accent }}>{value}</p>
    </div>
  );
}