import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { jobService } from "../api/services";
import JobCard from "../components/JobCard.jsx";
import { JobCardSkeleton } from "../components/Skeleton.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { SearchX } from "lucide-react";

export default function Careers() {
  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState(null);
  const [loading, setLoading] = useState(true);
  const [params, setParams] = useState({
    search: "",
    department: "",
    location: "",
    employment_type: "",
    experience: "",
    page: 1,
  });
  const [pagination, setPagination] = useState({ count: 0, next: null, previous: null });

  useEffect(() => {
    jobService.filters().then((r) => setFilters(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const query = { ...params };
    if (!query.search) delete query.search;
    if (!query.department) delete query.department;
    if (!query.location) delete query.location;
    if (!query.employment_type) delete query.employment_type;
    if (!query.experience) delete query.experience;
    jobService
      .list(query)
      .then((r) => {
        setJobs(r.data.results || r.data);
        setPagination({
          count: r.data.count ?? r.data.length,
          next: r.data.next,
          previous: r.data.previous,
        });
      })
      .finally(() => setLoading(false));
  }, [params]);

  const update = (key, value) => setParams((p) => ({ ...p, [key]: value, page: 1 }));
  const totalPages = Math.ceil((pagination.count || 0) / 12);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold">Open Careers</h1>
        <p className="mt-2 text-slate-500">Find your next role and apply directly.</p>
      </div>

      {/* Search + Filters */}
      <div className="mt-8 card p-5">
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              className="input pl-10"
              placeholder="Search jobs, skills, keywords..."
              value={params.search}
              onChange={(e) => update("search", e.target.value)}
            />
          </div>
          <select className="input lg:w-48" value={params.department} onChange={(e) => update("department", e.target.value)}>
            <option value="">All Departments</option>
            {(filters?.departments ?? []).map((d) => (
              <option key={d.id} value={d.slug}>{d.name}</option>
            ))}
          </select>
          <select className="input lg:w-44" value={params.location} onChange={(e) => update("location", e.target.value)}>
            <option value="">All Locations</option>
            {(filters?.locations ?? []).map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
          <select className="input lg:w-44" value={params.employment_type} onChange={(e) => update("employment_type", e.target.value)}>
            <option value="">All Types</option>
            {(filters?.employment_types ?? []).map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
          <select className="input lg:w-44" value={params.experience} onChange={(e) => update("experience", e.target.value)}>
            <option value="">All Experience</option>
            {(filters?.experience_levels ?? []).map((x) => (
              <option key={x.value} value={x.value}>{x.label}</option>
            ))}
          </select>
        </div>
      </div>

      <p className="mt-4 text-sm text-slate-500">{pagination.count} jobs found</p>

      {/* Results */}
      <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => <JobCardSkeleton key={i} />)
        ) : jobs.length ? (
          jobs.map((j) => <JobCard key={j.id} job={j} />)
        ) : (
          <div className="col-span-full">
            <EmptyState
              icon={SearchX}
              title="No jobs match your filters"
              description="Try adjusting your search or filters to see more results."
              action={
                <button
                  className="btn-outline"
                  onClick={() => setParams({ search: "", department: "", location: "", employment_type: "", experience: "", page: 1 })}
                >
                  Clear filters
                </button>
              }
            />
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          <button
            className="btn-outline"
            disabled={!pagination.previous}
            onClick={() => setParams((p) => ({ ...p, page: p.page - 1 }))}
          >
            Prev
          </button>
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              onClick={() => setParams((p) => ({ ...p, page: i + 1 }))}
              className={`btn ${params.page === i + 1 ? "bg-brand-600 text-white" : "btn-outline"}`}
            >
              {i + 1}
            </button>
          ))}
          <button
            className="btn-outline"
            disabled={!pagination.next}
            onClick={() => setParams((p) => ({ ...p, page: p.page + 1 }))}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
