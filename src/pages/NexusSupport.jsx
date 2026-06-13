import { useEffect, useMemo, useState } from "react";
import API from "../api/axios";
import "./NexusSupport.css";
import ActiveView from "./nexus/views/ActiveView";
import AuthPage from "./nexus/components/AuthPage";
import Sidebar from "./nexus/components/Sidebar";
import Topbar from "./nexus/components/Topbar";
import {
  INITIAL_EXPANDED_MENUS,
  INITIAL_LOGIN_FORM,
  INITIAL_NEW_TICKET,
  INITIAL_REGISTER_FORM,
  VIEW_LABELS,
} from "./nexus/constants";

export default function NexusSupport({ initialView = "dashboard" }) {
  const [authView, setAuthView] = useState("login");
  const [currentUser, setCurrentUser] = useState(null);
  const [activeView, setActiveView] = useState(initialView);
  const [search, setSearch] = useState("");
  const [authError, setAuthError] = useState("");
  const [globalError, setGlobalError] = useState("");
  const [loading, setLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState(INITIAL_EXPANDED_MENUS);

  const [tickets, setTickets] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [newTicket, setNewTicket] = useState(INITIAL_NEW_TICKET);
  const [loginForm, setLoginForm] = useState(INITIAL_LOGIN_FORM);
  const [registerForm, setRegisterForm] = useState(INITIAL_REGISTER_FORM);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");
    if (storedUser && storedToken) {
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch (_error) {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      }
    }
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    loadMainData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  useEffect(() => {
    setActiveView(initialView);
  }, [initialView]);

  const filteredTickets = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return tickets;
    return tickets.filter(
      (ticket) =>
        String(ticket.id ?? ticket.ticketId ?? "").toLowerCase().includes(term) ||
        String(ticket.title ?? ticket.sujet ?? ticket.titre ?? "").toLowerCase().includes(term) ||
        String(ticket.status ?? ticket.statut ?? "").toLowerCase().includes(term)
    );
  }, [search, tickets]);

  const dashboardStats = useMemo(() => {
    const openCount = tickets.filter((t) => t.statut === "NOUVEAU" || t.statut === "Open").length;
    const inProgressCount = tickets.filter((t) => t.statut === "EN_COURS" || t.statut === "In progress").length;
    const closedCount = tickets.filter((t) => t.statut === "RESOLU" || t.statut === "Closed").length;
    return {
      totalTickets: tickets.length,
      openCount,
      inProgressCount,
      closedCount,
      appointments: appointments.length,
      quotes: quotes.length,
    };
  }, [tickets, appointments, quotes]);

  const toggleMenu = (menuName) => {
    setExpandedMenus((previous) => ({
      ...previous,
      [menuName]: !previous[menuName],
    }));
  };

  const loadMainData = async () => {
    setLoading(true);
    setGlobalError("");
    try {
      const [ticketsRes, appointmentsRes, quotesRes] = await Promise.allSettled([
        API.get("/tickets"),
        API.get("/appointments"),
        API.get("/quotes"),
      ]);
      if (ticketsRes.status === "fulfilled") setTickets(ticketsRes.value.data || []);
      if (appointmentsRes.status === "fulfilled") setAppointments(appointmentsRes.value.data || []);
      if (quotesRes.status === "fulfilled") setQuotes(quotesRes.value.data || []);
    } catch (_error) {
      setGlobalError("Erreur lors du chargement des données backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const normalizedEmail = loginForm.email.trim().toLowerCase();
      const normalizedPassword = loginForm.password.trim();
      if (!normalizedEmail || !normalizedPassword) {
        setAuthError("Email et mot de passe obligatoires.");
        return;
      }
      const payload = { email: normalizedEmail, motDePasse: normalizedPassword };
      const response = await API.post("/auth/login", payload);
      const data = response.data || {};
      const authHeader = response.headers?.authorization || response.headers?.Authorization || "";
      const headerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : authHeader || null;
      const token = headerToken || data.token || data.accessToken || data.jwt || data.jwtToken || null;
      const user = data.user || data.userDto || data.utilisateur || null;

      if (!token) {
        setAuthError("Login OK mais token absent dans la réponse backend.");
        return;
      }

      localStorage.setItem("token", token);
      const safeUser = user
        ? {
            ...user,
            name: user.name || [user.prenom, user.nom].filter(Boolean).join(" ").trim() || loginForm.email,
            role: user.role || (Array.isArray(user.roles) && user.roles.length > 0 ? user.roles[0] : "User"),
            email: user.email || loginForm.email,
          }
        : { name: loginForm.email, role: "User", email: loginForm.email };

      localStorage.setItem("user", JSON.stringify(safeUser));
      setCurrentUser(safeUser);
      setLoginForm(INITIAL_LOGIN_FORM);
      setActiveView("dashboard");
    } catch (error) {
      setAuthError(error.response?.data?.message || "Échec de connexion.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setAuthError("");
    try {
      await API.post("/auth/register", {
        nom: registerForm.name,
        name: registerForm.name,
        email: registerForm.email,
        username: registerForm.username,
        motDePasse: registerForm.password,
        password: registerForm.password,
      });
      setRegisterForm(INITIAL_REGISTER_FORM);
      setAuthView("login");
    } catch (error) {
      setAuthError(error.response?.data?.message || "Échec d'inscription.");
    }
  };

  const addTicket = async (event) => {
    event.preventDefault();
    if (!newTicket.title.trim()) return;
    try {
      const response = await API.post("/tickets", {
        titre: newTicket.title,
        sujet: newTicket.title,
        statut: newTicket.status,
        priorite: newTicket.priority,
      });
      const created = response.data;
      setTickets((previous) => [created, ...previous]);
      setNewTicket(INITIAL_NEW_TICKET);
      setActiveView("all-tickets");
    } catch (_error) {
      // Erreur silencieuse
    }
  };

  const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  setCurrentUser(null);
  setAuthView("login");
  setSearch("");
  window.location.href = '/';
};

  if (!currentUser) {
    return (
      <AuthPage
        authView={authView}
        authError={authError}
        authLoading={authLoading}
        loginForm={loginForm}
        registerForm={registerForm}
        setAuthView={setAuthView}
        setLoginForm={setLoginForm}
        setRegisterForm={setRegisterForm}
        handleLogin={handleLogin}
        handleRegister={handleRegister}
      />
    );
  }

  return (
    <div className="ns-layout">
      <Sidebar
        activeView={activeView}
        expandedMenus={expandedMenus}
        toggleMenu={toggleMenu}
        setActiveView={setActiveView}
      />
      <main className="ns-main">
        <Topbar
          title={VIEW_LABELS[activeView] || "Dashboard"}
          search={search}
          setSearch={setSearch}
          currentUser={currentUser}
          logout={logout}
        />
        <div className="ns-content">
          <ActiveView
            activeView={activeView}
            dashboardStats={dashboardStats}
            newTicket={newTicket}
            setNewTicket={setNewTicket}
            addTicket={addTicket}
            filteredTickets={filteredTickets}
            appointments={appointments}
            quotes={quotes}
          />
        </div>
        {loading && <p style={{ color: "#64748b", padding: "0 32px" }}>Chargement des données...</p>}
        {globalError && <p style={{ color: "#f87171", padding: "0 32px" }}>{globalError}</p>}
      </main>
    </div>
  );
}