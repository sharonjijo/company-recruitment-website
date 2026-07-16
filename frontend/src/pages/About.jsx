import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Target, Users, Heart, Sparkles, ArrowRight } from "lucide-react";
import { settingsService } from "../api/services";

export default function About() {
  const [settings, setSettings] = useState(null);
  useEffect(() => {
    settingsService.get().then((r) => setSettings(r.data)).catch(() => {});
  }, []);
  const company = settings?.company_name || "Acme Corp";

  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold">About {company}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-slate-500">
          {settings?.about_us || "We are on a mission to build products that delight people and empower teams."}
        </p>
      </div>

      <div className="mt-14 grid gap-6 sm:grid-cols-3">
        {[
          { icon: Target, title: "Our Mission", text: "Solve real problems with thoughtful, durable products." },
          { icon: Users, title: "Our People", text: "A diverse, talented team that trusts and supports each other." },
          { icon: Heart, title: "Our Culture", text: "Care, curiosity, and a bias for action define how we work." },
        ].map((v) => (
          <div key={v.title} className="card p-6 text-center">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/40">
              <v.icon size={22} />
            </div>
            <h3 className="mt-4 font-semibold">{v.title}</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{v.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-16 card p-10 text-center">
        <Sparkles className="mx-auto text-brand-500" size={28} />
        <h2 className="mt-4 text-2xl font-bold">Want to be part of it?</h2>
        <p className="mt-2 text-slate-500">We're hiring across engineering, design, product, and more.</p>
        <Link to="/careers" className="btn-primary mt-6">
          See open roles <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
