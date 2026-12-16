'use client';

import { POSTS, ROLES, CURRENT_USER } from '@/lib/types';
import { useAppSettings } from '@/lib/app-settings';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import {
  BadgeCheck,
  Bell,
  Download,
  FileText,
  Image as ImageIcon,
  Layers,
  MapPin,
  ScrollText,
  Settings,
  ShieldCheck,
} from 'lucide-react';

export default function PerfilPage() {
  const { role, setRole, subscribed, resetTerms } = useAppSettings();
  const currentRole = ROLES.find((r) => r.id === role)!;
  const { toast } = useToast();

  const myPosts = POSTS.slice(0, 3);

  const exportProfile = (kind: 'txt' | 'json') => {
    const content =
      kind === 'json'
        ? JSON.stringify({ role: currentRole.label, subscribed }, null, 2)
        : `CreatorJiyū — Exportación de perfil\nRol: ${currentRole.label} (${currentRole.badge})\nCanales suscritos: ${subscribed.join(', ') || 'ninguno'}\nPublicaciones: ${myPosts.length}\nFecha: ${new Date().toLocaleString('es')}`;
    const blob = new Blob([content], {
      type: kind === 'json' ? 'application/json' : 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mi-perfil.${kind}`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Perfil exportado', description: `Archivo mi-perfil.${kind} descargado.` });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 space-y-5">
      {/* Portada */}
      <div className="relative h-36 overflow-hidden rounded-2xl border border-border">
        <img
          src="https://images.pexels.com/photos/29579758/pexels-photo-29579758.jpeg?auto=compress&cs=tinysrgb&h=350&w=940"
          alt="Portada"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
      </div>

      {/* Cabecera de perfil */}
      <div className="-mt-16 px-2">
        <div className="flex flex-wrap items-end gap-4">
          <Avatar className="h-24 w-24 border-4 border-background shadow-xl">
            <AvatarImage src={CURRENT_USER.avatar} alt="Tu avatar" />
            <AvatarFallback>T</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0 pb-1">
            <div className="flex items-center gap-1.5">
              <h1 className="text-xl font-semibold tracking-tight">Tú</h1>
              {currentRole.verified && <BadgeCheck className="h-5 w-5 text-emerald-400" />}
            </div>
            <p className="text-sm text-muted-foreground">{CURRENT_USER.handle}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-9 border-border bg-secondary/60 hover:bg-secondary"
          >
            <Settings className="h-4 w-4 mr-1.5" /> Editar perfil
          </Button>
        </div>
      </div>

      {/* Tarjeta de rol actual */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${currentRole.color}`}>
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="font-medium">{currentRole.label}</h2>
              <Badge variant="outline" className={`text-[10px] ${currentRole.color}`}>
                {currentRole.badge}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{currentRole.description}</p>
          </div>
        </div>

        <Separator className="my-4" />

        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2.5">
          Cambiar vista de rol (simulación)
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {ROLES.map((r) => (
            <button
              key={r.id}
              onClick={() => setRole(r.id)}
              className={`rounded-xl border p-3 text-left transition-all ${
                r.id === role
                  ? 'border-emerald-500/50 bg-emerald-500/8'
                  : 'border-border bg-secondary/40 hover:bg-secondary'
              }`}
            >
              <div className="text-sm font-medium leading-tight">{r.label}</div>
              <div className={`mt-0.5 text-[11px] ${r.color.split(' ')[0]}`}>{r.badge}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Estadísticas y suscripciones */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Publicaciones', value: String(myPosts.length) },
          { label: 'Suscripciones', value: String(subscribed.length) },
          { label: 'Seguidores', value: '1.2 K' },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-4 text-center">
            <div className="text-xl font-semibold text-emerald-400">{s.value}</div>
            <div className="mt-0.5 text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      {subscribed.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="flex items-center gap-1.5 text-sm font-medium mb-3">
            <Bell className="h-4 w-4 text-emerald-400" /> Canales a los que estás suscrito
          </h3>
          <div className="flex flex-wrap gap-2">
            {subscribed.map((c) => (
              <Badge key={c} variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-400">
                {c}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Exportación de datos */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <h3 className="flex items-center gap-1.5 text-sm font-medium mb-1">
          <Download className="h-4 w-4 text-emerald-400" /> Tus datos son tuyos
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed mb-4">
          Descarga tu información en cualquier momento, sin permisos ni esperas.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" className="h-9 border-border bg-secondary/60" onClick={() => exportProfile('txt')}>
            <FileText className="h-4 w-4 mr-1.5 text-sky-400" /> Perfil .txt
          </Button>
          <Button variant="outline" size="sm" className="h-9 border-border bg-secondary/60" onClick={() => exportProfile('json')}>
            <Layers className="h-4 w-4 mr-1.5 text-amber-400" /> Datos .json
          </Button>
        </div>
      </div>

      {/* Términos */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <h3 className="flex items-center gap-1.5 text-sm font-medium mb-1">
          <ScrollText className="h-4 w-4 text-emerald-400" /> Términos y moderación
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed mb-4">
          Vuelve a leer los Términos y Condiciones o restablece el aviso de bienvenida.
        </p>
        <Button variant="outline" size="sm" className="h-9 border-border bg-secondary/60" onClick={resetTerms}>
          Ver Términos y Condiciones
        </Button>
      </div>

      {/* Publicaciones */}
      <div>
        <h3 className="flex items-center gap-1.5 text-sm font-medium mb-3">
          <ImageIcon className="h-4 w-4 text-emerald-400" /> Tus publicaciones recientes
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {myPosts.map((p) => (
            <div key={p.id} className="group relative aspect-square overflow-hidden rounded-xl border border-border">
              <img
                src={p.poster ?? p.media}
                alt={p.description}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
