import React, { useEffect, useState } from "react";
import API from "../../../api/axios";

export default function ClientsView() {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({
    raisonSociale: "", matriculeFiscal: "", adresse: "", email: "", telephone: "", categorie: ""
  });
  const [editForm, setEditForm] = useState({
    raisonSociale: "", matriculeFiscal: "", adresse: "", email: "", telephone: "", categorie: ""
  });

  const load = () => {
    setLoading(true);
    API.get("/clients")
      .then((res) => setClients(res.data || []))
      .catch(() => setClients([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = clients.filter((c) =>
    (c.raisonSociale || "").toLowerCase().includes(search.toLowerCase()) ||
    (c.email || "").toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async () => {
    try {
      await API.post("/clients", form);
      setShowForm(false);
      setForm({ raisonSociale: "", matriculeFiscal: "", adresse: "", email: "", telephone: "", categorie: "" });
      load();
    } catch {
      alert("Erreur lors de la création du client.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer ce client ?")) return;
    try {
      await API.delete(`/clients/${id}`);
      load();
    } catch {
      alert("Erreur lors de la suppression.");
    }
  };

  const openEdit = (c) => {
    setEditTarget(c);
    setEditForm({
      raisonSociale: c.raisonSociale || "",
      matriculeFiscal: c.matriculeFiscal || "",
      adresse: c.adresse || "",
      email: c.email || "",
      telephone: c.telephone || "",
      categorie: c.categorie || "",
    });
    setShowEditForm(true);
  };

  const handleEdit = async () => {
    try {
      await API.put(`/clients/${editTarget.id}`, editForm);
      setShowEditForm(false);
      setEditTarget(null);
      load();
    } catch {
      alert("Erreur lors de la modification.");
    }
  };

  const formFields = [
    { label: "Raison Sociale", key: "raisonSociale" },
    { label: "Matricule Fiscal", key: "matriculeFiscal" },
    { label: "Email", key: "email" },
    { label: "Téléphone", key: "telephone" },
    { label: "Adresse", key: "adresse" },
  ];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Clients</h1>
          <p style={styles.subtitle}>{clients.length} clients enregistrés</p>
        </div>
        <button style={styles.btnPrimary} onClick={() => setShowForm(true)}>+ Nouveau Client</button>
      </div>

      <div style={styles.statsRow}>
        {[
          { label: "Total", value: clients.length, color: "#818cf8" },
          { label: "Entreprises", value: clients.filter((c) => c.categorie === "Entreprise").length, color: "#38bdf8" },
          { label: "Particuliers", value: clients.filter((c) => c.categorie === "Particulier").length, color: "#22c55e" },
        ].map((s) => (
          <div key={s.label} style={styles.statCard}>
            <span style={{ ...styles.statValue, color: s.color }}>{s.value}</span>
            <span style={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      <div style={styles.searchWrapper}>
        <span style={styles.searchIcon}>🔍</span>
        <input style={styles.searchInput} placeholder="Rechercher un client..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div style={styles.tableCard}>
        {loading ? (
          <div style={styles.empty}>Chargement...</div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                {["#", "Raison Sociale", "Matricule Fiscal", "Email", "Téléphone", "Catégorie", "Actions"].map((h) => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => (
                <tr key={c.id} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                  <td style={{ ...styles.td, color: "#818cf8", fontWeight: "700" }}>{c.id}</td>
                  <td style={{ ...styles.td, fontWeight: "600", color: "#e2e8f0" }}>{c.raisonSociale}</td>
                  <td style={styles.td}>{c.matriculeFiscal || "—"}</td>
                  <td style={styles.td}>{c.email}</td>
                  <td style={styles.td}>{c.telephone}</td>
                  <td style={styles.td}>
                    {c.categorie && (
                      <span style={{ ...styles.badge, color: "#38bdf8", background: "rgba(56,189,248,0.12)" }}>{c.categorie}</span>
                    )}
                  </td>
                  <td style={styles.td}>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <button style={styles.btnView} onClick={() => setSelected(c)}>Voir</button>
                      <button style={styles.btnEdit} onClick={() => openEdit(c)}>Modif.</button>
                      <button style={styles.btnDel} onClick={() => handleDelete(c.id)}>Suppr.</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!loading && filtered.length === 0 && <div style={styles.empty}>Aucun client trouvé.</div>}
      </div>

      {/* MODAL DETAIL */}
      {selected && (
        <div style={styles.overlay} onClick={() => setSelected(null)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>{selected.raisonSociale}</h2>
            <div style={styles.modalGrid}>
              {[
                ["ID", selected.id],
                ["Matricule Fiscal", selected.matriculeFiscal || "—"],
                ["Email", selected.email],
                ["Téléphone", selected.telephone],
                ["Adresse", selected.adresse || "—"],
                ["Catégorie", selected.categorie || "—"],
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

      {/* MODAL AJOUT */}
      {showForm && (
        <div style={styles.overlay} onClick={() => setShowForm(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>Nouveau Client</h2>
            {formFields.map(({ label, key }) => (
              <div key={key} style={styles.formGroup}>
                <label style={styles.label}>{label}</label>
                <input style={styles.input} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
              </div>
            ))}
            <div style={styles.formGroup}>
              <label style={styles.label}>Catégorie</label>
              <select style={styles.input} value={form.categorie} onChange={(e) => setForm({ ...form, categorie: e.target.value })}>
                <option value="">-- Choisir --</option>
                <option>Entreprise</option>
                <option>Particulier</option>
              </select>
            </div>
            <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
              <button style={styles.btnPrimary} onClick={handleCreate}>Enregistrer</button>
              <button style={styles.btnCancel} onClick={() => setShowForm(false)}>Annuler</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL MODIFIER */}
      {showEditForm && (
        <div style={styles.overlay} onClick={() => setShowEditForm(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>Modifier le Client</h2>
            {formFields.map(({ label, key }) => (
              <div key={key} style={styles.formGroup}>
                <label style={styles.label}>{label}</label>
                <input style={styles.input} value={editForm[key]} onChange={(e) => setEditForm({ ...editForm, [key]: e.target.value })} />
              </div>
            ))}
            <div style={styles.formGroup}>
              <label style={styles.label}>Catégorie</label>
              <select style={styles.input} value={editForm.categorie} onChange={(e) => setEditForm({ ...editForm, categorie: e.target.value })}>
                <option value="">-- Choisir --</option>
                <option>Entreprise</option>
                <option>Particulier</option>
              </select>
            </div>
            <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
              <button style={styles.btnPrimary} onClick={handleEdit}>Enregistrer</button>
              <button style={styles.btnCancel} onClick={() => setShowEditForm(false)}>Annuler</button>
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
  btnView: { background: "rgba(99,102,241,0.15)", color: "#818cf8", border: "1px solid rgba(99,102,241,0.3)", borderRadius: "6px", padding: "5px 10px", cursor: "pointer", fontSize: "13px" },
  btnEdit: { background: "rgba(56,189,248,0.1)", color: "#38bdf8", border: "1px solid rgba(56,189,248,0.3)", borderRadius: "6px", padding: "5px 10px", cursor: "pointer", fontSize: "13px" },
  btnDel: { background: "rgba(248,113,113,0.1)", color: "#f87171", border: "1px solid rgba(248,113,113,0.3)", borderRadius: "6px", padding: "5px 10px", cursor: "pointer", fontSize: "13px" },
  empty: { textAlign: "center", padding: "40px", color: "#64748b" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "#1e2a45", borderRadius: "16px", padding: "32px", minWidth: "420px", border: "1px solid #2d3a55" },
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