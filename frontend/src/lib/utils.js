export const CANDIDATE_STATUSES = [
  { value: "new", label: "New" },
  { value: "viewed", label: "Viewed" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "interview_scheduled", label: "Interview Scheduled" },
  { value: "interview_completed", label: "Interview Completed" },
  { value: "offer_sent", label: "Offer Sent" },
  { value: "offer_accepted", label: "Offer Accepted" },
  { value: "rejected", label: "Rejected" },
  { value: "joined", label: "Joined" },
];

export const SYNC_STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "syncing", label: "Synchronizing" },
  { value: "synced", label: "Synced" },
  { value: "failed", label: "Failed" },
];

export const EMPLOYMENT_TYPES = [
  { value: "full_time", label: "Full Time" },
  { value: "part_time", label: "Part Time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
  { value: "temporary", label: "Temporary" },
];

export const EXPERIENCE_LEVELS = [
  { value: "entry", label: "Entry Level" },
  { value: "junior", label: "Junior" },
  { value: "mid", label: "Mid Level" },
  { value: "senior", label: "Senior" },
  { value: "lead", label: "Lead / Principal" },
  { value: "any", label: "Any Experience" },
];

export const GENDERS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
  { value: "prefer_not", label: "Prefer Not To Say" },
];

export function statusColor(status) {
  const map = {
    new: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
    viewed: "bg-slate-100 text-slate-700 dark:bg-slate-700/40 dark:text-slate-300",
    shortlisted: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
    interview_scheduled: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
    interview_completed: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
    offer_sent: "bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300",
    offer_accepted: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
    rejected: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300",
    joined: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  };
  return map[status] || "bg-slate-100 text-slate-700 dark:bg-slate-700/40 dark:text-slate-300";
}

export function syncColor(status) {
  const map = {
    pending: "bg-slate-100 text-slate-600 dark:bg-slate-700/40 dark:text-slate-300",
    syncing: "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300",
    synced: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
    failed: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300",
  };
  return map[status] || "bg-slate-100 text-slate-600";
}

export function formatDate(value) {
  if (!value) return "-";
  const d = new Date(value);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

export function formatDateTime(value) {
  if (!value) return "-";
  const d = new Date(value);
  return d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function timeAgo(value) {
  if (!value) return "";
  const d = new Date(value);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 2592000) return `${Math.floor(diff / 86400)}d ago`;
  return formatDate(value);
}

export function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}
