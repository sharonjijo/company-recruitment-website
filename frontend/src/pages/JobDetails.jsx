import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  MapPin, Briefcase, Clock, DollarSign, GraduationCap, CalendarDays, ArrowLeft, CheckCircle2,
} from "lucide-react";
import { jobService } from "../api/services";
import { formatDate } from "../lib/utils.js";
import { Skeleton } from "../components/Skeleton.jsx";

export default function JobDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    jobService
      .detail(slug)
      .then((r) => setJob(r.data))
      .catch(() => setJob(null))
      .finally(() => setLoading(false));
    jobService.incrementViews(slug);
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 space-y-4">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-3xl font-bold">Job not found</h1>
        <Link to="/careers" className="btn-primary mt-6">Back to Careers</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <button onClick={() => navigate(-1)} className="mb-6 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-brand-600">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="card p-8">
            <span className="badge bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
              {job.department?.name}
            </span>
            <h1 className="mt-3 text-3xl font-extrabold">{job.title}</h1>

            <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5"><MapPin size={15} /> {job.location}{job.remote ? " (Remote)" : ""}</span>
              <span className="flex items-center gap-1.5"><Briefcase size={15} /> {job.employment_type_display}</span>
              <span className="flex items-center gap-1.5"><Clock size={15} /> {job.experience_display}</span>
              <span className="flex items-center gap-1.5"><DollarSign size={15} /> {job.salary_display}</span>
              <span className="flex items-center gap-1.5"><CalendarDays size={15} /> Posted {formatDate(job.posted_date)}</span>
            </div>

            <hr className="my-6 border-slate-100 dark:border-slate-800" />

            <Section title="Job Description">
              <p className="whitespace-pre-line text-slate-600 dark:text-slate-300">{job.description}</p>
            </Section>

            {job.responsibilities_list?.length > 0 && (
              <Section title="Responsibilities">
                <BulletList items={job.responsibilities_list} />
              </Section>
            )}

            {job.requirements_list?.length > 0 && (
              <Section title="Requirements">
                <BulletList items={job.requirements_list} />
              </Section>
            )}

            {job.skills_list?.length > 0 && (
              <Section title="Skills Required">
                <div className="flex flex-wrap gap-2">
                  {job.skills_list.map((s) => (
                    <span key={s} className="badge bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">{s}</span>
                  ))}
                </div>
              </Section>
            )}

            {job.benefits_list?.length > 0 && (
              <Section title="Benefits">
                <BulletList items={job.benefits_list} />
              </Section>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-4">
          <div className="card sticky top-24 p-6">
            <h3 className="font-semibold">Job Summary</h3>
            <dl className="mt-4 space-y-3 text-sm">
              <Row icon={Briefcase} label="Department" value={job.department?.name} />
              <Row icon={Clock} label="Experience" value={job.experience_display} />
              <Row icon={GraduationCap} label="Employment" value={job.employment_type_display} />
              <Row icon={DollarSign} label="Salary" value={job.salary_display} />
              <Row icon={CalendarDays} label="Posted" value={formatDate(job.posted_date)} />
              {job.working_hours && <Row icon={Clock} label="Hours" value={job.working_hours} />}
            </dl>
            <Link to={`/apply?job=${job.external_job_id || job.slug}`} className="btn-primary mt-6 w-full justify-center">
              Apply Now
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="mt-6">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function BulletList({ items }) {
  return (
    <ul className="space-y-2">
      {items.map((i, idx) => (
        <li key={idx} className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-brand-500" />
          <span>{i}</span>
        </li>
      ))}
    </ul>
  );
}

function Row({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="flex items-center gap-2 text-slate-500"><Icon size={15} /> {label}</dt>
      <dd className="font-medium text-right">{value}</dd>
    </div>
  );
}
