'use client';

import { useState } from 'react';
import { NOTIFICATIONS, type Notification } from '@/lib/types';
import { useContent } from '@/lib/content-store';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { BadgeCheck, BellOff, CheckCheck, Heart, MessageCircle, ShieldCheck, UserPlus, AtSign } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const TYPE_ICONS: Record<Notification['type'], { icon: LucideIcon; className: string }> = {
  like: { icon: Heart, className: 'text-red-400 bg-red-400/10 border-red-400/30' },
  comment: { icon: MessageCircle, className: 'text-sky-400 bg-sky-400/10 border-sky-400/30' },
  subscribe: { icon: UserPlus, className: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30' },
  moderation: { icon: ShieldCheck, className: 'text-amber-400 bg-amber-400/10 border-amber-400/30' },
  mention: { icon: AtSign, className: 'text-violet-400 bg-violet-400/10 border-violet-400/30' },
};

export default function NotificacionesPage() {
  const { notifications, markAllRead, markRead } = useContent();
  const [items] = useState<Notification[]>(NOTIFICATIONS);
  const list = notifications.length >= items.length ? notifications : items;
  const [filter, setFilter] = useState<'todas' | 'nuevas'>('todas');

  const visible = filter === 'nuevas' ? list.filter((n) => !n.read) : list;
  const unreadCount = list.filter((n) => !n.read).length;

  const markAllRead = () => setItems((prev) => prev.map((n) => ({ ...n, read: true })));

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">Notificaciones</h1>
          <p className="text-sm text-muted-foreground">
            {unreadCount > 0 ? `Tienes ${unreadCount} notificaciones sin leer.` : 'Estás al día.'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={markAllRead}
            className="h-8 border-border bg-secondary/60 hover:bg-secondary"
          >
            <CheckCheck className="h-3.5 w-3.5 mr-1.5" />
            Marcar todas como leídas
          </Button>
        )}
      </div>

      <div className="flex gap-2">
        {(['todas', 'nuevas'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
              filter === f
                ? 'bg-emerald-500 text-emerald-950'
                : 'bg-secondary/60 text-muted-foreground hover:text-foreground border border-border'
            }`}
          >
            {f === 'todas' ? 'Todas' : 'Nuevas'}
            {f === 'nuevas' && unreadCount > 0 && (
              <span className="ml-1.5 font-bold">{unreadCount}</span>
            )}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border py-14 text-center">
            <BellOff className="mx-auto h-10 w-10 text-muted-foreground/60" />
            <p className="mt-3 text-sm text-muted-foreground">No hay notificaciones aquí.</p>
          </div>
        ) : (
          visible.map((n, i) => {
            const meta = TYPE_ICONS[n.type];
            const Icon = meta.icon;
            return (
              <button
                key={n.id}
                onClick={() => markRead(n.id)}
                className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3.5 text-left transition-all animate-slide-up ${
                  n.read
                    ? 'border-border/60 bg-card/50 hover:bg-card'
                    : 'border-emerald-500/25 bg-emerald-500/5 hover:bg-emerald-500/10'
                }`}
                style={{ animationDelay: `${i * 40}ms` }}
              >
                {n.avatar ? (
                  <div className="relative shrink-0">
                    <Avatar className="h-10 w-10 border border-border">
                      <AvatarImage src={n.avatar} alt="" />
                      <AvatarFallback>U</AvatarFallback>
                    </Avatar>
                    <span className={`absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-background ${meta.className}`}>
                      <Icon className="h-2.5 w-2.5" />
                    </span>
                  </div>
                ) : (
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${meta.className}`}>
                    <Icon className="h-4.5 w-4.5 h-5 w-5" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium truncate">{n.title}</span>
                    {!n.read && <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />}
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground leading-relaxed">{n.body}</p>
                  <span className="mt-1 block text-[11px] text-muted-foreground/70">{n.time}</span>
                </div>
              </button>
            );
          })
        )}
      </div>

      {unreadCount === 0 && list.length > 0 && (
        <p className="flex items-center justify-center gap-1.5 pt-2 text-xs text-muted-foreground">
          <BadgeCheck className="h-3.5 w-3.5 text-emerald-400" />
          Todo leído
        </p>
      )}
    </div>
  );
}
