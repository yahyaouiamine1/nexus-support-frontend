import React, { useEffect, useState } from "react";
import API from "../../../api/axios";

const catColor = (c) => {
  const map = { Réseau: "#38bdf8", Câblage: "#f97316", Alimentation: "#eab308", Hardware: "#a855f7", Logiciel: "#22c55e", Informatique: "#38bdf8", Stockage: "#f97316", Électrique: "#eab308" };
  return map[c] || "#818cf8";
};

export default function ArticlesView() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("Tous");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ nom: "", reference: "", categorie: "Réseau", prix: "", stock: "", unite: "pièce" });

  const load = () => {
    setLoading(true);
    API.get("/articles").then((r) => setArticles(r.data || [])).catch(() => setArticles([])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const categories = ["Tous", ...Array.from(new Set(articles.map((a) => a.categorie).filter(Boolean)))];

  const filtered = articles.filter((a) => {
    const matchSearch = (a.nom ?? "").toLowerCase().includes(search.toLowerCase()) || (a.reference ?? "").toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === "Tous" || a.categorie === catFilter;
    return matchSearch && matchCat;
  });

  const handleCreate = async () => {
    try {
      await API.post("/articles", {
        nom: form.nom,
        reference: form.reference,
        categorie: form.categorie,
        prix: parseFloat(form.prix) || 0,
        stock: parseInt(form.stock) || 0,
        unite: form.unite,
      });
      setShowForm(false);
      setForm({ nom: "", reference: "", categorie: "Réseau", prix: "", stock: "", unite: "pièce" });
      load();
    } catch { alert("Erreur création article."); }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Articles</h1>
          <p style={styles.subtitle}>{articles.length} articles dans le catalogue</p>
        </div>
        <button style={styles.btnPrimary} onClick={() => setShowForm(true)}>+ Nouvel Article</button>
      </div>

      <div style={styles.statsRow}>
        {[
          { label: "Total", value: articles.length, color: "#818cf8" },
          { label: "En stock", value: articles.filter((a) => (a.stock ?? 0) > 0).length, color: "#22c55e" },
          { label: "Rupture", value: articles.filter((a) => (a.stock ?? 0) === 0).length, color: "#f87171" },
          { label: "Catégories", value: categories.length - 1, color: "#38bdf8" },
        ].map((s) => (
          <div key={s.label} style={styles.statCard}>
            <span style={{ ...styles.statValue, color: s.color }}>{s.value}</span>
            <span style={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      <div style={styles.filterRow}>
        <div style={styles.searchWrapper}>
          <span style={styles.searchIcon}>🔍</span>
          <input style={styles.searchInput} placeholder="Rechercher un article..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div style={styles.catFilters}>
          {categories.map((c) => (
            <button key={c} style={{ ...styles.catBtn, ...(catFilter === c ? styles.catBtnActive : {}) }} onClick={() => setCatFilter(c)}>{c}</button>
          ))}
        </div>
      </div>

      {loading ? <div style={styles.empty}>Chargement...</div> : (
        <div style={styles.grid}>
          {filtered.map((a) => {
            const cc = catColor(a.categorie);
            const enStock = (a.stock ?? 0) > 0;
            return (
              <div key={a.id} style={styles.card}>
                <div style={styles.cardTop}>
                  <div style={{ ...styles.catIcon, background: `${cc}18`, color: cc }}>📦</div>
                  <span style={{ ...styles.badge, color: enStock ? "#22c55e" : "#f87171", background: enStock ? "rgba(34,197,94,0.12)" : "rgba(248,113,113,0.12)" }}>
                    {enStock ? `${a.stock} en stock` : "Rupture"}
                  </span>
                </div>
                <h3 style={styles.cardName}>{a.nom ?? "—"}</h3>
                <p style={styles.cardRef}>Réf: {a.reference ?? "—"}</p>
                <span style={{ ...styles.badge, color: cc, background: `${cc}18`, alignSelf: "flex-start" }}>{a.categorie ?? "—"}</span>
                <div style={styles.cardFooter}>
                  <span style={styles.cardPrice}>{a.prix?.toLocaleString() ?? "—"} TND <span style={{ fontSize: "11px", color: "#64748b" }}>/ {a.unite ?? "pièce"}</span></span>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && <div style={styles.empty}>Aucun article trouvé.</div>}
        </div>
      )}

      {showForm && (
        <div style={styles.overlay} onClick={() => setShowForm(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>Nouvel Article</h2>
            {[
              { label: "Nom", key: "nom", type: "text" },
              { label: "Référence", key: "reference", type: "text" },
              { label: "Prix (TND)", key: "prix", type: "number" },
              { label: "Stock", key: "stock", type: "number" },
              { label: "Unité", key: "unite", type: "text" },
            ].map(({ label, key, type }) => (
              <div key={key} style={styles.formGroup}>
                <label style={styles.label}>{label}</label>
                <input type={type} style={styles.input} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
              </div>
            ))}
            <div style={styles.formGroup}>
              <label style={styles.label}>Catégorie</label>
              <select style={styles.input} value={form.categorie} onChange={(e) => setForm({ ...form, categorie: e.target.value })}>
                {["Réseau", "Câblage", "Alimentation", "Hardware", "Logiciel", "Informatique", "Stockage", "Électrique"].map((c) => <option key={c}>{c}</option>)}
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
  filterRow: { display: "flex", flexDirection: "column", gap: "12px", marginBottom: "24px" },
  searchWrapper: { position: "relative" },
  searchIcon: { position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", fontSize: "16px" },
  searchInput: { width: "100%", padding: "12px 16px 12px 42px", background: "#1e2a45", border: "1px solid #2d3a55", borderRadius: "10px", color: "#e2e8f0", fontSize: "14px", outline: "none", boxSizing: "border-box" },
  catFilters: { display: "flex", gap: "8px", flexWrap: "wrap" },
  catBtn: { padding: "6px 16px", borderRadius: "20px", border: "1px solid #2d3a55", background: "transparent", color: "#64748b", cursor: "pointer", fontSize: "13px", fontWeight: "600" },
  catBtnActive: { background: "rgba(99,102,241,0.2)", color: "#818cf8", borderColor: "rgba(99,102,241,0.4)" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "20px" },
  card: { background: "#1e2a45", borderRadius: "14px", padding: "24px", border: "1px solid #2d3a55", display: "flex", flexDirection: "column", gap: "10px" },
  cardTop: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  catIcon: { width: "44px", height: "44px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" },
  badge: { padding: "4px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "600" },
  cardName: { fontSize: "15px", fontWeight: "700", color: "#fff", margin: 0 },
  cardRef: { fontSize: "12px", color: "#64748b", margin: 0 },
  cardFooter: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "4px" },
  cardPrice: { fontSize: "16px", fontWeight: "700", color: "#818cf8" },
  empty: { textAlign: "center", padding: "60px", color: "#64748b" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "#1e2a45", borderRadius: "16px", padding: "32px", minWidth: "400px", border: "1px solid #2d3a55" },
  modalTitle: { fontSize: "18px", fontWeight: "700", color: "#fff", marginBottom: "20px" },
  formGroup: { marginBottom: "16px" },
  label: { display: "block", fontSize: "13px", color: "#94a3b8", marginBottom: "6px" },
  input: { width: "100%", padding: "10px 14px", background: "#0f1628", border: "1px solid #2d3a55", borderRadius: "8px", color: "#e2e8f0", fontSize: "14px", outline: "none", boxSizing: "border-box" },
  btnCancel: { flex: 1, background: "transparent", color: "#94a3b8", border: "1px solid #2d3a55", borderRadius: "10px", padding: "10px 20px", cursor: "pointer", fontWeight: "600", fontSize: "14px" },
};