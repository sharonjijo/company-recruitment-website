import { motion } from "framer-motion";
import { Heart, Stethoscope, GraduationCap, Laptop, Plane, Gift } from "lucide-react";

const benefits = [
  { icon: Heart, title: "Health & Wellness", text: "Comprehensive medical, dental, and vision coverage for you and your family." },
  { icon: Stethoscope, title: "Mental Health", text: "Therapy, coaching, and wellness stipends to keep you balanced." },
  { icon: GraduationCap, title: "Learning Budget", text: "Annual budget for courses, books, and conferences." },
  { icon: Laptop, title: "Remote Friendly", text: "Work from anywhere with a home-office setup allowance." },
  { icon: Plane, title: "Generous PTO", text: "Paid time off, holidays, and a recharge sabbatical." },
  { icon: Gift, title: "Equity & Bonus", text: "Competitive salary, meaningful equity, and performance bonuses." },
];

export default function Benefits() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold">Benefits & Perks</h1>
        <p className="mt-2 text-slate-500">We invest in our people so they can do their best work.</p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {benefits.map((b, i) => (
          <motion.div
            key={b.title}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="card p-6"
          >
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-900/40">
              <b.icon size={22} />
            </div>
            <h3 className="mt-4 font-semibold">{b.title}</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{b.text}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
