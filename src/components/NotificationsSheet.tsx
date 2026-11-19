import { useEffect } from 'react';
import { BellRing, Sparkles, Star } from 'lucide-react';
import { mockNotifications } from '../data/mockData';
import { useAppStore } from '../store/appStore';
import { cn } from '../lib/format';
import { Sheet } from './ui';

export default function NotificationsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const read = useAppStore((s) => s.readNotifications);
  const markRead = useAppStore((s) => s.markNotificationsRead);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(markRead, 1200);
    return () => clearTimeout(t);
  }, [open, markRead]);

  return (
    <Sheet open={open} onClose={onClose} title="Notificações">
      <ul className="space-y-2 py-1">
        {mockNotifications.map((n) => {
          const unread = !read.includes(n.id);
          const Icon = n.tone === 'success' ? BellRing : n.tone === 'accent' ? Sparkles : Star;
          return (
            <li key={n.id} className={cn('flex gap-3 rounded-2xl border p-3.5', unread ? 'border-green-200 bg-green-50/60' : 'border-n-100 bg-white')}>
              <span className={cn('grid size-10 shrink-0 place-items-center rounded-full', n.tone === 'success' ? 'bg-green-100 text-green-700' : n.tone === 'accent' ? 'bg-orange-50 text-orange-600' : 'bg-info-50 text-info-500')}>
                <Icon className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[14px] font-semibold text-n-900">{n.title}</p>
                  <span className="shrink-0 text-[11.5px] text-n-500">{n.time}</span>
                </div>
                <p className="mt-0.5 text-[13px] leading-snug text-n-600">{n.description}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Sheet>
  );
}
