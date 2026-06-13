import React, { useState } from "react";

const initialTasks = [
  { id: 1, titre: "Vérifier le serveur principal SIT", assignee: "Ali Ben Salah", priorite: "Haute", echeance: "2026-04-22", statut: "À faire" },
  { id: 2, titre: "Mettre à jour les licences antivirus", assignee: "Mehdi Trabelsi", priorite: "Moyenne", echeance: "2026-04-25", statut: "En cours" },
  { id: 3, titre: "Configurer le VPN client Orange", assignee: "Sami Khalil", priorite: "Haute", echeance: "2026-04-23", statut: "À faire" },
  { id: 4, titre: "Inventaire matériel Q2", assignee: "Youssef Amri", priorite: "Basse", echeance: "2026-04-30", statut: "En cours" },
  { id: 5, titre: "Rapport mensuel interventions", assignee: "Ali Ben Salah", priorite: "Moyenne", echeance: "2026-04-28", statut: "Terminé" },
];

const prioriteStyle = (p) => {
  if (p === "Haute") return { color: "#f87171", bg: "rgba(248,113,113,0.12)" };
  if (p === "Moyenne") return { color: "#eab308", bg: "rgba(234,179,8,0.12)" };
  return { color: "#22c55e", bg: "rgba(34,197,94,0.12)" };
};

const statutStyle = (s) => {
  if (s === "Terminé") return { color: "#22c55e", bg: "rgba(34,197,94,0.12)" };
  if (s === "En cours") return { color: "#38bdf8", bg: "rgba(56,189,248,0.12)" };
  return { color: "#94a3b8", bg: "rgba(148,163,184,0.1)" };
};

const columns = ["À faire", "En cours", "Terminé"];

