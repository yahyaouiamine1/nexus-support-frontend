import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const [hoveredCard, setHoveredCard] = useState(null);

  // 1. Animation particules
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.5,
      dx: (Math.random() - 0.5) * 0.4,
      dy: (Math.random() - 0.5) * 0.4,
      alpha: Math.random() * 0.4 + 0.1,
    }));

    let animId;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99,102,241,${p.alpha})`;
        ctx.fill();
        p.x += p.dx;
        p.y += p.dy;
        if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
      });
      particles.forEach((a, i) => {
        particles.slice(i + 1).forEach((b) => {
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(99,102,241,${0.06 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });
      animId = requestAnimationFrame(draw);
    };
    draw();

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, []);

  // 6. Scroll smooth
  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div style={styles.container}>

      {/* Canvas particules */}
      <canvas ref={canvasRef} style={styles.canvas} />

      {/* 4. BANDEAU */}
      <div style={styles.bandeau}>
        ✨ Nouveau : Espace Technicien disponible —{" "}
        <span style={{ cursor: "pointer", textDecoration: "underline" }} onClick={() => navigate("/technicien/login")}>
          Se connecter
        </span>
      </div>

      {/* NAVBAR */}
      <nav style={styles.navbar}>
        <div style={styles.navBrand}>
          <div style={styles.navLogo}>NS</div>
          <span style={styles.navName}>Nexus Support</span>
        </div>
        <div style={styles.navLinks}>
          {/* 6. Scroll smooth */}
          <span style={styles.navLink} onClick={() => scrollTo("services")}>Services</span>
          <span style={styles.navLink} onClick={() => scrollTo("espaces")}>Espaces</span>
          <span style={styles.navLink} onClick={() => scrollTo("contact")}>Contact</span>
          <button style={styles.btnLogin} onClick={() => navigate("/login")}>
            Connexion Admin
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section style={styles.hero}>
        <div style={styles.heroBadge}>⚡ Système de Gestion Intégré — SIT Tunisia</div>
        <h1 style={styles.heroTitle}>
          Gérez votre entreprise<br />
          <span style={styles.heroAccent}>intelligemment</span>
        </h1>
        <p style={styles.heroSubtitle}>
          Nexus Support est une plateforme complète de gestion d'entreprise —
          tickets, clients, contrats, facturation, techniciens et bien plus,
          tout en un seul endroit.
        </p>
        <div style={styles.heroBtns}>
          <button style={styles.btnPrimary} onClick={() => navigate("/login")}>🔐 Espace Admin</button>
          <button style={styles.btnSecondary} onClick={() => navigate("/client/login")}>👤 Espace Client</button>
          <button style={styles.btnTech} onClick={() => navigate("/technicien/login")}>🔧 Espace Technicien</button>
        </div>
      </section>

      {/* STATS */}
      <section style={styles.statsSection}>
        {[
          { value: "3", label: "Espaces dédiés", icon: "🏢" },
          { value: "15+", label: "Modules intégrés", icon: "📦" },
          { value: "100%", label: "Connecté PostgreSQL", icon: "🗄️" },
          { value: "JWT", label: "Sécurité avancée", icon: "🔒" },
        ].map(s => (
          <div key={s.label} style={styles.statCard}>
            <div style={{ fontSize: "32px" }}>{s.icon}</div>
            <div style={styles.statValue}>{s.value}</div>
            <div style={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </section>

      {/* 3. COMMENT ÇA MARCHE */}
      <section style={{ ...styles.section, background: "#0a1020", textAlign: "center" }}>
        <h2 style={styles.sectionTitle}>Comment ça marche ?</h2>
        <p style={{ ...styles.sectionSubtitle, marginBottom: "48px" }}>3 étapes simples pour gérer votre activité</p>
        <div style={styles.stepsGrid}>
          {[
            { step: "01", icon: "🔐", title: "Connexion", desc: "Chaque utilisateur accède à son espace dédié : Admin, Client ou Technicien." },
            { step: "02", icon: "⚙️", title: "Gestion", desc: "Gérez vos tickets, commandes, contrats, factures et rendez-vous en temps réel." },
            { step: "03", icon: "📊", title: "Suivi", desc: "Suivez l'activité, consultez les rapports et prenez les bonnes décisions." },
          ].map((s, i) => (
            <div key={i} style={styles.stepCard}>
              <div style={styles.stepNumber}>{s.step}</div>
              <div style={{ fontSize: "40px", margin: "16px 0" }}>{s.icon}</div>
              <h3 style={{ color: "#fff", fontWeight: "700", fontSize: "18px", margin: "0 0 10px" }}>{s.title}</h3>
              <p style={{ color: "#64748b", fontSize: "14px", lineHeight: "1.6", margin: 0 }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Nos Modules</h2>
          <p style={styles.sectionSubtitle}>Tout ce dont votre entreprise a besoin</p>
        </div>
        {/* 2. Hover effect */}
        <div style={styles.servicesGrid}>
          {[
            { icon: "🎫", title: "Gestion des Tickets", desc: "Suivi complet des incidents et demandes de support avec priorités et statuts en temps réel." },
            { icon: "👥", title: "Gestion des Clients", desc: "Base de données clients complète avec historique des interactions, contrats et commandes." },
            { icon: "📄", title: "Facturation & Devis", desc: "Création de devis, factures et suivi des paiements avec calcul automatique TVA 19%." },
            { icon: "📦", title: "Gestion des Articles", desc: "Catalogue produits avec gestion des stocks, références et prix unitaires." },
            { icon: "📅", title: "Rendez-vous", desc: "Planification des interventions avec assignation des techniciens et suivi des statuts." },
            { icon: "📋", title: "Rapports de Visites", desc: "Documentation des interventions terrain avec notes, durées et statuts de visite." },
            { icon: "🚚", title: "Commandes & Livraisons", desc: "Suivi complet du cycle de vie des commandes jusqu'à la livraison finale." },
            { icon: "📊", title: "Contrats", desc: "Gestion des contrats clients avec dates, montants et statuts de renouvellement." },
            { icon: "💳", title: "Paiements", desc: "Enregistrement des paiements multi-modes : virement, chèque, espèces, carte." },
          ].map((s, i) => (
            <div
              key={s.title}
              style={{
                ...styles.serviceCard,
                transform: hoveredCard === `s${i}` ? "translateY(-6px)" : "translateY(0)",
                boxShadow: hoveredCard === `s${i}` ? "0 12px 32px rgba(99,102,241,0.2)" : "none",
                transition: "all 0.25s ease",
                borderColor: hoveredCard === `s${i}` ? "#6366f1" : "#2d3a55",
              }}
              onMouseEnter={() => setHoveredCard(`s${i}`)}
              onMouseLeave={() => setHoveredCard(null)}
            >
              <div style={styles.serviceIcon}>{s.icon}</div>
              <h3 style={styles.serviceTitle}>{s.title}</h3>
              <p style={styles.serviceDesc}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ESPACES */}
      <section id="espaces" style={{ ...styles.section, background: "#131f35" }}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>3 Espaces Dédiés</h2>
          <p style={styles.sectionSubtitle}>Chaque utilisateur a son propre espace sécurisé</p>
        </div>
        <div style={styles.espacesGrid}>
          {[
            {
              icon: "🏢", title: "Espace Admin", color: "#6366f1",
              gradient: "linear-gradient(135deg,#6366f1,#818cf8)",
              desc: "Accès complet à tous les modules. Gestion des utilisateurs, clients, techniciens, facturation et paramètres système.",
              features: ["Tous les tickets", "Gestion clients & contrats", "Facturation complète", "Paramètres système"],
              btn: "Connexion Admin", route: "/login",
            },
            {
              icon: "👤", title: "Espace Client", color: "#22c55e",
              gradient: "linear-gradient(135deg,#16a34a,#22c55e)",
              desc: "Les clients peuvent suivre leurs tickets, passer des commandes, consulter leurs factures et gérer leur profil.",
              features: ["Mes tickets", "Commander des articles", "Mes paiements", "Mon profil"],
              btn: "Connexion Client", route: "/client/login",
            },
            {
              icon: "🔧", title: "Espace Technicien", color: "#38bdf8",
              gradient: "linear-gradient(135deg,#0ea5e9,#38bdf8)",
              desc: "Les techniciens gèrent leurs interventions, tickets assignés, rendez-vous et rédigent leurs rapports de visite.",
              features: ["Tickets assignés", "Mes rendez-vous", "Rapports de visites", "Mes tâches"],
              btn: "Connexion Technicien", route: "/technicien/login",
            },
          ].map(e => (
            <div key={e.title} style={{ ...styles.espaceCard, borderTop: `3px solid ${e.color}` }}>
              <div style={{ ...styles.espaceIcon, background: e.gradient }}>{e.icon}</div>
              <h3 style={{ ...styles.espaceTitle, color: e.color }}>{e.title}</h3>
              <p style={styles.espaceDesc}>{e.desc}</p>
              <ul style={styles.featureList}>
                {e.features.map(f => (
                  <li key={f} style={styles.featureItem}>
                    <span style={{ color: e.color }}>✓</span> {f}
                  </li>
                ))}
              </ul>
              <button style={{ ...styles.espaceBtn, background: e.gradient }} onClick={() => navigate(e.route)}>
                {e.btn}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" style={{ ...styles.section, background: "#0a1020", textAlign: "center" }}>
        <h2 style={styles.sectionTitle}>Contact</h2>
        <p style={styles.sectionSubtitle}>SIT Tunisia — Votre partenaire technologique</p>
        <div style={styles.contactGrid}>
          {[
            { icon: "📧", label: "Email", value: "yahyaouiamine124@gmail.com" },
            { icon: "📞", label: "Téléphone", value: "+216 28 451 509" },
            { icon: "📍", label: "Adresse", value: "Tunis, Tunisie" },
          ].map(c => (
            <div key={c.label} style={styles.contactCard}>
              <div style={{ fontSize: "28px" }}>{c.icon}</div>
              <div style={{ color: "#818cf8", fontWeight: "600", fontSize: "13px" }}>{c.label}</div>
              <div style={{ color: "#e2e8f0", fontSize: "14px" }}>{c.value}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. FOOTER */}
      <footer style={styles.footer}>
        <div style={styles.footerBrand}>
          <div style={styles.navLogo}>NS</div>
          <span style={{ color: "#fff", fontWeight: "700" }}>Nexus Support</span>
        </div>
        <p style={{ color: "#64748b", fontSize: "13px", margin: "8px 0 4px" }}>
          © 2026 SIT Tunisia — Tous droits réservés
        </p>
        <p style={{ color: "#334155", fontSize: "12px", margin: 0 }}>
          Développé par <span style={{ color: "#818cf8", fontWeight: "600" }}>Yahyaoui Amine</span> — Nexus Support v1.0
        </p>
      </footer>

    </div>
  );
}

const styles = {
  container: { minHeight: "100vh", background: "#0f1628", color: "#e2e8f0", fontFamily: "'Segoe UI', sans-serif", position: "relative" },
  canvas: { position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" },

  // 4. BANDEAU
  bandeau: { position: "relative", zIndex: 10, background: "linear-gradient(135deg,#6366f1,#818cf8)", color: "#fff", textAlign: "center", padding: "10px", fontSize: "13px", fontWeight: "600" },

  navbar: { position: "sticky", top: 0, zIndex: 100, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 48px", borderBottom: "1px solid #2d3a55", background: "rgba(15,22,40,0.95)", backdropFilter: "blur(10px)" },
  navBrand: { display: "flex", alignItems: "center", gap: "10px" },
  navLogo: { width: "36px", height: "36px", borderRadius: "8px", background: "linear-gradient(135deg,#6366f1,#818cf8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "800", color: "#fff" },
  navName: { fontSize: "18px", fontWeight: "700", color: "#fff" },
  navLinks: { display: "flex", alignItems: "center", gap: "24px" },
  navLink: { color: "#94a3b8", fontSize: "14px", fontWeight: "500", cursor: "pointer" },
  btnLogin: { background: "linear-gradient(135deg,#6366f1,#818cf8)", color: "#fff", border: "none", borderRadius: "8px", padding: "8px 18px", cursor: "pointer", fontWeight: "600", fontSize: "14px" },

  hero: { position: "relative", zIndex: 1, textAlign: "center", padding: "100px 48px 80px", maxWidth: "900px", margin: "0 auto" },
  heroBadge: { display: "inline-block", background: "rgba(99,102,241,0.15)", color: "#818cf8", border: "1px solid rgba(99,102,241,0.3)", borderRadius: "20px", padding: "6px 16px", fontSize: "13px", fontWeight: "600", marginBottom: "24px" },
  heroTitle: { fontSize: "56px", fontWeight: "800", color: "#fff", lineHeight: "1.2", margin: "0 0 20px" },
  heroAccent: { background: "linear-gradient(135deg,#6366f1,#38bdf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
  heroSubtitle: { fontSize: "18px", color: "#94a3b8", lineHeight: "1.7", maxWidth: "600px", margin: "0 auto 40px" },
  heroBtns: { display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" },
  btnPrimary: { background: "linear-gradient(135deg,#6366f1,#818cf8)", color: "#fff", border: "none", borderRadius: "12px", padding: "14px 28px", cursor: "pointer", fontWeight: "700", fontSize: "15px" },
  btnSecondary: { background: "linear-gradient(135deg,#16a34a,#22c55e)", color: "#fff", border: "none", borderRadius: "12px", padding: "14px 28px", cursor: "pointer", fontWeight: "700", fontSize: "15px" },
  btnTech: { background: "linear-gradient(135deg,#0ea5e9,#38bdf8)", color: "#fff", border: "none", borderRadius: "12px", padding: "14px 28px", cursor: "pointer", fontWeight: "700", fontSize: "15px" },

  statsSection: { position: "relative", zIndex: 1, display: "flex", gap: "24px", padding: "0 48px 80px", justifyContent: "center", flexWrap: "wrap" },
  statCard: { background: "#1e2a45", borderRadius: "16px", padding: "24px 32px", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", border: "1px solid #2d3a55", minWidth: "150px" },
  statValue: { fontSize: "32px", fontWeight: "800", color: "#818cf8" },
  statLabel: { fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", textAlign: "center" },

  // 3. STEPS
  stepsGrid: { display: "flex", gap: "24px", justifyContent: "center", flexWrap: "wrap", maxWidth: "900px", margin: "0 auto" },
  stepCard: { background: "#1e2a45", borderRadius: "16px", padding: "32px 24px", border: "1px solid #2d3a55", flex: "1", minWidth: "220px", maxWidth: "280px", textAlign: "center" },
  stepNumber: { fontSize: "48px", fontWeight: "800", color: "rgba(99,102,241,0.2)", lineHeight: 1 },

  section: { position: "relative", zIndex: 1, padding: "80px 48px" },
  sectionHeader: { textAlign: "center", marginBottom: "48px" },
  sectionTitle: { fontSize: "36px", fontWeight: "800", color: "#fff", margin: "0 0 12px" },
  sectionSubtitle: { fontSize: "16px", color: "#64748b", margin: 0 },

  servicesGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px", maxWidth: "1100px", margin: "0 auto" },
  serviceCard: { background: "#1e2a45", borderRadius: "14px", padding: "24px", border: "1px solid #2d3a55", cursor: "default" },
  serviceIcon: { fontSize: "36px", marginBottom: "12px" },
  serviceTitle: { fontSize: "16px", fontWeight: "700", color: "#e2e8f0", margin: "0 0 8px" },
  serviceDesc: { fontSize: "13px", color: "#64748b", lineHeight: "1.6", margin: 0 },

  espacesGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "24px", maxWidth: "1100px", margin: "0 auto" },
  espaceCard: { background: "#1e2a45", borderRadius: "14px", padding: "32px", border: "1px solid #2d3a55", display: "flex", flexDirection: "column", gap: "16px" },
  espaceIcon: { width: "56px", height: "56px", borderRadius: "14px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px" },
  espaceTitle: { fontSize: "22px", fontWeight: "700", margin: 0 },
  espaceDesc: { fontSize: "14px", color: "#94a3b8", lineHeight: "1.6", margin: 0 },
  featureList: { listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "8px" },
  featureItem: { fontSize: "13px", color: "#cbd5e1", display: "flex", gap: "8px", alignItems: "center" },
  espaceBtn: { color: "#fff", border: "none", borderRadius: "10px", padding: "12px", cursor: "pointer", fontWeight: "700", fontSize: "14px", marginTop: "8px" },

  contactGrid: { display: "flex", gap: "24px", justifyContent: "center", marginTop: "40px", flexWrap: "wrap" },
  contactCard: { background: "#1e2a45", borderRadius: "14px", padding: "24px 32px", border: "1px solid #2d3a55", textAlign: "center", display: "flex", flexDirection: "column", gap: "8px", minWidth: "180px" },

  footer: { position: "relative", zIndex: 1, padding: "32px 48px", borderTop: "1px solid #2d3a55", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" },
  footerBrand: { display: "flex", alignItems: "center", gap: "10px" },
};