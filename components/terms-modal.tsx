'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { ShieldCheck, ScrollText, HeartHandshake, Scale, X } from 'lucide-react';
import { useAppSettings } from '@/lib/app-settings';

const SECTIONS = [
  {
    icon: HeartHandshake,
    title: '1. Libertad creativa',
    body: 'En CreatorJiyū creemos que la expresión no debe temer a la sombra de la censura arbitraria. Puedes publicar arte, video, música y pensamiento sin permisos previos. Solo se restringe lo que las leyes prohíben de forma clara: violencia real, contenido ilegal y actividad que dañe a personas reales.',
  },
  {
    icon: Scale,
    title: '2. Moderación transparente',
    body: 'Toda decisión de moderación es visible para quien la recibe: qué regla se aplicó, quién la aplicó (rol, no persona), y qué evidencia se usó. Los reportes pasan por colas públicas numeradas y ninguna publicación se elimina sin registro escrito del motivo.',
  },
  {
    icon: ShieldCheck,
    title: '3. Apelaciones justas',
    body: 'Cada usuario tiene derecho a apelar cualquier decisión ante la cola de Apelaciones, atendida por moderadores distintos al que tomó la medida original. Las apelaciones se responden en un máximo de 72 horas y la decisión final queda registrada en tu historial.',
  },
  {
    icon: ScrollText,
    title: '4. Tus derechos sobre tu contenido',
    body: 'Tu trabajo es tuyo. Puedes descargar tus archivos y los comentarios de tus publicaciones en cualquier momento, y puedes exportar todo tu historial. CreatorJiyū nunca reclama propiedad sobre lo que creas; solo la licencia necesaria para mostrarlo en la plataforma.',
  },
  {
    icon: ShieldCheck,
    title: '5. Respeto entre personas',
    body: 'La libertad de crear no es libertad de dañar. El acoso sostenido, la suplantación y el discurso que incite a violencia contra personas o grupos serán retirados, siempre con motivo registrado y posibilidad de apelación.',
  },
];

export function TermsModal() {
  const { showTerms, acceptTerms } = useAppSettings();
  const [dontShow, setDontShow] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted || !showTerms) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl glow-primary animate-slide-up overflow-hidden">
        <div className="relative px-6 pt-6 pb-4 text-center border-b border-border bg-gradient-to-b from-emerald-500/10 to-transparent">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30">
            <ScrollText className="h-6 w-6 text-emerald-400" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight">
            Bienvenido a CreatorJiyū
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Términos y Condiciones de moderación transparente
          </p>
        </div>

        <ScrollArea className="h-[46vh] px-6 py-4">
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">
            Antes de entrar, necesitamos que conozcas las reglas del juego. Son
            cortas, están escritas en lenguaje claro y se aplican a todos por
            igual, desde un usuario regular hasta el Rango Supremo.
          </p>
          {SECTIONS.map((s, i) => (
            <div key={s.title}>
              {i > 0 && <Separator className="my-4" />}
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 border border-emerald-500/25">
                  <s.icon className="h-4 w-4 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-sm font-medium">{s.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                    {s.body}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </ScrollArea>

        <div className="px-6 py-4 border-t border-border space-y-4">
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <Checkbox
              checked={dontShow}
              onCheckedChange={(v) => setDontShow(v === true)}
              className="border-emerald-500/50 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
            />
            <span className="text-sm text-muted-foreground">
              No volver a mostrar este aviso en este navegador
            </span>
          </label>
          <Button
            onClick={() => acceptTerms(dontShow)}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold h-11"
          >
            Aceptar y continuar
          </Button>
        </div>
      </div>
    </div>
  );
}
