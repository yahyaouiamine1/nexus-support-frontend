import React, { useEffect, useState } from "react";
import API from "../../../api/axios";

const statusStyle = (s) => {
  if (s === "APPROUVE") return { color: "#22c55e", bg: "rgba(34,197,94,0.12)" };
  if (s === "REFUSE")   return { color: "#f87171", bg: "rgba(248,113,113,0.12)" };
  if (s === "ENVOYE")   return { color: "#818cf8", bg: "rgba(129,140,248,0.12)" };
  return { color: "#eab308", bg: "rgba(234,179,8,0.12)" };
};

export default function QuotesView() {
  const [quotes, setQuotes] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    numero: "", clientId: "", totalHt: "", totalTva: "",
    totalTtc: "", remise: "0", dateExpiration: "", statut: "EN_ATTENTE"
  });

  const load = () => {
    setLoading(true);
    API.get("/quotes").then(r => setQuotes(r.data || [])).catch(() => setQuotes([])).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    API.get("/clients").then(r => setClients(r.data || [])).catch(() => {});
  }, []);

  const handleHtChange = (val) => {
    const ht = parseFloat(val) || 0;
    const remise = parseFloat(form.remise) || 0;
    const base = ht - remise;
    const tva = +(base * 0.19).toFixed(2);
    const ttc = +(base * 1.19).toFixed(2);
    setForm({ ...form, totalHt: val, totalTva: tva.toString(), totalTtc: ttc.toString() });
  };

  const handleRemiseChange = (val) => {
    const ht = parseFloat(form.totalHt) || 0;
    const remise = parseFloat(val) || 0;
    const base = ht - remise;
    const tva = +(base * 0.19).toFixed(2);
    const ttc = +(base * 1.19).toFixed(2);
    setForm({ ...form, remise: val, totalTva: tva.toString(), totalTtc: ttc.toString() });
  };

  const handleCreate = async () => {
    if (!form.clientId) { alert("Veuillez choisir un client."); return; }
    try {
      await API.post("/quotes", {
        numero: form.numero,
        clientId: form.clientId,
        totalHt: parseFloat(form.totalHt) || 0,
        totalTva: parseFloat(form.totalTva) || 0,
        totalTtc: parseFloat(form.totalTtc) || 0,
        remise: parseFloat(form.remise) || 0,
        dateExpiration: form.dateExpiration || null,
        statut: form.statut,
      });
      setShowForm(false);
      setForm({ numero: "", clientId: "", totalHt: "", totalTva: "", totalTtc: "", remise: "0", dateExpiration: "", statut: "EN_ATTENTE" });
      load();
    } catch { alert("Erreur création devis."); }
  };

  const filtered = quotes.filter(q =>
    (q.numero ?? "").toLowerCase().includes(search.toLowerCase()) ||
    (q.client?.raisonSociale ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Devis</h1>
          <p style={styles.subtitle}>{quotes.length} devis enregistrés</p>
        </div>
        <button style={styles.btnPrimary} onClick={() => setShowForm(true)}>+ Nouveau Devis</button>
      </div>

      {/* Stats */}
      <div style={styles.statsRow}>
        {[
          { label: "Total", value: quotes.length, color: "#818cf8" },
          { label: "En attente", value: quotes.filter(q => q.statut === "EN_ATTENTE").length, color: "#eab308" },
          { label: "Approuvés", value: quotes.filter(q => q.statut === "APPROUVE").length, color: "#22c55e" },
          { label: "Refusés", value: quotes.filter(q => q.statut === "REFUSE").length, color: "#f87171" },
        ].map(s => (
          <div key={s.label} style={styles.statCard}>
            <span style={{ ...styles.statValue, color: s.color }}>{s.value}</span>
            <span style={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={styles.searchWrapper}>
        <span style={styles.searchIcon}>🔍</span>
        <input style={styles.searchInput} placeholder="Rechercher un devis..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Table */}
      <div style={styles.tableCard}>
        {loading ? <div style={styles.empty}>Chargement...</div> : (
          <table style={styles.table}>
            <thead>
              <tr>{["#", "Numéro", "Client", "Date", "Total TTC", "Statut", "Actions"].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.map((q, i) => {
                const ss = statusStyle(q.statut);
                return (
                  <tr key={q.id} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                    <td style={{ ...styles.td, color: "#818cf8", fontWeight: "700" }}>{q.id}</td>
                    <td style={styles.td}>{q.numero ?? "—"}</td>
                    <td style={{ ...styles.td, color: "#e2e8f0" }}>{q.client?.raisonSociale ?? "—"}</td>
                    <td style={styles.td}>{q.dateCreation ?? "—"}</td>
                    <td style={{ ...styles.td, fontWeight: "700", color: "#e2e8f0" }}>{q.totalTtc?.toLocaleString() ?? "—"} TND</td>
                    <td style={styles.td}><span style={{ ...styles.badge, color: ss.color, background: ss.bg }}>{q.statut ?? "—"}</span></td>
                    <td style={styles.td}><button style={styles.btnView} onClick={() => setSelected(q)}>Voir</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        {!loading && filtered.length === 0 && <div style={styles.empty}>Aucun devis trouvé.</div>}
      </div>

      {/* Modal Voir */}
      {selected && (
        <div style={styles.overlay} onClick={() => setSelected(null)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>Devis #{selected.id}</h2>
            <div style={styles.modalGrid}>
              {[
                ["Numéro", selected.numero ?? "—"],
                ["Client", selected.client?.raisonSociale ?? "—"],
                ["Date création", selected.dateCreation ?? "—"],
                ["Date expiration", selected.dateExpiration ?? "—"],
                ["Total HT", `${selected.totalHt ?? "—"} TND`],
                ["TVA (19%)", `${selected.totalTva ?? "—"} TND`],
                ["Remise", `${selected.remise ?? 0} TND`],
                ["Total TTC", `${selected.totalTtc ?? "—"} TND`],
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

      {/* Modal Nouveau Devis */}
      {showForm && (
        <div style={styles.overlay} onClick={() => setShowForm(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>Nouveau Devis</h2>

            {/* Client */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Client *</label>
              <select style={styles.input} value={form.clientId} onChange={e => setForm({ ...form, clientId: e.target.value })}>
                <option value="">-- Choisir un client --</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.raisonSociale || c.nom}</option>)}
              </select>
            </div>

            {/* Numéro */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Numéro</label>
              <input style={styles.input} placeholder="ex: DEV-2026-001" value={form.numero} onChange={e => setForm({ ...form, numero: e.target.value })} />
            </div>

            {/* Total HT — calcul auto */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Total HT (TND)</label>
              <input type="number" style={styles.input} value={form.totalHt} onChange={e => handleHtChange(e.target.value)} />
            </div>

            {/* Remise */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Remise (TND)</label>
              <input type="number" style={styles.input} value={form.remise} onChange={e => handleRemiseChange(e.target.value)} />
            </div>

            {/* TVA + TTC auto */}
            <div style={{ display: "flex", gap: "12px", marginBottom: "16px" }}>
              <div style={{ flex: 1 }}>
                <label style={styles.label}>TVA 19% (auto)</label>
                <input style={{ ...styles.input, color: "#64748b" }} value={form.totalTva} readOnly />
              </div>
              <div style={{ flex: 1 }}>
                <label style={styles.label}>Total TTC (auto)</label>
                <input style={{ ...styles.input, color: "#22c55e", fontWeight: "700" }} value={form.totalTtc} readOnly />
              </div>
            </div>

            {/* Date expiration */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Date d'expiration</label>
              <input type="date" style={styles.input} value={form.dateExpiration} onChange={e => setForm({ ...form, dateExpiration: e.target.value })} />
            </div>

            {/* Statut */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Statut</label>
              <select style={styles.input} value={form.statut} onChange={e => setForm({ ...form, statut: e.target.value })}>
                {["EN_ATTENTE", "APPROUVE", "REFUSE", "ENVOYE"].map(s => <option key={s}>{s}</option>)}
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