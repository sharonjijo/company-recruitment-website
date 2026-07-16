import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search, RefreshCw, Trash2, CheckCircle2, UserX, Eye, ChevronLeft, ChevronRight,
} from "lucide-react";
import { candidateService, departmentService } from "../api/services";
import { PageHeader } from "../components/dashboard/StatCard.jsx";
import { TableRowSkeleton } from "../components/Skeleton.jsx";
import {
  CANDIDATE_STATUSES, SYNC_STATUSES, statusColor, syncColor, formatDateTime, timeAgo, classNames,
} from "../lib/utils.js";

export default function Candidates() {
  const [rows, setRows] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState([]);
  const [filters, setFilters] = useState({ search: "", status: "", sync_status: "", department: "", source_website: "", sort: "-applied_at", page: 1 });
  const [pagination, setPagination] = useState({ count: 0, next: null, previous: null });

  useEffect(() => {
    departmentService.list().then((r) => setDepartments(r.data)).catch(() => {});
  }, []);

  const load = () => {
    setLoading(true);
    const q = { ...filters };
    if (!q.search) delete q.search;
    if (!q.status) delete q.status;
    if (!q.sync_status) delete q.sync_status;
    if (!q.department) delete q.department;
    if (!q.source_website) delete q.source_website;
    candidateService
      .list(q)
      .then((r) => {
        setRows(r.data.results || r.data);
        setPagination({ count: r.data.count ?? r.data.length, next: r.data.next, previous: r.data.previous });
        setSelected([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [filters]);

  const setFilter = (k, v) => setFilters((f) => ({ ...f, [k]: v, page: 1 }));

  const toggleSelect = (id) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const changeStatus = async (id, status) => {
    await candidateService.update(id, { status });
    load();
  };

  const retrySync = async (id) => {
    await candidateService.retrySync(id);
    load();
  };

  const bulkStatus = async (status) => {
    if (!selected.length) return;
    await candidateService.bulkStatus(selected, status);
    load();
  };
  const bulkDelete = async () => {
    if (!selected.length || !confirm("Delete selected candidates?")) return;
    await candidateService.bulkDelete(selected);
    load();
  };

  const totalPages = Math.ceil((pagination.count || 0) / 12);

  return (
    <div>
      <PageHeader title="Candidate Management" subtitle={`${pagination.count} candidates`} />

      {/* Filters */}
      <div className="card mb-4 flex flex-wrap items-center gap-3 p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input className="input pl-9" placeholder="Search name, email, skill..."
            value={filters.search} onChange={(e) => setFilter("search", e.target.value)} />
        </div>
        <select className="input w-44" value={filters.status} onChange={(e) => setFilter("status", e.target.value)}>
          <option value="">All Statuses</option>
          {CANDIDATE_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <select className="input w-44" value={filters.sync_status} onChange={(e) => setFilter("sync_status", e.target.value)}>
          <option value="">All Sync</option>
          {SYNC_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <select className="input w-44" value={filters.department} onChange={(e) => setFilter("department", e.target.value)}>
          <option value="">All Departments</option>
          {departments.map((d) => <option key={d.id} value={d.slug}>{d.name}</option>)}
        </select>
        <input className="input w-56" placeholder="Filter by source website..."
          value={filters.source_website} onChange={(e) => setFilter("source_website", e.target.value)} />
        <select className="input w-44" value={filters.sort} onChange={(e) => setFilter("sort", e.target.value)}>
          <option value="-applied_at">Newest</option>
          <option value="applied_at">Oldest</option>
          <option value="first_name">Name A-Z</option>
        </select>
      </div>

      {/* Bulk actions */}
      {selected.length > 0 && (
        <div className="card mb-4 flex flex-wrap items-center gap-2 bg-brand-50 p-3 dark:bg-brand-900/20">
          <span className="text-sm font-semibold">{selected.length} selected</span>
          <select className="input w-48" defaultValue="" onChange={(e) => { if (e.target.value) { bulkStatus(e.target.value); e.target.value = ""; } }}>
            <option value="">Change status...</option>
            {CANDIDATE_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <button className="btn-outline" onClick={bulkDelete}><Trash2 size={15} /> Delete</button>
          <button className="btn-ghost" onClick={() => setSelected([])}>Clear</button>
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800">
              <tr>
                <th className="p-3"><input type="checkbox" onChange={(e) => setSelected(e.target.checked ? rows.map((r) => r.id) : [])} /></th>
                <th className="p-3">Candidate</th>
                <th className="p-3">Job</th>
                <th className="p-3">Source</th>
                <th className="p-3">Status</th>
                <th className="p-3">Sync</th>
                <th className="p-3">Applied</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}><td colSpan={8}><TableRowSkeleton /></td></tr>
                ))
              ) : rows.length ? (
                rows.map((c) => (
                  <tr key={c.id} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="p-3"><input type="checkbox" checked={selected.includes(c.id)} onChange={() => toggleSelect(c.id)} /></td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className="grid h-8 w-8 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                          {c.first_name?.[0]}{c.last_name?.[0]}
                        </div>
                        <div>
                          <p className="font-semibold">{c.full_name}</p>
                          <p className="text-xs text-slate-400">{c.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-slate-500">{c.applying_job_title || "-"}</td>
                    <td className="p-3">
                      {c.source_website ? (
                        <a href={c.source_website} target="_blank" rel="noreferrer"
                          className="text-xs font-medium text-brand-600 hover:underline">
                          {c.source_website.replace(/^https?:\/\//, "")}
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">{c.source || "website"}</span>
                      )}
                    </td>
                    <td className="p-3">
                      <select
                        className={classNames("rounded-lg border-0 text-xs font-medium", statusColor(c.status))}
                        value={c.status}
                        onChange={(e) => changeStatus(c.id, e.target.value)}
                      >
                        {CANDIDATE_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                    </td>
                    <td className="p-3">
                      <span className={`badge ${syncColor(c.sync_status)}`}>
                        {c.sync_status_display}
                        {c.sync_status === "failed" && (
                          <button onClick={() => retrySync(c.id)} title="Retry"><RefreshCw size={11} /></button>
                        )}
                      </span>
                    </td>
                    <td className="p-3 text-slate-400">{timeAgo(c.applied_at)}</td>
                    <td className="p-3">
                      <div className="flex justify-end gap-1">
                        <Link to={`/dashboard/candidates/${c.id}`} className="btn-ghost px-2 py-1.5" title="View"><Eye size={15} /></Link>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={8} className="p-8 text-center text-slate-500">No candidates found.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 p-3 dark:border-slate-800">
            <span className="text-xs text-slate-400">Page {filters.page} of {totalPages}</span>
            <div className="flex gap-1">
              <button className="btn-outline px-2 py-1.5" disabled={!pagination.previous} onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}><ChevronLeft size={15} /></button>
              <button className="btn-outline px-2 py-1.5" disabled={!pagination.next} onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}><ChevronRight size={15} /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
