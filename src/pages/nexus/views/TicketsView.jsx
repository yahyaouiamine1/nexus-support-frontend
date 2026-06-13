import React, { useState } from "react";

const statusStyle = (s) => {
  if (s === "RESOLU" || s === "Closed") return { color: "#22c55e", bg: "rgba(34,197,94,0.12)" };
  if (s === "EN_COURS" || s === "In progress") return { color: "#38bdf8", bg: "rgba(56,189,248,0.12)" };
  if (s === "OUVERT" || s === "Open") return { color: "#818cf8", bg: "rgba(99,102,241,0.12)" };
  return { color: "#eab308", bg: "rgba(234,179,8,0.12)" };
};

const priorityStyle = (p) => {
  if (p === "CRITIQUE") return { color: "#f87171", bg: "rgba(248,113,113,0.12)" };
  if (p === "HAUTE" || p === "High") return { color: "#f97316", bg: "rgba(249,115,22,0.12)" };
  if (p === "NORMALE" || p === "Medium") return { color: "#eab308", bg: "rgba(234,179,8,0.12)" };
  return { color: "#22c55e", bg: "rgba(34,197,94,0.12)" };
};

export default function TicketsView({ filteredTickets }) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  const displayed = filteredTickets.filter((t) => {
    const titre = t.titre ?? t.title ?? t.sujet ?? "";
    return titre.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Tous les Tickets</h1>
          <p style={styles.subtitle}>{filteredTickets.length} tickets au total</p>
        </div>
      </div>

      {/* Stats */}
      <div style={styles.statsRow}>
        {[
          { label: "Total", value: filteredTickets.length, color: "#818cf8" },
          { label: "Nouveaux", value: filteredTickets.filter((t) => t.statut === "NOUVEAU" || t.statut === "Open").length, color: "#818cf8" },
          { label: "En cours", value: filteredTickets.filter((t) => t.statut === "EN_COURS").length, color: "#38bdf8" },
          { label: "Résolus", value: filteredTickets.filter((t) => t.statut === "RESOLU" || t.statut === "Closed").length, color: "#22c55e" },
        ].map((s) => (
          <div key={s.label} style={styles.statCard}>
            <span style={{ ...styles.statValue, color: s.color }}>{s.value}</span>
            <span style={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={styles.searchWrapper}>
        <span style={styles.searchIcon}>🔍</span>
        <input
          style={styles.searchInput}
          placeholder="Rechercher par titre..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div style={styles.tableCard}>
        <table style={styles.table}>
          <thead>
            <tr>
              {["ID", "Titre", "Statut", "Priorité", "Date création", "Actions"].map((h) => (
                <th key={h} style={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayed.map((t, i) => {
              const titre = t.titre ?? t.title ?? t.sujet ?? "—";
              const statut = t.statut ?? t.status ?? "—";
              const priorite = t.priorite ?? t.priority ?? "—";
              const date = t.dateCreation ? t.dateCreation.split("T")[0] : "—";
              const ss = statusStyle(statut);
              const ps = priorityStyle(priorite);
              return (
                <tr key={t.id} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                  <td style={{ ...styles.td, color: "#818cf8", fontWeight: "700" }}>#{t.id}</td>
                  <td style={{ ...styles.td, color: "#e2e8f0", fontWeight: "600" }}>{titre}</td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, color: ss.color, background: ss.bg }}>{statut}</span>
                  </td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, color: ps.color, background: ps.bg }}>{priorite}</span>
                  </td>
                  <td style={styles.td}>{date}</td>
                  <td style={styles.td}>
                    <button style={styles.btnView} onClick={() => setSelected(t)}>Voir</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {displayed.length === 0 && <div style={styles.empty}>Aucun ticket trouvé.</div>}
      </div>

      {/* Modal */}
      {selected && (
        <div style={styles.overlay} onClick={() => setSelected(null)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>Ticket #{selected.id}</h2>
            <div style={styles.modalGrid}>
              {[
                ["Titre", selected.titre ?? selected.title ?? selected.sujet ?? "—"],
                ["Statut", selected.statut ?? selected.status ?? "—"],
                ["Priorité", selected.priorite ?? selected.priority ?? "—"],
                ["Catégorie", selected.categorie ?? "—"],
                ["Description", selected.description ?? "—"],
                ["Date création", selected.dateCreation ? selected.dateCreation.split("T")[0] : "—"],
                ["Date résolution", selected.dateResolution ? selected.dateResolution.split("T")[0] : "—"],
              ].map(([l, v]) => (
                <div key={l} style={styles.modalRow}>
                  <span style={styles.modalLabel}>{l}</span>
                  <span style={styles.modalValue}>{v}</span>
                </div>
              ))}
            </div>
            <button style={styles.btnClose} onClick={() => setSelected(null)}>Fermer</button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { padding: "32px", minHeight: "100vh", background: "#0f1628", color: "#e2e8f0", fontFamily: "'Segoe UI', sans-serif" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" },
  title: { fontSize: "24px", fontWeight: "700", color: "#fff", margin: 0 },
  subtitle: { fontSize: "13px", color: "#64748b", marginTop: "4px" },
  statsRow: { display: "flex", gap: "16px", marginBottom: "24px" },
  statCard: { flex: 1, background: "#1e2a45", borderRadius: "12px", padding: "20px", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" },
  statValue: { fontSize: "28px", fontWeight: "700" },
  statLabel: { fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" },
  searchWrapper: { position: "relative", marginBottom: "24px" },
  searchIcon: { position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", fontSize: "16px" },
  searchInput: { width: "100%", padding: "12px 16px 12px 42px", background: "#1e2a45", border: "1px solid #2d3a55", borderRadius: "10px", color: "#e2e8f0", fontSize: "14px", outline: "none", boxSizing: "border-box" },
  tableCard: { background: "#1e2a45", borderRadius: "14px", overflow: "hidden", border: "1px solid #2d3a55" },
  table: { width: "100%", borderCollapse: "collapse" },
  th: { padding: "14px 16px", textAlign: "left", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: "1px solid #2d3a55", background: "#1e2a45" },
  td: { padding: "14px 16px", fontSize: "14px", color: "#cbd5e1" },
  trEven: { background: "transparent" },
  trOdd: { background: "rgba(255,255,255,0.02)" },
  badge: { padding: "4px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "600" },
  btnView: { background: "rgba(99,102,241,0.15)", color: "#818cf8", border: "1px solid rgba(99,102,241,0.3)", borderRadius: "6px", padding: "5px 12px", cursor: "pointer", fontSize: "13px" },
  empty: { textAlign: "center", padding: "40px", color: "#64748b" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "#1e2a45", borderRadius: "16px", padding: "32px", minWidth: "440px", border: "1px solid #2d3a55" },
  modalTitle: { fontSize: "18px", fontWeight: "700", color: "#fff", marginBottom: "24px" },
  modalGrid: { display: "flex", flexDirection: "column", gap: "12px", marginBottom: "24px" },
  modalRow: { display: "flex", justifyContent: "space-between", borderBottom: "1px solid #2d3a55", paddingBottom: "10px" },
  modalLabel: { color: "#64748b", fontSize: "13px" },
  modalValue: { color: "#e2e8f0", fontSize: "13px", fontWeight: "600", maxWidth: "60%", textAlign: "right" },
  btnClose: { width: "100%", background: "rgba(99,102,241,0.15)", color: "#818cf8", border: "1px solid rgba(99,102,241,0.3)", borderRadius: "10px", padding: "10px", cursor: "pointer", fontWeight: "600" },
};