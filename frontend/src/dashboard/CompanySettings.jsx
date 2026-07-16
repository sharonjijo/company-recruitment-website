import { useEffect, useState } from "react";
import { Save, Upload, Palette, Mail, Phone, MapPin } from "lucide-react";
import { settingsService } from "../api/services";
import client from "../api/client.js";
import { PageHeader } from "../components/dashboard/StatCard.jsx";
import { Skeleton } from "../components/Skeleton.jsx";

const initial = {
  company_name: "", tagline: "", contact_email: "", contact_phone: "", address: "",
  primary_color: "#4f46e5", secondary_color: "#0ea5e9", accent_color: "#f59e0b",
  social_facebook: "", social_twitter: "", social_linkedin: "", social_instagram: "",
  footer_text: "", privacy_policy: "", terms_conditions: "", about_us: "",
};

export default function CompanySettings() {
  const [form, setForm] = useState(initial);
  const [logo, setLogo] = useState(null);
  const [hero, setHero] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    settingsService.get().then((r) => setForm({ ...initial, ...r.data })).finally(() => setLoading(false));
  }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    setSaving(true);
    setSaved(false);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (v !== null && v !== undefined) fd.append(k, v);
    });
    if (logo) fd.append("logo", logo);
    if (hero) fd.append("hero_banner", hero);
    try {
      await client.patch("/settings/company/", fd);
      setSaved(true);
    } finally {
      setSaving(false);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  if (loading) return <Skeleton className="h-96 w-full rounded-2xl" />;

  return (
    <div>
      <PageHeader title="Company Settings" subtitle="Customize your public website"
        action={<button className="btn-primary" onClick={save} disabled={saving}><Save size={16} /> {saved ? "Saved!" : saving ? "Saving..." : "Save Settings"}</button>} />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card space-y-4 p-6">
          <h2 className="font-bold">General</h2>
          <Field label="Company Name" value={form.company_name} onChange={(v) => set("company_name", v)} />
          <Field label="Tagline" value={form.tagline} onChange={(v) => set("tagline", v)} />
          <Field label="About Us" textarea value={form.about_us} onChange={(v) => set("about_us", v)} />
          <Field label="Footer Text" textarea value={form.footer_text} onChange={(v) => set("footer_text", v)} />
        </div>

        <div className="card space-y-4 p-6">
          <h2 className="flex items-center gap-2 font-bold"><Palette size={18} className="text-brand-600" /> Branding</h2>
          <div className="grid grid-cols-3 gap-3">
            <ColorField label="Primary" value={form.primary_color} onChange={(v) => set("primary_color", v)} />
            <ColorField label="Secondary" value={form.secondary_color} onChange={(v) => set("secondary_color", v)} />
            <ColorField label="Accent" value={form.accent_color} onChange={(v) => set("accent_color", v)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FileField label="Logo" file={logo} setFile={setLogo} />
            <FileField label="Hero Banner" file={hero} setFile={setHero} />
          </div>
        </div>

        <div className="card space-y-4 p-6">
          <h2 className="flex items-center gap-2 font-bold"><Mail size={18} className="text-brand-600" /> Contact</h2>
          <Field label="Contact Email" value={form.contact_email} onChange={(v) => set("contact_email", v)} />
          <Field label="Contact Phone" value={form.contact_phone} onChange={(v) => set("contact_phone", v)} />
          <Field label="Address" textarea value={form.address} onChange={(v) => set("address", v)} />
        </div>

        <div className="card space-y-4 p-6">
          <h2 className="font-bold">Social Media</h2>
          <Field label="Facebook" value={form.social_facebook} onChange={(v) => set("social_facebook", v)} />
          <Field label="Twitter / X" value={form.social_twitter} onChange={(v) => set("social_twitter", v)} />
          <Field label="LinkedIn" value={form.social_linkedin} onChange={(v) => set("social_linkedin", v)} />
          <Field label="Instagram" value={form.social_instagram} onChange={(v) => set("social_instagram", v)} />
        </div>

        <div className="card space-y-4 p-6 lg:col-span-2">
          <h2 className="font-bold">Legal Pages</h2>
          <div>
            <label className="label">Privacy Policy</label>
            <textarea className="input min-h-[100px]" value={form.privacy_policy} onChange={(e) => set("privacy_policy", e.target.value)} />
          </div>
          <div>
            <label className="label">Terms & Conditions</label>
            <textarea className="input min-h-[100px]" value={form.terms_conditions} onChange={(e) => set("terms_conditions", e.target.value)} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, textarea }) {
  return (
    <div>
      <label className="label">{label}</label>
      {textarea ? (
        <textarea className="input" value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className="input" value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}

function ColorField({ label, value, onChange }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex items-center gap-2">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-10 w-10 rounded-lg border" />
        <input className="input" value={value} onChange={(e) => onChange(e.target.value)} />
      </div>
    </div>
  );
}

function FileField({ label, file, setFile }) {
  return (
    <div>
      <label className="label">{label}</label>
      <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 p-3 text-sm text-slate-500 hover:border-brand-400 dark:border-slate-600">
        <Upload size={16} /> {file ? file.name : "Upload"}
        <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0])} />
      </label>
    </div>
  );
}
