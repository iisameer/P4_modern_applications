import React from "react";
import ReactDOM from "react-dom/client";
import "./styles.css";

type Device = {
  device_id: string;
  name: string;
  device_type: string;
  ip_address: string;
  status: string;
};

function App() {
  const [devices, setDevices] = React.useState<Device[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    const loadDevices = async () => {
      try {
        const response = await fetch("/devices");
        if (!response.ok) throw new Error(`GET /devices returned HTTP ${response.status}`);
        setDevices(await response.json());
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Unable to load devices");
      } finally {
        setLoading(false);
      }
    };
    void loadDevices();
  }, []);

  const online = devices.filter((device) => device.status === "online").length;
  const offline = devices.filter((device) => device.status === "offline").length;

  return (
    <main className="container">
      <header>
        <p className="eyebrow">Network operations</p>
        <h1>NetPulse</h1>
      </header>

      <section className="cards" aria-label="Device summary">
        <article className="card"><span>Total Devices</span><strong>{devices.length}</strong></article>
        <article className="card online"><span>Online Devices</span><strong>{online}</strong></article>
        <article className="card offline"><span>Offline Devices</span><strong>{offline}</strong></article>
      </section>

      <section className="inventory" aria-labelledby="inventory-heading">
        <h2 id="inventory-heading">Device Inventory</h2>
        {loading && <p role="status">Loading devices...</p>}
        {error && <p className="error" role="alert">{error}</p>}
        {!loading && !error && devices.length === 0 && <p>No devices found.</p>}
        {!loading && !error && devices.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>ID</th><th>Name</th><th>Type</th><th>IP Address</th><th>Status</th></tr>
              </thead>
              <tbody>
                {devices.map((device) => (
                  <tr key={device.device_id}>
                    <td className="id">{device.device_id}</td>
                    <td>{device.name}</td>
                    <td>{device.device_type}</td>
                    <td>{device.ip_address}</td>
                    <td><span className={`status ${device.status}`}>{device.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode><App /></React.StrictMode>,
);
