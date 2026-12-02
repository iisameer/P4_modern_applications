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

type Analytics = {
  total_devices: number;
  online_devices: number;
  offline_devices: number;
  device_types: Record<string, { online: number; offline: number }>;
  total_alerts: number;
  repeated_alert_device_count: number;
  repeated_alert_devices: Array<{ device_id: string; name: string; alert_count: number }>;
  latest_alerts: Array<{
    alert_id: string;
    device_id: string;
    device_name: string;
    title: string;
    severity: string;
    created_at: string | null;
  }>;
};

function App() {
  const [devices, setDevices] = React.useState<Device[]>([]);
  const [fullInventory, setFullInventory] = React.useState<Device[]>([]);
  const [analytics, setAnalytics] = React.useState<Analytics | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState("");
  const [showForm, setShowForm] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState("");
  const [success, setSuccess] = React.useState("");
  const [form, setForm] = React.useState({ name: "", device_type: "router", ip_address: "" });

  const loadFullData = React.useCallback(async () => {
    const [inventoryResponse, analyticsResponse] = await Promise.all([
      fetch("/devices"),
      fetch("/analytics/devices"),
    ]);
    if (!inventoryResponse.ok) throw new Error(`GET /devices returned HTTP ${inventoryResponse.status}`);
    if (!analyticsResponse.ok) throw new Error(`GET /analytics/devices returned HTTP ${analyticsResponse.status}`);
    setFullInventory(await inventoryResponse.json());
    setAnalytics(await analyticsResponse.json());
  }, []);

  React.useEffect(() => {
    void loadFullData().catch((caught) =>
      setError(caught instanceof Error ? caught.message : "Unable to load dashboard"),
    );
  }, [loadFullData]);

  React.useEffect(() => {
    const loadDevices = async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (search) params.set("search", search);
        if (statusFilter) params.set("status", statusFilter);
        if (typeFilter) params.set("device_type", typeFilter);
        const response = await fetch(`/devices${params.size ? `?${params}` : ""}`);
        if (!response.ok) throw new Error(`GET /devices returned HTTP ${response.status}`);
        setDevices(await response.json());
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Unable to load devices");
      } finally {
        setLoading(false);
      }
    };
    const timer = window.setTimeout(() => void loadDevices(), 150);
    return () => window.clearTimeout(timer);
  }, [search, statusFilter, typeFilter]);

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setTypeFilter("");
  };

  const submitDevice = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    setSuccess("");
    if (!form.name.trim() || !form.ip_address.trim()) {
      setFormError("Device name and IP address are required.");
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch("/devices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const body = await response.json();
      if (!response.ok) {
        const message = Array.isArray(body.detail)
          ? body.detail.map((item: { msg?: string }) => item.msg).join(", ")
          : body.detail;
        throw new Error(message || `Registration failed with HTTP ${response.status}`);
      }
      setSuccess(`${body.name} registered successfully.`);
      setForm({ name: "", device_type: "router", ip_address: "" });
      setShowForm(false);
      await loadFullData();
      clearFilters();
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Unable to register device");
    } finally {
      setSubmitting(false);
    }
  };

  const distributionTypes = ["router", "switch", "server"];

  return (
    <main className="container">
      <header className="page-header">
        <div><p className="eyebrow">Network operations</p><h1>NetPulse</h1></div>
        <button className="primary" type="button" onClick={() => setShowForm(true)}>Add Device</button>
      </header>
      {success && <p className="success" role="status">{success}</p>}

      <section className="cards" aria-label="Device summary">
        <article className="card"><span>Total Devices</span><strong>{analytics?.total_devices ?? 0}</strong></article>
        <article className="card online"><span>Online Devices</span><strong>{analytics?.online_devices ?? 0}</strong></article>
        <article className="card offline"><span>Offline Devices</span><strong>{analytics?.offline_devices ?? 0}</strong></article>
      </section>

      <section className="analytics-grid">
        <article className="panel">
          <h2>Device Analytics</h2>
          {distributionTypes.map((type) => {
            const values = analytics?.device_types[type] ?? { online: 0, offline: 0 };
            const total = values.online + values.offline;
            return (
              <div className="bar-row" key={type}>
                <div className="bar-label"><span>{type}</span><strong>{total}</strong></div>
                <div className="stacked-bar" aria-label={`${type}: ${values.online} online, ${values.offline} offline`}>
                  <span className="bar-online" style={{ width: `${total ? values.online / total * 100 : 0}%` }} />
                  <span className="bar-offline" style={{ width: `${total ? values.offline / total * 100 : 0}%` }} />
                </div>
              </div>
            );
          })}
          <p className="legend"><span className="online-dot">Online</span><span className="offline-dot">Offline</span></p>
        </article>

        <article className="panel">
          <h2>Alert Analytics</h2>
          <div className="alert-summary">
            <div><span>Total Alerts</span><strong>{analytics?.total_alerts ?? 0}</strong></div>
            <div><span>Repeated Devices</span><strong>{analytics?.repeated_alert_device_count ?? 0}</strong></div>
          </div>
          {analytics?.repeated_alert_devices.length ? (
            <table className="alert-table">
              <thead><tr><th>Repeated Device</th><th>Alerts</th></tr></thead>
              <tbody>{analytics.repeated_alert_devices.map((item) => (
                <tr key={item.device_id}><td>{item.name}</td><td>{item.alert_count}</td></tr>
              ))}</tbody>
            </table>
          ) : <p className="muted">No repeated-alert devices.</p>}
        </article>
      </section>

      <section className="panel latest-panel">
        <h2>Latest Alerts</h2>
        {analytics?.latest_alerts.length ? (
          <div className="latest-grid">{analytics.latest_alerts.map((alert) => (
            <article className="alert-card" key={alert.alert_id}>
              <span className={`severity ${alert.severity}`}>{alert.severity}</span>
              <strong>{alert.title}</strong>
              <small>{alert.device_name}</small>
            </article>
          ))}</div>
        ) : <p className="muted">No alerts are currently recorded.</p>}
      </section>

      <section className="inventory" aria-labelledby="inventory-heading">
        <div className="inventory-heading">
          <h2 id="inventory-heading">Device Inventory</h2>
          <button type="button" className="clear" onClick={clearFilters}>Clear Filters</button>
        </div>
        <div className="filters" aria-label="Device filters">
          <label>Search<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name or IP..." /></label>
          <label>Status<select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="">All</option><option value="online">Online</option><option value="offline">Offline</option></select></label>
          <label>Device Type<select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}><option value="">All</option><option value="router">Router</option><option value="switch">Switch</option><option value="server">Server</option></select></label>
        </div>
        {loading && <p role="status">Loading devices...</p>}
        {error && <p className="error" role="alert">{error}</p>}
        {!loading && !error && devices.length === 0 && <p>No devices match the selected filters.</p>}
        {!loading && !error && devices.length > 0 && (
          <div className="table-wrap"><table>
            <thead><tr><th>ID</th><th>Name</th><th>Type</th><th>IP Address</th><th>Status</th></tr></thead>
            <tbody>{devices.map((device) => (
              <tr key={device.device_id}><td className="id">{device.device_id}</td><td>{device.name}</td><td>{device.device_type}</td><td>{device.ip_address}</td><td><span className={`status ${device.status}`}>{device.status}</span></td></tr>
            ))}</tbody>
          </table></div>
        )}
      </section>

      {showForm && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setShowForm(false);
        }}>
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="add-device-heading">
            <h2 id="add-device-heading">Add Device</h2>
            <form onSubmit={submitDevice}>
              <label>Device name<input required minLength={3} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
              <label>Device type<select value={form.device_type} onChange={(event) => setForm({ ...form, device_type: event.target.value })}><option value="router">Router</option><option value="switch">Switch</option><option value="server">Server</option></select></label>
              <label>IP address<input required value={form.ip_address} onChange={(event) => setForm({ ...form, ip_address: event.target.value })} /></label>
              {formError && <p className="error" role="alert">{formError}</p>}
              <div className="form-actions"><button type="button" className="clear" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="primary" disabled={submitting}>{submitting ? "Adding..." : "Add Device"}</button></div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode><App /></React.StrictMode>,
);
