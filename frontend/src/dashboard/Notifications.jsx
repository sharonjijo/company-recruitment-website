import { useEffect, useState } from "react";
import { Bell, Check, CheckCheck } from "lucide-react";
import { notificationService } from "../api/services";
import { PageHeader } from "../components/dashboard/StatCard.jsx";
import { Skeleton } from "../components/Skeleton.jsx";
import { timeAgo } from "../lib/utils.js";

const icons = {
  new_application: "📥",
  sync_success: "✅",
  sync_failed: "❌",
  interview_scheduled: "📅",
  candidate_shortlisted: "⭐",
  offer_accepted: "🎉",
  status_changed: "🔄",
  general: "🔔",
};

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unread, setUnread] = useState(0);

  const load = () => {
    setLoading(true);
    Promise.all([notificationService.list(), notificationService.unreadCount()])
      .then(([l, c]) => { setItems(l.data); setUnread(c.data.count); })
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const markRead = async (id) => {
    await notificationService.markRead(id);
    load();
  };
  const markAll = async () => {
    await notificationService.markAllRead();
    load();
  };

  return (
    <div>
      <PageHeader title="Notifications" subtitle={`${unread} unread`}
        action={<button className="btn-outline" onClick={markAll}><CheckCheck size={16} /> Mark all read</button>} />

      <div className="space-y-2">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)
        ) : items.length ? (
          items.map((n) => (
            <div key={n.id} className={`card flex items-start gap-3 p-4 ${!n.read ? "border-l-4 border-brand-500" : ""}`}>
              <span className="text-xl">{icons[n.type] || "🔔"}</span>
              <div className="flex-1">
                <p className="text-sm font-semibold">{n.title}</p>
                <p className="text-sm text-slate-500">{n.message}</p>
                <p className="mt-1 text-xs text-slate-400">{timeAgo(n.created_at)}</p>
              </div>
              {!n.read && (
                <button className="btn-ghost px-2 py-1.5" onClick={() => markRead(n.id)} title="Mark read"><Check size={15} /></button>
              )}
            </div>
          ))
        ) : (
          <div className="card flex flex-col items-center p-12 text-center text-slate-500">
            <Bell size={32} className="text-slate-300" />
            <p className="mt-3">No notifications yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
