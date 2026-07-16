import { useEffect, useState } from "react";
import { Plus, UserCheck, Shield, Mic } from "lucide-react";
import { authService } from "../api/services";
import { useAuth } from "../contexts/AuthContext.jsx";
import { PageHeader } from "../components/dashboard/StatCard.jsx";
import { Skeleton } from "../components/Skeleton.jsx";

const roleMeta = {
  hr_admin: { label: "HR Admin", icon: Shield, color: "bg-brand-100 text-brand-700" },
  recruiter: { label: "Recruiter", icon: UserCheck, color: "bg-emerald-100 text-emerald-700" },
  interviewer: { label: "Interviewer", icon: Mic, color: "bg-amber-100 text-amber-700" },
};

export default function Recruiters() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ username: "", email: "", first_name: "", last_name: "", password: "", password2: "", role: "recruiter" });
  const [error, setError] = useState("");

  useEffect(() => {
    authService.userList().then((r) => setUsers(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const invite = async () => {
    setError("");
    try {
      await authService.register(form);
      setModalOpen(false);
      setForm({ username: "", email: "", first_name: "", last_name: "", password: "", password2: "", role: "recruiter" });
      authService.userList().then((r) => setUsers(r.data));
    } catch (e) {
      const d = e.response?.data;
      setError(typeof d === "object" ? JSON.stringify(d) : "Failed to invite.");
    }
  };

  return (
    <div>
      <PageHeader title="Recruiters & Team" subtitle={`${users.length} members`}
        action={user?.role === "hr_admin" ? <button className="btn-primary" onClick={() => setModalOpen(true)}><Plus size={16} /> Invite Member</button> : null} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)
        ) : (
          users.map((u) => {
            const meta = roleMeta[u.role] || roleMeta.recruiter;
            return (
              <div key={u.id} className="card flex items-center gap-4 p-5">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-slate-100 font-bold dark:bg-slate-800">
                  {(u.first_name?.[0] || u.username?.[0]).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{u.first_name} {u.last_name}</p>
                  <p className="truncate text-xs text-slate-400">{u.email}</p>
                  <span className={`badge mt-1 ${meta.color}`}><meta.icon size={12} /> {meta.label}</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 dark:bg-slate-900">
            <h2 className="text-lg font-bold">Invite Team Member</h2>
            {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
            <div className="mt-4 space-y-3">
              <Input label="Username" value={form.username} onChange={(v) => setForm({ ...form, username: v })} />
              <div className="grid grid-cols-2 gap-3">
                <Input label="First Name" value={form.first_name} onChange={(v) => setForm({ ...form, first_name: v })} />
                <Input label="Last Name" value={form.last_name} onChange={(v) => setForm({ ...form, last_name: v })} />
              </div>
              <Input label="Email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Password" type="password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} />
                <Input label="Confirm" type="password" value={form.password2} onChange={(v) => setForm({ ...form, password2: v })} />
              </div>
              <div>
                <label className="label">Role</label>
                <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option value="recruiter">Recruiter</option>
                  <option value="interviewer">Interviewer</option>
                  <option value="hr_admin">HR Admin</option>
                </select>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button className="btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn-primary" onClick={invite}>Invite</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Input({ label, value, onChange, type = "text" }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input className="input" type={type} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
