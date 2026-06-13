export const VIEW_LABELS = {
  dashboard: "Dashboard",
  "create-ticket": "New Ticket",
  "all-tickets": "Tickets",
  appointments: "Appointments",
  "visits-reports": "Visits Reports",   // ← corrigé (était "visits")
  technicians: "Technicians",
  tasks: "Tâches à faire",
  clients: "Clients",
  contracts: "Contracts",
  articles: "Articles",
  invoices: "Invoices",
  payments: "Payments",
  quotes: "Devis",
  orders: "Commandes",
  deliveries: "Livraisons",
  "email-logs": "Email Logs",
  settings: "Settings",
  "invoices-client": "Factures",
  presence: "Présence",
};

export const INITIAL_EXPANDED_MENUS = {
  client: false,
  tech: true,
  comm: true,
  rh: false,
};

export const INITIAL_NEW_TICKET = {
  title: "",
  status: "Open",
  priority: "Medium",
};

export const INITIAL_LOGIN_FORM = {
  email: "",
  password: "",
};

export const INITIAL_REGISTER_FORM = {
  name: "",
  email: "",
  username: "",
  password: "",
};