export default function Topbar({ title, search, setSearch, currentUser, logout }) {
  return (
    <header className="ns-topbar">
      <h2>{title}</h2>
      <div className="ns-topbar-actions">
        <input
          className="ns-search"
          type="text"
          placeholder="Search tickets..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <div className="ns-user-pill">
          <strong>{currentUser.name}</strong>
          <span>{currentUser.role}</span>
        </div>
        <button type="button" className="ns-btn ns-btn-danger" onClick={logout}>
          Logout
        </button>
      </div>
    </header>
  );
}
