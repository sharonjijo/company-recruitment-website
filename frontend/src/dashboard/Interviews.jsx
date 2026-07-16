import { useEffect, useState } from "react";
import { Plus, CalendarDays, Video, Phone, MapPin, Clock } from "lucide-react";
import { interviewService, candidateService } from "../api/services";
import { useAuth } from "../contexts/AuthContext.jsx";
import { PageHeader } from "../components/dashboard/StatCard.jsx";
import { Skeleton } from "../components/Skeleton.jsx";
import { formatDateTime, timeAgo } from "../lib/utils.js";

const typeIcons = { phone: Phone, video: Video, onsite: MapPin, technical: Video, hr: Phone };

export default function Interviews() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ candidate: "", interview_type: "video", scheduled_at: "", duration_minutes: 45, location: "", meeting_link: "", notes: "" });

  const load = () => {
    setLoading(true);
    interviewService.list().then((r) => setList(r.data.results || r.data)).finally(() => setLoading(false));
  };
  useEffect(() => {
    load();
    candidateService.list({ page_size: 200 }).then((r) => setCandidates(r.data.results || r.data)).catch(() => {});
  }, []);

  const isInterviewer = user?.role === "interviewer";

  const schedule = async () => {
    await interviewService.create({ ...form, created_by: user?.id });
    setModalOpen(false);
    setForm({ candidate: "", interview_type: "video", scheduled_at: "", duration_minutes: 45, location: "", meeting_link: "", notes: "" });
    load();
  };

  return (
    <div>
      <PageHeader title="Interviews" subtitle={`${list.length} scheduled`}
        action={!isInterviewer && <button className="btn-primary" onClick={() => setModalOpen(true)}><Plus size={16} /> Schedule</button>} />

      {isInterviewer && (
        <div className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-700 dark:bg-amber-900/30">
          You are viewing interviews as an interviewer. Submit feedback after each interview.
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)
        ) : (
          list.map((iv) => {
            const Icon = typeIcons[iv.interview_type] || Video;
            return (
              <div key={iv.id} className="card p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/40">
                      <Icon size={18} />
                    </div>
                    <div>
                      <p className="font-semibold">{iv.candidate_detail?.full_name}</p>
                      <p className="text-xs text-slate-400">{iv.interview_type_display}</p>
                    </div>
                  </div>
                  <span className={`badge ${iv.status === "completed" ? "bg-emerald-100 text-emerald-700" : iv.status === "cancelled" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700"}`}>
                    {iv.status_display}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                  <CalendarDays size={15} /> {formatDateTime(iv.scheduled_at)}
                  <Clock size={15} className="ml-2" /> {iv.duration_minutes}m
                </div>
                {iv.meeting_link && <a href={iv.meeting_link} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-brand-600">Join meeting →</a>}
                {isInterviewer && iv.status !== "completed" && (
                  <button className="btn-outline mt-3 w-full justify-center text-xs"
                    onClick={() => {
                      const fb = prompt("Feedback:");
                      const rt = prompt("Rating (1-5):");
                      interviewService.feedback(iv.id, { feedback: fb, rating: rt });
                      load();
                    }}>
                    Submit Feedback
                  </button>
                )}
              </div>
            );
          })
        )}
        {!loading && list.length === 0 && <p className="text-slate-500">No interviews scheduled.</p>}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 dark:bg-slate-900">
            <h2 className="text-lg font-bold">Schedule Interview</h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="label">Candidate</label>
                <select className="input" value={form.candidate} onChange={(e) => setForm({ ...form, candidate: e.target.value })}>
                  <option value="">Select...</option>
                  {candidates.map((c) => <option key={c.id} value={c.id}>{c.full_name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Type</label>
                  <select className="input" value={form.interview_type} onChange={(e) => setForm({ ...form, interview_type: e.target.value })}>
                    {["phone", "video", "onsite", "technical", "hr"].map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Duration (min)</label>
                  <input type="number" className="input" value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="label">Scheduled At</label>
                <input type="datetime-local" className="input" value={form.scheduled_at} onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} />
              </div>
              <Input label="Location / Link" value={form.meeting_link || form.location} onChange={(v) => setForm({ ...form, meeting_link: v, location: v })} />
              <div>
                <label className="label">Notes</label>
                <textarea className="input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button className="btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn-primary" onClick={schedule}>Schedule</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Input({ label, value, onChange }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input className="input" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
