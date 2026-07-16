import { useEffect, useState } from "react";
import { Plug, TestTube, Link2, Unlink, RefreshCw, FileText, CheckCircle2, XCircle, Activity } from "lucide-react";
import { integrationService } from "../api/services";
import { PageHeader } from "../components/dashboard/StatCard.jsx";
import { Skeleton } from "../components/Skeleton.jsx";

export default function RMSIntegration() {
  const [config, setConfig] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [showLogs, setShowLogs] = useState(false);

  const [form, setForm] = useState({
    name: "Default RMS", rms_url: "", company_id: "", client_id: "", client_secret: "", sync_token: "", auto_sync: true,
  });

  const load = () => {
    setLoading(true);
    integrationService.configList().then((r) => {
      const c = r.data[0];
      setConfig(c || null);
      if (c) setForm({
        name: c.name, rms_url: c.rms_url, company_id: c.company_id, client_id: c.client_id,
        client_secret: "", sync_token: "", auto_sync: c.auto_sync,
      });
    }).finally(() => setLoading(false));
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const save = async () => {
    setSaving(true);
    if (config) await integrationService.updateConfig(config.id, form);
    else {
      const { data } = await integrationService.createConfig(form);
      setConfig(data);
    }
    setSaving(false);
    load();
  };

  const test = async () => {
    if (!config) return;
    setTesting(true);
    const { data } = await integrationService.test(config.id);
    setTestResult(data);
    setTesting(false);
  };
  const connect = async () => { await integrationService.connect(config.id); load(); };
  const disconnect = async () => { await integrationService.disconnect(config.id); load(); };
  const retry = async () => { await integrationService.retryFailed(); load(); };
  const viewLogs = async () => {
    setShowLogs((s) => !s);
    if (!showLogs) {
      const { data } = await integrationService.logs();
      setLogs(data.results || data);
    }
  };

  return (
    <div>
      <PageHeader title="RMS Integration" subtitle="Connect and synchronize with your Recruitment Management Software" />

      {loading ? (
        <Skeleton className="h-80 w-full rounded-2xl" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Config form */}
          <div className="card p-6 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-bold"><Plug size={18} className="text-brand-600" /> Configuration</h2>
              {config?.is_connected ? (
                <span className="badge bg-emerald-100 text-emerald-700"><CheckCircle2 size={12} /> Connected</span>
              ) : (
                <span className="badge bg-slate-100 text-slate-600"><XCircle size={12} /> Disconnected</span>
              )}
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="RMS URL" value={form.rms_url} onChange={(v) => setForm({ ...form, rms_url: v })} placeholder="https://rms.example.com" />
              <Field label="Company ID" value={form.company_id} onChange={(v) => setForm({ ...form, company_id: v })} />
              <Field label="Client ID" value={form.client_id} onChange={(v) => setForm({ ...form, client_id: v })} />
              <Field label="Client Secret" type="password" value={form.client_secret} onChange={(v) => setForm({ ...form, client_secret: v })} placeholder="••••••" />
              <Field label="Sync Token" value={form.sync_token} onChange={(v) => setForm({ ...form, sync_token: v })} placeholder="optional" />
              <div className="flex items-end">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.auto_sync} onChange={(e) => setForm({ ...form, auto_sync: e.target.checked })} /> Auto-sync new candidates
                </label>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <button className="btn-primary" onClick={save} disabled={saving}>{saving ? "Saving..." : "Save Configuration"}</button>
              <button className="btn-outline" onClick={test} disabled={testing}><TestTube size={15} /> {testing ? "Testing..." : "Test Connection"}</button>
              {config?.is_connected ? (
                <button className="btn-outline" onClick={disconnect}><Unlink size={15} /> Disconnect</button>
              ) : (
                <button className="btn-outline" onClick={connect}><Link2 size={15} /> Connect</button>
              )}
              <button className="btn-outline" onClick={retry}><RefreshCw size={15} /> Retry Failed</button>
              <button className="btn-outline" onClick={viewLogs}><FileText size={15} /> View Logs</button>
            </div>

            {testResult && (
              <div className={`mt-4 rounded-xl p-3 text-sm ${testResult.connected ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                {testResult.connected ? "Connection successful." : `Connection failed: ${testResult.message}`}
              </div>
            )}
          </div>

          {/* Status panel */}
          <div className="card p-6">
            <h2 className="flex items-center gap-2 font-bold"><Activity size={18} className="text-brand-600" /> Status</h2>
            <div className="mt-4 space-y-3 text-sm">
              <Row label="Connection" value={config?.is_connected ? "Connected" : "Disconnected"} />
              <Row label="Last Sync" value={config?.last_sync || "Never"} />
              <Row label="Last Status" value={config?.last_sync_status || "-"} />
              <Row label="Total Synced" value={config?.total_synced ?? 0} />
              <Row label="Failed Syncs" value={config?.failed_sync ?? 0} />
            </div>
            <p className="mt-4 text-xs text-slate-400">
              When no RMS URL is configured, the system runs in a safe mock mode so you can demo the full sync pipeline.
            </p>
          </div>
        </div>
      )}

      {showLogs && (
        <div className="card mt-6 overflow-hidden">
          <div className="border-b border-slate-100 px-6 py-3 font-bold dark:border-slate-800">Sync Logs</div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500 dark:bg-slate-800">
                <tr>
                  <th className="p-3">Candidate</th>
                  <th className="p-3">Action</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">RMS ID</th>
                  <th className="p-3">Time</th>
                </tr>
              </thead>
              <tbody>
                {logs.length ? logs.map((l) => (
                  <tr key={l.id} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="p-3">{l.candidate_name}</td>
                    <td className="p-3">{l.action}</td>
                    <td className="p-3">
                      <span className={`badge ${l.status === "success" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>{l.status}</span>
                    </td>
                    <td className="p-3 text-xs">{l.rms_id || "-"}</td>
                    <td className="p-3 text-xs text-slate-400">{l.created_at}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={5} className="p-6 text-center text-slate-500">No logs.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, type = "text", placeholder }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input className="input" type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between">
      <span className="text-slate-500">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}
