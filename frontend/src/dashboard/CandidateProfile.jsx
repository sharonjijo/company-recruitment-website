import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, RefreshCw, Save, Mail, Phone, MapPin, Briefcase, CalendarDays, Globe } from "lucide-react";
import { candidateService, interviewService } from "../api/services";
import { PageHeader } from "../components/dashboard/StatCard.jsx";
import { Skeleton } from "../components/Skeleton.jsx";
import { CANDIDATE_STATUSES, statusColor, syncColor, formatDate, formatDateTime } from "../lib/utils.js";

export default function CandidateProfile() {
  const { id } = useParams();
  const [c, setC] = useState(null);
  const [interviews, setInterviews] = useState([]);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    candidateService.detail(id).then((r) => { setC(r.data); setNotes(r.data.internal_notes || ""); })
      .finally(() => setLoading(false));
    interviewService.list({ candidate: id }).then((r) => setInterviews(r.data.results || r.data)).catch(() => {});
  }, [id]);

  if (loading) return <div className="space-y-4"><Skeleton className="h-40 w-full" /><Skeleton className="h-60 w-full" /></div>;
  if (!c) return <div className="text-center py-20">Candidate not found.</div>;

  const saveNotes = async () => {
    setSaving(true);
    await candidateService.update(c.id, { internal_notes: notes });
    setC({ ...c, internal_notes: notes });
    setSaving(false);
  };

  const changeStatus = async (status) => {
    await candidateService.update(c.id, { status });
    setC({ ...c, status });
  };

  const retrySync = async () => {
    await candidateService.retrySync(c.id);
    setC({ ...c, sync_status: "syncing" });
  };

  return (
    <div>
      <Link to="/dashboard/candidates" className="mb-4 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-brand-600">
        <ArrowLeft size={16} /> Back to candidates
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: profile */}
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="grid h-16 w-16 place-items-center rounded-2xl bg-brand-100 text-2xl font-bold text-brand-700">
                  {c.first_name?.[0]}{c.last_name?.[0]}
                </div>
                <div>
                  <h1 className="text-2xl font-extrabold">{c.full_name}</h1>
                  <p className="text-slate-500">{c.applying_job_title || "General Application"}</p>
                </div>
              </div>
              <span className={`badge ${statusColor(c.status)}`}>{c.status_display}</span>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Info icon={Mail} label="Email" value={c.email} />
              <Info icon={Phone} label="Phone" value={c.phone} />
              <Info icon={MapPin} label="Location" value={`${c.city}, ${c.state}, ${c.country}`} />
              <Info icon={Briefcase} label="Experience" value={`${c.experience} yrs`} />
              <Info icon={CalendarDays} label="Date of Birth" value={formatDate(c.date_of_birth)} />
              <Info icon={Globe} label="Source" value={c.source_website || c.source || "website"} link={c.source_website || null} />
              <Info icon={Briefcase} label="Qualification" value={c.qualification} />
            </div>

            <div className="mt-4">
              <h3 className="text-sm font-bold uppercase text-slate-400">Skills</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {c.skills?.split(",").map((s) => <span key={s} className="badge bg-slate-100 dark:bg-slate-800">{s.trim()}</span>)}
              </div>
            </div>

            {c.cover_letter && (
              <div className="mt-4">
                <h3 className="text-sm font-bold uppercase text-slate-400">Cover Letter</h3>
                <p className="mt-2 whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">{c.cover_letter}</p>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              {c.linkedin && <a href={c.linkedin} target="_blank" rel="noreferrer" className="btn-outline text-xs">LinkedIn</a>}
              {c.github && <a href={c.github} target="_blank" rel="noreferrer" className="btn-outline text-xs">GitHub</a>}
              {c.portfolio && <a href={c.portfolio} target="_blank" rel="noreferrer" className="btn-outline text-xs">Portfolio</a>}
            </div>
          </div>

          {/* Internal notes */}
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">Internal Notes</h3>
              <button className="btn-outline text-xs" onClick={saveNotes} disabled={saving}><Save size={14} /> {saving ? "Saving..." : "Save"}</button>
            </div>
            <textarea className="input mt-3 min-h-[120px]" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
        </div>

        {/* Right: actions + sync + interviews */}
        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="font-bold">Update Status</h3>
            <select className="input mt-3" value={c.status} onChange={(e) => changeStatus(e.target.value)}>
              {CANDIDATE_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>

          <div className="card p-6">
            <h3 className="font-bold">RMS Synchronization</h3>
            <div className="mt-3 flex items-center gap-2">
              <span className={`badge ${syncColor(c.sync_status)}`}>{c.sync_status_display}</span>
            </div>
            {c.rms_id && <p className="mt-2 text-xs text-slate-400">RMS ID: {c.rms_id}</p>}
            {c.sync_status === "failed" && (
              <button className="btn-outline mt-3 w-full justify-center text-xs" onClick={retrySync}>
                <RefreshCw size={14} /> Retry Sync
              </button>
            )}
          </div>

          <div className="card p-6">
            <h3 className="font-bold">Interviews</h3>
            <div className="mt-3 space-y-2">
              {interviews.length ? (
                interviews.map((iv) => (
                  <div key={iv.id} className="rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                    <p className="text-sm font-semibold">{iv.interview_type_display}</p>
                    <p className="text-xs text-slate-400">{formatDateTime(iv.scheduled_at)} · {iv.status_display}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">No interviews scheduled.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Info({ icon: Icon, label, value, link }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <Icon size={15} className="text-slate-400" />
      <div>
        <span className="block text-xs text-slate-400">{label}</span>
        {link ? (
          <a href={link} target="_blank" rel="noreferrer" className="font-medium text-brand-600 hover:underline">{value || "-"}</a>
        ) : (
          <span className="font-medium">{value || "-"}</span>
        )}
      </div>
    </div>
  );
}
