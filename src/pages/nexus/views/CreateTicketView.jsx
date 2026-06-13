export default function CreateTicketView({ newTicket, setNewTicket, addTicket }) {
  return (
    <section className="ns-panel">
      <h2>Create Ticket</h2>
      <form className="ns-form-grid" onSubmit={addTicket}>
        <label>
          Sujet
          <input
            value={newTicket.title}
            onChange={(event) => setNewTicket((prev) => ({ ...prev, title: event.target.value }))}
            placeholder="Ex: No internet in office"
            required
          />
        </label>
        <label>
          Statut
          <select
            value={newTicket.status}
            onChange={(event) => setNewTicket((prev) => ({ ...prev, status: event.target.value }))}
          >
            <option>Open</option>
            <option>In progress</option>
            <option>Closed</option>
          </select>
        </label>
        <label>
          Priority
          <select
            value={newTicket.priority}
            onChange={(event) => setNewTicket((prev) => ({ ...prev, priority: event.target.value }))}
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </label>
        <button type="submit" className="ns-btn ns-btn-primary">
          Add Ticket
        </button>
      </form>
    </section>
  );
}
