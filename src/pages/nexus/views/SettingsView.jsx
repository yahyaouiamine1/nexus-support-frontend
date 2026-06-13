import React, { useEffect, useState } from "react";
import API from "../../../api/axios";

export default function SettingsView() {
  const [tab, setTab] = useState("profil");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user?.roles?.includes("ADMIN") || user?.roles?.includes("ROLE_ADMIN");

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Paramètres</h1>
      </div>

      <div style={styles.tabs}>
        <button style={{ ...styles.tab, ...(tab === "profil" ? styles.tabActive : {}) }} onClick={() => setTab("profil")}>Mon Profil</button>
        {isAdmin && <button style={{ ...styles.tab, ...(tab === "users" ? styles.tabActive : {}) }} onClick={() => setTab("users")}>Utilisateurs</button>}
        <button style={{ ...styles.tab, ...(tab === "systeme" ? styles.tabActive : {}) }} onClick={() => setTab("systeme")}>Système</button>
      </div>

      <div style={styles.content}>
        {tab === "profil" && <ProfilTab user={user} />}
        {tab === "users" && isAdmin && <UsersTab />}
        {tab === "systeme" && <SystemeTab />}
      </div>
    </div>
  );
}

// ── PROFIL ──
function ProfilTab({ user }) {
  const [form, setForm] = useState({ nom: user.nom ?? "", prenom: user.prenom ?? "", email: user.email ?? "", motDePasse: "" });
  const [msg, setMsg] = useState(null);
  const [error, setError] = useState(null);

  const save = async () => {
    setMsg(null); setError(null);
    try {
      const payload = { nom: form.nom, prenom: form.prenom, email: form.email };
      if (form.motDePasse.trim()) payload.motDePasse = form.motDePasse;
      await API.put(`/users/${user.id}`, payload);
      setMsg("Profil mis à jour avec succès.");
      const updated = { ...user, nom: form.nom, prenom: form.prenom, email: form.email };
      localStorage.setItem("user", JSON.stringify(updated));
    } catch {
      setError("Erreur lors de la mise à jour.");
    }
  };

  return (
    <div style={styles.card}>
      <h2 style={styles.cardTitle}>Mon Profil</h2>
      <div style={styles.avatar}>{(form.nom?.[0] ?? "?").toUpperCase()}</div>
      <div style={styles.formGrid}>
        {[["Nom", "nom"], ["Prénom", "prenom"], ["Email", "email"]].map(([label, key]) => (
          <div key={key} style={styles.formGroup}>
            <label style={styles.label}>{label}</label>
            <input style={styles.input} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          </div>
        ))}
        <div style={styles.formGroup}>
          <label style={styles.label}>Nouveau mot de passe</label>
          <input style={styles.input} type="password" placeholder="Laisser vide pour ne pas changer" value={form.motDePasse} onChange={(e) => setForm({ ...form, motDePasse: e.target.value })} />
        </div>
      </div>
      {msg && <div style={styles.success}>{msg}</div>}
      {error && <div style={styles.error}>{error}</div>}
      <button style={styles.btnPrimary} onClick={save}>Enregistrer</button>
    </div>
  );
}

