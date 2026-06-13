import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";

export default function TechnicianDashboard() {
  const [activeView, setActiveView] = useState("dashboard");
  const navigate = useNavigate();
  const tech = JSON.parse(localStorage.getItem("technicienUser") || "{}");

  useEffect(() => {
    if (!localStorage.getItem("technicienToken")) navigate("/technicien/login");
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("technicienToken");
    localStorage.removeItem("technicienUser");
    navigate("/technicien/login");
  };

  return (
    <div style={styles.layout}>
      <aside style={styles.sidebar}>
        <div style={styles.brand}>
          <div style={styles.brandLogo}>🔧</div>
          <span style={styles.brandName}>Nexus Support</span>
        </div>
        <div style={styles.techInfo}>
          <div style={styles.avatar}>{(tech.nom?.[0] ?? "T").toUpperCase()}</div>
          <div>
            <div style={styles.techName}>{tech.nom ?? "Technicien"}</div>
            <div style={styles.techRole}>{tech.specialite ?? "Technicien"}</div>
          </div>
        </div>
        <nav style={styles.nav}>
          {[
            { key: "dashboard",  label: "🏠 Dashboard" },
            { key: "tickets",    label: "🎫 Mes Tickets" },
            { key: "rdv",        label: "📅 Mes Rendez-vous" },
            { key: "rapports",   label: "📋 Mes Rapports" },
            { key: "taches",     label: "✅ Mes Tâches" },
            { key: "profil",     label: "👤 Mon Profil" },
          ].map(item => (
            <button
              key={item.key}
              style={{ ...styles.navItem, ...(activeView === item.key ? styles.navItemActive : {}) }}
              onClick={() => setActiveView(item.key)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <button style={styles.logoutBtn} onClick={logout}>⬅ Déconnexion</button>
      </aside>

      <main style={styles.main}>
        {activeView === "dashboard" && <TechDashboardView tech={tech} setActiveView={setActiveView} />}
        {activeView === "tickets"   && <TechTicketsView tech={tech} />}
        {activeView === "rdv"       && <TechRdvView tech={tech} />}
        {activeView === "rapports"  && <TechRapportsView tech={tech} />}
        {activeView === "taches"    && <TechTachesView tech={tech} />}
        {activeView === "profil"    && <TechProfilView tech={tech} />}
      </main>
    </div>
  );
}

// ── DASHBOARD ──
function TechDashboardView({ tech, setActiveView }) {
  const [stats, setStats] = useState({ tickets: 0, rdv: 0, rapports: 0, taches: 0 });

  useEffect(() => {
    Promise.allSettled([
      API.get("/tickets"),
      API.get("/appointments"),
      API.get(`/rapports-visites`),
      API.get("/tasks"),
    ]).then(([t, r, rp, ta]) => {
      const tickets = t.status === "fulfilled" ? (t.value.data || []).filter(x => String(x.technicien?.id) === String(tech.id) || String(x.technicienId) === String(tech.id)) : [];
      const rdv = r.status === "fulfilled" ? (r.value.data || []).filter(x => String(x.technicien?.id) === String(tech.id)) : [];
      const rapports = rp.status === "fulfilled" ? (rp.value.data || []).filter(x => String(x.technicien?.id) === String(tech.id)) : [];
      const taches = ta.status === "fulfilled" ? (ta.value.data || []) : [];
      setStats({ tickets: tickets.length, rdv: rdv.length, rapports: rapports.length, taches: taches.length });
    });
  }, [tech.id]);

  return (
    <div style={styles.view}>
      <h1 style={styles.viewTitle}>Bonjour, {tech.nom ?? "Technicien"} 👋</h1>
      <div style={styles.statsRow}>
        {[
          { label: "Tickets assignés", value: stats.tickets, color: "#818cf8", icon: "🎫", view: "tickets" },
          { label: "Rendez-vous", value: stats.rdv, color: "#38bdf8", icon: "📅", view: "rdv" },
          { label: "Rapports", value: stats.rapports, color: "#22c55e", icon: "📋", view: "rapports" },
          { label: "Tâches", value: stats.taches, color: "#eab308", icon: "✅", view: "taches" },
        ].map(s => (
          <div key={s.label} style={{ ...styles.statCard, cursor: "pointer" }} onClick={() => setActiveView(s.view)}>
            <div style={{ fontSize: "28px" }}>{s.icon}</div>
            <span style={{ fontSize: "32px", fontWeight: "700", color: s.color }}>{s.value}</span>
            <span style={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </div>
      <div style={{ background: "#1e2a45", borderRadius: "12px", padding: "20px", border: "1px solid #2d3a55", marginTop: "8px" }}>
        <p style={{ color: "#64748b", fontSize: "13px", margin: 0 }}>Spécialité : <span style={{ color: "#818cf8", fontWeight: "600" }}>{tech.specialite ?? "—"}</span></p>
        <p style={{ color: "#64748b", fontSize: "13px", margin: "6px 0 0" }}>Email : <span style={{ color: "#e2e8f0" }}>{tech.email ?? "—"}</span></p>
      </div>
    </div>
  );
}

// ── MES TICKETS ──
function TechTicketsView({ tech }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    API.get("/tickets")
      .then(r => {
        const all = r.data || [];
        const mine = all.filter(t =>
          String(t.technicien?.id) === String(tech.id) ||
          String(t.technicienId) === String(tech.id)
        );
        setTickets(mine);
      })
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [tech.id]);

  const updateStatut = async (id, statut) => {
    try {
      await API.put(`/tickets/${id}/statut`, null, { params: { statut } });
      load();
    } catch { alert("Erreur mise à jour statut."); }
  };

  const statusStyle = (s) => {
    if (s === "RESOLU") return { color: "#22c55e", bg: "rgba(34,197,94,0.12)" };
    if (s === "EN_COURS") return { color: "#38bdf8", bg: "rgba(56,189,248,0.12)" };
    return { color: "#818cf8", bg: "rgba(99,102,241,0.12)" };
  };

  return (
    <div style={styles.view}>
      <h1 style={styles.viewTitle}>Mes Tickets</h1>
      {loading ? <div style={styles.empty}>Chargement...</div> : tickets.length === 0 ? (
        <div style={styles.empty}>Aucun ticket assigné.</div>
      ) : (
        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr>{["#", "Titre", "Client", "Priorité", "Statut", "Action"].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {tickets.map((t, i) => {
                const ss = statusStyle(t.statut);
                return (
                  <tr key={t.id} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                    <td style={{ ...styles.td, color: "#818cf8", fontWeight: "700" }}>{t.id}</td>
                    <td style={styles.td}>{t.titre ?? t.title ?? "—"}</td>
                    <td style={styles.td}>{t.client?.raisonSociale || t.client?.nom || "—"}</td>
                    <td style={styles.td}>{t.priorite ?? "—"}</td>
                    <td style={styles.td}><span style={{ ...styles.badge, color: ss.color, background: ss.bg }}>{t.statut ?? "—"}</span></td>
                    <td style={styles.td}>
                      <select
                        style={{ ...styles.selectBtn }}
                        value={t.statut ?? ""}
                        onChange={e => updateStatut(t.id, e.target.value)}
                      >
                        {["NOUVEAU", "EN_COURS", "RESOLU"].map(s => <option key={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── MES RDV ──
function TechRdvView({ tech }) {
  const [rdvs, setRdvs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/appointments")
      .then(r => {
        const all = r.data || [];
        const mine = all.filter(a => String(a.technicien?.id) === String(tech.id));
        setRdvs(mine);
      })
      .catch(() => setRdvs([]))
      .finally(() => setLoading(false));
  }, [tech.id]);

  const statusStyle = (s) => {
    if (s === "CONFIRME") return { color: "#22c55e", bg: "rgba(34,197,94,0.12)" };
    if (s === "ANNULE") return { color: "#f87171", bg: "rgba(248,113,113,0.12)" };
    return { color: "#eab308", bg: "rgba(234,179,8,0.12)" };
  };

  return (
    <div style={styles.view}>
      <h1 style={styles.viewTitle}>Mes Rendez-vous</h1>
      {loading ? <div style={styles.empty}>Chargement...</div> : rdvs.length === 0 ? (
        <div style={styles.empty}>Aucun rendez-vous trouvé.</div>
      ) : (
        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr>{["#", "Type", "Client", "Date", "Heure", "Statut"].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {rdvs.map((a, i) => {
                const ss = statusStyle(a.statut);
                return (
                  <tr key={a.id} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                    <td style={{ ...styles.td, color: "#818cf8", fontWeight: "700" }}>{a.id}</td>
                    <td style={styles.td}>{a.type ?? "—"}</td>
                    <td style={styles.td}>{a.client?.raisonSociale || a.client?.nom || "—"}</td>
                    <td style={styles.td}>{a.date ?? "—"}</td>
                    <td style={styles.td}>{a.heure ?? "—"}</td>
                    <td style={styles.td}><span style={{ ...styles.badge, color: ss.color, background: ss.bg }}>{a.statut ?? "—"}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── MES RAPPORTS ──
function TechRapportsView({ tech }) {
  const [rapports, setRapports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ site: "", duree: "", statut: "EFFECTUEE", notes: "" });

  const load = () => {
    setLoading(true);
    API.get("/rapports-visites")
      .then(r => {
        const all = r.data || [];
        const mine = all.filter(x => String(x.technicien?.id) === String(tech.id));
        setRapports(mine);
      })
      .catch(() => setRapports([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [tech.id]);

  const handleCreate = async () => {
    try {
      await API.post("/rapports-visites", {
        ...form,
        technicienId: tech.id,
        dateVisite: new Date().toISOString().split("T")[0],
      });
      setShowForm(false);
      setForm({ site: "", duree: "", statut: "EFFECTUEE", notes: "" });
      load();
    } catch { alert("Erreur création rapport."); }
  };

  return (
    <div style={styles.view}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <h1 style={{ ...styles.viewTitle, marginBottom: 0 }}>Mes Rapports de Visite</h1>
        <button style={styles.btnPrimary} onClick={() => setShowForm(true)}>+ Nouveau Rapport</button>
      </div>

      {loading ? <div style={styles.empty}>Chargement...</div> : rapports.length === 0 ? (
        <div style={styles.empty}>Aucun rapport trouvé.</div>
      ) : (
        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr>{["#", "Date", "Site", "Durée", "Statut", "Notes"].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {rapports.map((r, i) => (
                <tr key={r.id} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                  <td style={{ ...styles.td, color: "#818cf8", fontWeight: "700" }}>{r.id}</td>
                  <td style={styles.td}>{r.dateVisite ?? "—"}</td>
                  <td style={styles.td}>{r.site ?? "—"}</td>
                  <td style={styles.td}>{r.duree ?? "—"}</td>
                  <td style={styles.td}><span style={{ ...styles.badge, color: "#22c55e", background: "rgba(34,197,94,0.12)" }}>{r.statut ?? "—"}</span></td>
                  <td style={{ ...styles.td, color: "#64748b", fontSize: "12px" }}>{r.notes ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div style={styles.modalOverlay} onClick={() => setShowForm(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>Nouveau Rapport de Visite</h2>
            {[
              { label: "Site / Lieu", key: "site", type: "text", placeholder: "ex: Siège client, Tunis" },
              { label: "Durée", key: "duree", type: "text", placeholder: "ex: 2h30" },
            ].map(({ label, key, type, placeholder }) => (
              <div key={key} style={styles.formGroup}>
                <label style={styles.label}>{label}</label>
                <input style={styles.input} type={type} placeholder={placeholder} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
              </div>
            ))}
            <div style={styles.formGroup}>
              <label style={styles.label}>Statut</label>
              <select style={styles.input} value={form.statut} onChange={e => setForm({ ...form, statut: e.target.value })}>
                {["EFFECTUEE", "EN_COURS", "ANNULEE"].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Notes</label>
              <textarea style={{ ...styles.input, height: "100px", resize: "vertical" }} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Observations, travaux effectués..." />
            </div>
            <div style={{ display: "flex", gap: "12px", marginTop: "16px" }}>
              <button style={styles.btnPrimary} onClick={handleCreate}>Enregistrer</button>
              <button style={styles.btnSecondary} onClick={() => setShowForm(false)}>Annuler</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── MES TÂCHES ──
function TechTachesView({ tech }) {
  const [taches, setTaches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/tasks")
      .then(r => setTaches(r.data || []))
      .catch(() => setTaches([]))
      .finally(() => setLoading(false));
  }, []);

  const statusStyle = (s) => {
    if (s === "TERMINEE") return { color: "#22c55e", bg: "rgba(34,197,94,0.12)" };
    if (s === "EN_COURS") return { color: "#38bdf8", bg: "rgba(56,189,248,0.12)" };
    return { color: "#eab308", bg: "rgba(234,179,8,0.12)" };
  };

  return (
    <div style={styles.view}>
      <h1 style={styles.viewTitle}>Mes Tâches</h1>
      {loading ? <div style={styles.empty}>Chargement...</div> : taches.length === 0 ? (
        <div style={styles.empty}>Aucune tâche trouvée.</div>
      ) : (
        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr>{["#", "Titre", "Priorité", "Statut", "Échéance"].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {taches.map((t, i) => {
                const ss = statusStyle(t.statut);
                return (
                  <tr key={t.id} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                    <td style={{ ...styles.td, color: "#818cf8", fontWeight: "700" }}>{t.id}</td>
                    <td style={styles.td}>{t.titre ?? t.title ?? "—"}</td>
                    <td style={styles.td}>{t.priorite ?? "—"}</td>
                    <td style={styles.td}><span style={{ ...styles.badge, color: ss.color, background: ss.bg }}>{t.statut ?? "—"}</span></td>
                    <td style={styles.td}>{t.echeance ?? t.dateEcheance ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── MON PROFIL ──
function TechProfilView({ tech }) {
  const [form, setForm] = useState({
    nom: tech.nom ?? "", email: tech.email ?? "",
    telephone: tech.telephone ?? "", specialite: tech.specialite ?? "",
    password: ""
  });
  const [msg, setMsg] = useState(null);
  const [error, setError] = useState(null);

  const save = async () => {
    setMsg(null); setError(null);
    try {
      const payload = { nom: form.nom, email: form.email, telephone: form.telephone, specialite: form.specialite };
      if (form.password.trim()) payload.password = form.password;
      await API.put(`/techniciens/${tech.id}`, payload);
      setMsg("Profil mis à jour.");
      const updated = { ...tech, nom: form.nom, email: form.email, telephone: form.telephone, specialite: form.specialite };
      localStorage.setItem("technicienUser", JSON.stringify(updated));
    } catch {
      setError("Erreur lors de la mise à jour.");
    }
  };

  return (
    <div style={styles.view}>
      <h1 style={styles.viewTitle}>Mon Profil</h1>
      <div style={styles.formCard}>
        <div style={styles.avatarBig}>{(form.nom?.[0] ?? "T").toUpperCase()}</div>
        {[
          { label: "Nom", key: "nom", type: "text" },
          { label: "Email", key: "email", type: "email" },
          { label: "Téléphone", key: "telephone", type: "text" },
          { label: "Spécialité", key: "specialite", type: "text" },
          { label: "Nouveau mot de passe", key: "password", type: "password" },
        ].map(({ label, key, type }) => (
          <div key={key} style={styles.formGroup}>
            <label style={styles.label}>{label}</label>
            <input
              style={styles.input}
              type={type}
              placeholder={key === "password" ? "Laisser vide pour ne pas changer" : ""}
              value={form[key]}
              onChange={e => setForm({ ...form, [key]: e.target.value })}
            />
          </div>
        ))}
        {msg && <div style={styles.success}>{msg}</div>}
        {error && <div style={styles.error}>{error}</div>}
        <button style={styles.btnPrimary} onClick={save}>Enregistrer</button>
      </div>
    </div>
  );
}

const styles = {
  layout: { display: "flex", minHeight: "100vh", background: "#0f1628", fontFamily: "'Segoe UI', sans-serif" },
  sidebar: { width: "260px", background: "#1e2a45", borderRight: "1px solid #2d3a55", display: "flex", flexDirection: "column", padding: "24px 16px" },
  brand: { display: "flex", alignItems: "center", gap: "10px", marginBottom: "24px" },
  brandLogo: { width: "36px", height: "36px", borderRadius: "8px", background: "linear-gradient(135deg,#0ea5e9,#38bdf8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px" },
  brandName: { fontSize: "16px", fontWeight: "700", color: "#fff" },
  techInfo: { display: "flex", alignItems: "center", gap: "12px", background: "#0f1628", borderRadius: "12px", padding: "12px", marginBottom: "24px" },
  avatar: { width: "40px", height: "40px", borderRadius: "50%", background: "linear-gradient(135deg,#0ea5e9,#38bdf8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", fontWeight: "700", color: "#fff", flexShrink: 0 },
  avatarBig: { width: "70px", height: "70px", borderRadius: "50%", background: "linear-gradient(135deg,#0ea5e9,#38bdf8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", fontWeight: "700", color: "#fff", margin: "0 auto 24px" },
  techName: { fontSize: "14px", fontWeight: "600", color: "#e2e8f0" },
  techRole: { fontSize: "11px", color: "#64748b" },
  nav: { display: "flex", flexDirection: "column", gap: "4px", flex: 1 },
  navItem: { background: "transparent", border: "none", color: "#94a3b8", padding: "10px 14px", borderRadius: "8px", cursor: "pointer", fontSize: "14px", textAlign: "left", fontWeight: "500" },
  navItemActive: { background: "rgba(14,165,233,0.15)", color: "#38bdf8" },
  logoutBtn: { background: "rgba(248,113,113,0.1)", color: "#f87171", border: "1px solid rgba(248,113,113,0.2)", borderRadius: "8px", padding: "10px", cursor: "pointer", fontSize: "13px", fontWeight: "600", marginTop: "16px" },
  main: { flex: 1, padding: "32px", overflowY: "auto" },
  view: { maxWidth: "900px" },
  viewTitle: { fontSize: "24px", fontWeight: "700", color: "#fff", marginBottom: "24px", marginTop: 0 },
  statsRow: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "24px" },
  statCard: { background: "#1e2a45", borderRadius: "12px", padding: "20px", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", border: "1px solid #2d3a55" },
  statLabel: { fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", textAlign: "center" },
  tableCard: { background: "#1e2a45", borderRadius: "14px", overflow: "hidden", border: "1px solid #2d3a55" },
  table: { width: "100%", borderCollapse: "collapse" },
  th: { padding: "14px 16px", textAlign: "left", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: "1px solid #2d3a55" },
  td: { padding: "14px 16px", fontSize: "14px", color: "#cbd5e1" },
  trEven: { background: "transparent" },
  trOdd: { background: "rgba(255,255,255,0.02)" },
  badge: { padding: "4px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "600" },
  selectBtn: { background: "#0f1628", color: "#e2e8f0", border: "1px solid #2d3a55", borderRadius: "6px", padding: "5px 8px", cursor: "pointer", fontSize: "12px" },
  empty: { textAlign: "center", padding: "40px", color: "#64748b" },
  formCard: { background: "#1e2a45", borderRadius: "16px", padding: "32px", border: "1px solid #2d3a55", maxWidth: "500px" },
  formGroup: { marginBottom: "16px" },
  label: { display: "block", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "6px" },
  input: { width: "100%", padding: "10px 14px", background: "#0f1628", border: "1px solid #2d3a55", borderRadius: "8px", color: "#e2e8f0", fontSize: "14px", outline: "none", boxSizing: "border-box" },
  btnPrimary: { background: "linear-gradient(135deg,#0ea5e9,#38bdf8)", color: "#fff", border: "none", borderRadius: "10px", padding: "10px 24px", cursor: "pointer", fontWeight: "600", fontSize: "14px" },
  btnSecondary: { background: "transparent", color: "#94a3b8", border: "1px solid #2d3a55", borderRadius: "10px", padding: "10px 24px", cursor: "pointer", fontWeight: "600", fontSize: "14px" },
  success: { background: "rgba(34,197,94,0.12)", color: "#22c55e", border: "1px solid rgba(34,197,94,0.3)", borderRadius: "8px", padding: "10px 16px", marginBottom: "16px", fontSize: "13px" },
  error: { background: "rgba(248,113,113,0.12)", color: "#f87171", border: "1px solid rgba(248,113,113,0.3)", borderRadius: "8px", padding: "10px 16px", marginBottom: "16px", fontSize: "13px" },
  modalOverlay: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "#1e2a45", borderRadius: "16px", padding: "32px", width: "100%", maxWidth: "500px", border: "1px solid #2d3a55", maxHeight: "90vh", overflowY: "auto" },
  modalTitle: { fontSize: "20px", fontWeight: "700", color: "#fff", marginBottom: "20px", marginTop: 0 },
};