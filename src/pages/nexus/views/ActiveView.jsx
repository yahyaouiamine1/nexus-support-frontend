import AppointmentsView from "./AppointmentsView";
import CreateTicketView from "./CreateTicketView";
import DashboardView from "./DashboardView";
import PlaceholderView from "./PlaceholderView";
import QuotesView from "./QuotesView";
import TicketsView from "./TicketsView";
import ClientsView from "./ClientsView";
import VisitsReportsView from "./VisitsReportsView";
import TechniciansView from "./TechniciansView";
import TasksView from "./TasksView";
import ContractsView from "./ContractsView";
import ArticlesView from "./ArticlesView";
import InvoicesView from "./InvoicesView";
import PaymentsView from "./PaymentsView";
import OrdersView from "./OrdersView";
import DeliveriesView from "./DeliveriesView";
import SettingsView from "./SettingsView";

export default function ActiveView({
  activeView,
  dashboardStats,
  newTicket,
  setNewTicket,
  addTicket,
  filteredTickets,
  appointments,
  quotes,
}) {
  console.log("ActiveView rendering:", activeView);

  if (activeView === "dashboard")     return <DashboardView dashboardStats={dashboardStats} />;
  if (activeView === "create-ticket") return <CreateTicketView newTicket={newTicket} setNewTicket={setNewTicket} addTicket={addTicket} />;
  if (activeView === "all-tickets")   return <TicketsView filteredTickets={filteredTickets} />;
  if (activeView === "appointments")  return <AppointmentsView appointments={appointments} />;
  if (activeView === "quotes")        return <QuotesView quotes={quotes} />;
  if (activeView === "visits-reports") return <VisitsReportsView />;
  if (activeView === "technicians")    return <TechniciansView />;
  if (activeView === "tasks")          return <TasksView />;
  if (activeView === "clients")     return <ClientsView />;
  if (activeView === "contracts")   return <ContractsView />;
  if (activeView === "articles")    return <ArticlesView />;
  if (activeView === "invoices")    return <InvoicesView />;
  if (activeView === "payments")    return <PaymentsView />;
  if (activeView === "orders")      return <OrdersView />;
  if (activeView === "deliveries")  return <DeliveriesView />;
  if (activeView === "settings")    return <SettingsView />;

  return <PlaceholderView activeView={activeView} />;
}