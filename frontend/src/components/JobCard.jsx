import { Link } from "react-router-dom";
import { MapPin, Briefcase, Clock, DollarSign, ArrowRight } from "lucide-react";
import { formatDate } from "../lib/utils.js";

export default function JobCard({ job }) {
  return (
    <div className="card group flex flex-col p-5 transition-all hover:-translate-y-1 hover:shadow-lg">
      <div className="mb-3 flex items-center justify-between">
        <span className="badge bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
          {job.department?.name || "General"}
        </span>
        {job.is_featured && (
          <span className="badge bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
            Featured
          </span>
        )}
      </div>

      <Link to={`/jobs/${job.slug}`} className="text-lg font-bold line-clamp-1 hover:text-brand-600">
        {job.title}
      </Link>

      <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1.5"><MapPin size={14} /> {job.location}</span>
        <span className="flex items-center gap-1.5"><Briefcase size={14} /> {job.employment_type_display}</span>
        <span className="flex items-center gap-1.5"><Clock size={14} /> {job.experience_display}</span>
        <span className="flex items-center gap-1.5"><DollarSign size={14} /> {job.salary_display}</span>
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
        {job.short_description}
      </p>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
        <span className="text-xs text-slate-400">Posted {formatDate(job.posted_date)}</span>
        <Link
          to={`/apply?job=${job.slug}`}
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 group-hover:gap-2 transition-all"
        >
          Apply <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
}
