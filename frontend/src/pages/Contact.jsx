import { useEffect, useState } from "react";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { contactService } from "../api/services";

export default function Contact() {
  const [settings, setSettings] = useState(null);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  useEffect(() => {
    contactService.get().then((r) => setSettings(r.data)).catch(() => {});
  }, []);

  const submit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold">Contact Us</h1>
        <p className="mt-2 text-slate-500">Questions about a role or our company? We'd love to hear from you.</p>
      </div>

      <div className="mt-12 grid gap-8 md:grid-cols-2">
        <div className="space-y-4">
          {settings?.contact_email && (
            <div className="card flex items-center gap-3 p-4">
              <Mail className="text-brand-500" size={20} />
              <span>{settings.contact_email}</span>
            </div>
          )}
          {settings?.contact_phone && (
            <div className="card flex items-center gap-3 p-4">
              <Phone className="text-brand-500" size={20} />
              <span>{settings.contact_phone}</span>
            </div>
          )}
          {settings?.address && (
            <div className="card flex items-center gap-3 p-4">
              <MapPin className="text-brand-500" size={20} />
              <span>{settings.address}</span>
            </div>
          )}
        </div>

        <form onSubmit={submit} className="card space-y-4 p-6">
          {sent ? (
            <div className="rounded-xl bg-emerald-50 p-4 text-center text-emerald-700 dark:bg-emerald-900/30">
              Thanks! We'll get back to you soon. (Demo form)
            </div>
          ) : (
            <>
              <div>
                <label className="label">Name</label>
                <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label className="label">Email</label>
                <input type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div>
                <label className="label">Message</label>
                <textarea className="input min-h-[120px]" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
              </div>
              <button className="btn-primary w-full justify-center">
                Send Message <Send size={16} />
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
