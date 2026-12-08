import { useAuth } from "../context/AuthContext";

export default function AgentPanel() {
  const { customer } = useAuth();

  return (
    <div className="page-container">
      <div className="card">
        <h2>Agent Panel</h2>
        <p>
          Welcome, <strong>{customer?.name || "Agent"}</strong>.
        </p>

        <section className="placeholder-section">
          <h3>Parcel Status Updates</h3>
          <p>
            Placeholder section for parcel status updates. Agent dispatch and
            status management tools will be implemented in upcoming tasks.
          </p>
        </section>
      </div>
    </div>
  );
}
