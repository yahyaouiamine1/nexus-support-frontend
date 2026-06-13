import React, { useEffect, useState } from "react";
import API from "../../../api/axios";

const specialiteColor = (s) => {
  const map = { Réseau: "#38bdf8", Hardware: "#f97316", Software: "#22c55e", Sécurité: "#a855f7" };
  return map[s] || "#818cf8";
};

const avatarInitials = (nom) => nom ? nom.split(" ").map((n) => n[0]).join("").toUpperCase() : "?";

export default function TechniciansView() {
  const [techniciens, setTechniciens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState({ nom: "", email: "", telephone: "", specialite: "Réseau", disponible: true });
  const [editForm, setEditForm] = useState({ nom: "", email: "", telephone: "", specialite: "Réseau", disponible: true });

  const load = () => {
    setLoading(true);
    API.get("/techniciens").then((r) => setTechniciens(r.data || [])).catch(() => setTechniciens([])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = techniciens.filter((t) =>
    (t.nom ?? "").toLowerCase().includes(search.toLowerCase()) ||
    (t.specialite ?? "").toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async () => {
    try {
      await API.post("/techniciens", form);
      setShowForm(false);
      setForm({ nom: "", email: "", telephone: "", specialite: "Réseau", disponible: true });
      load();
    } catch { alert("Erreur création technicien."); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer ce technicien ?")) return;
    try {
      await API.delete(`/techniciens/${id}`);
      load();
    } catch { alert("Erreur suppression."); }
  };

  const openEdit = (t) => {
    setEditTarget(t);
    setEditForm({ nom: t.nom, email: t.email, telephone: t.telephone, specialite: t.specialite, disponible: t.disponible });
    setShowEditForm(true);
  };

  const handleEdit = async () => {
    try {
      await API.put(`/techniciens/${editTarget.id}`, editForm);
      setShowEditForm(false);
      setEditTarget(null);
      load();
    } catch { alert("Erreur modification technicien."); }
  };

  const formFields = [
    { label: "Nom complet", key: "nom", type: "text" },
    { label: "Email", key: "email", type: "email" },
    { label: "Téléphone", key: "telephone", type: "text" },
  ];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Techniciens</h1>
          <p style={styles.subtitle}>{techniciens.length} techniciens enregistrés</p>
        </div>
        <button style={styles.btnPrimary} onClick={() => setShowForm(true)}>+ Ajouter Technicien</button>
      </div>

      <div style={styles.statsRow}>
        {[
          { label: "Total", value: techniciens.length, color: "#818cf8" },
          { label: "Disponibles", value: techniciens.filter((t) => t.disponible).length, color: "#22c55e" },
          { label: "Indisponibles", value: techniciens.filter((t) => !t.disponible).length, color: "#f87171" },
        ].map((s) => (
          <div key={s.label} style={styles.statCard}>
            <span style={{ ...styles.statValue, color: s.color }}>{s.value}</span>
            <span style={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      <div style={styles.searchWrapper}>
        <span style={styles.searchIcon}>🔍</span>
        <input style={styles.searchInput} placeholder="Rechercher un technicien..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {loading ? <div style={styles.empty}>Chargement...</div> : (
        <div style={styles.grid}>
          {filtered.map((t) => (
            <div key={t.id} style={styles.card}>
              <div style={styles.cardTop}>
                <div style={{ ...styles.avatar, background: `${specialiteColor(t.specialite)}22`, color: specialiteColor(t.specialite) }}>
                  {avatarInitials(t.nom)}
                </div>
                <span style={{ ...styles.disponBadge, background: t.disponible ? "rgba(34,197,94,0.15)" : "rgba(248,113,113,0.15)", color: t.disponible ? "#22c55e" : "#f87171" }}>
                  {t.disponible ? "● Disponible" : "● Indisponible"}
                </span>
              </div>
              <h3 style={styles.cardName}>{t.nom}</h3>
              <span style={{ ...styles.specialiteBadge, color: specialiteColor(t.specialite), background: `${specialiteColor(t.specialite)}18` }}>{t.specialite}</span>
              <div style={styles.cardInfo}>
                <div style={styles.infoRow}>📧 <span>{t.email}</span></div>
                <div style={styles.infoRow}>📞 <span>{t.telephone}</span></div>
              </div>
              <div style={styles.cardActions}>
                <button style={styles.btnEdit} onClick={() => openEdit(t)}>Modifier</button>
                <button style={styles.btnDel} onClick={() => handleDelete(t.id)}>Supprimer</button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <div style={styles.empty}>Aucun technicien trouvé.</div>}
        </div>
      )}

      {/* MODAL AJOUT */}
      {showForm && (
        <div style={styles.overlay} onClick={() => setShowForm(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>Ajouter un Technicien</h2>
            {formFields.map(({ label, key, type }) => (
              <div key={key} style={styles.formGroup}>
                <label style={styles.label}>{label}</label>
                <input type={type} style={styles.input} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
              </div>
            ))}
            <div style={styles.formGroup}>
              <label style={styles.label}>Spécialité</label>
              <select style={styles.input} value={form.specialite} onChange={(e) => setForm({ ...form, specialite: e.target.value })}>
                {["Réseau", "Hardware", "Software", "Sécurité"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Disponibilité</label>
              <select style={styles.input} value={form.disponible} onChange={(e) => setForm({ ...form, disponible: e.target.value === "true" })}>
                <option value="true">Disponible</option>
                <option value="false">Indisponible</option>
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
            <h2 style={styles.modalTitle}>Modifier le Technicien</h2>
            {formFields.map(({ label, key, type }) => (
              <div key={key} style={styles.formGroup}>
                <label style={styles.label}>{label}</label>
                <input type={type} style={styles.input} value={editForm[key]} onChange={(e) => setEditForm({ ...editForm, [key]: e.target.value })} />
              </div>
            ))}
            <div style={styles.formGroup}>
              <label style={styles.label}>Spécialité</label>
              <select style={styles.input} value={editForm.specialite} onChange={(e) => setEditForm({ ...editForm, specialite: e.target.value })}>
                {["Réseau", "Hardware", "Software", "Sécurité"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Disponibilité</label>
              <select style={styles.input} value={editForm.disponible} onChange={(e) => setEditForm({ ...editForm, disponible: e.target.value === "true" })}>
                <option value="true">Disponible</option>
                <option value="false">Indisponible</option>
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
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" },
  card: { background: "#1e2a45", borderRadius: "14px", padding: "24px", border: "1px solid #2d3a55", display: "flex", flexDirection: "column", gap: "12px" },
  cardTop: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  avatar: { width: "52px", height: "52px", borderRadius: "14px", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "18px" },
  disponBadge: { fontSize: "12px", fontWeight: "600", padding: "4px 10px", borderRadius: "20px" },
  cardName: { fontSize: "16px", fontWeight: "700", color: "#fff", margin: 0 },
  specialiteBadge: { fontSize: "12px", fontWeight: "600", padding: "4px 10px", borderRadius: "20px", alignSelf: "flex-start" },
  cardInfo: { display: "flex", flexDirection: "column", gap: "8px" },
  infoRow: { display: "flex", gap: "8px", fontSize: "13px", color: "#94a3b8" },
  cardActions: { display: "flex", gap: "10px", marginTop: "4px" },
  btnEdit: { flex: 1, background: "rgba(99,102,241,0.1)", color: "#818cf8", border: "1px solid rgba(99,102,241,0.3)", borderRadius: "8px", padding: "8px", cursor: "pointer", fontSize: "13px", fontWeight: "600" },
  btnDel: { flex: 1, background: "rgba(248,113,113,0.1)", color: "#f87171", border: "1px solid rgba(248,113,113,0.3)", borderRadius: "8px", padding: "8px", cursor: "pointer", fontSize: "13px", fontWeight: "600" },
  empty: { textAlign: "center", padding: "60px", color: "#64748b" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "#1e2a45", borderRadius: "16px", padding: "32px", minWidth: "400px", border: "1px solid #2d3a55" },
  modalTitle: { fontSize: "18px", fontWeight: "700", color: "#fff", marginBottom: "20px" },
  formGroup: { marginBottom: "16px" },
  label: { display: "block", fontSize: "13px", color: "#94a3b8", marginBottom: "6px" },
  input: { width: "100%", padding: "10px 14px", background: "#0f1628", border: "1px solid #2d3a55", borderRadius: "8px", color: "#e2e8f0", fontSize: "14px", outline: "none", boxSizing: "border-box" },
  btnCancel: { flex: 1, background: "transparent", color: "#94a3b8", border: "1px solid #2d3a55", borderRadius: "10px", padding: "10px 20px", cursor: "pointer", fontWeight: "600", fontSize: "14px" },
};