import { VIEW_LABELS } from "../constants";

export default function PlaceholderView({ activeView }) {
  return (
    <section className="ns-panel">
      <h2>{VIEW_LABELS[activeView] || "View"}</h2>
      <p>This section is ready to be connected to your backend/API.</p>
    </section>
  );
}
