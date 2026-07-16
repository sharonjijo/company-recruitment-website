import { useEffect, useState } from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from "recharts";
import { dashboardService } from "../api/services";
import { PageHeader } from "../components/dashboard/StatCard.jsx";
import { Skeleton } from "../components/Skeleton.jsx";

const COLORS = ["#6366f1", "#0ea5e9", "#a855f7", "#f59e0b", "#f97316", "#14b8a6", "#10b981", "#f43f5e", "#22c55e"];

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.analytics().then((r) => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading || !data) return <Skeleton className="h-96 w-full rounded-2xl" />;

  return (
    <div>
      <PageHeader title="Analytics" subtitle="Deep dive into your hiring pipeline" />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-bold">Candidate Status Breakdown</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.status_breakdown.filter((s) => s.count > 0)} dataKey="count" nameKey="label" innerRadius={50} outerRadius={95} label>
                  {data.status_breakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-bold">Synchronization Status</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.sync_breakdown} dataKey="count" nameKey="label" innerRadius={50} outerRadius={95} label>
                  {data.sync_breakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-bold">Applications Over Time</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.monthly_applications}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" fontSize={11} />
                <YAxis allowDecimals={false} fontSize={12} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#4f46e5" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-bold">Top Jobs by Applications</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.job_wise.slice(0, 8)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" allowDecimals={false} fontSize={12} />
                <YAxis type="category" dataKey="job" fontSize={10} width={130} />
                <Tooltip />
                <Bar dataKey="count" fill="#0ea5e9" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-6 card p-6">
        <h2 className="font-bold">Recruitment Funnel</h2>
        <div className="mt-4 space-y-3">
          {data.funnel.map((f, i) => {
            const max = data.funnel[0].count || 1;
            return (
              <div key={f.stage}>
                <div className="flex justify-between text-sm"><span>{f.stage}</span><span className="font-semibold">{f.count}</span></div>
                <div className="mt-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                  <div className="h-2 rounded-full bg-gradient-to-r from-brand-500 to-sky-400" style={{ width: `${(f.count / max) * 100}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
