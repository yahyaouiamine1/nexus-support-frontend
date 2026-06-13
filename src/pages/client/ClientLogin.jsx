import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";

export default function ClientLogin() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await API.post("/client/auth/login", form);
      localStorage.setItem("clientToken", res.data.token);
      localStorage.setItem("clientUser", JSON.stringify(res.data.client));
      navigate("/client/dashboard");
    } catch {
      setError("Email ou mot de passe incorrect.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>

      {/* Bouton retour accueil */}
      <button
        style={styles.backBtn}
        onClick={() => navigate("/")}
      >
        ← Accueil
      </button>

      <div style={styles.card}>

        {/* LOGO */}
        <div style={{ fontSize: "64px", textAlign: "center", marginBottom: "16px" }}>
          👤
        </div>

        <h1 style={styles.title}>Espace Client</h1>
        <p style={styles.subtitle}>Nexus Support — SIT Tunisia</p>

        <div style={styles.formGroup}>
          <label style={styles.label}>Email</label>
          <input
            style={styles.input}
            type="email"
            placeholder="votre@email.tn"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Mot de passe</label>
          <input
            style={styles.input}
            type="password"
            placeholder="••••••••"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
          />
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <button style={styles.btn} onClick={handleLogin} disabled={loading}>
          {loading ? "Connexion..." : "Se connecter"}
        </button>

        <p style={styles.adminLink}>
          Vous êtes admin ?{" "}
          <span style={styles.link} onClick={() => navigate("/login")}>
            Connexion admin
          </span>
        </p>

      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #1a252f 0%, #2980b9 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'Segoe UI', sans-serif",
    position: "relative",
  },
  backBtn: {
    position: "absolute",
    top: "20px",
    left: "20px",
    background: "transparent",
    border: "1px solid rgba(255,255,255,0.4)",
    color: "#fff",
    borderRadius: "8px",
    padding: "8px 16px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "600",
  },
  card: {
    background: "white",
    borderRadius: "12px",
    padding: "40px",
    width: "100%",
    maxWidth: "420px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
  },
  title: { fontSize: "24px", fontWeight: "700", color: "#1a252f", textAlign: "center", margin: 0 },
  subtitle: { fontSize: "13px", color: "#7f8c8d", textAlign: "center", marginBottom: "32px", marginTop: "6px" },
  error: { background: "#fdecea", color: "#c0392b", border: "1px solid #f5c6cb", borderRadius: "8px", padding: "10px 16px", marginBottom: "16px", fontSize: "13px" },
  formGroup: { marginBottom: "16px" },
  label: { display: "block", fontSize: "14px", fontWeight: "600", color: "#2c3e50", marginBottom: "6px" },
  input: { width: "100%", padding: "12px 16px", background: "white", border: "2px solid #e0e0e0", borderRadius: "8px", color: "#1a252f", fontSize: "15px", outline: "none", boxSizing: "border-box" },
  btn: { width: "100%", background: "#2980b9", color: "#fff", border: "none", borderRadius: "8px", padding: "14px", cursor: "pointer", fontWeight: "600", fontSize: "16px", marginTop: "8px" },
  adminLink: { textAlign: "center", fontSize: "13px", color: "#7f8c8d", marginTop: "20px" },
  link: { color: "#2980b9", cursor: "pointer", fontWeight: "600" },
};