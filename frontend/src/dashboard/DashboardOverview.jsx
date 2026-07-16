import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users, CalendarDays, Briefcase, UserCheck, CalendarClock, Send, TrendingUp, ArrowRight,
} from "lucide-react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell,
} from "recharts";
import { dashboardService } from "../api/services";
import { StatCard, PageHeader } from "../components/dashboard/StatCard.jsx";
import { statusColor, formatDateTime, timeAgo } from "../lib/utils.js";

export default function DashboardOverview() {
  const [data, setData] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([dashboardService.overview(), dashboardService.analytics()])
      .then(([o, a]) => {
        setData(o.data);
        setAnalytics(a.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return <div className="grid gap-4 md:grid-cols-4"><div className="h-28 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-700" /></div>;
  }

  const apps = data.applications;
  const pieData = analytics.status_breakdown.filter((s) => s.count > 0);
  const PIE_COLORS = ["#6366f1", "#0ea5e9", "#a855f7", "#f59e0b", "#f97316", "#14b8a6", "#10b981", "#f43f5e", "#22c55e"];

  return (
    <div>
      <PageHeader title="Dashboard Overview" subtitle="Real-time recruitment metrics" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} title="Today's Applications" value={apps.today} accent="brand" sub={`${apps.weekly} this week`} />
        <StatCard icon={CalendarDays} title="Weekly Applications" value={apps.weekly} accent="sky" />
        <StatCard icon={TrendingUp} title="Monthly Applications" value={apps.monthly} accent="emerald" />
        <StatCard icon={Briefcase} title="Active Jobs" value={data.active_jobs} accent="amber" />
        <StatCard icon={UserCheck} title="Shortlisted" value={data.shortlisted_candidates} accent="brand" />
        <StatCard icon={CalendarClock} title="Interviews Scheduled" value={data.interview_scheduled} accent="amber" />
        <StatCard icon={Send} title="Offers Sent" value={data.offers_sent} accent="emerald" />
        <StatCard icon={Users} title="Joined" value={data.joined} accent="rose" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Recent applications */}
        <div className="card lg:col-span-2 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">Recent Applications</h2>
            <Link to="/dashboard/candidates" className="text-sm font-semibold text-brand-600">View all →</Link>
          </div>
          <div className="mt-4 space-y-3">
            {data.recent_applications.map((c) => (
              <Link
                key={c.id}
                to={`/dashboard/candidates/${c.id}`}
                className="flex items-center justify-between rounded-xl border border-slate-100 p-3 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50"
              >
                <div className="flex items-center gap-3">
                  <div className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 font-bold text-brand-700">
                    {c.first_name?.[0]}{c.last_name?.[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{c.full_name}</p>
                    <p className="text-xs text-slate-500">{c.applying_job_title || "General"}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`badge ${statusColor(c.status)}`}>{c.status_display}</span>
                  <p className="mt-1 text-xs text-slate-400">{timeAgo(c.applied_at)}</p>
                </div>
              </Link>
            ))}
            {data.recent_applications.length === 0 && (
              <p className="text-sm text-slate-500">No applications yet.</p>
            )}
          </div>
        </div>

        {/* Status breakdown */}
        <div className="card p-6">
          <h2 className="font-bold">Candidate Status</h2>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="count" nameKey="label" innerRadius={45} outerRadius={80} paddingAngle={3}>
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Monthly trend */}
      <div className="card mt-6 p-6">
        <h2 className="font-bold">Applications (Last 12 Months)</h2>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={analytics.monthly_applications}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" fontSize={12} />
              <YAxis allowDecimals={false} fontSize={12} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#4f46e5" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