// ── USERS ──
function UsersTab() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ nom: "", prenom: "", email: "", motDePasse: "", role: "ADMIN" });
  const [msg, setMsg] = useState(null);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    API.get("/users").then((r) => setUsers(r.data || [])).catch(() => setUsers([])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const create = async () => {
    setMsg(null); setError(null);
    if (!form.nom || !form.email || !form.motDePasse) {
      setError("Nom, email et mot de passe sont obligatoires.");
      return;
    }
    try {
      await API.post("/users", {
        nom: form.nom,
        prenom: form.prenom,
        email: form.email,
        motDePasse: form.motDePasse,
        role: form.role,
      });
      setMsg("Utilisateur créé avec succès.");
      setShowForm(false);
      setForm({ nom: "", prenom: "", email: "", motDePasse: "", role: "ADMIN" });
      load();
    } catch {
      setError("Erreur lors de la création.");
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Supprimer cet utilisateur ?")) return;
    try {
      await API.delete(`/users/${id}`);
      load();
    } catch {
      alert("Erreur lors de la suppression.");
    }
  };

  // ✅ CORRECTION : gère les 3 formats possibles de l'API
  const getRoleName = (u) => {
    if (Array.isArray(u.roles) && u.roles.length > 0) {
      return u.roles.map((r) => {
        if (typeof r === "string") return r;
        return r.nom ?? r.name ?? r.libelle ?? JSON.stringify(r);
      }).join(", ");
    }
    if (u.role) return typeof u.role === "string" ? u.role : u.role.nom ?? u.role.name ?? "—";
    return "—";
  };

  const roleStyle = (role) => {
    if (role?.includes("ADMIN")) return { color: "#818cf8", bg: "rgba(99,102,241,0.12)" };
    if (role?.includes("CLIENT")) return { color: "#22c55e", bg: "rgba(34,197,94,0.12)" };
    if (role?.includes("TECHNICIEN")) return { color: "#38bdf8", bg: "rgba(56,189,248,0.12)" };
    return { color: "#94a3b8", bg: "rgba(148,163,184,0.12)" };
  };

  return (
    <div style={styles.card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h2 style={styles.cardTitle}>Gestion des Utilisateurs</h2>
        <button style={styles.btnPrimary} onClick={() => { setShowForm(!showForm); setMsg(null); setError(null); }}>
          {showForm ? "✕ Annuler" : "+ Nouvel Utilisateur"}
        </button>
      </div>

      {showForm && (
        <div style={styles.formCard}>
          <div style={styles.formGrid}>
            {[["Nom", "nom"], ["Prénom", "prenom"], ["Email", "email"]].map(([label, key]) => (
              <div key={key} style={styles.formGroup}>
                <label style={styles.label}>{label}</label>
                <input
                  style={styles.input}
                  type="text"
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  placeholder={label}
                />
              </div>
            ))}
            <div style={styles.formGroup}>
              <label style={styles.label}>Mot de passe</label>
              <input
                style={styles.input}
                type="password"
                value={form.motDePasse}
                onChange={(e) => setForm({ ...form, motDePasse: e.target.value })}
                placeholder="••••••••"
              />
            </div>

            {/* SÉLECTEUR DE RÔLE */}
            <div style={{ ...styles.formGroup, gridColumn: "span 2" }}>
              <label style={styles.label}>Rôle</label>
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                {[
                  { val: "ADMIN", label: "🛡️ Admin", color: "#818cf8" },
                  { val: "TECHNICIEN", label: "🔧 Technicien", color: "#38bdf8" },
                  { val: "CLIENT", label: "👤 Client", color: "#22c55e" },
                ].map((r) => (
                  <button
                    key={r.val}
                    onClick={() => setForm({ ...form, role: r.val })}
                    style={{
                      padding: "10px 20px",
                      borderRadius: "8px",
                      border: `2px solid ${form.role === r.val ? r.color : "#2d3a55"}`,
                      background: form.role === r.val ? `${r.color}22` : "transparent",
                      color: form.role === r.val ? r.color : "#64748b",
                      cursor: "pointer",
                      fontSize: "13px",
                      fontWeight: "600",
                      transition: "all 0.2s",
                    }}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {error && <div style={{ ...styles.error, marginBottom: "12px" }}>{error}</div>}
          <button style={styles.btnPrimary} onClick={create}>Créer l'utilisateur</button>
        </div>
      )}

      {msg && <div style={styles.success}>{msg}</div>}

      {loading ? <div style={styles.empty}>Chargement...</div> : (
        <table style={styles.table}>
          <thead>
            <tr>{["#", "Nom", "Prénom", "Email", "Rôles", "Statut", "Actions"].map((h) => <th key={h} style={styles.th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {users.map((u, i) => {
              // ✅ Utilisation de la nouvelle fonction getRoleName
              const roleName = getRoleName(u);
              const rs = roleStyle(roleName);
              return (
                <tr key={u.id} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                  <td style={{ ...styles.td, color: "#818cf8", fontWeight: "700" }}>{u.id}</td>
                  <td style={styles.td}>{u.nom ?? "—"}</td>
                  <td style={styles.td}>{u.prenom ?? "—"}</td>
                  <td style={styles.td}>{u.email ?? "—"}</td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, color: rs.color, background: rs.bg }}>
                      {roleName}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, ...(u.actif ? styles.badgeGreen : styles.badgeRed) }}>
                      {u.actif ? "Actif" : "Inactif"}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <button style={styles.btnDanger} onClick={() => remove(u.id)}>Supprimer</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

// ── SYSTEME ──
function SystemeTab() {
  const [form, setForm] = useState({
    nomEntreprise: localStorage.getItem("sys_nom") ?? "SIT Tunisia",
    adresse: localStorage.getItem("sys_adresse") ?? "",
    telephone: localStorage.getItem("sys_telephone") ?? "",
    email: localStorage.getItem("sys_email") ?? "",
  });
  const [msg, setMsg] = useState(null);

  const save = () => {
    localStorage.setItem("sys_nom", form.nomEntreprise);
    localStorage.setItem("sys_adresse", form.adresse);
    localStorage.setItem("sys_telephone", form.telephone);
    localStorage.setItem("sys_email", form.email);
    setMsg("Configuration sauvegardée.");
    setTimeout(() => setMsg(null), 3000);
  };

  return (
    <div style={styles.card}>
      <h2 style={styles.cardTitle}>Configuration Système</h2>
      <div style={styles.formGrid}>
        {[["Nom de l'entreprise", "nomEntreprise"], ["Adresse", "adresse"], ["Téléphone", "telephone"], ["Email", "email"]].map(([label, key]) => (
          <div key={key} style={styles.formGroup}>
            <label style={styles.label}>{label}</label>
            <input style={styles.input} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          </div>
        ))}
      </div>
      {msg && <div style={styles.success}>{msg}</div>}
      <button style={styles.btnPrimary} onClick={save}>Enregistrer</button>
    </div>
  );
}

const styles = {
  container: { padding: "32px", minHeight: "100vh", background: "#0f1628", color: "#e2e8f0", fontFamily: "'Segoe UI', sans-serif" },
  header: { marginBottom: "24px" },
  title: { fontSize: "24px", fontWeight: "700", color: "#fff", margin: 0 },
  tabs: { display: "flex", gap: "8px", marginBottom: "24px", borderBottom: "1px solid #2d3a55", paddingBottom: "0" },
  tab: { padding: "10px 24px", background: "transparent", border: "none", color: "#64748b", cursor: "pointer", fontSize: "14px", fontWeight: "600", borderBottom: "2px solid transparent", marginBottom: "-1px" },
  tabActive: { color: "#818cf8", borderBottom: "2px solid #818cf8" },
  content: {},
  card: { background: "#1e2a45", borderRadius: "16px", padding: "32px", border: "1px solid #2d3a55" },
  cardTitle: { fontSize: "18px", fontWeight: "700", color: "#fff", marginBottom: "24px", marginTop: 0 },
  avatar: { width: "64px", height: "64px", borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#818cf8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px", fontWeight: "700", color: "#fff", marginBottom: "24px" },
  formGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "24px" },
  formGroup: { display: "flex", flexDirection: "column", gap: "6px" },
  formCard: { background: "#0f1628", borderRadius: "12px", padding: "20px", marginBottom: "20px", border: "1px solid #2d3a55" },
  label: { fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" },
  input: { padding: "10px 14px", background: "#0f1628", border: "1px solid #2d3a55", borderRadius: "8px", color: "#e2e8f0", fontSize: "14px", outline: "none" },
  btnPrimary: { background: "linear-gradient(135deg,#6366f1,#818cf8)", color: "#fff", border: "none", borderRadius: "10px", padding: "10px 24px", cursor: "pointer", fontWeight: "600", fontSize: "14px" },
  btnDanger: { background: "rgba(248,113,113,0.15)", color: "#f87171", border: "1px solid rgba(248,113,113,0.3)", borderRadius: "6px", padding: "5px 12px", cursor: "pointer", fontSize: "13px" },
  success: { background: "rgba(34,197,94,0.12)", color: "#22c55e", border: "1px solid rgba(34,197,94,0.3)", borderRadius: "8px", padding: "10px 16px", marginBottom: "16px", fontSize: "13px" },
  error: { background: "rgba(248,113,113,0.12)", color: "#f87171", border: "1px solid rgba(248,113,113,0.3)", borderRadius: "8px", padding: "10px 16px", marginBottom: "16px", fontSize: "13px" },
  table: { width: "100%", borderCollapse: "collapse" },
  th: { padding: "14px 16px", textAlign: "left", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: "1px solid #2d3a55" },
  td: { padding: "14px 16px", fontSize: "14px", color: "#cbd5e1" },
  trEven: { background: "transparent" },
  trOdd: { background: "rgba(255,255,255,0.02)" },
  badge: { padding: "4px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "600" },
  badgeGreen: { color: "#22c55e", background: "rgba(34,197,94,0.12)" },
  badgeRed: { color: "#f87171", background: "rgba(248,113,113,0.12)" },
  empty: { textAlign: "center", padding: "40px", color: "#64748b" },
};