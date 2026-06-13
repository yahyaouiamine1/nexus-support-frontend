import React, { useEffect, useState } from "react";
import API from "../../../api/axios";

const statusStyle = (s) => {
  if (s === "CONFIRME") return { color: "#22c55e", bg: "rgba(34,197,94,0.12)" };
  if (s === "REJETE") return { color: "#f87171", bg: "rgba(248,113,113,0.12)" };
  return { color: "#eab308", bg: "rgba(234,179,8,0.12)" };
};

const modeIcon = (m) => {
  if (m === "VIREMENT") return "🏦";
  if (m === "CHEQUE") return "📄";
  if (m === "CARTE") return "💳";
  return "💵";
};

const getNoteValue = (notes, label) => {
  const line = (notes || "").split("\n").find(l => l.startsWith(label + ":"));
  return line ? line.replace(label + ":", "").trim() : "";
};

const setNoteValue = (notes, label, value) => {
  const lines = (notes || "").split("\n").filter(l => !l.startsWith(label + ":"));
  if (value) lines.push(`${label}: ${value}`);
  return lines.join("\n");
};

export default function PaymentsView() {
  const [payments, setPayments] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({
    reference: "", montant: "", datePaiement: "",
    modePaiement: "VIREMENT", statut: "EN_ATTENTE",
    clientId: "", notes: ""
  });

  const load = () => {
    setLoading(true);
    API.get("/paiements").then(r => setPayments(r.data || [])).catch(() => setPayments([])).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    API.get("/clients").then(r => setClients(r.data || [])).catch(() => {});
  }, []);

  const filtered = payments.filter(p =>
    (p.reference ?? "").toLowerCase().includes(search.toLowerCase()) ||
    (p.client?.raisonSociale ?? "").toLowerCase().includes(search.toLowerCase())
  );

  const totalConfirme = payments.filter(p => p.statut === "CONFIRME").reduce((a, p) => a + (p.montant ?? 0), 0);
  const totalAttendu = payments.filter(p => p.statut === "EN_ATTENTE").reduce((a, p) => a + (p.montant ?? 0), 0);

  const handleCreate = async () => {
    try {
      await API.post("/paiements", {
        reference: form.reference,
        montant: parseFloat(form.montant) || 0,
        datePaiement: form.datePaiement || null,
        modePaiement: form.modePaiement,
        statut: form.statut,
        clientId: form.clientId || null,
        notes: form.notes || null,
      });
      setShowForm(false);
      setForm({ reference: "", montant: "", datePaiement: "", modePaiement: "VIREMENT", statut: "EN_ATTENTE", clientId: "", notes: "" });
      load();
    } catch { alert("Erreur création paiement."); }
  };

  const confirmer = async (id) => {
    try {
      await API.put(`/paiements/${id}/confirmer`);
      load();
    } catch { alert("Erreur confirmation."); }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Paiements</h1>
          <p style={styles.subtitle}>{payments.length} paiements enregistrés</p>
        </div>
        <button style={styles.btnPrimary} onClick={() => setShowForm(true)}>+ Enregistrer Paiement</button>
      </div>

      {/* Stats */}
      <div style={styles.statsRow}>
        {[
          { label: "Total", value: payments.length, color: "#818cf8" },
          { label: "Confirmés", value: payments.filter(p => p.statut === "CONFIRME").length, color: "#22c55e" },
          { label: "En attente", value: payments.filter(p => p.statut === "EN_ATTENTE").length, color: "#eab308" },
          { label: "Reçus (TND)", value: totalConfirme.toLocaleString(), color: "#22c55e" },
          { label: "Attendus (TND)", value: totalAttendu.toLocaleString(), color: "#eab308" },
        ].map(s => (
          <div key={s.label} style={styles.statCard}>
            <span style={{ ...styles.statValue, color: s.color, fontSize: typeof s.value === "string" && s.value.length > 4 ? "16px" : "26px" }}>{s.value}</span>
            <span style={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={styles.searchWrapper}>
        <span style={styles.searchIcon}>🔍</span>
        <input style={styles.searchInput} placeholder="Rechercher un paiement..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Table */}
      <div style={styles.tableCard}>
        {loading ? <div style={styles.empty}>Chargement...</div> : (
          <table style={styles.table}>
            <thead>
              <tr>{["#", "Référence", "Client", "Date", "Mode", "Montant (TND)", "Statut", "Actions"].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.map((p, i) => {
                const ss = statusStyle(p.statut);
                return (
                  <tr key={p.id} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                    <td style={{ ...styles.td, color: "#818cf8", fontWeight: "700" }}>{p.id}</td>
                    <td style={styles.td}>{p.reference ?? "—"}</td>
                    <td style={styles.td}>{p.client?.raisonSociale || p.client?.nom || "—"}</td>
                    <td style={styles.td}>{p.datePaiement ?? "—"}</td>
                    <td style={styles.td}>{modeIcon(p.modePaiement)} {p.modePaiement ?? "—"}</td>
                    <td style={{ ...styles.td, fontWeight: "700", color: "#e2e8f0" }}>{p.montant?.toLocaleString() ?? "—"}</td>
                    <td style={styles.td}><span style={{ ...styles.badge, color: ss.color, background: ss.bg }}>{p.statut ?? "—"}</span></td>
                    <td style={styles.td}>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button style={styles.btnView} onClick={() => setSelected(p)}>Voir</button>
                        {p.statut === "EN_ATTENTE" && (
                          <button style={styles.btnConfirm} onClick={() => confirmer(p.id)}>✓</button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        {!loading && filtered.length === 0 && <div style={styles.empty}>Aucun paiement trouvé.</div>}
      </div>

      {/* Modal Voir */}
      {selected && (
        <div style={styles.overlay} onClick={() => setSelected(null)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2 style={styles.modalTitle}>{selected.reference || `Paiement #${selected.id}`}</h2>
              <span style={{ ...styles.badge, color: statusStyle(selected.statut).color, background: statusStyle(selected.statut).bg }}>{selected.statut}</span>
            </div>
            <div style={styles.modalGrid}>
              {[
                ["Client", selected.client?.raisonSociale || selected.client?.nom || "—"],
                ["Date", selected.datePaiement || "—"],
                ["Mode", `${modeIcon(selected.modePaiement)} ${selected.modePaiement || "—"}`],
                ["Montant", `${selected.montant?.toLocaleString() || 0} TND`],
              ].map(([l, v]) => (
                <div key={l} style={styles.modalRow}>
                  <span style={styles.modalLabel}>{l}</span>
                  <span style={styles.modalValue}>{v}</span>
                </div>
              ))}
              {selected.notes && (
                <div style={{ marginTop: "8px", padding: "12px", background: "rgba(99,102,241,0.08)", borderRadius: "8px" }}>
                  <p style={{ color: "#818cf8", fontSize: "12px", fontWeight: "700", marginBottom: "6px" }}>📋 Détails</p>
                  {selected.notes.split("\n").filter(Boolean).map((l, i) => (
                    <p key={i} style={{ color: "#cbd5e1", fontSize: "13px", margin: "2px 0" }}>{l}</p>
                  ))}
                </div>
              )}
            </div>
            <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
              {selected.statut === "EN_ATTENTE" && (
                <button style={styles.btnPrimary} onClick={() => { confirmer(selected.id); setSelected(null); }}>✓ Confirmer</button>
              )}
              <button style={styles.btnCancel} onClick={() => setSelected(null)}>Fermer</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Nouveau Paiement */}
      {showForm && (
        <div style={styles.overlay} onClick={() => setShowForm(false)}>
          <div style={{ ...styles.modal, minWidth: "480px", maxHeight: "90vh", overflowY: "auto" }} onClick={e => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>Enregistrer un Paiement</h2>

            {/* Client */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Client</label>
              <select style={styles.input} value={form.clientId} onChange={e => setForm({ ...form, clientId: e.target.value })}>
                <option value="">-- Choisir un client --</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.raisonSociale || c.nom}</option>)}
              </select>
            </div>

            {/* Référence */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Référence</label>
              <input style={styles.input} value={form.reference} onChange={e => setForm({ ...form, reference: e.target.value })} />
            </div>

            {/* Montant */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Montant (TND)</label>
              <input type="number" style={styles.input} value={form.montant} onChange={e => setForm({ ...form, montant: e.target.value })} />
            </div>

            {/* Date */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Date paiement</label>
              <input type="date" style={styles.input} value={form.datePaiement} onChange={e => setForm({ ...form, datePaiement: e.target.value })} />
            </div>

            {/* Mode */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Mode de paiement</label>
              <select style={styles.input} value={form.modePaiement} onChange={e => setForm({ ...form, modePaiement: e.target.value, notes: "" })}>
                {["VIREMENT", "CHEQUE", "ESPECES", "CARTE"].map(m => <option key={m}>{m}</option>)}
              </select>
            </div>

            {/* Champs dynamiques VIREMENT */}
            {form.modePaiement === "VIREMENT" && (
              <div style={{ background: "rgba(99,102,241,0.08)", borderRadius: "8px", padding: "14px", marginBottom: "16px", border: "1px solid rgba(99,102,241,0.2)" }}>
                <p style={{ color: "#818cf8", fontSize: "12px", fontWeight: "700", marginBottom: "12px" }}>🏦 Coordonnées bancaires</p>
                {[
                  { label: "Banque", placeholder: "ex: STB, BIAT, BNA..." },
                  { label: "IBAN", placeholder: "ex: TN59 1234 5678 9012 3456 7890" },
                  { label: "BIC/SWIFT", placeholder: "ex: STBKTNTT" },
                ].map(({ label, placeholder }) => (
                  <div key={label} style={{ marginBottom: "10px" }}>
                    <label style={{ ...styles.label, fontSize: "12px" }}>{label}</label>
                    <input
                      style={styles.input}
                      placeholder={placeholder}
                      value={getNoteValue(form.notes, label)}
                      onChange={e => setForm({ ...form, notes: setNoteValue(form.notes, label, e.target.value) })}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Champs dynamiques CHEQUE */}
            {form.modePaiement === "CHEQUE" && (
              <div style={{ background: "rgba(234,179,8,0.08)", borderRadius: "8px", padding: "14px", marginBottom: "16px", border: "1px solid rgba(234,179,8,0.2)" }}>
                <p style={{ color: "#eab308", fontSize: "12px", fontWeight: "700", marginBottom: "12px" }}>📄 Détails chèque</p>
                {[
                  { label: "N° Chèque", placeholder: "ex: 0012345" },
                  { label: "Banque émettrice", placeholder: "ex: BIAT, BNA..." },
                ].map(({ label, placeholder }) => (
                  <div key={label} style={{ marginBottom: "10px" }}>
                    <label style={{ ...styles.label, fontSize: "12px" }}>{label}</label>
                    <input
                      style={styles.input}
                      placeholder={placeholder}
                      value={getNoteValue(form.notes, label)}
                      onChange={e => setForm({ ...form, notes: setNoteValue(form.notes, label, e.target.value) })}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* ESPECES */}
            {form.modePaiement === "ESPECES" && (
              <div style={{ background: "rgba(34,197,94,0.08)", borderRadius: "8px", padding: "14px", marginBottom: "16px", border: "1px solid rgba(34,197,94,0.2)" }}>
                <p style={{ color: "#22c55e", fontSize: "13px", fontWeight: "600" }}>💵 Paiement en espèces — aucune coordonnée requise</p>
              </div>
            )}

            {/* CARTE */}
            {form.modePaiement === "CARTE" && (
              <div style={{ background: "rgba(148,163,184,0.08)", borderRadius: "8px", padding: "14px", marginBottom: "16px", border: "1px solid rgba(148,163,184,0.2)" }}>
                <p style={{ color: "#94a3b8", fontSize: "12px", fontWeight: "700", marginBottom: "12px" }}>💳 Détails carte</p>
                <label style={{ ...styles.label, fontSize: "12px" }}>4 derniers chiffres</label>
                <input
                  style={styles.input}
                  placeholder="ex: 4242"
                  maxLength={4}
                  value={getNoteValue(form.notes, "Carte")}
                  onChange={e => setForm({ ...form, notes: setNoteValue(form.notes, "Carte", e.target.value) })}
                />
              </div>
            )}

            {/* Statut */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Statut</label>
              <select style={styles.input} value={form.statut} onChange={e => setForm({ ...form, statut: e.target.value })}>
                {["EN_ATTENTE", "CONFIRME", "REJETE"].map(s => <option key={s}>{s}</option>)}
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
  statsRow: { display: "flex", gap: "12px", marginBottom: "24px" },
  statCard: { flex: 1, background: "#1e2a45", borderRadius: "12px", padding: "16px", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" },
  statValue: { fontSize: "26px", fontWeight: "700" },
  statLabel: { fontSize: "11px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", textAlign: "center" },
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
  btnView: { background: "rgba(99,102,241,0.15)", color: "#818cf8", border: "1px solid rgba(99,102,241,0.3)", borderRadius: "6px", padding: "5px 10px", cursor: "pointer", fontSize: "13px" },
  btnConfirm: { background: "rgba(34,197,94,0.15)", color: "#22c55e", border: "1px solid rgba(34,197,94,0.3)", borderRadius: "6px", padding: "5px 10px", cursor: "pointer", fontSize: "13px", fontWeight: "600" },
  empty: { textAlign: "center", padding: "40px", color: "#64748b" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "#1e2a45", borderRadius: "16px", padding: "32px", minWidth: "420px", border: "1px solid #2d3a55" },
  modalTitle: { fontSize: "18px", fontWeight: "700", color: "#fff", marginBottom: "20px" },
  modalGrid: { display: "flex", flexDirection: "column", gap: "10px", marginBottom: "16px" },
  modalRow: { display: "flex", justifyContent: "space-between", borderBottom: "1px solid #2d3a55", paddingBottom: "10px" },
  modalLabel: { color: "#64748b", fontSize: "13px" },
  modalValue: { color: "#e2e8f0", fontSize: "13px", fontWeight: "600" },
  formGroup: { marginBottom: "16px" },
  label: { display: "block", fontSize: "13px", color: "#94a3b8", marginBottom: "6px" },
  input: { width: "100%", padding: "10px 14px", background: "#0f1628", border: "1px solid #2d3a55", borderRadius: "8px", color: "#e2e8f0", fontSize: "14px", outline: "none", boxSizing: "border-box" },
  btnCancel: { flex: 1, background: "transparent", color: "#94a3b8", border: "1px solid #2d3a55", borderRadius: "10px", padding: "10px 20px", cursor: "pointer", fontWeight: "600", fontSize: "14px" },
};