export default function TasksView() {
  const [tasks, setTasks] = useState(initialTasks);
  const [view, setView] = useState("list"); // "list" | "kanban"
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ titre: "", assignee: "", priorite: "Moyenne", echeance: "", statut: "À faire" });

  const toggleStatut = (id) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const next = { "À faire": "En cours", "En cours": "Terminé", Terminé: "À faire" };
        return { ...t, statut: next[t.statut] };
      })
    );
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Tâches à faire</h1>
          <p style={styles.subtitle}>{tasks.filter((t) => t.statut !== "Terminé").length} tâches en cours</p>
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          <div style={styles.viewToggle}>
            <button style={{ ...styles.toggleBtn, ...(view === "list" ? styles.toggleActive : {}) }} onClick={() => setView("list")}>☰ Liste</button>
            <button style={{ ...styles.toggleBtn, ...(view === "kanban" ? styles.toggleActive : {}) }} onClick={() => setView("kanban")}>⊞ Kanban</button>
          </div>
          <button style={styles.btnPrimary} onClick={() => setShowForm(true)}>+ Nouvelle Tâche</button>
        </div>
      </div>

      {/* Stats */}
      <div style={styles.statsRow}>
        {[
          { label: "Total", value: tasks.length, color: "#818cf8" },
          { label: "À faire", value: tasks.filter((t) => t.statut === "À faire").length, color: "#94a3b8" },
          { label: "En cours", value: tasks.filter((t) => t.statut === "En cours").length, color: "#38bdf8" },
          { label: "Terminées", value: tasks.filter((t) => t.statut === "Terminé").length, color: "#22c55e" },
        ].map((s) => (
          <div key={s.label} style={styles.statCard}>
            <span style={{ ...styles.statValue, color: s.color }}>{s.value}</span>
            <span style={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* List View */}
      {view === "list" && (
        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr>
                {["Tâche", "Assignée à", "Priorité", "Échéance", "Statut", "Action"].map((h) => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tasks.map((t, i) => {
                const ps = prioriteStyle(t.priorite);
                const ss = statutStyle(t.statut);
                return (
                  <tr key={t.id} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                    <td style={styles.td}>
                      <span style={{ textDecoration: t.statut === "Terminé" ? "line-through" : "none", color: t.statut === "Terminé" ? "#64748b" : "#e2e8f0" }}>
                        {t.titre}
                      </span>
                    </td>
                    <td style={styles.td}>{t.assignee}</td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, color: ps.color, background: ps.bg }}>{t.priorite}</span>
                    </td>
                    <td style={styles.td}>{t.echeance}</td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, color: ss.color, background: ss.bg }}>{t.statut}</span>
                    </td>
                    <td style={styles.td}>
                      <button style={styles.btnAction} onClick={() => toggleStatut(t.id)}>
                        {t.statut === "Terminé" ? "↩ Rouvrir" : "→ Avancer"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Kanban View */}
      {view === "kanban" && (
        <div style={styles.kanban}>
          {columns.map((col) => {
            const ss = statutStyle(col);
            return (
              <div key={col} style={styles.kanbanCol}>
                <div style={styles.kanbanHeader}>
                  <span style={{ ...styles.badge, color: ss.color, background: ss.bg }}>{col}</span>
                  <span style={styles.colCount}>{tasks.filter((t) => t.statut === col).length}</span>
                </div>
                {tasks.filter((t) => t.statut === col).map((t) => {
                  const ps = prioriteStyle(t.priorite);
                  return (
                    <div key={t.id} style={styles.kanbanCard}>
                      <p style={styles.kanbanTitle}>{t.titre}</p>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={styles.kanbanAssignee}>👤 {t.assignee}</span>
                        <span style={{ ...styles.badge, color: ps.color, background: ps.bg, fontSize: "11px" }}>{t.priorite}</span>
                      </div>
                      <p style={styles.kanbanDate}>📅 {t.echeance}</p>
                      <button style={styles.btnAction} onClick={() => toggleStatut(t.id)}>
                        {col === "Terminé" ? "↩ Rouvrir" : "→ Avancer"}
                      </button>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <div style={styles.overlay} onClick={() => setShowForm(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>Nouvelle Tâche</h2>
            <div style={styles.formGroup}>
              <label style={styles.label}>Titre</label>
              <input style={styles.input} value={form.titre} onChange={(e) => setForm({ ...form, titre: e.target.value })} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Assignée à</label>
              <input style={styles.input} value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Priorité</label>
              <select style={styles.input} value={form.priorite} onChange={(e) => setForm({ ...form, priorite: e.target.value })}>
                {["Haute", "Moyenne", "Basse"].map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Échéance</label>
              <input type="date" style={styles.input} value={form.echeance} onChange={(e) => setForm({ ...form, echeance: e.target.value })} />
            </div>
            <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
              <button style={styles.btnPrimary} onClick={() => { setTasks([...tasks, { ...form, id: Date.now() }]); setShowForm(false); }}>Enregistrer</button>
              <button style={styles.btnCancel} onClick={() => setShowForm(false)}>Annuler</button>
            </div>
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
  btnPrimary: { background: "linear-gradient(135deg,#6366f1,#818cf8)", color: "#fff", border: "none", borderRadius: "10px", padding: "10px 20px", cursor: "pointer", fontWeight: "600", fontSize: "14px" },
  viewToggle: { display: "flex", background: "#1e2a45", borderRadius: "10px", padding: "4px", border: "1px solid #2d3a55" },
  toggleBtn: { padding: "6px 14px", borderRadius: "8px", border: "none", background: "transparent", color: "#64748b", cursor: "pointer", fontSize: "13px", fontWeight: "600" },
  toggleActive: { background: "rgba(99,102,241,0.2)", color: "#818cf8" },
  statsRow: { display: "flex", gap: "16px", marginBottom: "24px" },
  statCard: { flex: 1, background: "#1e2a45", borderRadius: "12px", padding: "20px", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" },
  statValue: { fontSize: "28px", fontWeight: "700" },
  statLabel: { fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" },
  tableCard: { background: "#1e2a45", borderRadius: "14px", overflow: "hidden", border: "1px solid #2d3a55" },
  table: { width: "100%", borderCollapse: "collapse" },
  th: { padding: "14px 16px", textAlign: "left", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: "1px solid #2d3a55" },
  td: { padding: "14px 16px", fontSize: "14px", color: "#cbd5e1" },
  trEven: { background: "transparent" },
  trOdd: { background: "rgba(255,255,255,0.02)" },
  badge: { padding: "4px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "600" },
  btnAction: { background: "rgba(99,102,241,0.15)", color: "#818cf8", border: "1px solid rgba(99,102,241,0.3)", borderRadius: "6px", padding: "5px 12px", cursor: "pointer", fontSize: "13px", fontWeight: "600" },
  kanban: { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "20px" },
  kanbanCol: { background: "#1e2a45", borderRadius: "14px", padding: "16px", border: "1px solid #2d3a55", display: "flex", flexDirection: "column", gap: "12px" },
  kanbanHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" },
  colCount: { background: "#2d3a55", color: "#94a3b8", borderRadius: "20px", padding: "2px 10px", fontSize: "12px", fontWeight: "700" },
  kanbanCard: { background: "#0f1628", borderRadius: "10px", padding: "16px", border: "1px solid #2d3a55", display: "flex", flexDirection: "column", gap: "8px" },
  kanbanTitle: { fontSize: "14px", fontWeight: "600", color: "#e2e8f0", margin: 0 },
  kanbanAssignee: { fontSize: "12px", color: "#64748b" },
  kanbanDate: { fontSize: "12px", color: "#64748b", margin: 0 },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "#1e2a45", borderRadius: "16px", padding: "32px", minWidth: "400px", border: "1px solid #2d3a55" },
  modalTitle: { fontSize: "18px", fontWeight: "700", color: "#fff", marginBottom: "20px" },
  formGroup: { marginBottom: "16px" },
  label: { display: "block", fontSize: "13px", color: "#94a3b8", marginBottom: "6px" },
  input: { width: "100%", padding: "10px 14px", background: "#0f1628", border: "1px solid #2d3a55", borderRadius: "8px", color: "#e2e8f0", fontSize: "14px", outline: "none", boxSizing: "border-box" },
  btnCancel: { flex: 1, background: "transparent", color: "#94a3b8", border: "1px solid #2d3a55", borderRadius: "10px", padding: "10px 20px", cursor: "pointer", fontWeight: "600", fontSize: "14px" },
};
