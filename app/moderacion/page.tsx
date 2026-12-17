'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ROLES,
  QUEUE_STATUS_LABELS,
  CONTENT_TYPE_LABELS,
  type ContentType,
  type ModItem,
  type ModVote,
  type QueueStatus,
} from '@/lib/types';
import { useAppSettings } from '@/lib/app-settings';
import { useContent } from '@/lib/content-store';
import {
  useModQueue,
  formatRemaining,
  exportReportTxt,
  exportReportPng,
} from '@/lib/mod-queue';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import {
  AlertTriangle,
  ArrowUpFromLine,
  CheckCircle2,
  Download,
  FileText,
  Image as ImageIcon,
  Lock,
  Scale,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  Timer,
  Unlock,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const TYPE_ICONS: Record<ContentType, LucideIcon> = {
  video: ShieldCheck,
  short: AlertTriangle,
  image: ImageIcon,
  comment: FileText,
  message: Scale,
};

const STATUS_STYLES: Record<QueueStatus, string> = {
  revision: 'border-amber-400/40 bg-amber-400/10 text-amber-400',
  subido: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-400',
  bloqueado: 'border-red-400/40 bg-red-400/10 text-red-400',
  indefinido: 'border-zinc-400/40 bg-zinc-400/10 text-zinc-300',
};

function ModCard({ item, now }: { item: ModItem; now: number }) {
  const { role } = useAppSettings();
  const { setPostStatus, notify } = useContent();
  const { vote, setStatus, requestTie, markProtected } = useModQueue();
  const { toast } = useToast();
  const currentRole = ROLES.find((r) => r.id === role)!;
  const remaining = formatRemaining(item.expiresAt, now);
  const expired = item.expiresAt <= now;

  const apropiados = item.votes.filter((v) => v.vote === 'apropiado').length;
  const inapropiados = item.votes.filter((v) => v.vote === 'inapropiado').length;

  const move = (id: string, status: QueueStatus, msg: string) => {
    setStatus(id, status);
    setPostStatus(id, status);
    toast({ title: msg });
  };

  const handleDownload = (kind: 'txt' | 'png') => {
    markProtected(item.id);
    if (kind === 'txt') exportReportTxt(item);
    else exportReportPng(item);
    toast({
      title: 'Caso protegido',
      description: 'Descargaste la evidencia: este caso ya no expira a Indefinido.',
    });
  };

  const castVote = (v: ModVote) => {
    vote(item.id, v, 'Tú', role);
    toast({
      title: v === 'apropiado' ? 'Voto: Apropiado' : 'Voto: Inapropiado',
      description: 'Tu voto adelantado quedó registrado.',
    });
  };

  const adminDecide = (v: ModVote) => {
    const status: QueueStatus = v === 'apropiado' ? 'subido' : 'bloqueado';
    move(item.id, status, 'Decisión de Admin aplicada');
    notify({
      type: 'moderation',
      title: 'Decisión de Admin',
      body: `"${item.title}" fue ${status === 'subido' ? 'aprobado y subido' : 'bloqueado'} por un Admin. Tú puedes anularlo como Rango Supremo.`,
    });
  };

  const handleTie = () => {
    requestTie(item.id);
    setStatus(item.id, 'indefinido');
    setPostStatus(item.id, 'indefinido');
    if (currentRole.id === 'admin') {
      notify({
        type: 'moderation',
        title: 'Última Palabra solicitada',
        body: `Un Admin movió "${item.title}" a Indefinido y pide tu decisión final como Creador.`,
      });
    }
    toast({
      title: 'Empate / Última Palabra',
      description:
        currentRole.id === 'admin'
          ? 'El caso pasó a Indefinido y se notificó al Creador.'
          : 'El caso quedó marcado para decisión de máxima autoridad.',
    });
  };

  const isCreador = currentRole.id === 'creador';

  return (
    <Card className="border-border bg-card animate-fade-in">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className={`text-[10px] ${STATUS_STYLES[item.status]}`}>
            {QUEUE_STATUS_LABELS[item.status]}
          </Badge>
          <Badge variant="outline" className="text-[10px] border-border text-muted-foreground">
            {CONTENT_TYPE_LABELS[item.contentType]}
          </Badge>
          {item.protectedByDownload && (
            <Badge variant="outline" className="text-[10px] border-sky-400/40 bg-sky-400/10 text-sky-400">
              <Download className="h-3 w-3 mr-1" /> Protegido
            </Badge>
          )}
          {item.tieRequested && (
            <Badge variant="outline" className="text-[10px] border-amber-400/40 bg-amber-400/10 text-amber-400">
              <Scale className="h-3 w-3 mr-1" /> Última palabra pedida
            </Badge>
          )}
          <span
            className={`ml-auto flex items-center gap-1 text-[11px] font-mono ${
              expired ? 'text-muted-foreground' : 'text-amber-400'
            }`}
          >
            <Timer className="h-3 w-3" />
            {item.protectedByDownload ? 'Protegido' : remaining}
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
          <span className="text-xs text-muted-foreground">Autor: {item.author}</span>
        </div>
        <p className="rounded-lg bg-secondary/50 border border-border/60 px-3 py-2.5 text-sm text-foreground/85 leading-relaxed">
          {item.detail}
        </p>

        {item.votes.length > 0 && (
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1 text-emerald-400">
              <ThumbsUp className="h-3 w-3" /> {apropiados} Apropiado
            </span>
            <span className="flex items-center gap-1 text-red-400">
              <ThumbsDown className="h-3 w-3" /> {inapropiados} Inapropiado
            </span>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" className="h-8 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10" onClick={() => castVote('apropiado')}>
            <ThumbsUp className="h-3.5 w-3.5 mr-1" /> Apropiado
          </Button>
          <Button size="sm" variant="outline" className="h-8 border-red-400/40 text-red-400 hover:bg-red-500/10" onClick={() => castVote('inapropiado')}>
            <ThumbsDown className="h-3.5 w-3.5 mr-1" /> Inapropiado
          </Button>
          {currentRole.id === 'admin' && (
            <>
              <Button size="sm" className="h-8 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold" onClick={() => adminDecide('apropiado')}>
                <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Decisión Admin: Subir
              </Button>
              <Button size="sm" className="h-8 bg-red-500 hover:bg-red-400 text-white font-semibold" onClick={() => adminDecide('inapropiado')}>
                Decisión Admin: Bloquear
              </Button>
            </>
          )}
          {isCreador && (
            <>
              <Button size="sm" className="h-8 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold" onClick={() => move(item.id, 'subido', 'Forzado por el Creador: Subido')}>
                <ArrowUpFromLine className="h-3.5 w-3.5 mr-1" /> Subir
              </Button>
              <Button size="sm" variant="outline" className="h-8 border-red-400/40 text-red-400 hover:bg-red-500/10" onClick={() => move(item.id, 'bloqueado', 'Forzado por el Creador: Bloqueado')}>
                <Lock className="h-3.5 w-3.5 mr-1" /> Bloquear
              </Button>
              <Button size="sm" variant="outline" className="h-8 border-sky-400/40 text-sky-400 hover:bg-sky-500/10" onClick={() => move(item.id, 'revision', 'Forzado por el Creador: de vuelta a En Revisión')}>
                <Unlock className="h-3.5 w-3.5 mr-1" /> Sacar de Bloqueados
              </Button>
            </>
          )}
          <Button size="sm" variant="ghost" className="h-8 text-muted-foreground hover:text-foreground" onClick={handleTie}>
            <Scale className="h-3.5 w-3.5 mr-1" /> Empate / Última Palabra
          </Button>
          <Button size="sm" variant="ghost" className="h-8 text-muted-foreground" onClick={() => handleDownload('txt')}>
            <FileText className="h-3.5 w-3.5 mr-1" /> Caso .txt
          </Button>
          <Button size="sm" variant="ghost" className="h-8 text-muted-foreground" onClick={() => handleDownload('png')}>
            <Download className="h-3.5 w-3.5 mr-1" /> Caso .png
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ModeracionPage() {
  const { items, loaded } = useModQueue();
  const [tab, setTab] = useState<QueueStatus>('revision');
  const [typeFilter, setTypeFilter] = useState<ContentType | 'todos'>('todos');
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const filtered = useMemo(
    () =>
      items.filter(
        (i) => i.status === tab && (typeFilter === 'todos' || i.contentType === typeFilter)
      ),
    [items, tab, typeFilter]
  );

  const counts = useMemo(() => {
    const c: Record<QueueStatus, number> = { revision: 0, subido: 0, bloqueado: 0, indefinido: 0 };
    for (const i of items) c[i.status]++;
    return c;
  }, [items]);

  if (!loaded) return null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-5">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">Colas de Moderación</h1>
        <p className="text-sm text-muted-foreground">
          Casos con ventana de 24 horas. Descargar la evidencia protege el caso de expirar;
          sin resolución, expira a Indefinido.
        </p>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as QueueStatus)}>
        <TabsList className="bg-secondary/60 h-10 w-full justify-start overflow-x-auto scrollbar-thin">
          {(Object.keys(QUEUE_STATUS_LABELS) as QueueStatus[]).map((s) => (
            <TabsTrigger key={s} value={s} className="text-xs gap-1.5">
              {QUEUE_STATUS_LABELS[s]}
              <span className="rounded-full bg-background/60 px-1.5 text-[10px] font-bold">
                {counts[s]}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex flex-wrap gap-2">
        {(['todos', 'video', 'short', 'image', 'comment', 'message'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTypeFilter(t)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
              typeFilter === t
                ? 'bg-emerald-500 text-emerald-950'
                : 'bg-secondary/60 border border-border text-muted-foreground hover:text-foreground'
            }`}
          >
            {t === 'todos' ? 'Todos' : CONTENT_TYPE_LABELS[t]}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border py-14 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400/70" />
            <p className="mt-3 text-sm font-medium">Sin casos aquí</p>
            <p className="mt-1 text-xs text-muted-foreground">
              No hay elementos en «{QUEUE_STATUS_LABELS[tab]}» con ese filtro.
            </p>
          </div>
        ) : (
          filtered.map((item) => <ModCard key={item.id} item={item} now={now} />)
        )}
      </div>
    </div>
  );
}
