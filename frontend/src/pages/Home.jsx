import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight, Users, Sparkles, Globe, Heart, Rocket, ShieldCheck,
  Search, Coffee, GraduationCap, Zap, CheckCircle2,
} from "lucide-react";
import { jobService, departmentService, settingsService } from "../api/services";
import JobCard from "../components/JobCard.jsx";
import { JobCardSkeleton } from "../components/Skeleton.jsx";

const cultureItems = [
  { icon: Users, title: "Collaborative", text: "We win together. Cross-functional teams ship great products." },
  { icon: Sparkles, title: "Innovative", text: "We experiment, learn fast, and embrace creative thinking." },
  { icon: Globe, title: "Global", text: "A diverse team spread across the world, united by purpose." },
  { icon: Heart, title: "Caring", text: "We support each other's growth, health, and well-being." },
];

const whyJoin = [
  { icon: Rocket, title: "Ownership", text: "Real responsibility from day one on meaningful projects." },
  { icon: GraduationCap, title: "Growth", text: "Learning budgets, mentors, and clear career paths." },
  { icon: Coffee, title: "Flexibility", text: "Remote-friendly culture and flexible working hours." },
  { icon: ShieldCheck, title: "Security", text: "Stable, well-funded, and built to last." },
];

const processSteps = [
  { step: 1, title: "Apply", text: "Submit your application through our secure portal." },
  { step: 2, title: "Review", text: "Our HR team reviews your profile within 48 hours." },
  { step: 3, title: "Interview", text: "Meet the team via phone, video, or onsite rounds." },
  { step: 4, title: "Offer", text: "Receive an offer and onboard with a mentor." },
];

const testimonials = [
  { name: "Sarah M.", role: "Senior Engineer", text: "The best place I've grown my career. People genuinely care." },
  { name: "James K.", role: "Product Designer", text: "Autonomy, trust, and an incredible mission. Highly recommend." },
  { name: "Aisha R.", role: "Data Scientist", text: "Challenging problems and a supportive, brilliant team." },
];

export default function Home() {
  const [jobs, setJobs] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    settingsService.get().then((r) => setSettings(r.data)).catch(() => {});
    Promise.all([
      jobService.featured(),
      departmentService.list(),
    ])
      .then(([j, d]) => {
        setJobs(j.data);
        setDepartments(d.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const companyName = settings?.company_name || "Acme Corp";

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-600 via-brand-500 to-sky-500" />
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-24 text-center text-white md:py-32">
          <motion.span
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium backdrop-blur"
          >
            <Zap size={14} /> We're hiring across {departments.length || 6} departments
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl"
          >
            Build your career at {companyName}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="mx-auto mt-5 max-w-2xl text-lg text-white/90"
          >
            Join a team that values people, craft, and impact. Explore open roles and apply directly — your journey starts here.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <Link to="/careers" className="btn bg-white px-6 py-3 text-brand-700 hover:bg-white/90">
              Browse Careers <ArrowRight size={18} />
            </Link>
            <Link to="/about" className="btn border border-white/40 px-6 py-3 text-white hover:bg-white/10">
              Learn About Us
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Company Introduction */}
      <section className="mx-auto max-w-7xl px-4 py-20">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold">Who we are</h2>
            <p className="mt-4 text-slate-600 dark:text-slate-300">
              {settings?.about_us ||
                `${companyName} is a forward-thinking company on a mission to build products people love. We combine world-class engineering with a human-centered culture.`}
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4">
              <Stat value="500+" label="Employees" />
              <Stat value="30+" label="Countries" />
              <Stat value="1M+" label="Customers" />
              <Stat value="4.8" label="Glassdoor rating" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {cultureItems.map((c) => (
              <div key={c.title} className="card p-5">
                <c.icon className="text-brand-600" size={26} />
                <h3 className="mt-3 font-semibold">{c.title}</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Join */}
      <section className="bg-slate-100 py-20 dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeading title="Why join us" subtitle="More than a job — a place to do your best work." />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whyJoin.map((w) => (
              <div key={w.title} className="card p-6">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/40">
                  <w.icon size={22} />
                </div>
                <h3 className="mt-4 font-semibold">{w.title}</h3>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="mx-auto max-w-7xl px-4 py-20">
        <div className="flex items-end justify-between">
          <SectionHeading title="Featured jobs" subtitle="Handpicked roles open right now." />
          <Link to="/careers" className="hidden text-sm font-semibold text-brand-600 hover:underline md:block">
            View all →
          </Link>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => <JobCardSkeleton key={i} />)
            : jobs.map((j) => <JobCard key={j.id} job={j} />)}
          {!loading && jobs.length === 0 && (
            <p className="text-slate-500">No featured roles right now. Check back soon!</p>
          )}
        </div>
      </section>

      {/* Departments */}
      <section className="mx-auto max-w-7xl px-4 pb-20">
        <SectionHeading title="Explore by department" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {departments.slice(0, 6).map((d) => (
            <Link
              key={d.id}
              to="/careers"
              className="card flex items-center justify-between p-5 hover:border-brand-400"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{d.icon || "🏢"}</span>
                <div>
                  <h3 className="font-semibold">{d.name}</h3>
                  <p className="text-sm text-slate-500">{d.job_count} open roles</p>
                </div>
              </div>
              <ArrowRight size={18} className="text-brand-500" />
            </Link>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section className="bg-slate-100 py-20 dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeading title="Benefits & perks" subtitle="We take care of our people." />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              "Competitive salary & equity",
              "Comprehensive health insurance",
              "Remote-friendly & flexible hours",
              "Generous paid time off",
              "Learning & development budget",
              "Wellness & mental health support",
            ].map((b) => (
              <div key={b} className="card flex items-center gap-3 p-5">
                <CheckCircle2 className="text-emerald-500" size={22} />
                <span className="font-medium">{b}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-20">
        <SectionHeading title="What our team says" />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <div key={t.name} className="card p-6">
              <p className="text-slate-600 dark:text-slate-300">"{t.text}"</p>
              <div className="mt-4 flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-brand-100 font-bold text-brand-700">
                  {t.name[0]}
                </div>
                <div>
                  <p className="font-semibold">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recruitment Process */}
      <section className="bg-slate-100 py-20 dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeading title="Our recruitment process" />
          <div className="mt-10 grid gap-6 md:grid-cols-4">
            {processSteps.map((p) => (
              <div key={p.step} className="relative card p-6">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-brand-600 font-bold text-white">
                  {p.step}
                </div>
                <h3 className="mt-4 font-semibold">{p.title}</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-600 to-sky-500 p-10 text-center text-white md:p-16">
          <h2 className="text-3xl font-extrabold md:text-4xl">Ready to join {companyName}?</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/90">
            Browse our open positions and apply in minutes. Your future starts with a single click.
          </p>
          <Link to="/careers" className="btn mt-6 bg-white px-6 py-3 text-brand-700 hover:bg-white/90">
            Get Started <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}

function Stat({ value, label }) {
  return (
    <div className="card p-4">
      <div className="text-2xl font-extrabold text-brand-600">{value}</div>
      <div className="text-sm text-slate-500">{label}</div>
    </div>
  );
}

export function SectionHeading({ title, subtitle }) {
  return (
    <div className="text-center">
      <h2 className="text-3xl font-bold">{title}</h2>
      {subtitle && <p className="mx-auto mt-2 max-w-xl text-slate-500 dark:text-slate-400">{subtitle}</p>}
    </div>
  );
}
