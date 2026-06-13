import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";

export default function ClientDashboard() {
  const [activeView, setActiveView] = useState("tickets");
  const navigate = useNavigate();
  const client = JSON.parse(localStorage.getItem("clientUser") || "{}");

  useEffect(() => {
    if (!localStorage.getItem("clientToken")) navigate("/client/login");
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("clientToken");
    localStorage.removeItem("clientUser");
    navigate("/client/login");
  };

  return (
    <div style={styles.layout}>
      <aside style={styles.sidebar}>
        <div style={styles.brand}>
          <div style={styles.brandLogo}>NS</div>
          <span style={styles.brandName}>Nexus Support</span>
        </div>
        <div style={styles.clientInfo}>
          <div style={styles.avatar}>{(client.nom?.[0] ?? "C").toUpperCase()}</div>
          <div>
            <div style={styles.clientName}>{client.nom ?? "Client"}</div>
            <div style={styles.clientRole}>Espace Client</div>
          </div>
        </div>
        <nav style={styles.nav}>
          {[
            { key: "tickets",    label: "🎫 Mes Tickets" },
            { key: "new-ticket", label: "➕ Nouveau Ticket" },
            { key: "articles",   label: "📦 Articles" },
            { key: "commandes",  label: "🛒 Mes Commandes" },
            { key: "paiements",  label: "💳 Mes Paiements" },
            { key: "profil",     label: "👤 Mon Profil" },
          ].map((item) => (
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
        {activeView === "tickets"    && <ClientTicketsView client={client} />}
        {activeView === "new-ticket" && <ClientNewTicketView client={client} onSuccess={() => setActiveView("tickets")} />}
        {activeView === "articles"   && <ClientArticlesView client={client} onOrdered={() => setActiveView("commandes")} />}
        {activeView === "commandes"  && <ClientCommandesView client={client} />}
        {activeView === "paiements"  && <ClientPaiementsView client={client} />}
        {activeView === "profil"     && <ClientProfilView client={client} />}
      </main>
    </div>
  );
}

// ── MES TICKETS ──
function ClientTicketsView({ client }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/tickets")
      .then((r) => {
        const all = r.data || [];
        const mine = all.filter((t) =>
          String(t.client?.id) === String(client.id) ||
          String(t.clientId) === String(client.id)
        );
        setTickets(mine);
      })
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  }, [client.id]);

  const statusStyle = (s) => {
    if (s === "RESOLU") return { color: "#22c55e", bg: "rgba(34,197,94,0.12)" };
    if (s === "EN_COURS") return { color: "#38bdf8", bg: "rgba(56,189,248,0.12)" };
    return { color: "#818cf8", bg: "rgba(99,102,241,0.12)" };
  };

  return (
    <div style={styles.view}>
      <h1 style={styles.viewTitle}>Mes Tickets</h1>
      {loading ? <div style={styles.empty}>Chargement...</div> : tickets.length === 0 ? (
        <div style={styles.empty}>Aucun ticket trouvé.</div>
      ) : (
        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr>{["#", "Titre", "Priorité", "Statut", "Date"].map((h) => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {tickets.map((t, i) => {
                const ss = statusStyle(t.statut ?? t.status);
                return (
                  <tr key={t.id} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                    <td style={{ ...styles.td, color: "#818cf8", fontWeight: "700" }}>{t.id}</td>
                    <td style={styles.td}>{t.titre ?? t.title ?? "—"}</td>
                    <td style={styles.td}>{t.priorite ?? t.priority ?? "—"}</td>
                    <td style={styles.td}><span style={{ ...styles.badge, color: ss.color, background: ss.bg }}>{t.statut ?? t.status ?? "—"}</span></td>
                    <td style={styles.td}>{t.dateCreation ? new Date(t.dateCreation).toLocaleDateString("fr-FR") : "—"}</td>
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

// ── NOUVEAU TICKET ──
function ClientNewTicketView({ client, onSuccess }) {
  const [form, setForm] = useState({ titre: "", description: "", priorite: "NORMALE" });
  const [msg, setMsg] = useState(null);
  const [error, setError] = useState(null);

  const submit = async () => {
    setMsg(null); setError(null);
    try {
      await API.post("/tickets", { ...form, clientId: client.id });
      setMsg("Ticket créé avec succès !");
      setTimeout(onSuccess, 1500);
    } catch {
      setError("Erreur lors de la création du ticket.");
    }
  };

  return (
    <div style={styles.view}>
      <h1 style={styles.viewTitle}>Nouveau Ticket</h1>
      <div style={styles.formCard}>
        <div style={styles.formGroup}>
          <label style={styles.label}>Titre</label>
          <input style={styles.input} value={form.titre} onChange={(e) => setForm({ ...form, titre: e.target.value })} placeholder="Décrivez brièvement le problème" />
        </div>
        <div style={styles.formGroup}>
          <label style={styles.label}>Description</label>
          <textarea style={{ ...styles.input, height: "120px", resize: "vertical" }} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Détails du problème..." />
        </div>
        <div style={styles.formGroup}>
          <label style={styles.label}>Priorité</label>
          <select style={styles.input} value={form.priorite} onChange={(e) => setForm({ ...form, priorite: e.target.value })}>
            {["BASSE", "NORMALE", "HAUTE", "CRITIQUE"].map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        {msg && <div style={styles.success}>{msg}</div>}
        {error && <div style={styles.error}>{error}</div>}
        <button style={styles.btnPrimary} onClick={submit}>Envoyer le ticket</button>
      </div>
    </div>
  );
}

// ── FORMULAIRE COMMANDE ──
function CommandeModal({ article, client, onClose, onSuccess }) {
  const [form, setForm] = useState({
    nom: client.nom ?? "", prenom: "", adresse: "", telephone: "",
    modePaiement: "VIREMENT", quantite: 1,
    banque: "", iban: "", bic: "", numeroCheque: "", banqueEmettrice: "", dernierChiffres: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [confirme, setConfirme] = useState(null);

  const prix = article.prix ?? 0;
  const totalHt = parseFloat((prix * form.quantite).toFixed(2));
  const totalTva = parseFloat((totalHt * 0.19).toFixed(2));
  const totalTtc = parseFloat((totalHt + totalTva).toFixed(2));

  const buildNotes = () => {
    if (form.modePaiement === "VIREMENT")
      return `Banque: ${form.banque}\nIBAN: ${form.iban}\nBIC/SWIFT: ${form.bic}`;
    if (form.modePaiement === "CHEQUE")
      return `N° Chèque: ${form.numeroCheque}\nBanque émettrice: ${form.banqueEmettrice}`;
    if (form.modePaiement === "CARTE")
      return `Carte: ${form.dernierChiffres}`;
    return "";
  };

  const confirmer = async () => {
    setLoading(true); setError(null);
    try {
      const numero = "CMD-" + Date.now();
      const res = await API.post("/orders", {
        numero, clientId: client.id, statut: "EN_ATTENTE",
        totalHt, totalTva, totalTtc,
        dateCommande: new Date().toISOString().split("T")[0],
      });

      // Créer aussi le paiement
      await API.post("/paiements", {
        clientId: client.id,
        reference: "PAY-" + Date.now(),
        montant: totalTtc,
        datePaiement: new Date().toISOString().split("T")[0],
        modePaiement: form.modePaiement,
        statut: "EN_ATTENTE",
        notes: buildNotes(),
      });

      setConfirme({ ...res.data, numero, article, form, totalHt, totalTva, totalTtc });
    } catch {
      setError("Erreur lors de la commande. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  const telechargerFacture = () => {
    const c = confirme;
    const html = `
      <html><head><meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; padding: 40px; color: #222; }
        .header { display: flex; justify-content: space-between; margin-bottom: 30px; }
        .title { font-size: 28px; font-weight: bold; color: #4f46e5; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th { background: #4f46e5; color: white; padding: 10px; text-align: left; }
        td { padding: 10px; border-bottom: 1px solid #eee; }
        .total { font-size: 18px; font-weight: bold; color: #4f46e5; }
        .footer { margin-top: 40px; font-size: 12px; color: #888; text-align: center; }
      </style></head><body>
      <div class="header">
        <div><div class="title">FACTURE</div><div>Nexus Support — SIT Tunisia</div></div>
        <div style="text-align:right">
          <div><strong>N°:</strong> ${c.numero}</div>
          <div><strong>Date:</strong> ${new Date().toLocaleDateString("fr-FR")}</div>
        </div>
      </div>
      <div style="margin-bottom:20px">
        <strong>Client:</strong> ${c.form.nom} ${c.form.prenom}<br>
        <strong>Adresse:</strong> ${c.form.adresse}<br>
        <strong>Téléphone:</strong> ${c.form.telephone}<br>
        <strong>Mode de paiement:</strong> ${c.form.modePaiement}
        ${buildNotes() ? `<br><strong>Détails paiement:</strong><br><pre style="font-size:12px">${buildNotes()}</pre>` : ""}
      </div>
      <table>
        <thead><tr><th>Article</th><th>Référence</th><th>Qté</th><th>Prix HT</th><th>Total HT</th></tr></thead>
        <tbody>
          <tr>
            <td>${c.article.nom}</td><td>${c.article.reference ?? "—"}</td>
            <td>${c.form.quantite}</td><td>${c.article.prix} TND</td><td>${c.totalHt} TND</td>
          </tr>
        </tbody>
      </table>
      <div style="text-align:right">
        <div>Total HT: <strong>${c.totalHt} TND</strong></div>
        <div>TVA (19%): <strong>${c.totalTva} TND</strong></div>
        <div class="total">Total TTC: ${c.totalTtc} TND</div>
      </div>
      <div class="footer">Merci pour votre commande — SIT Tunisia © 2026</div>
      </body></html>
    `;
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url;
    a.download = `facture-${c.numero}.html`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modal}>
        {!confirme ? (
          <>
            <h2 style={styles.modalTitle}>Commander — {article.nom}</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Nom</label>
                <input style={styles.input} value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Prénom</label>
                <input style={styles.input} value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} />
              </div>
              <div style={{ ...styles.formGroup, gridColumn: "span 2" }}>
                <label style={styles.label}>Adresse de livraison</label>
                <input style={styles.input} value={form.adresse} onChange={(e) => setForm({ ...form, adresse: e.target.value })} placeholder="Rue, Ville, Code postal" />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Téléphone</label>
                <input style={styles.input} value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} placeholder="+216 XX XXX XXX" />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Quantité</label>
                <input style={styles.input} type="number" min="1" value={form.quantite} onChange={(e) => setForm({ ...form, quantite: parseInt(e.target.value) || 1 })} />
              </div>

              {/* Mode paiement */}
              <div style={{ ...styles.formGroup, gridColumn: "span 2" }}>
                <label style={styles.label}>Mode de paiement</label>
                <select style={styles.input} value={form.modePaiement} onChange={(e) => setForm({ ...form, modePaiement: e.target.value })}>
                  <option value="VIREMENT">🏦 Virement bancaire</option>
                  <option value="CHEQUE">📄 Chèque</option>
                  <option value="ESPECES">💵 Espèces</option>
                  <option value="CARTE">💳 Carte bancaire</option>
                </select>
              </div>

              {/* Champs dynamiques VIREMENT */}
              {form.modePaiement === "VIREMENT" && (
                <div style={{ gridColumn: "span 2", background: "rgba(99,102,241,0.08)", borderRadius: "8px", padding: "14px", border: "1px solid rgba(99,102,241,0.2)" }}>
                  <p style={{ color: "#818cf8", fontSize: "12px", fontWeight: "700", marginBottom: "10px", marginTop: 0 }}>🏦 Coordonnées bancaires</p>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Banque</label>
                    <input style={styles.input} placeholder="ex: STB, BIAT, BNA..." value={form.banque} onChange={(e) => setForm({ ...form, banque: e.target.value })} />
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>IBAN</label>
                    <input style={styles.input} placeholder="ex: TN59 1234 5678 9012 3456 7890" value={form.iban} onChange={(e) => setForm({ ...form, iban: e.target.value })} />
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>BIC/SWIFT</label>
                    <input style={styles.input} placeholder="ex: STBKTNTT" value={form.bic} onChange={(e) => setForm({ ...form, bic: e.target.value })} />
                  </div>
                </div>
              )}

              {/* Champs dynamiques CHEQUE */}
              {form.modePaiement === "CHEQUE" && (
                <div style={{ gridColumn: "span 2", background: "rgba(234,179,8,0.08)", borderRadius: "8px", padding: "14px", border: "1px solid rgba(234,179,8,0.2)" }}>
                  <p style={{ color: "#eab308", fontSize: "12px", fontWeight: "700", marginBottom: "10px", marginTop: 0 }}>📄 Détails chèque</p>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>N° Chèque</label>
                    <input style={styles.input} placeholder="ex: 0012345" value={form.numeroCheque} onChange={(e) => setForm({ ...form, numeroCheque: e.target.value })} />
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Banque émettrice</label>
                    <input style={styles.input} placeholder="ex: BIAT, BNA..." value={form.banqueEmettrice} onChange={(e) => setForm({ ...form, banqueEmettrice: e.target.value })} />
                  </div>
                </div>
              )}

              {/* ESPECES */}
              {form.modePaiement === "ESPECES" && (
                <div style={{ gridColumn: "span 2", background: "rgba(34,197,94,0.08)", borderRadius: "8px", padding: "14px", border: "1px solid rgba(34,197,94,0.2)" }}>
                  <p style={{ color: "#22c55e", fontSize: "13px", fontWeight: "600", margin: 0 }}>💵 Paiement en espèces — aucune coordonnée requise</p>
                </div>
              )}

              {/* CARTE */}
              {form.modePaiement === "CARTE" && (
                <div style={{ gridColumn: "span 2", background: "rgba(148,163,184,0.08)", borderRadius: "8px", padding: "14px", border: "1px solid rgba(148,163,184,0.2)" }}>
                  <p style={{ color: "#94a3b8", fontSize: "12px", fontWeight: "700", marginBottom: "10px", marginTop: 0 }}>💳 Détails carte</p>
                  <label style={styles.label}>4 derniers chiffres</label>
                  <input style={styles.input} placeholder="ex: 4242" maxLength={4} value={form.dernierChiffres} onChange={(e) => setForm({ ...form, dernierChiffres: e.target.value })} />
                </div>
              )}
            </div>

            <div style={styles.recapBox}>
              <div style={styles.recapRow}><span>Prix unitaire</span><span>{prix} TND</span></div>
              <div style={styles.recapRow}><span>Quantité</span><span>{form.quantite}</span></div>
              <div style={styles.recapRow}><span>Total HT</span><span>{totalHt} TND</span></div>
              <div style={styles.recapRow}><span>TVA (19%)</span><span>{totalTva} TND</span></div>
              <div style={{ ...styles.recapRow, color: "#818cf8", fontWeight: "700", fontSize: "18px" }}>
                <span>Total TTC</span><span>{totalTtc} TND</span>
              </div>
            </div>

            {error && <div style={styles.error}>{error}</div>}
            <div style={{ display: "flex", gap: "12px", marginTop: "16px" }}>
              <button style={styles.btnSecondary} onClick={onClose}>Annuler</button>
              <button style={{ ...styles.btnPrimary, flex: 1 }} onClick={confirmer} disabled={loading}>
                {loading ? "Confirmation..." : "✅ Confirmer la commande"}
              </button>
            </div>
          </>
        ) : (
          <>
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div style={{ fontSize: "48px" }}>✅</div>
              <h2 style={{ color: "#22c55e", margin: "10px 0" }}>Commande confirmée !</h2>
              <p style={{ color: "#94a3b8" }}>Numéro : <strong style={{ color: "#818cf8" }}>{confirme.numero}</strong></p>
              <p style={{ color: "#94a3b8" }}>Total TTC : <strong style={{ color: "#fff" }}>{confirme.totalTtc} TND</strong></p>
              <p style={{ color: "#94a3b8" }}>Mode de paiement : <strong style={{ color: "#fff" }}>{confirme.form.modePaiement}</strong></p>
            </div>
            <div style={{ display: "flex", gap: "12px", marginTop: "16px" }}>
              <button style={styles.btnSecondary} onClick={() => { onClose(); onSuccess(); }}>Voir mes commandes</button>
              <button style={{ ...styles.btnPrimary, flex: 1 }} onClick={telechargerFacture}>📥 Télécharger la facture</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ── ARTICLES ──
function ClientArticlesView({ client, onOrdered }) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedArticle, setSelectedArticle] = useState(null);

  useEffect(() => {
    API.get("/articles").then((r) => setArticles(r.data || [])).catch(() => setArticles([])).finally(() => setLoading(false));
  }, []);

  const filtered = articles.filter((a) =>
    (a.nom ?? a.designation ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={styles.view}>
      <h1 style={styles.viewTitle}>Catalogue Articles</h1>
      <input style={{ ...styles.input, marginBottom: "20px" }} placeholder="Rechercher un article..." value={search} onChange={(e) => setSearch(e.target.value)} />
      {loading ? <div style={styles.empty}>Chargement...</div> : filtered.length === 0 ? (
        <div style={styles.empty}>Aucun article trouvé.</div>
      ) : (
        <div style={styles.articlesGrid}>
          {filtered.map((a) => (
            <div key={a.id} style={styles.articleCard}>
              <div style={styles.articleName}>{a.nom ?? a.designation ?? "—"}</div>
              <div style={styles.articleRef}>Réf: {a.reference ?? "—"}</div>
              <div style={styles.articleCategorie}>{a.categorie ?? "—"}</div>
              <div style={styles.articlePrice}>{a.prix ?? "—"} TND</div>
              <div style={styles.articleStock}>Stock: {a.stock ?? "—"} {a.unite ?? ""}</div>
              <button style={styles.btnCommander} onClick={() => setSelectedArticle(a)}>🛒 Commander</button>
            </div>
          ))}
        </div>
      )}
      {selectedArticle && (
        <CommandeModal
          article={selectedArticle}
          client={client}
          onClose={() => setSelectedArticle(null)}
          onSuccess={() => { setSelectedArticle(null); onOrdered(); }}
        />
      )}
    </div>
  );
}

// ── MES COMMANDES ──
function ClientCommandesView({ client }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/orders")
      .then((r) => {
        const all = r.data || [];
        const mine = all.filter((o) => String(o.client?.id) === String(client.id));
        setOrders(mine);
      })
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [client.id]);

  const statusStyle = (s) => {
    if (s === "LIVREE") return { color: "#22c55e", bg: "rgba(34,197,94,0.12)" };
    if (s === "EN_COURS") return { color: "#38bdf8", bg: "rgba(56,189,248,0.12)" };
    if (s === "EN_ATTENTE") return { color: "#f59e0b", bg: "rgba(245,158,11,0.12)" };
    return { color: "#818cf8", bg: "rgba(99,102,241,0.12)" };
  };

  return (
    <div style={styles.view}>
      <h1 style={styles.viewTitle}>Mes Commandes</h1>
      {loading ? <div style={styles.empty}>Chargement...</div> : orders.length === 0 ? (
        <div style={styles.empty}>Aucune commande trouvée.</div>
      ) : (
        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr>{["#", "Numéro", "Date", "Total TTC", "Statut"].map((h) => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {orders.map((o, i) => {
                const ss = statusStyle(o.statut);
                return (
                  <tr key={o.id} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                    <td style={{ ...styles.td, color: "#818cf8", fontWeight: "700" }}>{o.id}</td>
                    <td style={styles.td}>{o.numero ?? "—"}</td>
                    <td style={styles.td}>{o.dateCommande ?? "—"}</td>
                    <td style={styles.td}>{o.totalTtc ?? "—"} TND</td>
                    <td style={styles.td}><span style={{ ...styles.badge, color: ss.color, background: ss.bg }}>{o.statut ?? "—"}</span></td>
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

// ── MES PAIEMENTS ──
function ClientPaiementsView({ client }) {
  const [paiements, setPaiements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({
    reference: "", montant: "", datePaiement: "",
    modePaiement: "VIREMENT", statut: "EN_ATTENTE",
    banque: "", iban: "", bic: "",
    numeroCheque: "", banqueEmettrice: "", dernierChiffres: "",
  });

  const load = () => {
    setLoading(true);
    API.get(`/paiements/client/${client.id}`)
      .then((r) => setPaiements(r.data || []))
      .catch(() => setPaiements([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [client.id]);

  const buildNotes = () => {
    if (form.modePaiement === "VIREMENT")
      return `Banque: ${form.banque}\nIBAN: ${form.iban}\nBIC/SWIFT: ${form.bic}`;
    if (form.modePaiement === "CHEQUE")
      return `N° Chèque: ${form.numeroCheque}\nBanque émettrice: ${form.banqueEmettrice}`;
    if (form.modePaiement === "CARTE")
      return `Carte: ${form.dernierChiffres}`;
    return "";
  };

  const handleCreate = async () => {
    try {
      await API.post("/paiements", {
        clientId: client.id,
        reference: form.reference,
        montant: parseFloat(form.montant) || 0,
        datePaiement: form.datePaiement || null,
        modePaiement: form.modePaiement,
        statut: "EN_ATTENTE",
        notes: buildNotes(),
      });
      setShowForm(false);
      setForm({ reference: "", montant: "", datePaiement: "", modePaiement: "VIREMENT", statut: "EN_ATTENTE", banque: "", iban: "", bic: "", numeroCheque: "", banqueEmettrice: "", dernierChiffres: "" });
      load();
    } catch { alert("Erreur lors de l'enregistrement du paiement."); }
  };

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

  return (
    <div style={styles.view}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <h1 style={{ ...styles.viewTitle, marginBottom: 0 }}>Mes Paiements</h1>
        <button style={styles.btnPrimary} onClick={() => setShowForm(true)}>+ Nouveau Paiement</button>
      </div>

      {loading ? <div style={styles.empty}>Chargement...</div> : paiements.length === 0 ? (
        <div style={styles.empty}>Aucun paiement trouvé.</div>
      ) : (
        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr>{["#", "Référence", "Date", "Mode", "Montant", "Statut", "Détails"].map((h) => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {paiements.map((p, i) => {
                const ss = statusStyle(p.statut);
                return (
                  <tr key={p.id} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                    <td style={{ ...styles.td, color: "#818cf8", fontWeight: "700" }}>{p.id}</td>
                    <td style={styles.td}>{p.reference ?? "—"}</td>
                    <td style={styles.td}>{p.datePaiement ?? "—"}</td>
                    <td style={styles.td}>{modeIcon(p.modePaiement)} {p.modePaiement ?? "—"}</td>
                    <td style={{ ...styles.td, fontWeight: "700", color: "#e2e8f0" }}>{p.montant?.toLocaleString() ?? "—"} TND</td>
                    <td style={styles.td}><span style={{ ...styles.badge, color: ss.color, background: ss.bg }}>{p.statut ?? "—"}</span></td>
                    <td style={styles.td}>
                      {p.notes && <button style={{ ...styles.btnSecondary, padding: "4px 10px", fontSize: "12px" }} onClick={() => setSelected(p)}>Voir</button>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal détails paiement */}
      {selected && (
        <div style={styles.modalOverlay} onClick={() => setSelected(null)}>
          <div style={{ ...styles.modal, maxWidth: "400px" }} onClick={e => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>Détails Paiement #{selected.id}</h2>
            <div style={{ background: "rgba(99,102,241,0.08)", borderRadius: "8px", padding: "14px", marginBottom: "16px" }}>
              <p style={{ color: "#818cf8", fontSize: "12px", fontWeight: "700", marginBottom: "8px" }}>📋 Informations</p>
              {selected.notes?.split("\n").filter(Boolean).map((l, i) => (
                <p key={i} style={{ color: "#cbd5e1", fontSize: "13px", margin: "4px 0" }}>{l}</p>
              ))}
            </div>
            <button style={{ ...styles.btnSecondary, width: "100%" }} onClick={() => setSelected(null)}>Fermer</button>
          </div>
        </div>
      )}

      {/* Modal nouveau paiement */}
      {showForm && (
        <div style={styles.modalOverlay} onClick={() => setShowForm(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>Nouveau Paiement</h2>

            <div style={styles.formGroup}>
              <label style={styles.label}>Référence</label>
              <input style={styles.input} value={form.reference} onChange={e => setForm({ ...form, reference: e.target.value })} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Montant (TND)</label>
              <input type="number" style={styles.input} value={form.montant} onChange={e => setForm({ ...form, montant: e.target.value })} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Date paiement</label>
              <input type="date" style={styles.input} value={form.datePaiement} onChange={e => setForm({ ...form, datePaiement: e.target.value })} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Mode de paiement</label>
              <select style={styles.input} value={form.modePaiement} onChange={e => setForm({ ...form, modePaiement: e.target.value })}>
                <option value="VIREMENT">🏦 Virement bancaire</option>
                <option value="CHEQUE">📄 Chèque</option>
                <option value="ESPECES">💵 Espèces</option>
                <option value="CARTE">💳 Carte bancaire</option>
              </select>
            </div>

            {form.modePaiement === "VIREMENT" && (
              <div style={{ background: "rgba(99,102,241,0.08)", borderRadius: "8px", padding: "14px", marginBottom: "16px", border: "1px solid rgba(99,102,241,0.2)" }}>
                <p style={{ color: "#818cf8", fontSize: "12px", fontWeight: "700", marginBottom: "10px", marginTop: 0 }}>🏦 Coordonnées bancaires</p>
                {[["Banque", "banque", "ex: STB, BIAT..."], ["IBAN", "iban", "ex: TN59 1234..."], ["BIC/SWIFT", "bic", "ex: STBKTNTT"]].map(([label, key, ph]) => (
                  <div key={key} style={{ marginBottom: "8px" }}>
                    <label style={styles.label}>{label}</label>
                    <input style={styles.input} placeholder={ph} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
                  </div>
                ))}
              </div>
            )}

            {form.modePaiement === "CHEQUE" && (
              <div style={{ background: "rgba(234,179,8,0.08)", borderRadius: "8px", padding: "14px", marginBottom: "16px", border: "1px solid rgba(234,179,8,0.2)" }}>
                <p style={{ color: "#eab308", fontSize: "12px", fontWeight: "700", marginBottom: "10px", marginTop: 0 }}>📄 Détails chèque</p>
                {[["N° Chèque", "numeroCheque", "ex: 0012345"], ["Banque émettrice", "banqueEmettrice", "ex: BIAT..."]].map(([label, key, ph]) => (
                  <div key={key} style={{ marginBottom: "8px" }}>
                    <label style={styles.label}>{label}</label>
                    <input style={styles.input} placeholder={ph} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
                  </div>
                ))}
              </div>
            )}

            {form.modePaiement === "ESPECES" && (
              <div style={{ background: "rgba(34,197,94,0.08)", borderRadius: "8px", padding: "14px", marginBottom: "16px", border: "1px solid rgba(34,197,94,0.2)" }}>
                <p style={{ color: "#22c55e", fontSize: "13px", fontWeight: "600", margin: 0 }}>💵 Paiement en espèces — aucune coordonnée requise</p>
              </div>
            )}

            {form.modePaiement === "CARTE" && (
              <div style={{ background: "rgba(148,163,184,0.08)", borderRadius: "8px", padding: "14px", marginBottom: "16px", border: "1px solid rgba(148,163,184,0.2)" }}>
                <p style={{ color: "#94a3b8", fontSize: "12px", fontWeight: "700", marginBottom: "10px", marginTop: 0 }}>💳 Détails carte</p>
                <label style={styles.label}>4 derniers chiffres</label>
                <input style={styles.input} placeholder="ex: 4242" maxLength={4} value={form.dernierChiffres} onChange={e => setForm({ ...form, dernierChiffres: e.target.value })} />
              </div>
            )}

            <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
              <button style={styles.btnPrimary} onClick={handleCreate}>Enregistrer</button>
              <button style={styles.btnSecondary} onClick={() => setShowForm(false)}>Annuler</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── MON PROFIL ──
function ClientProfilView({ client }) {
  const [form, setForm] = useState({ nom: client.nom ?? "", email: client.email ?? "", password: "" });
  const [photo, setPhoto] = useState(localStorage.getItem(`clientPhoto_${client.id}`) ?? null);
  const [msg, setMsg] = useState(null);
  const [error, setError] = useState(null);

  const save = async () => {
    setMsg(null); setError(null);
    try {
      const payload = { nom: form.nom, email: form.email };
      if (form.password.trim()) payload.password = form.password;
      await API.put(`/clients/${client.id}`, payload);
      setMsg("Profil mis à jour.");
      const updated = { ...client, nom: form.nom, email: form.email };
      localStorage.setItem("clientUser", JSON.stringify(updated));
    } catch {
      setError("Erreur lors de la mise à jour.");
    }
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result;
      setPhoto(base64);
      localStorage.setItem(`clientPhoto_${client.id}`, base64);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div style={styles.view}>
      <h1 style={styles.viewTitle}>Mon Profil</h1>
      <div style={styles.formCard}>
        <div style={styles.photoSection}>
          <div style={styles.photoWrapper}>
            {photo ? <img src={photo} alt="profil" style={styles.photoImg} /> : (
              <div style={styles.photoPlaceholder}>{(form.nom?.[0] ?? "C").toUpperCase()}</div>
            )}
          </div>
          <label style={styles.photoBtn}>
            📷 Changer la photo
            <input type="file" accept="image/*" style={{ display: "none" }} onChange={handlePhoto} />
          </label>
        </div>
        <div style={styles.formGroup}>
          <label style={styles.label}>Nom</label>
          <input style={styles.input} value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
        </div>
        <div style={styles.formGroup}>
          <label style={styles.label}>Email</label>
          <input style={styles.input} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div style={styles.formGroup}>
          <label style={styles.label}>Nouveau mot de passe</label>
          <input style={styles.input} type="password" placeholder="Laisser vide pour ne pas changer" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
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
  brandLogo: { width: "36px", height: "36px", borderRadius: "8px", background: "linear-gradient(135deg,#6366f1,#818cf8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "800", color: "#fff" },
  brandName: { fontSize: "16px", fontWeight: "700", color: "#fff" },
  clientInfo: { display: "flex", alignItems: "center", gap: "12px", background: "#0f1628", borderRadius: "12px", padding: "12px", marginBottom: "24px" },
  avatar: { width: "40px", height: "40px", borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#818cf8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", fontWeight: "700", color: "#fff", flexShrink: 0 },
  clientName: { fontSize: "14px", fontWeight: "600", color: "#e2e8f0" },
  clientRole: { fontSize: "11px", color: "#64748b" },
  nav: { display: "flex", flexDirection: "column", gap: "4px", flex: 1 },
  navItem: { background: "transparent", border: "none", color: "#94a3b8", padding: "10px 14px", borderRadius: "8px", cursor: "pointer", fontSize: "14px", textAlign: "left", fontWeight: "500" },
  navItemActive: { background: "rgba(99,102,241,0.15)", color: "#818cf8" },
  logoutBtn: { background: "rgba(248,113,113,0.1)", color: "#f87171", border: "1px solid rgba(248,113,113,0.2)", borderRadius: "8px", padding: "10px", cursor: "pointer", fontSize: "13px", fontWeight: "600", marginTop: "16px" },
  main: { flex: 1, padding: "32px", overflowY: "auto" },
  view: { maxWidth: "900px" },
  viewTitle: { fontSize: "24px", fontWeight: "700", color: "#fff", marginBottom: "24px", marginTop: 0 },
  tableCard: { background: "#1e2a45", borderRadius: "14px", overflow: "hidden", border: "1px solid #2d3a55" },
  table: { width: "100%", borderCollapse: "collapse" },
  th: { padding: "14px 16px", textAlign: "left", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: "1px solid #2d3a55" },
  td: { padding: "14px 16px", fontSize: "14px", color: "#cbd5e1" },
  trEven: { background: "transparent" },
  trOdd: { background: "rgba(255,255,255,0.02)" },
  badge: { padding: "4px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "600" },
  empty: { textAlign: "center", padding: "40px", color: "#64748b" },
  formCard: { background: "#1e2a45", borderRadius: "16px", padding: "32px", border: "1px solid #2d3a55", maxWidth: "600px" },
  formGroup: { marginBottom: "16px" },
  label: { display: "block", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "6px" },
  input: { width: "100%", padding: "10px 14px", background: "#0f1628", border: "1px solid #2d3a55", borderRadius: "8px", color: "#e2e8f0", fontSize: "14px", outline: "none", boxSizing: "border-box" },
  btnPrimary: { background: "linear-gradient(135deg,#6366f1,#818cf8)", color: "#fff", border: "none", borderRadius: "10px", padding: "10px 24px", cursor: "pointer", fontWeight: "600", fontSize: "14px" },
  btnSecondary: { background: "transparent", color: "#94a3b8", border: "1px solid #2d3a55", borderRadius: "10px", padding: "10px 24px", cursor: "pointer", fontWeight: "600", fontSize: "14px" },
  btnCommander: { background: "linear-gradient(135deg,#6366f1,#818cf8)", color: "#fff", border: "none", borderRadius: "8px", padding: "8px 14px", cursor: "pointer", fontWeight: "600", fontSize: "13px", marginTop: "12px", width: "100%" },
  success: { background: "rgba(34,197,94,0.12)", color: "#22c55e", border: "1px solid rgba(34,197,94,0.3)", borderRadius: "8px", padding: "10px 16px", marginBottom: "16px", fontSize: "13px" },
  error: { background: "rgba(248,113,113,0.12)", color: "#f87171", border: "1px solid rgba(248,113,113,0.3)", borderRadius: "8px", padding: "10px 16px", marginBottom: "16px", fontSize: "13px" },
  articlesGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "16px" },
  articleCard: { background: "#1e2a45", borderRadius: "12px", padding: "20px", border: "1px solid #2d3a55", display: "flex", flexDirection: "column" },
  articleName: { fontSize: "15px", fontWeight: "600", color: "#e2e8f0", marginBottom: "6px" },
  articleRef: { fontSize: "12px", color: "#64748b", marginBottom: "4px" },
  articleCategorie: { fontSize: "12px", color: "#64748b", marginBottom: "8px" },
  articlePrice: { fontSize: "20px", fontWeight: "700", color: "#818cf8", marginBottom: "4px" },
  articleStock: { fontSize: "12px", color: "#94a3b8", marginBottom: "8px" },
  modalOverlay: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "#1e2a45", borderRadius: "16px", padding: "32px", width: "100%", maxWidth: "560px", border: "1px solid #2d3a55", maxHeight: "90vh", overflowY: "auto" },
  modalTitle: { fontSize: "20px", fontWeight: "700", color: "#fff", marginBottom: "20px", marginTop: 0 },
  recapBox: { background: "#0f1628", borderRadius: "10px", padding: "16px", marginTop: "16px", border: "1px solid #2d3a55" },
  recapRow: { display: "flex", justifyContent: "space-between", padding: "6px 0", color: "#94a3b8", fontSize: "14px" },
  photoSection: { display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" },
  photoWrapper: { width: "80px", height: "80px", borderRadius: "50%", overflow: "hidden", border: "2px solid #2d3a55" },
  photoImg: { width: "100%", height: "100%", objectFit: "cover" },
  photoPlaceholder: { width: "80px", height: "80px", borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#818cf8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", fontWeight: "700", color: "#fff" },
  photoBtn: { background: "rgba(99,102,241,0.15)", color: "#818cf8", border: "1px solid rgba(99,102,241,0.3)", borderRadius: "8px", padding: "8px 16px", cursor: "pointer", fontSize: "13px", fontWeight: "600" },
};