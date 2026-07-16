import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Eye, EyeOff, Briefcase, MapPin } from "lucide-react";
import { jobService, departmentService } from "../api/services";
import { PageHeader } from "../components/dashboard/StatCard.jsx";
import { TableRowSkeleton } from "../components/Skeleton.jsx";
import { EMPLOYMENT_TYPES, EXPERIENCE_LEVELS } from "../lib/utils.js";

const emptyJob = {
  title: "", department: "", location: "", remote: false, employment_type: "full_time",
  experience: "mid", salary_min: "", salary_max: "", short_description: "", description: "",
  responsibilities: "", requirements: "", benefits: "", skills_required: "", working_hours: "", is_featured: false,
};

export default function JobsManage() {
  const [jobs, setJobs] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyJob);

  const load = () => {
    setLoading(true);
    Promise.all([jobService.list({ page_size: 100 }), departmentService.list()])
      .then(([j, d]) => {
        setJobs(j.data.results || j.data);
        setDepartments(d.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const openCreate = () => { setEditing(null); setForm(emptyJob); setModalOpen(true); };
  const openEdit = (job) => {
    setEditing(job);
    setForm({
      title: job.title, department: job.department?.id, location: job.location, remote: job.remote,
      employment_type: job.employment_type, experience: job.experience,
      salary_min: job.salary_min || "", salary_max: job.salary_max || "",
      short_description: job.short_description, description: job.description,
      responsibilities: job.responsibilities, requirements: job.requirements,
      benefits: job.benefits, skills_required: job.skills_required,
      working_hours: job.working_hours, is_featured: job.is_featured,
    });
    setModalOpen(true);
  };

  const save = async () => {
    const payload = { ...form };
    if (editing) await jobService.update(editing.slug, payload);
    else await jobService.create(payload);
    setModalOpen(false);
    load();
  };

  const publish = async (job) => { await jobService.publish(job.slug); load(); };
  const closeJob = async (job) => { await jobService.close(job.slug); load(); };
  const remove = async (job) => {
    if (confirm(`Delete "${job.title}"?`)) { await jobService.remove(job.slug); load(); }
  };

  return (
    <div>
      <PageHeader title="Job Management" subtitle={`${jobs.length} jobs`}
        action={<button className="btn-primary" onClick={openCreate}><Plus size={16} /> New Job</button>} />

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500 dark:bg-slate-800">
              <tr>
                <th className="p-3">Title</th>
                <th className="p-3">Department</th>
                <th className="p-3">Location</th>
                <th className="p-3">Status</th>
                <th className="p-3">Applications</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => <tr key={i}><td colSpan={6}><TableRowSkeleton /></td></tr>)
              ) : jobs.length ? (
                jobs.map((j) => (
                  <tr key={j.id} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="p-3 font-semibold">{j.title}</td>
                    <td className="p-3 text-slate-500">{j.department?.name}</td>
                    <td className="p-3 text-slate-500">{j.location}</td>
                    <td className="p-3">
                      <span className={`badge ${j.status === "published" ? "bg-emerald-100 text-emerald-700" : j.status === "closed" ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-600"}`}>
                        {j.status}
                      </span>
                    </td>
                    <td className="p-3">{j.application_count || 0}</td>
                    <td className="p-3">
                      <div className="flex justify-end gap-1">
                        <button className="btn-ghost px-2 py-1.5" onClick={() => openEdit(j)}><Pencil size={15} /></button>
                        {j.status !== "published" ? (
                          <button className="btn-ghost px-2 py-1.5" title="Publish" onClick={() => publish(j)}><Eye size={15} /></button>
                        ) : (
                          <button className="btn-ghost px-2 py-1.5" title="Close" onClick={() => closeJob(j)}><EyeOff size={15} /></button>
                        )}
                        <button className="btn-ghost px-2 py-1.5 text-rose-600" onClick={() => remove(j)}><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={6} className="p-8 text-center text-slate-500">No jobs yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 dark:bg-slate-900">
            <h2 className="text-lg font-bold">{editing ? "Edit Job" : "Create Job"}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Title *" value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
              <Field label="Department *" select options={departments.map((d) => ({ value: d.id, label: d.name }))} value={form.department} onChange={(v) => setForm({ ...form, department: v })} />
              <Field label="Location *" value={form.location} onChange={(v) => setForm({ ...form, location: v })} />
              <Field label="Working Hours" value={form.working_hours} onChange={(v) => setForm({ ...form, working_hours: v })} />
              <Field label="Employment Type" select options={EMPLOYMENT_TYPES} value={form.employment_type} onChange={(v) => setForm({ ...form, employment_type: v })} />
              <Field label="Experience" select options={EXPERIENCE_LEVELS} value={form.experience} onChange={(v) => setForm({ ...form, experience: v })} />
              <Field label="Salary Min" type="number" value={form.salary_min} onChange={(v) => setForm({ ...form, salary_min: v })} />
              <Field label="Salary Max" type="number" value={form.salary_max} onChange={(v) => setForm({ ...form, salary_max: v })} />
            </div>
            <div className="mt-4">
              <label className="label">Short Description</label>
              <textarea className="input" value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} />
            </div>
            <div className="mt-4">
              <label className="label">Full Description</label>
              <textarea className="input min-h-[100px]" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Responsibilities (one per line)" textarea value={form.responsibilities} onChange={(v) => setForm({ ...form, responsibilities: v })} />
              <Field label="Requirements (one per line)" textarea value={form.requirements} onChange={(v) => setForm({ ...form, requirements: v })} />
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Benefits (one per line)" textarea value={form.benefits} onChange={(v) => setForm({ ...form, benefits: v })} />
              <Field label="Skills (comma separated)" value={form.skills_required} onChange={(v) => setForm({ ...form, skills_required: v })} />
            </div>
            <label className="mt-4 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
              Featured on homepage
            </label>

            <div className="mt-6 flex justify-end gap-2">
              <button className="btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn-primary" onClick={save}>Save Job</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, select, options, type = "text", textarea }) {
  return (
    <div className={textarea ? "sm:col-span-2" : ""}>
      <label className="label">{label}</label>
      {select ? (
        <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">Select...</option>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : textarea ? (
        <textarea className="input" value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className="input" type={type} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}
