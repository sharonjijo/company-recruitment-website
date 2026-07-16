import { Link } from "react-router-dom";
import { Briefcase, Facebook, Twitter, Linkedin, Instagram } from "lucide-react";
import { settingsService } from "../api/services";
import { useEffect, useState } from "react";

export default function Footer() {
  const [settings, setSettings] = useState(null);
  useEffect(() => {
    settingsService.get().then((r) => setSettings(r.data)).catch(() => {});
  }, []);

  const year = new Date().getFullYear();
  const footerText = settings?.footer_text || "Building the future of work, one hire at a time.";
  const company = settings?.company_name || "Acme Corp";

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white dark:bg-slate-900 dark:border-slate-800">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4">
        <div>
          <Link to="/" className="flex items-center gap-2 font-extrabold text-lg">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white">
              <Briefcase size={18} />
            </span>
            <span>{company}</span>
          </Link>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{footerText}</p>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold">Company</h4>
          <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <li><Link to="/about" className="hover:text-brand-600">About Us</Link></li>
            <li><Link to="/careers" className="hover:text-brand-600">Careers</Link></li>
            <li><Link to="/departments" className="hover:text-brand-600">Departments</Link></li>
            <li><Link to="/benefits" className="hover:text-brand-600">Benefits</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold">Legal</h4>
          <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <li><Link to="/privacy" className="hover:text-brand-600">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-brand-600">Terms & Conditions</Link></li>
            <li><Link to="/contact" className="hover:text-brand-600">Contact Us</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold">Connect</h4>
          <div className="flex gap-3">
            {settings?.social_facebook && (
              <a href={settings.social_facebook} target="_blank" rel="noreferrer" className="btn-ghost px-2.5 py-2">
                <Facebook size={16} />
              </a>
            )}
            {settings?.social_twitter && (
              <a href={settings.social_twitter} target="_blank" rel="noreferrer" className="btn-ghost px-2.5 py-2">
                <Twitter size={16} />
              </a>
            )}
            {settings?.social_linkedin && (
              <a href={settings.social_linkedin} target="_blank" rel="noreferrer" className="btn-ghost px-2.5 py-2">
                <Linkedin size={16} />
              </a>
            )}
            {settings?.social_instagram && (
              <a href={settings.social_instagram} target="_blank" rel="noreferrer" className="btn-ghost px-2.5 py-2">
                <Instagram size={16} />
              </a>
            )}
          </div>
          {settings?.contact_email && (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{settings.contact_email}</p>
          )}
        </div>
      </div>
      <div className="border-t border-slate-200 py-4 text-center text-xs text-slate-400 dark:border-slate-800">
        © {year} {company}. All rights reserved.
      </div>
    </footer>
  );
}
