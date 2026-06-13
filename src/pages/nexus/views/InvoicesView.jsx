import React, { useState, useEffect } from "react";
import API from "../../../api/axios";

const statusStyle = (s) => {
  if (s === "Payée") return { color: "#22c55e", bg: "rgba(34,197,94,0.12)" };
  if (s === "En retard") return { color: "#f87171", bg: "rgba(248,113,113,0.12)" };
  return { color: "#eab308", bg: "rgba(234,179,8,0.12)" };
};

export default function InvoicesView() {
  const [invoices, setInvoices] = useState([]);
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatut, setFilterStatut] = useState("Tous");
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    clientId: "", dateEmission: "", dateEcheance: "",
    totalHt: "", totalTva: "", totalTtc: "", statut: "En attente"
  });

  useEffect(() => {
    fetchInvoices();
    API.get("/clients").then(r => setClients(r.data)).catch(() => {});
  }, []);

  const fetchInvoices = () => {
    API.get("/factures").then(r => setInvoices(r.data)).catch(() => setInvoices([]));
  };

  const handleAdd = () => {
    API.post("/factures", {
      clientId: form.clientId,
      dateEmission: form.dateEmission,
      dateEcheance: form.dateEcheance,
      totalHt: parseFloat(form.totalHt) || 0,
      totalTva: parseFloat(form.totalTva) || 0,
      totalTtc: parseFloat(form.totalTtc) || 0,
      statut: form.statut,
    }).then(() => {
      fetchInvoices();
      setShowForm(false);
      setForm({ clientId: "", dateEmission: "", dateEcheance: "", totalHt: "", totalTva: "", totalTtc: "", statut: "En attente" });
    }).catch(() => alert("Erreur lors de l'ajout"));
  };

  const handlePayer = (id) => {
    API.put(`/factures/${id}/payer`).then(() => fetchInvoices()).catch(() => alert("Erreur"));
  };

  const handlePDF = (f) => {
    const html = `
      <html><head><title>Facture ${f.numero || f.id}</title>
      <style>body{font-family:Arial;padding:40px;color:#333}h1{color:#6366f1}.row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #eee}.total{font-size:18px;font-weight:bold;color:#6366f1}</style></head>
      <body>
        <h1>Facture ${f.numero || f.id}</h1>
        <div class="row"><span>Client</span><span>${f.client?.raisonSociale || f.client?.nom || "—"}</span></div>
        <div class="row"><span>Date d'émission</span><span>${f.dateEmission || "—"}</span></div>
        <div class="row"><span>Date d'échéance</span><span>${f.dateEcheance || "—"}</span></div>
        <div class="row"><span>Total HT</span><span>${f.totalHt || 0} TND</span></div>
        <div class="row"><span>TVA</span><span>${f.totalTva || 0} TND</span></div>
        <div class="row total"><span>Total TTC</span><span>${f.totalTtc || 0} TND</span></div>
        <div class="row"><span>Statut</span><span>${f.statut}</span></div>
      </body></html>
    `;
    const win = window.open("", "_blank");
    win.document.write(html);
    win.document.close();
    win.print();
  };

  const filtered = invoices.filter((f) => {
    const clientNom = f.client?.raisonSociale || f.client?.nom || "";
    const num = f.numero || String(f.id) || "";
    const matchSearch = clientNom.toLowerCase().includes(search.toLowerCase()) || num.toLowerCase().includes(search.toLowerCase());
    const matchStatut = filterStatut === "Tous" || f.statut === filterStatut;
    return matchSearch && matchStatut;
  });

  const totalPaye = invoices.filter(f => f.statut === "Payée").reduce((a, f) => a + (f.totalTtc || 0), 0);
  const totalDu = invoices.filter(f => f.statut !== "Payée").reduce((a, f) => a + (f.totalTtc || 0), 0);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Factures</h1>
          <p style={styles.subtitle}>{invoices.length} factures au total</p>
        </div>
        <button style={styles.btnPrimary} onClick={() => setShowForm(true)}>+ Nouvelle Facture</button>
      </div>

      {/* Stats */}
      <div style={styles.statsRow}>
        {[
          { label: "Total", value: invoices.length, color: "#818cf8" },
          { label: "Payées", value: invoices.filter(f => f.statut === "Payée").length, color: "#22c55e" },
          { label: "En retard", value: invoices.filter(f => f.statut === "En retard").length, color: "#f87171" },
          { label: "Montant payé", value: `${totalPaye.toLocaleString()} TND`, color: "#22c55e" },
          { label: "Montant dû", value: `${totalDu.toLocaleString()} TND`, color: "#eab308" },
        ].map(s => (
          <div key={s.label} style={styles.statCard}>
            <span style={{ ...styles.statValue, color: s.color, fontSize: typeof s.value === "string" ? "14px" : "26px" }}>{s.value}</span>
            <span style={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: "12px", marginBottom: "24px", alignItems: "center" }}>
        <div style={{ ...styles.searchWrapper, flex: 1 }}>
          <span style={styles.searchIcon}>🔍</span>
          <input style={styles.searchInput} placeholder="Rechercher une facture..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div style={styles.catFilters}>
          {["Tous", "Payée", "En attente", "En retard"].map(s => (
            <button key={s} style={{ ...styles.catBtn, ...(filterStatut === s ? styles.catBtnActive : {}) }} onClick={() => setFilterStatut(s)}>{s}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={styles.tableCard}>
        <table style={styles.table}>
          <thead>
            <tr>{["Facture", "Client", "Date", "Échéance", "Montant TTC", "Statut", "Actions"].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {filtered.map((f, i) => {
              const ss = statusStyle(f.statut);
              const clientNom = f.client?.raisonSociale || f.client?.nom || "—";
              return (
                <tr key={f.id} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                  <td style={{ ...styles.td, color: "#818cf8", fontWeight: "700" }}>{f.numero || f.id}</td>
                  <td style={styles.td}>{clientNom}</td>
                  <td style={styles.td}>{f.dateEmission || "—"}</td>
                  <td style={{ ...styles.td, color: f.statut === "En retard" ? "#f87171" : "#cbd5e1" }}>{f.dateEcheance || "—"}</td>
                  <td style={{ ...styles.td, fontWeight: "700", color: "#e2e8f0" }}>{(f.totalTtc || 0).toLocaleString()}</td>
                  <td style={styles.td}><span style={{ ...styles.badge, color: ss.color, background: ss.bg }}>{f.statut}</span></td>
                  <td style={styles.td}>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <button style={styles.btnView} onClick={() => setSelected(f)}>Voir</button>
                      <button style={styles.btnPrint} onClick={() => handlePDF(f)}>🖨</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && <div style={styles.empty}>Aucune facture trouvée.</div>}
      </div>

      {/* Modal Voir */}
      {selected && (
        <div style={styles.overlay} onClick={() => setSelected(null)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
              <h2 style={styles.modalTitle}>{selected.numero || selected.id}</h2>
              <span style={{ ...styles.badge, color: statusStyle(selected.statut).color, background: statusStyle(selected.statut).bg }}>{selected.statut}</span>
            </div>
            <div style={styles.modalGrid}>
              {[
                ["Client", selected.client?.raisonSociale || selected.client?.nom || "—"],
                ["Date d'émission", selected.dateEmission || "—"],
                ["Date d'échéance", selected.dateEcheance || "—"],
                ["Total HT", `${selected.totalHt || 0} TND`],
                ["TVA", `${selected.totalTva || 0} TND`],
                ["Total TTC", `${selected.totalTtc || 0} TND`],
              ].map(([l, v]) => (
                <div key={l} style={styles.modalRow}>
                  <span style={styles.modalLabel}>{l}</span>
                  <span style={styles.modalValue}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              {selected.statut !== "Payée" && (
                <button style={styles.btnPrimary} onClick={() => { handlePayer(selected.id); setSelected(null); }}>✓ Marquer Payée</button>
              )}
              <button style={{ ...styles.btnPrimary, background: "rgba(99,102,241,0.15)", color: "#818cf8" }} onClick={() => handlePDF(selected)}>🖨 PDF</button>
              <button style={styles.btnClose} onClick={() => setSelected(null)}>Fermer</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Nouvelle Facture */}
      {showForm && (
        <div style={styles.overlay} onClick={() => setShowForm(false)}>
          <div style={{ ...styles.modal, minWidth: "500px" }} onClick={e => e.stopPropagation()}>
            <h2 style={{ ...styles.modalTitle, marginBottom: "20px" }}>Nouvelle Facture</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <select style={styles.input} value={form.clientId} onChange={e => setForm({ ...form, clientId: e.target.value })}>
                <option value="">-- Choisir un client --</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.raisonSociale || c.nom}</option>)}
              </select>
              <input style={styles.input} type="date" value={form.dateEmission} onChange={e => setForm({ ...form, dateEmission: e.target.value })} />
              <input style={styles.input} type="date" value={form.dateEcheance} onChange={e => setForm({ ...form, dateEcheance: e.target.value })} />
              <input style={styles.input} type="number" placeholder="Total HT"
                value={form.totalHt}
                onChange={e => setForm({
                  ...form,
                  totalHt: e.target.value,
                  totalTva: (parseFloat(e.target.value) * 0.19).toFixed(2),
                  totalTtc: (parseFloat(e.target.value) * 1.19).toFixed(2)
                })} />
              <input style={{ ...styles.input, color: "#64748b" }} placeholder="TVA 19% (auto)" value={form.totalTva} readOnly />
              <input style={{ ...styles.input, color: "#64748b" }} placeholder="Total TTC (auto)" value={form.totalTtc} readOnly />
              <select style={styles.input} value={form.statut} onChange={e => setForm({ ...form, statut: e.target.value })}>
                <option>En attente</option>
                <option>Payée</option>
                <option>En retard</option>
              </select>
            </div>
            <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
              <button style={styles.btnPrimary} onClick={handleAdd}>Créer</button>
              <button style={styles.btnClose} onClick={() => setShowForm(false)}>Annuler</button>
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
  statsRow: { display: "flex", gap: "12px", marginBottom: "24px" },
  statCard: { flex: 1, background: "#1e2a45", borderRadius: "12px", padding: "16px", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" },
  statValue: { fontSize: "26px", fontWeight: "700" },
  statLabel: { fontSize: "11px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", textAlign: "center" },
  searchWrapper: { position: "relative" },
  searchIcon: { position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", fontSize: "16px" },
  searchInput: { width: "100%", padding: "12px 16px 12px 42px", background: "#1e2a45", border: "1px solid #2d3a55", borderRadius: "10px", color: "#e2e8f0", fontSize: "14px", outline: "none", boxSizing: "border-box" },
  catFilters: { display: "flex", gap: "8px" },
  catBtn: { padding: "6px 14px", borderRadius: "20px", border: "1px solid #2d3a55", background: "transparent", color: "#64748b", cursor: "pointer", fontSize: "13px", fontWeight: "600", whiteSpace: "nowrap" },
  catBtnActive: { background: "rgba(99,102,241,0.2)", color: "#818cf8", borderColor: "rgba(99,102,241,0.4)" },
  tableCard: { background: "#1e2a45", borderRadius: "14px", overflow: "hidden", border: "1px solid #2d3a55" },
  table: { width: "100%", borderCollapse: "collapse" },
  th: { padding: "14px 16px", textAlign: "left", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: "1px solid #2d3a55" },
  td: { padding: "14px 16px", fontSize: "14px", color: "#cbd5e1" },
  trEven: { background: "transparent" },
  trOdd: { background: "rgba(255,255,255,0.02)" },
  badge: { padding: "4px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "600" },
  btnView: { background: "rgba(99,102,241,0.15)", color: "#818cf8", border: "1px solid rgba(99,102,241,0.3)", borderRadius: "6px", padding: "5px 10px", cursor: "pointer", fontSize: "13px" },
  btnPrint: { background: "rgba(148,163,184,0.1)", color: "#94a3b8", border: "1px solid #2d3a55", borderRadius: "6px", padding: "5px 8px", cursor: "pointer", fontSize: "13px" },
  empty: { textAlign: "center", padding: "40px", color: "#64748b" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "#1e2a45", borderRadius: "16px", padding: "32px", minWidth: "420px", border: "1px solid #2d3a55" },
  modalTitle: { fontSize: "18px", fontWeight: "700", color: "#fff", margin: 0 },
  modalGrid: { display: "flex", flexDirection: "column", gap: "12px", marginBottom: "24px" },
  modalRow: { display: "flex", justifyContent: "space-between", borderBottom: "1px solid #2d3a55", paddingBottom: "10px" },
  modalLabel: { color: "#64748b", fontSize: "13px" },
  modalValue: { color: "#e2e8f0", fontSize: "13px", fontWeight: "600" },
  btnClose: { flex: 1, background: "rgba(99,102,241,0.15)", color: "#818cf8", border: "1px solid rgba(99,102,241,0.3)", borderRadius: "10px", padding: "10px", cursor: "pointer", fontWeight: "600" },
  input: { padding: "10px 14px", background: "#0f1628", border: "1px solid #2d3a55", borderRadius: "8px", color: "#e2e8f0", fontSize: "14px", outline: "none" },
};