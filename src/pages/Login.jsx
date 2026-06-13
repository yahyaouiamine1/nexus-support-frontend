import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import './Login.css';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', motDePasse: '' });
  const [erreur, setErreur] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErreur('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErreur('');

    try {
      const response = await API.post('/auth/login', {
        email: form.email,
        motDePasse: form.motDePasse,
      });

      const { token, user } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      navigate('/nexus');

    } catch (err) {
      if (err.response?.status === 401) {
        setErreur('Email ou mot de passe incorrect.');
      } else if (err.response?.status === 423) {
        setErreur('Compte verrouillé après trop de tentatives.');
      } else {
        setErreur('Erreur de connexion au serveur. Vérifiez que le backend tourne.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">

      {/* Bouton retour accueil */}
      <button
        style={{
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
        }}
        onClick={() => navigate("/")}
      >
        ← Accueil
      </button>

      <div className="login-card">
        <div className="login-logo">
          <h1>Nexus Support</h1>
          <p>SIT - Système de Gestion Intégré</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              name="email"
              placeholder="email"
              value={form.email}
              onChange={handleChange}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="motDePasse">Mot de passe</label>
            <input
              id="motDePasse"
              type="password"
              name="motDePasse"
              placeholder="••••••••"
              value={form.motDePasse}
              onChange={handleChange}
              required
            />
          </div>

          {erreur && (
            <div className="login-erreur">⚠️ {erreur}</div>
          )}

          <button type="submit" disabled={loading} className="login-btn">
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <p className="login-footer">© 2026 SIT - Nexus Support</p>

        <div style={{
          display: "flex",
          gap: "10px",
          marginTop: "16px",
          justifyContent: "center"
        }}>
          <button
            style={{
              background: "transparent",
              border: "1px solid #4f8ef7",
              color: "#4f8ef7",
              borderRadius: "8px",
              padding: "8px 16px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: "600",
            }}
            onClick={() => navigate("/client/login")}
          >
            👤 Espace Client
          </button>
          <button
            style={{
              background: "transparent",
              border: "1px solid #4f8ef7",
              color: "#4f8ef7",
              borderRadius: "8px",
              padding: "8px 16px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: "600",
            }}
            onClick={() => navigate("/technicien/login")}
          >
            🔧 Espace Technicien
          </button>
        </div>

      </div>
    </div>
  );
}