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
        <p>
          This is the lazy-loaded Agent Dashboard. Parcel dispatch and status
          management will be connected in upcoming tasks.
        </p>
      </div>
    </div>
  );
}
