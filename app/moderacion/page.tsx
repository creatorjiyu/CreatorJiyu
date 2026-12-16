'use client';

import { useMemo, useState } from 'react';
import { ROLES, QUEUE_CHANNELS, QUEUE_ITEMS, type QueueItem } from '@/lib/types';
import { useAppSettings } from '@/lib/app-settings';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import {
  BadgeCheck,
  Ban,
  CheckCircle2,
  Clock,
  Eye,
  Flag,
  Inbox,
  Lock,
  MessageSquareWarning,
  ScrollText,
  ShieldCheck,
  Timer,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const CHANNEL_ICONS: Record<string, LucideIcon> = {
  flag: Flag,
  scale: MessageSquareWarning,
  badge: BadgeCheck,
  shield: ShieldCheck,
};

const PRIORITY_STYLES: Record<QueueItem['priority'], string> = {
  alta: 'text-red-400 border-red-400/40 bg-red-400/10',
  media: 'text-amber-400 border-amber-400/40 bg-amber-400/10',
  baja: 'text-sky-400 border-sky-400/40 bg-sky-400/10',
};

export default function ModeracionPage() {
  const { role, subscribed } = useAppSettings();
  const currentRole = ROLES.find((r) => r.id === role)!;
  const { toast } = useToast();

  const [channel, setChannel] = useState<string>('q1');
  const [resolved, setResolved] = useState<string[]>([]);
  const [actionTarget, setActionTarget] = useState<{ item: QueueItem; action: 'approve' | 'reject' } | null>(null);

  const visibleChannels = useMemo(() => {
    if (currentRole.canSeeAllQueues) return QUEUE_CHANNELS;
    // El moderador de cola solo ve los canales a los que está suscrito (simulación: su cola asignada)
    return QUEUE_CHANNELS.filter((c) => c.id === 'q1' || subscribed.length > 0);
  }, [currentRole, subscribed]);

  const canModerate = currentRole.canModerate;
  const items = QUEUE_ITEMS.filter((i) => i.channel === channel && !resolved.includes(i.id));

  const resolve = (approving: boolean) => {
    if (!actionTarget) return;
    setResolved((prev) => [...prev, actionTarget.item.id]);
    toast({
      title: approving ? 'Contenido aprobado' : 'Medida aplicada',
      description: approving
        ? 'La decisión quedó registrada en el registro público de moderación.'
        : 'Se notificó al autor con el motivo registrado y la opción de apelar.',
    });
    setActionTarget(null);
  };

  if (!canModerate) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-6">
        <h1 className="text-2xl font-semibold tracking-tight mb-6">Colas de Moderación</h1>
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center py-14 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary border border-border mb-4">
              <Lock className="h-6 w-6 text-muted-foreground" />
            </div>
            <h2 className="font-medium">Acceso solo para equipos de moderación</h2>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground leading-relaxed">
              Tu rol actual es <span className="text-foreground font-medium">Usuario Regular</span>.
              Como parte de nuestra moderación transparente, puedes consultar el{' '}
              <span className="text-emerald-400">registro público de decisiones</span> desde tu perfil,
              pero las colas de trabajo son internas.
            </p>
            <p className="mt-4 text-xs text-muted-foreground">
              Sugerencia: usa el selector de roles arriba para simular un rol de moderación.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const activeChannel = QUEUE_CHANNELS.find((c) => c.id === channel)!;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-5">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">Colas de Moderación</h1>
        <p className="text-sm text-muted-foreground">
          {currentRole.id === 'moderador'
            ? 'Ves las colas asignadas a tu canal. Toda decisión queda registrada.'
            : 'Vista completa de las 4 colas. Toda decisión queda registrada y es apelable.'}
        </p>
      </div>

      {/* Los 4 canales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {QUEUE_CHANNELS.map((c) => {
          const Icon = CHANNEL_ICONS[c.icon] ?? Flag;
          const locked = !visibleChannels.some((v) => v.id === c.id);
          const active = channel === c.id && !locked;
          return (
            <button
              key={c.id}
              disabled={locked}
              onClick={() => setChannel(c.id)}
              className={`text-left rounded-xl border p-4 transition-all ${
                active
                  ? 'border-emerald-500/50 bg-emerald-500/8 glow-primary'
                  : locked
                    ? 'border-border bg-card/40 opacity-55 cursor-not-allowed'
                    : 'border-border bg-card hover:border-emerald-500/30 hover:bg-card/70'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
                  active ? 'border-emerald-500/40 bg-emerald-500/15' : 'bg-secondary border-border'
                }`}>
                  <Icon className={`h-4.5 w-4.5 h-5 w-5 ${active ? 'text-emerald-400' : 'text-muted-foreground'}`} />
                </div>
                {locked ? (
                  <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                ) : c.escalated > 0 ? (
                  <Badge variant="outline" className="text-[10px] border-red-400/40 bg-red-400/10 text-red-400">
                    {c.escalated} escalados
                  </Badge>
                ) : null}
              </div>
              <h3 className="mt-3 text-sm font-medium leading-tight">{c.name}</h3>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                {c.pending} pendientes
              </div>
            </button>
          );
        })}
      </div>

      {/* Encabezado de la cola activa */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card px-4 py-3">
        <Inbox className="h-4 w-4 text-emerald-400" />
        <span className="text-sm font-medium">{activeChannel.name}</span>
        <span className="text-xs text-muted-foreground">· {activeChannel.assignedTo}</span>
        <span className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
          <ScrollText className="h-3.5 w-3.5" />
          Registro público activo
        </span>
      </div>

      {/* Items */}
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border py-14 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400/70" />
            <p className="mt-3 text-sm font-medium">Cola al día</p>
            <p className="mt-1 text-xs text-muted-foreground">
              No quedan elementos pendientes en este canal.
            </p>
          </div>
        ) : (
          items.map((item) => (
            <Card key={item.id} className="animate-fade-in border-border bg-card">
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className={`text-[10px] capitalize ${PRIORITY_STYLES[item.priority]}`}>
                    Prioridad {item.priority}
                  </Badge>
                  <Badge variant="outline" className="text-[10px] border-border text-muted-foreground">
                    {item.reason}
                  </Badge>
                  <span className="ml-auto flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Timer className="h-3 w-3" /> {item.time}
                  </span>
                </div>
                <CardTitle className="text-base font-medium leading-snug pt-1">{item.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <Avatar className="h-7 w-7 border border-border">
                    <AvatarImage src={item.avatar} alt={item.author} />
                    <AvatarFallback>{item.author.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span className="text-xs text-muted-foreground">Reportado por / autor: {item.author}</span>
                </div>
                <p className="rounded-lg bg-secondary/50 border border-border/60 px-3 py-2.5 text-sm text-foreground/85 leading-relaxed">
                  {item.detail}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    className="h-8 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold"
                    onClick={() => setActionTarget({ item, action: 'approve' })}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Aprobar contenido
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 border-red-400/40 text-red-400 hover:bg-red-500/10 hover:text-red-300"
                    onClick={() => setActionTarget({ item, action: 'reject' })}
                  >
                    <Ban className="h-3.5 w-3.5 mr-1" /> Retirar contenido
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-8 text-muted-foreground hover:text-foreground"
                    onClick={() => toast({ title: 'Contexto abierto', description: 'Viendo el historial completo del contenido y su autor.' })}
                  >
                    <Eye className="h-3.5 w-3.5 mr-1" /> Ver contexto
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <AlertDialog open={!!actionTarget} onOpenChange={(open) => !open && setActionTarget(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {actionTarget?.action === 'approve' ? '¿Aprobar este contenido?' : '¿Retirar este contenido?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {actionTarget?.action === 'approve'
                ? 'El contenido permanecerá publicado y el reporte se archivará con el motivo registrado.'
                : 'El autor recibirá el motivo exacto de la decisión y podrá apelar ante la cola de Apelaciones en 72 h.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-secondary">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => resolve(actionTarget?.action === 'approve')}
              className={
                actionTarget?.action === 'approve'
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold'
                  : 'bg-red-500 hover:bg-red-400 text-white font-semibold'
              }
            >
              {actionTarget?.action === 'approve' ? 'Sí, aprobar' : 'Sí, retirar'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
