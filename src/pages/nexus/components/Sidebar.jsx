export default function Sidebar({ activeView, expandedMenus, toggleMenu, setActiveView }) {
  return (
    <aside className="ns-sidebar">
      <div className="ns-brand">Nexus Support</div>

      <nav className="ns-nav">
        <p className="ns-nav-note">© Nizar Taboubi</p>

        <button
          type="button"
          className={`ns-nav-item ${activeView === "dashboard" ? "active" : ""}`}
          onClick={() => setActiveView("dashboard")}
        >
          Dashboard
        </button>

        <button type="button" className="ns-menu-toggle" onClick={() => toggleMenu("tech")}>
          Technique
        </button>
        {expandedMenus.tech && (
          <div className="ns-submenu">
            <button type="button" className={`ns-nav-item ${activeView === "create-ticket" ? "active" : ""}`} onClick={() => setActiveView("create-ticket")}>
              New Ticket
            </button>
            <button type="button" className={`ns-nav-item ${activeView === "all-tickets" ? "active" : ""}`} onClick={() => setActiveView("all-tickets")}>
              All Tickets
            </button>
            <button type="button" className={`ns-nav-item ${activeView === "appointments" ? "active" : ""}`} onClick={() => setActiveView("appointments")}>
              Appointments
            </button>
            <button type="button" className={`ns-nav-item ${activeView === "visits-reports" ? "active" : ""}`} onClick={() => setActiveView("visits-reports")}>
              Visits Reports
            </button>
            <button type="button" className={`ns-nav-item ${activeView === "technicians" ? "active" : ""}`} onClick={() => setActiveView("technicians")}>
              Technicians
            </button>
            <button type="button" className={`ns-nav-item ${activeView === "tasks" ? "active" : ""}`} onClick={() => setActiveView("tasks")}>
              Tâches à faire
            </button>
          </div>
        )}

        <button type="button" className="ns-menu-toggle" onClick={() => toggleMenu("comm")}>
          Commercial
        </button>
        {expandedMenus.comm && (
          <div className="ns-submenu">
            <button type="button" className={`ns-nav-item ${activeView === "clients" ? "active" : ""}`} onClick={() => setActiveView("clients")}>
              Clients
            </button>
            <button type="button" className={`ns-nav-item ${activeView === "contracts" ? "active" : ""}`} onClick={() => setActiveView("contracts")}>
              Contracts
            </button>
            <button type="button" className={`ns-nav-item ${activeView === "articles" ? "active" : ""}`} onClick={() => setActiveView("articles")}>
              Articles
            </button>
            <button type="button" className={`ns-nav-item ${activeView === "invoices" ? "active" : ""}`} onClick={() => setActiveView("invoices")}>
              Invoices
            </button>
            <button type="button" className={`ns-nav-item ${activeView === "payments" ? "active" : ""}`} onClick={() => setActiveView("payments")}>
              Payments
            </button>
            <button type="button" className={`ns-nav-item ${activeView === "quotes" ? "active" : ""}`} onClick={() => setActiveView("quotes")}>
              Devis
            </button>
            <button type="button" className={`ns-nav-item ${activeView === "orders" ? "active" : ""}`} onClick={() => setActiveView("orders")}>
              Commandes
            </button>
            <button type="button" className={`ns-nav-item ${activeView === "deliveries" ? "active" : ""}`} onClick={() => setActiveView("deliveries")}>
              Livraisons
            </button>
          </div>
        )}

        <button type="button" className={`ns-nav-item ${activeView === "settings" ? "active" : ""}`} onClick={() => setActiveView("settings")}>
          Settings
        </button>
      </nav>
    </aside>
  );
}