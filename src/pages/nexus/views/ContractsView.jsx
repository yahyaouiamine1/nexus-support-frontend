import React, { useEffect, useState } from "react";
import API from "../../../api/axios";

const statusStyle = (s) => {
  if (s === "Actif" || s === "ACTIF") return { color: "#22c55e", bg: "rgba(34,197,94,0.12)" };
  if (s === "Expiré" || s === "EXPIRE") return { color: "#f87171", bg: "rgba(248,113,113,0.12)" };
  return { color: "#eab308", bg: "rgba(234,179,8,0.12)" };
};

const typeColor = (t) => {
  const map = { Maintenance: "#38bdf8", Support: "#818cf8", Consulting: "#f97316" };
  return map[t] || "#818cf8";
};

export default function ContractsView() {
  const [contracts, setContracts] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    reference: "", type: "Maintenance", dateDebut: "", dateFin: "",
    montant: "", description: "", statut: "Actif", clientId: ""
  });

  const load = () => {
    setLoading(true);
    Promise.allSettled([
      API.get("/contrats"),
      API.get("/clients"),
    ]).then(([cRes, clRes]) => {
      if (cRes.status === "fulfilled") setContracts(cRes.value.data || []);
      if (clRes.status === "fulfilled") setClients(clRes.value.data || []);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = contracts.filter((c) =>
    (c.reference ?? "").toLowerCase().includes(search.toLowerCase()) ||
    (c.type ?? "").toLowerCase().includes(search.toLowerCase()) ||
    (c.client?.raisonSociale ?? "").toLowerCase().includes(search.toLowerCase())
  );

  const totalValeur = contracts
    .filter((c) => c.statut === "Actif" || c.statut === "ACTIF")
    .reduce((a, c) => a + (c.montant ?? 0), 0);

  const handleCreate = async () => {
    if (!form.clientId) { alert("Veuillez sélectionner un client."); return; }
    try {
      await API.post("/contrats", {
        reference: form.reference,
        type: form.type,
        dateDebut: form.dateDebut || null,
        dateFin: form.dateFin || null,
        montant: parseFloat(form.montant) || 0,
        description: form.description,
        statut: form.statut,
        clientId: form.clientId,
      });
      setShowForm(false);
      setForm({ reference: "", type: "Maintenance", dateDebut: "", dateFin: "", montant: "", description: "", statut: "Actif", clientId: "" });
      load();
    } catch { alert("Erreur création contrat."); }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Contrats</h1>
          <p style={styles.subtitle}>{contracts.length} contrats enregistrés</p>
        </div>
        <button style={styles.btnPrimary} onClick={() => setShowForm(true)}>+ Nouveau Contrat</button>
      </div>

      <div style={styles.statsRow}>
        {[
          { label: "Total", value: contracts.length, color: "#818cf8" },
          { label: "Actifs", value: contracts.filter((c) => c.statut === "Actif" || c.statut === "ACTIF").length, color: "#22c55e" },
          { label: "Expirés", value: contracts.filter((c) => c.statut === "Expiré" || c.statut === "EXPIRE").length, color: "#f87171" },
          { label: "Valeur active", value: `${totalValeur.toLocaleString()} TND`, color: "#38bdf8" },
        ].map((s) => (
          <div key={s.label} style={styles.statCard}>
            <span style={{ ...styles.statValue, color: s.color, fontSize: typeof s.value === "string" ? "16px" : "28px" }}>{s.value}</span>
            <span style={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      <div style={styles.searchWrapper}>
        <span style={styles.searchIcon}>🔍</span>
        <input style={styles.searchInput} placeholder="Rechercher un contrat..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div style={styles.tableCard}>
        {loading ? <div style={styles.empty}>Chargement...</div> : (
          <table style={styles.table}>
            <thead>
              <tr>{["#", "Référence", "Client", "Type", "Début", "Fin", "Montant (TND)", "Statut", "Actions"].map((h) => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => {
                const ss = statusStyle(c.statut);
                const tc = typeColor(c.type);
                return (
                  <tr key={c.id} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                    <td style={{ ...styles.td, color: "#818cf8", fontWeight: "700" }}>{c.id}</td>
                    <td style={styles.td}>{c.reference ?? "—"}</td>
                    <td style={styles.td}>{c.client?.raisonSociale ?? "—"}</td>
                    <td style={styles.td}><span style={{ ...styles.badge, color: tc, background: `${tc}18` }}>{c.type ?? "—"}</span></td>
                    <td style={styles.td}>{c.dateDebut ?? "—"}</td>
                    <td style={styles.td}>{c.dateFin ?? "—"}</td>
                    <td style={{ ...styles.td, fontWeight: "700", color: "#e2e8f0" }}>{c.montant?.toLocaleString() ?? "—"}</td>
                    <td style={styles.td}><span style={{ ...styles.badge, color: ss.color, background: ss.bg }}>{c.statut ?? "—"}</span></td>
                    <td style={styles.td}><button style={styles.btnView} onClick={() => setSelected(c)}>Voir</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        {!loading && filtered.length === 0 && <div style={styles.empty}>Aucun contrat trouvé.</div>}
      </div>

      {/* MODAL DETAIL */}
      {selected && (
        <div style={styles.overlay} onClick={() => setSelected(null)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>Contrat #{selected.id}</h2>
            <div style={styles.modalGrid}>
              {[
                ["Référence", selected.reference ?? "—"],
                ["Client", selected.client?.raisonSociale ?? "—"],
                ["Type", selected.type ?? "—"],
                ["Date début", selected.dateDebut ?? "—"],
                ["Date fin", selected.dateFin ?? "—"],
                ["Montant", `${selected.montant?.toLocaleString() ?? "—"} TND`],
                ["Description", selected.description ?? "—"],
                ["Statut", selected.statut ?? "—"],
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

      {/* MODAL FORMULAIRE */}
      {showForm && (
        <div style={styles.overlay} onClick={() => setShowForm(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>Nouveau Contrat</h2>

            {/* CLIENT — champ manquant ajouté */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Client *</label>
              <select style={styles.input} value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })}>
                <option value="">-- Choisir un client --</option>
                {clients.map((c) => <option key={c.id} value={c.id}>{c.raisonSociale}</option>)}
              </select>
            </div>

            {[
              { label: "Référence", key: "reference", type: "text" },
              { label: "Date début", key: "dateDebut", type: "date" },
              { label: "Date fin", key: "dateFin", type: "date" },
              { label: "Montant (TND)", key: "montant", type: "number" },
              { label: "Description", key: "description", type: "text" },
            ].map(({ label, key, type }) => (
              <div key={key} style={styles.formGroup}>
                <label style={styles.label}>{label}</label>
                <input style={styles.input} type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
              </div>
            ))}

            <div style={styles.formGroup}>
              <label style={styles.label}>Type</label>
              <select style={styles.input} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {["Maintenance", "Support", "Consulting"].map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Statut</label>
              <select style={styles.input} value={form.statut} onChange={(e) => setForm({ ...form, statut: e.target.value })}>
                {["Actif", "En attente", "Expiré"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>

            <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
              <button style={styles.btnPrimary} onClick={handleCreate}>Enregistrer</button>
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
  statsRow: { display: "flex", gap: "16px", marginBottom: "24px" },
  statCard: { flex: 1, background: "#1e2a45", borderRadius: "12px", padding: "20px", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" },
  statValue: { fontSize: "28px", fontWeight: "700" },
  statLabel: { fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" },
  searchWrapper: { position: "relative", marginBottom: "24px" },
  searchIcon: { position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", fontSize: "16px" },
  searchInput: { width: "100%", padding: "12px 16px 12px 42px", background: "#1e2a45", border: "1px solid #2d3a55", borderRadius: "10px", color: "#e2e8f0", fontSize: "14px", outline: "none", boxSizing: "border-box" },
  tableCard: { background: "#1e2a45", borderRadius: "14px", overflow: "hidden", border: "1px solid #2d3a55" },
  table: { width: "100%", borderCollapse: "collapse" },
  th: { padding: "14px 16px", textAlign: "left", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: "1px solid #2d3a55" },
  td: { padding: "14px 16px", fontSize: "14px", color: "#cbd5e1" },
  trEven: { background: "transparent" },
  trOdd: { background: "rgba(255,255,255,0.02)" },
  badge: { padding: "4px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "600" },
  btnView: { background: "rgba(99,102,241,0.15)", color: "#818cf8", border: "1px solid rgba(99,102,241,0.3)", borderRadius: "6px", padding: "5px 12px", cursor: "pointer", fontSize: "13px" },
  empty: { textAlign: "center", padding: "40px", color: "#64748b" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "#1e2a45", borderRadius: "16px", padding: "32px", minWidth: "420px", border: "1px solid #2d3a55", maxHeight: "90vh", overflowY: "auto" },
  modalTitle: { fontSize: "18px", fontWeight: "700", color: "#fff", marginBottom: "24px" },
  modalGrid: { display: "flex", flexDirection: "column", gap: "12px", marginBottom: "24px" },
  modalRow: { display: "flex", justifyContent: "space-between", borderBottom: "1px solid #2d3a55", paddingBottom: "10px" },
  modalLabel: { color: "#64748b", fontSize: "13px" },
  modalValue: { color: "#e2e8f0", fontSize: "13px", fontWeight: "600" },
  btnClose: { width: "100%", background: "rgba(99,102,241,0.15)", color: "#818cf8", border: "1px solid rgba(99,102,241,0.3)", borderRadius: "10px", padding: "10px", cursor: "pointer", fontWeight: "600" },
  formGroup: { marginBottom: "16px" },
  label: { display: "block", fontSize: "13px", color: "#94a3b8", marginBottom: "6px" },
  input: { width: "100%", padding: "10px 14px", background: "#0f1628", border: "1px solid #2d3a55", borderRadius: "8px", color: "#e2e8f0", fontSize: "14px", outline: "none", boxSizing: "border-box" },
  btnCancel: { flex: 1, background: "transparent", color: "#94a3b8", border: "1px solid #2d3a55", borderRadius: "10px", padding: "10px 20px", cursor: "pointer", fontWeight: "600", fontSize: "14px" },
};