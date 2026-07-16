import { useEffect, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Send } from "lucide-react";
import { jobService, candidateService } from "../api/services";
import { GENDERS } from "../lib/utils.js";

const empty = {
  first_name: "", last_name: "", email: "", phone: "", gender: "", date_of_birth: "",
  address: "", city: "", state: "", country: "", qualification: "", experience: 0, skills: "",
  linkedin: "", github: "", portfolio: "", cover_letter: "",
};

export default function Apply() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const jobSlug = params.get("job");

  const [job, setJob] = useState(null);
  const [form, setForm] = useState({ ...empty });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (jobSlug && jobSlug !== "undefined") {
      jobService.detail(jobSlug).then((r) => setJob(r.data)).catch(() => setJob(null));
      return;
    }
    // No valid job in the URL (e.g. /apply opened directly, or job=undefined)
    // — default to the first published job so the application is always
    // linked to a valid role.
    jobService.list({ page_size: 1 }).then((r) => {
      const first = r.data?.results?.[0];
      if (first?.slug) navigate(`/apply?job=${first.slug}`, { replace: true });
    }).catch(() => {});
  }, [jobSlug]);

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (!jobSlug || jobSlug === "undefined") {
      setError("Please select a job before applying.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await candidateService.apply({
        ...form,
        applying_job: jobSlug,
      });
      setSuccess(true);
      window.scrollTo(0, 0);
    } catch (err) {
      const res = err.response;
      const data = res?.data;
      // Prefer a clear string message from the RMS; otherwise surface the
      // first validation error. Status 404 -> "job no longer exists",
      // 400 -> "vacancy unavailable" are returned verbatim by the backend.
      let msg = "Something went wrong. Please try again.";
      if (typeof data === "string") {
        msg = data;
      } else if (data && typeof data === "object") {
        if (typeof data.detail === "string") msg = data.detail;
        else if (typeof data.message === "string") msg = data.message;
        else {
          const first = Object.values(data).find(Boolean);
          if (Array.isArray(first)) msg = first.join(", ");
          else if (typeof first === "string") msg = first;
        }
      }
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <CheckCircle2 className="mx-auto text-emerald-500" size={64} />
          <h1 className="mt-6 text-3xl font-extrabold">Application submitted!</h1>
          <p className="mt-3 text-slate-500">
            Thank you for applying{job ? ` to ${job.title}` : ""}. Our HR team will review your application shortly.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link to="/careers" className="btn-outline">Browse more jobs</Link>
            <Link to="/" className="btn-primary">Back home</Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-extrabold">Apply for this role</h1>
      <p className="mt-2 text-slate-500">
        {job ? (
          <>Applying to <span className="font-semibold text-brand-600">{job.title}</span></>
        ) : jobSlug && jobSlug !== "undefined" ? (
          "Loading job details..."
        ) : (
          "Complete the form below and we'll match you to the right team."
        )}
      </p>

      {error && (
        <div className="mt-6 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-900/30">
          <AlertCircle size={18} className="mt-0.5" /> <span>{error}</span>
        </div>
      )}

      <form onSubmit={submit} noValidate className="mt-8 card space-y-6 p-6 md:p-8">
        <FieldGroup title="Personal Information">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="First Name *" value={form.first_name} onChange={(v) => setField("first_name", v)} required />
            <Input label="Last Name *" value={form.last_name} onChange={(v) => setField("last_name", v)} required />
            <Input label="Email *" type="email" value={form.email} onChange={(v) => setField("email", v)} required />
            <Input label="Phone *" value={form.phone} onChange={(v) => setField("phone", v)} required />
            <Select label="Gender *" value={form.gender} onChange={(v) => setField("gender", v)} options={GENDERS} required />
            <Input label="Date of Birth *" type="date" value={form.date_of_birth} onChange={(v) => setField("date_of_birth", v)} required />
          </div>
        </FieldGroup>

        <FieldGroup title="Address">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input label="Address *" value={form.address} onChange={(v) => setField("address", v)} required />
            </div>
            <Input label="City *" value={form.city} onChange={(v) => setField("city", v)} required />
            <Input label="State *" value={form.state} onChange={(v) => setField("state", v)} required />
            <Input label="Country *" value={form.country} onChange={(v) => setField("country", v)} required />
          </div>
        </FieldGroup>

        <FieldGroup title="Qualifications">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Qualification *" value={form.qualification} onChange={(v) => setField("qualification", v)} required />
            <Input label="Experience (years) *" type="number" min="0" value={form.experience} onChange={(v) => setField("experience", v)} required />
            <div className="sm:col-span-2">
              <label className="label">Skills *</label>
              <input className="input" placeholder="e.g. Python, React, SQL" value={form.skills}
                onChange={(e) => setField("skills", e.target.value)} required />
            </div>
          </div>
        </FieldGroup>

        <FieldGroup title="Links (optional)">
          <div className="grid gap-4 sm:grid-cols-3">
            <Input label="LinkedIn" value={form.linkedin} onChange={(v) => setField("linkedin", v)} />
            <Input label="GitHub" value={form.github} onChange={(v) => setField("github", v)} />
            <Input label="Portfolio" value={form.portfolio} onChange={(v) => setField("portfolio", v)} />
          </div>
          <div className="mt-4">
            <label className="label">Cover Letter (optional)</label>
            <textarea className="input min-h-[120px]" value={form.cover_letter}
              onChange={(e) => setField("cover_letter", e.target.value)} />
          </div>
        </FieldGroup>

        <button type="submit" disabled={submitting} className="btn-primary w-full justify-center py-3">
          {submitting ? "Submitting..." : <>Submit Application <Send size={16} /></>}
        </button>
      </form>
    </div>
  );
}

function FieldGroup({ title, children }) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-400">{title}</h3>
      {children}
    </div>
  );
}

function Input({ label, value, onChange, type = "text", required, min }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input className="input" type={type} value={value} min={min} required={required}
        onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function Select({ label, value, onChange, options, required }) {
  return (
    <div>
      <label className="label">{label}</label>
      <select className="input" value={value} required={required} onChange={(e) => onChange(e.target.value)}>
        <option value="">Select...</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}
