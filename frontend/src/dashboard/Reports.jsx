import { useEffect, useState } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell,
} from "recharts";
import { reportService } from "../api/services";
import { PageHeader } from "../components/dashboard/StatCard.jsx";
import { Skeleton } from "../components/Skeleton.jsx";

const COLORS = ["#6366f1", "#0ea5e9", "#a855f7", "#f59e0b", "#f97316", "#14b8a6", "#10b981", "#f43f5e"];

export default function Reports() {
  const [data, setData] = useState(null);
  const [period, setPeriod] = useState("30d");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    reportService.summary({ period }).then((r) => setData(r.data)).finally(() => setLoading(false));
  }, [period]);

  const exportCsv = async () => {
    const { data: blob } = await reportService.exportCsv();
    const url = window.URL.createObjectURL(new Blob([blob]));
    const a = document.createElement("a");
    a.href = url;
    a.download = "candidates.csv";
    a.click();
  };

  return (
    <div>
      <PageHeader title="Reports" subtitle="Recruitment analytics & exports"
        action={<button className="btn-outline" onClick={exportCsv}><FileSpreadsheet size={16} /> Export Candidates (CSV)</button>} />

      <div className="mb-4 flex gap-2">
        {[["7d", "Last 7 days"], ["30d", "Last 30 days"], ["90d", "Last 90 days"]].map(([v, l]) => (
          <button key={v} className={`btn ${period === v ? "bg-brand-600 text-white" : "btn-outline"}`} onClick={() => setPeriod(v)}>{l}</button>
        ))}
      </div>

      {loading || !data ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <Card title="Daily" value={data.daily} />
            <Card title="Weekly" value={data.weekly} />
            <Card title="Monthly" value={data.monthly} />
            <Card title="Total" value={data.hiring_stats.total} />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="card p-6">
              <h2 className="font-bold">Applications Trend</h2>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.trend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" fontSize={10} />
                    <YAxis allowDecimals={false} fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="font-bold">Department-wise</h2>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={data.department_wise} dataKey="count" nameKey="department" outerRadius={90} label>
                      {data.department_wise.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="card p-6">
              <h2 className="font-bold">Job-wise Applications</h2>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.job_wise} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" allowDecimals={false} fontSize={12} />
                    <YAxis type="category" dataKey="job" fontSize={10} width={120} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0ea5e9" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="font-bold">Recruitment Funnel</h2>
              <div className="mt-4 space-y-3">
                {data.funnel.map((f, i) => {
                  const max = data.funnel[0].count || 1;
                  return (
                    <div key={f.stage}>
                      <div className="flex justify-between text-sm"><span>{f.stage}</span><span className="font-semibold">{f.count}</span></div>
                      <div className="mt-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                        <div className="h-2 rounded-full bg-brand-500" style={{ width: `${(f.count / max) * 100}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 card p-6">
            <h2 className="font-bold">Candidate Source</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              {data.source_report.map((s) => (
                <span key={s.source} className="badge bg-slate-100 dark:bg-slate-800">{s.source}: {s.count}</span>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Card({ title, value }) {
  return (
    <div className="card p-5">
      <p className="text-sm text-slate-500">{title} Applications</p>
      <p className="text-3xl font-extrabold">{value}</p>
    </div>
  );
}
