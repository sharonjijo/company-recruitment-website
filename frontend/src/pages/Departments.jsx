import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Building2, ArrowRight, Users } from "lucide-react";
import { departmentService } from "../api/services";
import { Skeleton } from "../components/Skeleton.jsx";

export default function Departments() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    departmentService
      .list()
      .then((r) => setDepartments(r.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold">Our Departments</h1>
        <p className="mt-2 text-slate-500">Explore teams where you can make an impact.</p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-40 w-full rounded-2xl" />)
          : departments.map((d) => (
              <div key={d.id} className="card p-6">
                <div className="flex items-center gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-2xl dark:bg-brand-900/40">
                    {d.icon || "🏢"}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold">{d.name}</h3>
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <Users size={12} /> {d.job_count} open roles
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 line-clamp-3">{d.description}</p>
                <Link
                  to={`/careers?department=${d.slug}`}
                  className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600"
                >
                  View jobs <ArrowRight size={14} />
                </Link>
              </div>
            ))}
      </div>
    </div>
  );
}
