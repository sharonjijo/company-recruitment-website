import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Building2 } from "lucide-react";
import { departmentService } from "../api/services";
import { PageHeader } from "../components/dashboard/StatCard.jsx";
import { Skeleton } from "../components/Skeleton.jsx";

export default function DepartmentsManage() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", icon: "", head: "", is_active: true });
  const [editing, setEditing] = useState(null);

  const load = () => {
    setLoading(true);
    departmentService.list().then((r) => setDepartments(r.data)).finally(() => setLoading(false));
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const openCreate = () => { setEditing(null); setForm({ name: "", description: "", icon: "", head: "", is_active: true }); setModalOpen(true); };
  const openEdit = (d) => { setEditing(d); setForm({ name: d.name, description: d.description, icon: d.icon, head: d.head, is_active: d.is_active }); setModalOpen(true); };
  const save = async () => {
    if (editing) {
      await departmentService.update(editing.id, form);
    } else {
      await departmentService.create(form);
    }
    setModalOpen(false);
    load();
  };
  const remove = async (d) => {
    if (confirm(`Delete ${d.name}?`)) {
      await departmentService.remove(d.id);
      load();
    }
  };

  return (
    <div>
      <PageHeader title="Departments" subtitle={`${departments.length} departments`}
        action={<button className="btn-primary" onClick={openCreate}><Plus size={16} /> New Department</button>} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)
        ) : (
          departments.map((d) => (
            <div key={d.id} className="card p-5">
              <div className="flex items-center justify-between">
                <span className="text-2xl">{d.icon || "🏢"}</span>
                <div className="flex gap-1">
                  <button className="btn-ghost px-2 py-1.5" onClick={() => openEdit(d)}><Pencil size={14} /></button>
                  <button className="btn-ghost px-2 py-1.5 text-rose-600" onClick={() => remove(d)}><Trash2 size={14} /></button>
                </div>
              </div>
              <h3 className="mt-2 font-bold">{d.name}</h3>
              <p className="text-sm text-slate-500">{d.head && `Head: ${d.head}`}</p>
              <p className="mt-2 line-clamp-2 text-sm text-slate-400">{d.description}</p>
              <p className="mt-2 text-xs text-brand-600">{d.job_count} open roles</p>
            </div>
          ))
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 dark:bg-slate-900">
            <h2 className="text-lg font-bold">{editing ? "Edit" : "New"} Department</h2>
            <div className="mt-4 space-y-3">
              <Input label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
              <Input label="Head" value={form.head} onChange={(v) => setForm({ ...form, head: v })} />
              <Input label="Icon (emoji)" value={form.icon} onChange={(v) => setForm({ ...form, icon: v })} />
              <div>
                <label className="label">Description</label>
                <textarea className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Active
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button className="btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn-primary" onClick={save}>Save</button>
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
